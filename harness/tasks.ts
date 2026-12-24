// 課題の一覧。アルゴリズムと期待値は impls/js/ の参照実装が決める。
export interface Task {
  id: string;
  summary: string;
  /** 速度計測に使う n */
  n: number;
  /** 正しさの確認に使う n (境界を含む) */
  checks: number[];
}

export const tasks: Task[] = [
  { id: "fib", summary: "再帰呼び出し", n: 32, checks: [0, 1, 10, 32] },
  { id: "mandelbrot", summary: "f64 の演算ループ", n: 400, checks: [16, 400] },
  { id: "nbody", summary: "構造体と f64、平方根", n: 100_000, checks: [10, 100_000] },
  { id: "sieve", summary: "バイト配列への書き込み", n: 2_000_000, checks: [100, 2_000_000] },
  { id: "sort", summary: "i32 配列のクイックソート", n: 200_000, checks: [1, 100, 200_000] },
  { id: "sha256", summary: "u32 のビット演算 (1 MiB)", n: 1_048_576, checks: [0, 55, 56, 64, 1000, 1_048_576] },
  { id: "binarytrees", summary: "小さなヒープ確保と解放", n: 14, checks: [6, 14] },
  { id: "hashmap", summary: "標準ライブラリの連想配列", n: 200_000, checks: [100, 200_000] },
  { id: "strings", summary: "整数の文字列化、連結、分割、解析", n: 100_000, checks: [1, 100, 100_000] },
];

/** 参照実装を実行して、n ごとの期待値を求める */
export async function expectedValues(task: Task): Promise<Map<number, number>> {
  const reference = await import(new URL(`../impls/js/${task.id}.js`, import.meta.url).href);
  return new Map([...new Set([task.n, ...task.checks])].map((n) => [n, reference.run(n)]));
}
