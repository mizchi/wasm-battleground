// コンパイル → wasm-opt → サイズ計測。成果物は dist/<profile>/<target>/<task>/ に置く。
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";
import { moonbitOutput, type Command, type Profile, type Target } from "./targets.ts";
import { findTool, requireTool, root } from "./tools.ts";

const exec = promisify(execFile);
const gzipAsync = promisify(gzip);
const brotliAsync = promisify(brotliCompress);
export const dist = join(root, "dist");

export interface Artifact {
  target: string;
  task: string;
  profile: Profile;
  /** 実行に使うファイル */
  entry: string;
  /** コンパイラーが出したままの合計バイト数 */
  raw: number;
  /** wasm-opt 後の合計バイト数 (JS のローダーを含む) */
  final: number;
  gzip: number;
  brotli: number;
  /** ホストが用意しなければならない wasm の import */
  imports: string[];
}

export function missing(target: Target): string[] {
  return [
    ...target.tools.filter((name) => !findTool(name)),
    ...(target.files ?? []).filter((file) => !existsSync(file)),
  ];
}

export async function runCommand({ file, args, cwd, env }: Command): Promise<void> {
  try {
    await exec(file, args, { cwd: cwd ?? root, env: { ...process.env, ...env }, maxBuffer: 64 << 20 });
  } catch (error) {
    const { stdout = "", stderr = "" } = error as { stdout?: string; stderr?: string };
    throw new Error(`${file} ${args.join(" ")}\n${stdout}${stderr}` || String(error));
  }
}

// --all-features は使わない。エンジンが未対応の命令を wasm-opt が使い始めるのを防ぐ。
const features = [
  "simd", "bulk-memory", "nontrapping-float-to-int", "sign-ext", "mutable-globals", "multivalue", "reference-types",
];
const gcFeatures = ["gc", "exception-handling", "tail-call", "extended-const"];

function wasmOpt(target: Target, profile: Profile, input: string, output: string): Command {
  return {
    file: requireTool("wasmOpt"),
    args: [
      input, "-o", output, profile === "speed" ? "-O3" : "-Oz", "--strip-debug", "--strip-producers",
      ...[...features, ...(target.gc ? gcFeatures : [])].map((name) => `--enable-${name}`),
    ],
    // 並列化は呼び出し側で行う
    env: { BINARYEN_CORES: "1" },
  };
}

const sum = (sizes: number[]) => sizes.reduce((total, size) => total + size, 0);
const totalSize = async (files: string[]) => sum(await Promise.all(files.map(async (file) => (await stat(file)).size)));

async function transferSizes(files: string[]) {
  const buffers = await Promise.all(files.map((file) => readFile(file)));
  const total = async (compress: (data: Buffer) => Promise<Buffer>) => sum(await Promise.all(buffers.map(async (data) => (await compress(data)).length)));
  return {
    gzip: await total((data) => gzipAsync(data, { level: 9 })),
    brotli: await total((data) => brotliAsync(data, { params: { [constants.BROTLI_PARAM_SIZE_HINT]: data.length } })),
  };
}

const place = (target: Target, task: string, profile: Profile) => ({
  // 区別のない言語は 1 度だけコンパイルし、wasm-opt だけを変える
  raw: join(dist, "raw", target.singleProfile ? "any" : profile, target.id, task),
  out: join(dist, profile, target.id, task),
});

async function emptyDir(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
}

/** コンパイラーを動かし、出力をそのまま dist/raw/ に置く。同じ対象では同時に呼ばない */
export async function compile(target: Target, task: string, profile: Profile): Promise<void> {
  const { raw } = place(target, task, profile);
  const input = {
    task,
    profile,
    out: target.kind === "module" ? raw : join(raw, "kernel.wasm"),
    cache: join(dist, "cache", target.id),
  };
  await emptyDir(raw);
  await runCommand(target.build(input));
  const produced = moonbitOutput(target, input);
  if (produced) await copyFile(produced, input.out);
}

/** dist/raw/ の出力に wasm-opt と minify をかけ、サイズを記録する */
export async function finish(target: Target, task: string, profile: Profile, optimize: boolean): Promise<Artifact> {
  const { raw, out } = place(target, task, profile);
  await emptyDir(out);
  const names = await readdir(raw);
  for (const name of names) {
    const [from, to] = [join(raw, name), join(out, name)];
    if (optimize && name.endsWith(".wasm")) await runCommand(wasmOpt(target, profile, from, to));
    else if (name.endsWith(".js")) await minify(from, to);
    else await copyFile(from, to);
  }

  const wasm = names.find((name) => name.endsWith(".wasm"));
  const imports = wasm
    ? WebAssembly.Module.imports(new WebAssembly.Module(await readFile(join(out, wasm)))).map((i) => `${i.module}.${i.name}`)
    : [];
  const artifact: Artifact = {
    target: target.id,
    task,
    profile,
    entry: join(out, target.kind === "module" ? "main.js" : "kernel.wasm"),
    raw: await totalSize(names.map((name) => join(raw, name))),
    final: await totalSize(names.map((name) => join(out, name))),
    ...(await transferSizes(names.map((name) => join(out, name)))),
    imports,
  };
  await writeFile(join(out, "artifact.json"), JSON.stringify(artifact, null, 2));
  return artifact;
}

async function minify(from: string, to: string): Promise<void> {
  await runCommand({ file: requireTool("esbuild"), args: [from, "--minify", "--format=esm", `--outfile=${to}`, "--log-level=warning"] });
}

export async function readArtifact(target: string, task: string, profile: Profile): Promise<Artifact | undefined> {
  const file = join(dist, profile, target, task, "artifact.json");
  return existsSync(file) ? JSON.parse(await readFile(file, "utf8")) : undefined;
}
