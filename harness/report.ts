// 計測結果 (JSON) から Markdown を作る。
import type { Artifact } from "./build.ts";
import type { Environment, Measurement, Sample } from "./run.ts";
import { targets, type Profile } from "./targets.ts";
import { tasks } from "./tasks.ts";

export interface Results {
  environment: Environment;
  settings: { rounds: number; ms: number; wasmOpt: boolean };
  artifacts: Artifact[];
  measurements: Measurement[];
}

const engineNames = { node: "Node (V8)", bun: "Bun (JavaScriptCore)" };

const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};
const geomean = (values: number[]) => Math.exp(values.reduce((sum, v) => sum + Math.log(v), 0) / values.length);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function bytes(n: number): string {
  if (n < 1000) return `${n} B`;
  if (n < 1e6) return `${(n / 1000).toFixed(n < 1e5 ? 1 : 0)} kB`;
  return `${(n / 1e6).toFixed(2)} MB`;
}
const percent = (n: number) => `${(n * 100).toFixed(1)}%`;
const millis = (n: number) => (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : n.toFixed(0));

function table(header: string[], rows: string[][]): string {
  const align = header.map((_, i) => (i === 0 ? "---" : "---:"));
  return [header, align, ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
}

const label = (id: string) => targets.find((target) => target.id === id)?.label ?? id;

/** 行が対象、列が課題の表。値が小さいほどよい。行は幾何平均の順、列ごとの最小は太字 */
function matrix(cells: Map<string, Map<string, number>>, format: (n: number) => string, mark?: (target: string, task: string) => string): string {
  const columns = tasks.filter((task) => [...cells.values()].some((row) => row.has(task.id)));
  const lowest = new Map(columns.map(({ id }) => [id, Math.min(...[...cells.values()].map((row) => row.get(id) ?? Infinity))]));
  const rows = [...cells].map(([target, row]) => ({
    target,
    row,
    // 欠けた課題がある対象の平均は、比べられないので出さない
    score: columns.every(({ id }) => row.has(id)) ? geomean(columns.map(({ id }) => row.get(id)! / lowest.get(id)!)) : Infinity,
  }));
  rows.sort((a, b) => a.score - b.score);
  return table(
    ["", "幾何平均", ...columns.map((task) => task.id)],
    rows.map(({ target, row, score }) => [
      label(target),
      score === Infinity ? "—" : `${score.toFixed(2)}×`,
      ...columns.map(({ id }) => {
        const value = row.get(id);
        if (value === undefined) return "失敗";
        const text = format(value) + (mark?.(target, id) ?? "");
        return value === lowest.get(id) ? `**${text}**` : text;
      }),
    ]),
  );
}

export function report({ environment, settings, artifacts, measurements }: Results): string {
  const out: string[] = [];
  const present = targets.filter((target) => artifacts.some((a) => a.target === target.id) || measurements.some((m) => m.target === target.id));
  const engines = [...new Set(measurements.map((m) => m.engine))];

  const collect = (engine: string, profile: Profile, pick: (rounds: Sample[]) => number) => {
    const cells = new Map<string, Map<string, number>>();
    for (const m of measurements) {
      if (m.engine !== engine || m.profile !== profile) continue;
      const row = cells.get(m.target) ?? new Map<string, number>();
      if (m.rounds.length && !m.error) row.set(m.task, pick(m.rounds));
      cells.set(m.target, row);
    }
    return cells;
  };
  // 仮想マシンの割り込みやクロックの変化は時間を延ばす方向にしか働かないので、最良の周回を代表値にする
  const best = (pick: (s: Sample) => number) => (rounds: Sample[]) => Math.min(...rounds.map(pick));
  const time = best((s) => s.median);
  /** 最良値がどれだけ再現したか。2 番目によい周回との開き */
  const gap = (rounds: Sample[]) => {
    const [first, second] = rounds.map((r) => r.median).toSorted((a, b) => a - b);
    return second === undefined ? 0 : second / first! - 1;
  };

  out.push("# 計測結果", "", "`node harness/cli.ts report` が生成する。手で編集しない。方法と読み方は [README](README.md) にある。", "");
  out.push(
    `- 日時: ${environment.date}`,
    `- 機械: ${environment.cpu}、${environment.cores} コア、${environment.memoryGiB} GiB、${environment.os}`,
    `- エンジン: ${Object.values(environment.engines).join("、")}`,
    `- 設定: ${settings.rounds} 周、暖機と計測は各 ${settings.ms} ms 以上、wasm-opt ${settings.wasmOpt ? "あり" : "なし"}`,
    "",
  );

  out.push("## 速度", "", "speed プロファイル、暖機後の 1 回あたりの時間 (ms)。各周回の中央値のうち、最良のもの。幾何平均は、課題ごとの最速を 1 とした比の平均。", "");
  for (const engine of engines) {
    const gaps = collect(engine, "speed", gap);
    const all = [...gaps.values()].flatMap((row) => [...row.values()]);
    if (!all.length) continue;
    out.push(
      `### ${engineNames[engine]}`, "",
      matrix(collect(engine, "speed", time), millis, (target, task) => ((gaps.get(target)?.get(task) ?? 0) > 0.05 ? "\\*" : "")), "",
      `最良の周回と 2 番目の周回の開き: 中央値 ${percent(median(all))}、最大 ${percent(Math.max(...all))}。\\* は 5% を超えたもの。`, "",
    );
    const [once, again] = [collect(engine, "speed", time).get("js"), collect(engine, "size", time).get("js")];
    const errors = [...(once ?? [])].flatMap(([task, value]) => (again?.has(task) ? [Math.abs(again.get(task)! / value - 1)] : []));
    if (errors.length) {
      out.push(`誤差の目安: JavaScript は speed と size で同じ成果物を 2 回測っている。その差は中央値 ${percent(median(errors))}、最大 ${percent(Math.max(...errors))}。`, "");
    }
  }

  const failures = measurements.filter((m) => m.error);
  if (failures.length) {
    out.push(
      "### 計測できなかったもの", "",
      table(["対象", "課題", "プロファイル", "エンジン", "理由"], failures.map((m) => [label(m.target), m.task, m.profile, engineNames[m.engine], m.error!])), "",
    );
  }

  const sized = (profile: Profile, pick: (a: Artifact) => number) => {
    const cells = new Map<string, Map<string, number>>();
    for (const a of artifacts) {
      if (a.profile !== profile) continue;
      cells.set(a.target, (cells.get(a.target) ?? new Map()).set(a.task, pick(a)));
    }
    return cells;
  };
  if (artifacts.some((a) => a.profile === "size")) {
    out.push("## バンドルサイズ", "", "size プロファイル。動かすのに必要な JS のローダーを含む。", "");
    out.push("### 配布サイズ (brotli)", "", matrix(sized("size", (a) => a.brotli), bytes), "");
    out.push("### 展開後", "", matrix(sized("size", (a) => a.final), bytes), "");
  }

  out.push(`### ${new Set(artifacts.map((a) => a.task)).size} 課題の合計で見た最適化の効き`, "", "「直後」はコンパイラーの出力そのまま。", "");
  const total = (target: string, profile: Profile, pick: (a: Artifact) => number) => {
    const list = artifacts.filter((a) => a.target === target && a.profile === profile);
    return list.length ? bytes(sum(list.map(pick))) : "—";
  };
  out.push(
    table(
      ["", "speed 直後", "speed wasm-opt 後", "size 直後", "size wasm-opt 後", "size gzip", "size brotli"],
      present.map(({ id, label }) => [
        label,
        total(id, "speed", (a) => a.raw), total(id, "speed", (a) => a.final),
        total(id, "size", (a) => a.raw), total(id, "size", (a) => a.final),
        total(id, "size", (a) => a.gzip), total(id, "size", (a) => a.brotli),
      ]),
    ), "",
  );

  const slower = (target: string, engine: string) => {
    const [fast, small] = [collect(engine, "speed", time).get(target), collect(engine, "size", time).get(target)];
    const shared = [...(fast?.keys() ?? [])].filter((task) => small?.has(task));
    return shared.length ? `${geomean(shared.map((task) => small!.get(task)! / fast!.get(task)!)).toFixed(2)}×` : "—";
  };
  if (measurements.some((m) => m.profile === "size")) {
    out.push("### size プロファイルの速度", "", "speed プロファイルを 1 とした時間の比 (幾何平均)。計測できなかった課題は除く。Go・MoonBit・Scala・JavaScript は wasm-opt だけが違う。", "");
    out.push(table(["", ...engines.map((e) => engineNames[e])], present.map(({ id, label }) => [label, ...engines.map((e) => slower(id, e))])), "");
  }

  out.push("## 起動", "", "ファイルを読んでから `run` を呼べるまでの時間と、最初の 1 回の時間 (ms)。speed プロファイル、課題をまたいだ中央値。", "");
  out.push(
    table(
      ["", ...engines.flatMap((e) => [`${engineNames[e]} 起動`, "初回 ÷ 暖機後"])],
      present.map(({ id, label }) => [
        label,
        ...engines.flatMap((engine) => {
          const startup = [...(collect(engine, "speed", best((s) => s.startup)).get(id)?.values() ?? [])];
          const first = [...(collect(engine, "speed", (r) => best((s) => s.first)(r) / time(r)).get(id)?.values() ?? [])];
          return [startup.length ? millis(median(startup)) : "—", first.length ? `${median(first).toFixed(1)}×` : "—"];
        }),
      ]),
    ), "",
  );

  out.push("## メモリーとホストへの依存", "", "線形メモリーは計測後の大きさ。wasm GC と JavaScript のヒープはエンジンが持つため出さない。import はホストが用意する関数や定数の数 (課題のうち最大)。", "");
  const memory = collect(engines[0] ?? "node", "speed", (r) => median(r.map((s) => s.memory ?? NaN)));
  const show = (target: string, task: string) => {
    const value = memory.get(target)?.get(task);
    return value === undefined || Number.isNaN(value) ? "—" : bytes(value);
  };
  out.push(
    table(
      ["", "fib", "sieve", "binarytrees", "hashmap", "strings", "import"],
      present.map(({ id, label }) => [
        label,
        ...["fib", "sieve", "binarytrees", "hashmap", "strings"].map((task) => show(id, task)),
        String(Math.max(0, ...artifacts.filter((a) => a.target === id && a.profile === "speed").map((a) => a.imports.length))),
      ]),
    ), "",
  );

  out.push("## ツールの版", "", table(["ツール", "版"], Object.entries(environment.tools)), "");
  return out.join("\n");
}
