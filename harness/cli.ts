import { mkdir, readFile, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { compile, finish, missing, readArtifact, type Artifact } from "./build.ts";
import { report, type Results } from "./report.ts";
import { engineVersion, machine, measureAll, verify, type Engine, type Job } from "./run.ts";
import { targets as allTargets, type Profile, type Target } from "./targets.ts";
import { expectedValues, tasks as allTasks, type Task } from "./tasks.ts";
import { findTool, root, toolVersion, type ToolName } from "./tools.ts";

const usage = `使い方: node harness/cli.ts <命令> [選択肢]

命令
  doctor   対象ごとに、必要なツールがそろっているかを表示する
  build    コンパイルして wasm-opt をかけ、サイズを記録する
  verify   全成果物の結果を参照実装と突き合わせる
  run      速度を計測し、結果とレポートを書く
  report   保存済みの結果からレポートを作り直す
  all      build、verify、run を続けて行う

選択肢
  --target a,b       対象を絞る
  --task a,b         課題を絞る
  --profile a,b      speed, size (既定は両方)
  --engine a,b       node, bun (既定は使えるもの全部)
  --rounds N         周回数 (既定 7)
  --ms N             暖機と計測それぞれの最短時間 (既定 200)
  --no-wasm-opt      wasm-opt をかけない
絞り込んだ計測は RESULTS.md を書き換えず、標準出力に出す。`;

// js-string builtins を使う Scala の成果物が、Node 22 では読み込めない
if (Number(process.versions.node.split(".")[0]) < 24) {
  console.error(`Node 24 以上が必要です (いまは ${process.version})。別の場所にあれば、just には BENCH_NODE で渡せます`);
  process.exit(1);
}

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  allowNegative: true,
  options: {
    target: { type: "string" },
    task: { type: "string" },
    profile: { type: "string" },
    engine: { type: "string" },
    rounds: { type: "string", default: "7" },
    ms: { type: "string", default: "200" },
    "wasm-opt": { type: "boolean", default: true },
    help: { type: "boolean", short: "h", default: false },
  },
});

function choose<T>(list: string | undefined, all: T[], id: (item: T) => string): T[] {
  if (!list) return all;
  return list.split(",").map((name) => {
    const found = all.find((item) => id(item) === name);
    if (!found) throw new Error(`${name} はありません。選べるもの: ${all.map(id).join(", ")}`);
    return found;
  });
}

function positive(name: "rounds" | "ms"): number {
  const value = Number(options[name]);
  if (!Number.isInteger(value) || value < 1) throw new Error(`--${name} には正の整数を渡してください`);
  return value;
}

const targets = choose(options.target, allTargets, (t) => t.id);
const tasks = choose(options.task, allTasks, (t) => t.id);
const profiles = choose<Profile>(options.profile, ["speed", "size"], (p) => p);
const engines = choose<Engine>(options.engine, ["node", "bun"], (e) => e).filter((engine) => {
  if (engine === "node" || findTool("bun")) return true;
  console.error("飛ばす  bun: 見つかりません");
  return false;
});
const rounds = positive("rounds");
const ms = positive("ms");
const partial = Boolean(options.target ?? options.task ?? options.profile ?? options.engine);

const resultsFile = join(root, partial ? "dist/partial.json" : "results/latest.json");
const reportFile = join(root, "RESULTS.md");

function usable(): Target[] {
  return targets.filter((target) => {
    const lacking = missing(target);
    if (lacking.length) console.error(`飛ばす  ${target.id}: ${lacking.join("、")} がありません`);
    return !lacking.length;
  });
}

async function pool<T>(items: T[], size: number, work: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
    }),
  );
}

async function buildAll(): Promise<boolean> {
  const ready: { target: Target; task: string; profile: Profile }[] = [];
  const totals = new Map<string, number>();
  let failed = 0;
  const attempt = async (name: string, work: () => Promise<void>) => {
    try {
      await work();
    } catch (error) {
      failed++;
      console.error(`失敗  ${name}\n${(error as Error).message}`);
    }
  };

  // コンパイラーは対象ごとにキャッシュを共有するため、並列にするのは対象どうしだけにする
  await pool(usable(), availableParallelism(), async (target) => {
    const start = performance.now();
    for (const { id: task } of tasks) {
      for (const [i, profile] of profiles.entries()) {
        await attempt(`${target.id}/${task} (${profile})`, async () => {
          if (i === 0 || !target.singleProfile) await compile(target, task, profile);
          ready.push({ target, task, profile });
        });
      }
    }
    console.error(`コンパイル  ${target.id}: ${((performance.now() - start) / 1000).toFixed(1)} 秒`);
  });

  await pool(ready, availableParallelism(), async ({ target, task, profile }) => {
    await attempt(`${target.id}/${task} (${profile}) の後処理`, async () => {
      const { final } = await finish(target, task, profile, options["wasm-opt"]);
      totals.set(target.id, (totals.get(target.id) ?? 0) + final);
    });
  });
  for (const [id, total] of totals) console.error(`作成  ${id}: 計 ${total} バイト`);
  return failed === 0;
}

