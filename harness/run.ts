// 成果物を実行して計測する。対象・課題・周回ごとに新しいプロセスを使い、同時に動かすのは 1 つだけ。
import { execFile } from "node:child_process";
import { cpus, release, totalmem } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { Artifact } from "./build.ts";
import type { Profile } from "./targets.ts";
import type { Task } from "./tasks.ts";
import { requireTool, root } from "./tools.ts";

const exec = promisify(execFile);
export type Engine = "node" | "bun";

export interface Sample {
  /** 読み込み + コンパイル + インスタンス化 (ms) */
  startup: number;
  /** 最初の 1 回 (ms) */
  first: number;
  /** 暖機後の中央値 (ms) */
  median: number;
  /** 終了時の線形メモリー (バイト)。wasm GC と JS では null */
  memory: number | null;
}

export interface Measurement {
  engine: Engine;
  profile: Profile;
  target: string;
  task: string;
  rounds: Sample[];
  error?: string;
}

export interface Environment {
  date: string;
  cpu: string;
  cores: number;
  memoryGiB: number;
  os: string;
  engines: Record<string, string>;
  tools: Record<string, string>;
}

const engineFile = (engine: Engine) => (engine === "node" ? (process.env.BENCH_NODE ?? process.execPath) : requireTool("bun"));

export async function engineVersion(engine: Engine): Promise<string> {
  const script = engine === "node" ? "`Node ${process.version} (V8 ${process.versions.v8})`" : "`Bun ${Bun.version} (JavaScriptCore)`";
  return (await exec(engineFile(engine), ["-e", `console.log(${script})`])).stdout.trim();
}

export function machine(): Pick<Environment, "cpu" | "cores" | "memoryGiB" | "os"> {
  return {
    cpu: cpus()[0]?.model ?? "不明",
    cores: cpus().length,
    memoryGiB: Math.round(totalmem() / 2 ** 30),
    os: `${process.platform} ${process.arch} ${release()}`,
  };
}

async function runner(engine: Engine, options: object, seconds: number): Promise<any> {
  try {
    const { stdout } = await exec(engineFile(engine), [join(root, "harness/runner.mjs"), JSON.stringify(options)], { timeout: seconds * 1000 });
    return JSON.parse(stdout.trim().split("\n").at(-1)!);
  } catch (error) {
    const { stderr, message, killed } = error as { stderr?: string; message: string; killed?: boolean };
    if (killed) throw new Error(`${seconds} 秒で終わらない`);
    const lines = (stderr || message).split("\n").map((line) => line.trim());
    throw new Error(lines.find((line) => /error/i.test(line)) ?? lines[0]);
  }
}

export async function verify(engine: Engine, artifact: Artifact, task: Task, expected: Map<number, number>): Promise<void> {
  await runner(engine, { entry: artifact.entry, calls: task.checks.map((n) => [n, expected.get(n)]), sampleMs: 0 }, 120);
}

function median(values: number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** 順番による偏りを消すための並べ替え。周回が同じなら同じ順になる */
function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let x = seed * 2654435761 + 1;
  for (let i = out.length - 1; i > 0; i--) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    const j = (x >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export interface Job {
  engine: Engine;
  artifact: Artifact;
  task: Task;
  expected: number;
}

export async function measureAll(jobs: Job[], rounds: number, ms: number): Promise<Measurement[]> {
  const results = new Map(
    jobs.map((job): [Job, Measurement] => [
      job,
      { engine: job.engine, profile: job.artifact.profile, target: job.artifact.target, task: job.task.id, rounds: [] },
    ]),
  );
  for (let round = 0; round < rounds; round++) {
    let done = 0;
    for (const job of shuffled(jobs, round + 1)) {
      const result = results.get(job)!;
      if (result.error) continue;
      try {
        const { startup, first, samples, memory } = await runner(job.engine, {
          entry: job.artifact.entry, calls: [[job.task.n, job.expected]], warmupMs: ms, sampleMs: ms,
        }, 30);
        result.rounds.push({ startup, first, median: median(samples), memory });
      } catch (error) {
        result.error = (error as Error).message;
        console.error(`失敗  ${job.engine} ${job.artifact.target}/${job.task.id} (${job.artifact.profile}): ${result.error}`);
      }
      if (++done % 100 === 0) console.error(`  周回 ${round + 1}/${rounds}: ${done}/${jobs.length}`);
    }
    console.error(`周回 ${round + 1}/${rounds} 完了`);
  }
  return [...results.values()];
}
