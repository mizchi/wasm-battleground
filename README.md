# wasm-battleground

同じアルゴリズムを複数の言語で書き、WebAssembly にコンパイルして、バンドルサイズ・速度・起動時間・メモリーを比べるハーネス。
最新の結果は [RESULTS.md](RESULTS.md)、元データは [results/latest.json](results/latest.json) にある。

## 使い方

Node 24 以上、pnpm、[just](https://just.systems) を使う。Bun があれば JavaScriptCore でも計測する。

```bash
just setup    # ツールチェーンを .toolchains/ に入れる (版と SHA-256 は scripts/setup.sh で固定)
just doctor   # 足りないツールを確認する
just all      # ビルド、結果の突き合わせ、計測を行い、RESULTS.md を書く
```

4 コアの Linux で、ビルドに約 4 分、計測に約 30 分かかる。ビルドの大半は Swift と Go の `wasm-opt` と圧縮。
既定の `node` が 24 より古いときは、`BENCH_NODE=/path/to/node24 just all` のように指定する。

一部だけ動かすときは絞り込む。このとき RESULTS.md は変わらず、結果は標準出力に出る。

```bash
just build --target rust,blood --task sort
just bench --target rust,blood --task sort --engine node
```

Rust、Go、MoonBit、Java (Scala 用) は `just setup` では入らないので、各公式の手順で入れる。Swift のコンパイラーを自動で入れるのは Linux x64 だけで、ほかの環境では swift.org 版の 6.4.4 を入れて `SWIFTC` で指定する。
ツールがそろわない言語は、その旨を表示して飛ばす。場所を変えたいときは `ZIG` や `BLOOD` などの環境変数で指定できる ([harness/tools.ts](harness/tools.ts))。

## 比較対象

| 対象 | 経路 | 既定の安全性とメモリー管理 |
| --- | --- | --- |
| JavaScript | esbuild で minify | 基準。エンジンの GC |
| C | wasi-sdk の clang | 検査なし、malloc |
| Rust | `wasm32-unknown-unknown` | 範囲検査あり、所有権 |
| Zig | `wasm32-freestanding`、ReleaseFast / ReleaseSmall | 検査なし、アロケーターを明示 |
| Odin | `freestanding_wasm32` | 範囲検査あり、アロケーターを明示 |
| Blood | LLVM バックエンドの `wasm32-unknown-unknown`、cdylib | 範囲検査あり、桁あふれで trap、所有権 |
| Swift | Swift SDK for WebAssembly | 範囲検査あり、桁あふれで trap、参照カウント |
| Swift (Embedded) | 同上の Embedded モード。ソースは Swift と共通 | 同上 |
| Go | `GOOS=wasip1`、c-shared | 範囲検査あり、GC を内蔵 |
| TinyGo | `wasip1`、c-shared。ソースは Go と共通 | 範囲検査あり、GC を内蔵 |
| AssemblyScript | asc | 範囲検査あり、GC を内蔵 |
| MoonBit (wasm-gc) | `moon build --target wasm-gc` | 範囲検査あり、エンジンの GC |
| MoonBit (wasm) | `moon build --target wasm`。ソースは wasm-gc と共通 | 範囲検査あり、参照カウント |
| Scala | Scala.js の WebAssembly バックエンド | エンジンの GC。JS のローダーが必要 |

正確なコマンドは [harness/targets.ts](harness/targets.ts) にある。

## 課題

| 課題 | 主に測るもの |
| --- | --- |
| fib | 再帰呼び出し |
| mandelbrot | f64 の演算ループ |
| nbody | 構造体と f64、平方根 |
| sieve | バイト配列への書き込み |
| sort | i32 配列のクイックソート (自前の実装) |
| sha256 | u32 のビット演算 (1 MiB) |
| binarytrees | 小さなヒープ確保と解放 |
| hashmap | 標準ライブラリの連想配列 (C だけは自前の開番地法) |
| strings | 整数の文字列化、連結、分割、解析 |

## 比較の条件

- どの実装も `run(n: i32) -> i32` だけを公開する。入力はモジュールの中で作り、戻り値は結果のチェックサムにする。文字列や配列の受け渡しの差は測らない。
- アルゴリズムと期待値は `impls/js/` が決める。`just verify` は境界を含む複数の n で突き合わせ、計測中も毎回の戻り値を確かめる。
- 各言語の普通の書き方で、リリースビルドの既定の安全性のまま動かす。unsafe や検査を外す指定は使わない。したがって C と Zig には検査がなく、Blood と Swift には桁あふれの検査もある。
- SIMD128 は、有効にできるコンパイラーでは有効にする。手書きの SIMD は使わない。
- コンパイラーの出力には、どの言語も同じ版の `wasm-opt` をかける。speed は `-O3`、size は `-Oz`。`--no-wasm-opt` で外せる。
- サイズは、実行に必要な JS のローダー (いまは Scala だけ) を含む。WASI の import を使う言語では、そのホスト側の実装 ([harness/wasi.mjs](harness/wasi.mjs)) を含まない。

## 計測の方法

- 対象・課題・周回ごとに新しいプロセスを起動し、同時に 1 つだけ動かす。順番は周回ごとに入れ替える。
- 起動は、ファイルを読んでから `run` を呼べるまでの時間。続けて初回を測り、暖機のあとで標本を取る。
- 表の値は、周回ごとの中央値のうち最良のもの。ほかのプロセスや仮想マシンの割り込みは時間を延ばす方向にしか働かないため、平均や中央値よりも再現しやすい。
- 最良の周回と 2 番目の周回が 5% を超えて離れたものには `*` を付ける。加えて、同じ成果物である JavaScript の speed と size の差を誤差の目安として載せる。これより小さい差に意味はない。
- 1 回の計測が 30 秒で終わらないものは失敗として記録する。

## 分かっている失敗

AssemblyScript の `strings` は size プロファイルでは 30 秒以内に終わらず、`just bench` と `just all` は終了コード 1 を返す。
`-Oz` では標準ライブラリの文字列 `join` が汎用の実装に切り替わり、連結のたびに全体をコピーして要素数の 2 乗の時間がかかる。値は正しく、`just verify` は通る。

## 言語を足す

1. `impls/<言語>/` に 9 課題を書く。`run` を書き出し、`impls/js/` と同じ値を返すこと。
2. [harness/tools.ts](harness/tools.ts) にコンパイラーの探し方を、[harness/targets.ts](harness/targets.ts) にビルドの方法を加える。
3. `just build --target <id>` と `just verify --target <id>` で確かめる。