interface Entry {
  engine: Engine;
  artifact: Artifact;
  task: Task;
  expected: Map<number, number>;
}

/** 選ばれた範囲のうち、成果物がすでにあるもの */
async function entries(): Promise<Entry[]> {
  const list: Entry[] = [];
  for (const task of tasks) {
    const expected = await expectedValues(task);
    for (const target of targets) {
      for (const profile of profiles) {
        const artifact = await readArtifact(target.id, task.id, profile);
        if (artifact) for (const engine of engines) list.push({ engine, artifact, task, expected });
      }
    }
  }
  return list;
}

async function verifyAll(): Promise<boolean> {
  let passed = 0;
  let failed = 0;
  await pool(await entries(), availableParallelism(), async ({ engine, artifact, task, expected }) => {
    try {
      await verify(engine, artifact, task, expected);
      passed++;
    } catch (error) {
      failed++;
      console.error(`不一致  ${engine} ${artifact.target}/${artifact.task} (${artifact.profile}): ${(error as Error).message}`);
    }
  });
  console.error(`確認  一致 ${passed} 件、失敗 ${failed} 件`);
  if (!passed) console.error("成果物がありません。先に build を実行してください");
  return passed > 0 && failed === 0;
}

async function runAll(): Promise<boolean> {
  const list: Job[] = (await entries()).map(({ expected, ...job }) => ({ ...job, expected: expected.get(job.task.n)! }));
  if (!list.length) throw new Error("成果物がありません。先に build を実行してください");
  const artifacts = [...new Map(list.map(({ artifact }) => [artifact.entry, artifact])).values()];
  const used = new Set(artifacts.map((a) => a.target));
  const tools = new Set<ToolName>(allTargets.filter((t) => used.has(t.id)).flatMap((t) => t.tools));
  if (options["wasm-opt"]) tools.add("wasmOpt");
  const environment = {
    date: new Date().toISOString().slice(0, 10),
    ...machine(),
    engines: Object.fromEntries(await Promise.all(engines.map(async (engine) => [engine, await engineVersion(engine)] as const))),
    tools: Object.fromEntries([...tools].map((name) => [name, toolVersion(name)])),
  };
  const measurements = await measureAll(list, rounds, ms);
  const results: Results = {
    environment,
    settings: { rounds, ms, wasmOpt: options["wasm-opt"] },
    artifacts: artifacts.map((a) => ({ ...a, entry: relative(root, a.entry) })),
    measurements,
  };
  await mkdir(dirname(resultsFile), { recursive: true });
  await writeFile(resultsFile, `${JSON.stringify(results, null, 1)}\n`);
  await writeReport(results);
  return measurements.every((m) => !m.error);
}

async function writeReport(results: Results): Promise<void> {
  if (partial) console.log(report(results));
  else await writeFile(reportFile, report(results));
}

function doctor(): boolean {
  for (const target of targets) {
    const lacking = missing(target);
    console.log(`${lacking.length ? "不足" : "可  "}  ${target.id.padEnd(16)}${lacking.length ? lacking.join("、") : target.tools.map(toolVersion).join(" / ")}`);
  }
  console.log(`${findTool("wasmOpt") ? "可  " : "不足"}  wasm-opt`);
  return true;
}

const commands: Record<string, () => Promise<boolean> | boolean> = {
  doctor,
  build: buildAll,
  verify: verifyAll,
  run: runAll,
  report: async () => {
    await writeReport(JSON.parse(await readFile(resultsFile, "utf8")));
    return true;
  },
  // 一部が失敗しても残りは計測し、終了コードで知らせる
  all: async () => {
    const built = await buildAll();
    const verified = await verifyAll();
    return (await runAll()) && built && verified;
  },
};

const command = commands[positionals[0] ?? ""];
if (options.help || !command) {
  console.log(usage);
  process.exitCode = options.help ? 0 : 1;
} else if (!(await command())) {
  process.exitCode = 1;
}
