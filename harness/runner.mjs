// 1 プロセスで 1 つの成果物を動かし、結果を JSON で 1 行出す。Node と Bun の両方で動く。
// 引数: {"entry", "calls": [[n, 期待値], ...], "warmupMs", "sampleMs"}
//   sampleMs が 0 なら正しさの確認だけを行う。
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createWasi } from "./wasi.mjs";

const { entry, calls, warmupMs, sampleMs } = JSON.parse(process.argv[2]);

async function load() {
  if (entry.endsWith(".js")) return import(pathToFileURL(entry).href);
  const wasi = createWasi();
  const { instance } = await WebAssembly.instantiate(await readFile(entry), {
    wasi_snapshot_preview1: wasi.imports,
  });
  wasi.attach(instance.exports);
  instance.exports._initialize?.();
  return instance.exports;
}

function timed(run, [n, expected]) {
  const start = performance.now();
  const actual = run(n);
  const elapsed = performance.now() - start;
  if (actual !== expected) throw new Error(`run(${n}) = ${actual}、期待値は ${expected}`);
  return elapsed;
}

/** 合計 ms 以上、かつ min 回以上くり返す */
function repeat(run, call, ms, min) {
  const samples = [];
  let total = 0;
  while (total < ms || samples.length < min) {
    const elapsed = timed(run, call);
    samples.push(elapsed);
    total += elapsed;
  }
  return samples;
}

const start = performance.now();
const exports = await load();
const startup = performance.now() - start;

if (sampleMs === 0) {
  for (const call of calls) timed(exports.run, call);
  console.log(JSON.stringify({ ok: true }));
} else {
  const [call] = calls;
  const first = timed(exports.run, call);
  repeat(exports.run, call, warmupMs, 3);
  const samples = repeat(exports.run, call, sampleMs, 5);
  console.log(JSON.stringify({ startup, first, samples, memory: exports.memory?.buffer?.byteLength ?? null }));
}
