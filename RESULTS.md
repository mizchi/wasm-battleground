# 計測結果

`node harness/cli.ts report` が生成する。手で編集しない。方法と読み方は [README](README.md) にある。

- 日時: 2026-12-24
- 機械: Intel(R) Xeon(R) Processor @ 2.30GHz、4 コア、16 GiB、linux x64 6.18.44-fc-v5705
- エンジン: Node v24.24.0 (V8 13.6.233.17-node.66)、Bun 1.4.5 (JavaScriptCore)
- 設定: 7 周、暖機と計測は各 200 ms 以上、wasm-opt あり

## 速度

speed プロファイル、暖機後の 1 回あたりの時間 (ms)。各周回の中央値のうち、最良のもの。幾何平均は、課題ごとの最速を 1 とした比の平均。

### Node (V8)

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zig | 1.15× | 3.82\* | 7.99 | **3.86** | 3.44\* | 15.6 | **3.87** | **26.1** | 10.8 | 2.60 |
| Rust | 1.17× | 3.93 | 8.06 | 3.88 | 3.08 | **14.8** | 3.96 | 40.8 | 6.31 | 3.67 |
| C (clang) | 1.27× | 3.99 | **7.98** | 4.82 | **3.00** | 15.1 | 4.09 | 33.0\* | 6.11 | 7.66 |
| Blood | 1.39× | 7.18 | 8.11 | 5.02 | 4.50 | 15.5 | 3.97 | 112\* | **4.50\*** | **2.42** |
| Odin | 1.45× | **3.30** | 8.24 | 4.63 | 3.22 | 15.6 | 4.98 | 110\* | 10.7 | 3.90 |
| MoonBit (wasm-gc) | 1.70× | 6.81 | 8.04 | 4.90 | 4.28\* | 15.6 | 5.36 | 28.2\* | 17.3\* | 12.4 |
| TinyGo | 1.72× | 6.87 | 8.22 | 5.16 | 3.73 | 15.2 | 4.42 | 82.0 | 21.7 | 5.02 |
| Scala (Scala.js wasm) | 1.86× | 8.92\* | 8.49 | 5.03 | 4.14 | 16.0 | 5.36 | 38.2 | 22.2\* | 11.8\* |
| Swift (Embedded) | 2.01× | 9.06 | 8.26 | 5.76\* | 5.80 | 16.1 | 4.78 | 81.1\* | 10.4 | 16.6\* |
| Swift | 2.02× | 7.16 | 8.05 | 4.98 | 5.91 | 16.3 | 4.76 | 83.8 | 12.2 | 20.9 |
| MoonBit (wasm) | 2.26× | 6.84 | 8.09 | 5.74 | 4.18 | 17.4 | 6.75 | 113 | 22.1\* | 19.4 |
| JavaScript | 2.31× | 17.1 | 8.25 | 6.06\* | 5.88\* | 20.7 | 7.78 | 48.7 | 18.7\* | 12.3 |
| AssemblyScript | 2.91× | 6.85 | 8.09 | 10.7 | 10.8 | 23.4 | 15.0 | 170\* | 13.7 | 14.5\* |
| Go | 2.96× | 22.9 | 8.86 | 7.04 | 6.07\* | 23.8 | 7.77 | 240\* | 19.6 | 11.6 |

最良の周回と 2 番目の周回の開き: 中央値 1.8%、最大 24.2%。\* は 5% を超えたもの。

誤差の目安: JavaScript は speed と size で同じ成果物を 2 回測っている。その差は中央値 5.0%、最大 12.6%。

### Bun (JavaScriptCore)

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rust | 1.26× | 6.61 | 8.26 | 5.82 | 3.06 | **14.5** | **3.68** | 46.7 | 6.23 | 3.27 |
| Zig | 1.28× | 6.53 | 7.98 | 6.18 | 3.52\* | 16.5 | 3.78 | **22.9** | 10.6 | 3.23 |
| C (clang) | 1.35× | 6.65 | 8.00 | 4.51 | **2.95\*** | 14.7 | 4.69 | 40.2 | 6.15 | 7.38 |
| Blood | 1.40× | 8.50 | **7.79\*** | 4.76 | 4.72\* | 15.6 | 4.71\* | 102 | **4.59** | **2.44** |
| Odin | 1.57× | **4.41** | 7.98 | 13.7 | 2.96 | 14.6\* | 4.74 | 107 | 10.5 | 3.24 |
| TinyGo | 1.72× | 9.63 | 8.15 | 4.78 | 3.57\* | 15.5 | 5.23 | 82.8\* | 20.2 | 4.54 |
| Swift (Embedded) | 1.86× | 9.23\* | 8.37 | 4.82 | 6.03 | 16.2 | 4.68 | 60.4 | 9.99 | 15.8 |
| Swift | 1.91× | 8.50 | 8.35 | 4.84 | 6.50 | 16.7 | 4.49 | 66.1\* | 9.95 | 18.7 |
| MoonBit (wasm-gc) | 2.10× | 7.71 | 7.96\* | **4.41\*** | 4.92 | 15.5 | 6.19\* | 72.5 | 23.4\* | 22.7 |
| MoonBit (wasm) | 2.25× | 8.27 | 8.48 | 5.59 | 4.31 | 17.2 | 7.60 | 98.3 | 22.0\* | 19.0 |
| Scala (Scala.js wasm) | 2.37× | 10.3 | 8.55 | 4.80 | 5.00 | 14.8\* | 6.05 | 78.3 | 32.5 | 30.1\* |
| JavaScript | 2.47× | 11.9 | 8.31 | 8.85 | 5.73 | 16.3 | 8.23 | 70.1 | 11.0\* | 39.9 |
| AssemblyScript | 2.74× | 8.34 | 8.35 | 9.65 | 9.00 | 22.6 | 15.5 | 160\* | 12.6 | 12.5\* |
| Go | 2.75× | 23.1 | 8.93 | 6.44 | 5.66 | 24.8 | 7.48\* | 205 | 17.4 | 11.1 |

最良の周回と 2 番目の周回の開き: 中央値 1.6%、最大 92.3%。\* は 5% を超えたもの。

誤差の目安: JavaScript は speed と size で同じ成果物を 2 回測っている。その差は中央値 1.1%、最大 7.8%。

### 計測できなかったもの

| 対象 | 課題 | プロファイル | エンジン | 理由 |
| --- | ---: | ---: | ---: | ---: |
| AssemblyScript | strings | size | Node (V8) | 30 秒で終わらない |
| AssemblyScript | strings | size | Bun (JavaScriptCore) | 30 秒で終わらない |

## バンドルサイズ

size プロファイル。動かすのに必要な JS のローダーを含む。

### 配布サイズ (brotli)

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| JavaScript | 1.02× | 73 B | **167 B** | **732 B** | **132 B** | 254 B | **853 B** | 198 B | **215 B** | **178 B** |
| MoonBit (wasm-gc) | 1.67× | **65 B** | 186 B | 785 B | 143 B | **252 B** | 901 B | **184 B** | 908 B | 3.0 kB |
| Zig | 2.41× | 87 B | 204 B | 841 B | 493 B | 626 B | 1.3 kB | 303 B | 1.4 kB | 1.7 kB |
| MoonBit (wasm) | 4.59× | 98 B | 215 B | 1.9 kB | 1.2 kB | 1.3 kB | 2.3 kB | 1.1 kB | 2.1 kB | 4.2 kB |
| AssemblyScript | 4.66× | 77 B | 185 B | 2.3 kB | 1.5 kB | 1.6 kB | 2.4 kB | 1.5 kB | 2.0 kB | 2.8 kB |
| C (clang) | 6.33× | 98 B | 206 B | 825 B | 2.6 kB | 2.7 kB | 3.3 kB | 2.4 kB | 2.9 kB | 9.7 kB |
| Rust | 8.67× | 98 B | 212 B | 772 B | 5.1 kB | 5.2 kB | 5.9 kB | 4.6 kB | 6.2 kB | 6.2 kB |
| Odin | 8.83× | 198 B | 310 B | 993 B | 3.8 kB | 4.0 kB | 4.7 kB | 4.0 kB | 5.7 kB | 5.3 kB |
| Blood | 10.48× | 975 B | 1.3 kB | 1.9 kB | 1.7 kB | 2.5 kB | 2.4 kB | 2.0 kB | 5.6 kB | 8.7 kB |
| Swift (Embedded) | 11.58× | 207 B | 328 B | 4.6 kB | 3.8 kB | 4.1 kB | 4.8 kB | 3.4 kB | 5.4 kB | 13.9 kB |
| Scala (Scala.js wasm) | 17.74× | 2.8 kB | 2.9 kB | 3.7 kB | 2.8 kB | 3.0 kB | 3.7 kB | 3.0 kB | 10.0 kB | 9.6 kB |
| TinyGo | 19.41× | 3.7 kB | 3.7 kB | 4.5 kB | 3.8 kB | 3.9 kB | 4.4 kB | 3.8 kB | 3.8 kB | 10.7 kB |
| Go | 1885.89× | 426 kB | 426 kB | 427 kB | 425 kB | 426 kB | 430 kB | 425 kB | 428 kB | 437 kB |
| Swift | 4017.00× | 909 kB | 909 kB | 913 kB | 912 kB | 913 kB | 909 kB | 910 kB | 912 kB | 913 kB |

### 展開後

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| JavaScript | 1.10× | 87 B | **258 B** | 1.5 kB | **178 B** | 381 B | 1.7 kB | 327 B | **300 B** | **243 B** |
| MoonBit (wasm-gc) | 1.85× | **69 B** | 273 B | 1.4 kB | 208 B | **379 B** | **1.5 kB** | **265 B** | 1.9 kB | 6.8 kB |
| Zig | 2.62× | 97 B | 267 B | 1.2 kB | 801 B | 1.0 kB | 1.9 kB | 460 B | 2.6 kB | 4.1 kB |
| MoonBit (wasm) | 5.82× | 100 B | 294 B | 3.6 kB | 2.4 kB | 2.6 kB | 4.8 kB | 2.2 kB | 4.5 kB | 10.0 kB |
| AssemblyScript | 6.12× | 83 B | 264 B | 5.0 kB | 3.2 kB | 3.5 kB | 4.9 kB | 3.1 kB | 4.4 kB | 6.2 kB |
| C (clang) | 9.32× | 97 B | 268 B | **1.2 kB** | 7.6 kB | 7.8 kB | 8.6 kB | 6.4 kB | 8.2 kB | 26.2 kB |
| Rust | 12.15× | 97 B | 284 B | 1.2 kB | 13.2 kB | 13.3 kB | 14.4 kB | 11.9 kB | 15.1 kB | 15.8 kB |
| Odin | 12.38× | 268 B | 431 B | 1.4 kB | 9.3 kB | 9.6 kB | 10.9 kB | 9.5 kB | 13.4 kB | 13.6 kB |
| Blood | 13.93× | 1.7 kB | 2.2 kB | 3.4 kB | 3.2 kB | 4.8 kB | 4.1 kB | 3.8 kB | 12.2 kB | 21.3 kB |
| Swift (Embedded) | 18.85× | 260 B | 464 B | 12.5 kB | 11.2 kB | 11.7 kB | 12.8 kB | 9.7 kB | 14.2 kB | 35.4 kB |
| TinyGo | 29.68× | 8.1 kB | 8.2 kB | 9.5 kB | 8.3 kB | 8.5 kB | 9.2 kB | 8.5 kB | 8.5 kB | 25.1 kB |
| Scala (Scala.js wasm) | 39.35× | 9.1 kB | 9.3 kB | 11.3 kB | 9.2 kB | 9.6 kB | 11.0 kB | 9.5 kB | 32.7 kB | 32.5 kB |
| Go | 5473.50× | 1.77 MB | 1.77 MB | 1.78 MB | 1.77 MB | 1.77 MB | 1.80 MB | 1.78 MB | 1.78 MB | 1.83 MB |
| Swift | 10337.90× | 3.37 MB | 3.37 MB | 3.37 MB | 3.36 MB | 3.36 MB | 3.36 MB | 3.37 MB | 3.36 MB | 3.37 MB |

### 9 課題の合計で見た最適化の効き

「直後」はコンパイラーの出力そのまま。

|  | speed 直後 | speed wasm-opt 後 | size 直後 | size wasm-opt 後 | size gzip | size brotli |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| JavaScript | 5.0 kB | 5.0 kB | 5.0 kB | 5.0 kB | 3.2 kB | 2.8 kB |
| C (clang) | 82.1 kB | 68.8 kB | 79.7 kB | 66.4 kB | 28.9 kB | 24.7 kB |
| Rust | 108 kB | 98.0 kB | 95.1 kB | 85.3 kB | 39.8 kB | 34.2 kB |
| Zig | 20.3 kB | 16.8 kB | 14.5 kB | 12.4 kB | 7.4 kB | 7.0 kB |
| Odin | 107 kB | 73.9 kB | 104 kB | 68.6 kB | 33.2 kB | 28.9 kB |
| Blood | 90.6 kB | 66.5 kB | 80.4 kB | 56.7 kB | 29.8 kB | 27.1 kB |
| Swift | 50.12 MB | 30.97 MB | 50.11 MB | 30.32 MB | 11.82 MB | 8.20 MB |
| Swift (Embedded) | 145 kB | 112 kB | 142 kB | 108 kB | 48.2 kB | 40.5 kB |
| Go | 16.94 MB | 16.11 MB | 16.94 MB | 16.05 MB | 4.99 MB | 3.85 MB |
| TinyGo | 138 kB | 132 kB | 103 kB | 93.8 kB | 47.3 kB | 42.3 kB |
| AssemblyScript | 38.0 kB | 37.9 kB | 30.7 kB | 30.5 kB | 15.4 kB | 14.4 kB |
| MoonBit (wasm-gc) | 18.2 kB | 13.1 kB | 18.2 kB | 12.7 kB | 7.0 kB | 6.5 kB |
| MoonBit (wasm) | 35.4 kB | 32.5 kB | 35.4 kB | 30.5 kB | 15.8 kB | 14.4 kB |
| Scala (Scala.js wasm) | 312 kB | 132 kB | 312 kB | 134 kB | 46.7 kB | 41.6 kB |

### size プロファイルの速度

speed プロファイルを 1 とした時間の比 (幾何平均)。計測できなかった課題は除く。Go・MoonBit・Scala・JavaScript は wasm-opt だけが違う。

|  | Node (V8) | Bun (JavaScriptCore) |
| --- | ---: | ---: |
| JavaScript | 0.98× | 0.99× |
| C (clang) | 1.06× | 1.01× |
| Rust | 1.09× | 1.03× |
| Zig | 1.14× | 1.07× |
| Odin | 1.03× | 1.10× |
| Blood | 1.11× | 1.06× |
| Swift | 1.02× | 1.05× |
| Swift (Embedded) | 0.99× | 1.03× |
| Go | 0.99× | 1.01× |
| TinyGo | 1.09× | 1.04× |
| AssemblyScript | 1.02× | 1.05× |
| MoonBit (wasm-gc) | 1.03× | 1.01× |
| MoonBit (wasm) | 1.04× | 1.03× |
| Scala (Scala.js wasm) | 1.05× | 1.05× |

## 起動

ファイルを読んでから `run` を呼べるまでの時間と、最初の 1 回の時間 (ms)。speed プロファイル、課題をまたいだ中央値。

|  | Node (V8) 起動 | 初回 ÷ 暖機後 | Bun (JavaScriptCore) 起動 | 初回 ÷ 暖機後 |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 0.58 | 1.4× | 1.10 | 1.5× |
| C (clang) | 1.43 | 1.5× | 1.27 | 1.3× |
| Rust | 1.55 | 1.5× | 1.37 | 1.2× |
| Zig | 1.42 | 1.4× | 1.22 | 1.2× |
| Odin | 1.53 | 1.4× | 1.29 | 1.3× |
| Blood | 1.58 | 1.6× | 1.27 | 1.7× |
| Swift | 13.2 | 1.9× | 26.6 | 1.4× |
| Swift (Embedded) | 1.63 | 1.5× | 1.42 | 1.5× |
| Go | 15.6 | 1.3× | 17.1 | 1.2× |
| TinyGo | 1.79 | 1.4× | 1.56 | 1.4× |
| AssemblyScript | 1.48 | 1.3× | 1.27 | 1.3× |
| MoonBit (wasm-gc) | 1.34 | 1.7× | 1.14 | 1.1× |
| MoonBit (wasm) | 1.57 | 1.4× | 1.25 | 1.4× |
| Scala (Scala.js wasm) | 3.09 | 2.0× | 3.43 | 1.3× |

## メモリーとホストへの依存

線形メモリーは計測後の大きさ。wasm GC と JavaScript のヒープはエンジンが持つため出さない。import はホストが用意する関数や定数の数 (課題のうち最大)。

|  | fib | sieve | binarytrees | hashmap | strings | import |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| JavaScript | — | — | — | — | — | 0 |
| C (clang) | 65.5 kB | 2.10 MB | 1.18 MB | 2.23 MB | 2.16 MB | 0 |
| Rust | 1.05 MB | 3.15 MB | 2.23 MB | 3.80 MB | 3.34 MB | 0 |
| Zig | 1.05 MB | 3.21 MB | 2.16 MB | 5.83 MB | 3.74 MB | 0 |
| Odin | 1.05 MB | 3.21 MB | 2.36 MB | 4.59 MB | 3.34 MB | 0 |
| Blood | 1.11 MB | 3.08 MB | 6.36 MB | 3.34 MB | 4.78 MB | 0 |
| Swift | 1.31 MB | 3.34 MB | 3.41 MB | 3.47 MB | 10.35 MB | 14 |
| Swift (Embedded) | 197 kB | 2.16 MB | 2.29 MB | 2.29 MB | 9.63 MB | 1 |
| Go | 2.42 MB | 7.34 MB | 8.13 MB | 7.34 MB | 8.91 MB | 10 |
| TinyGo | 131 kB | 4.19 MB | 8.39 MB | 4.19 MB | 4.19 MB | 1 |
| AssemblyScript | 0 B | 2.16 MB | 8.39 MB | 4.19 MB | 16.78 MB | 0 |
| MoonBit (wasm-gc) | — | — | — | — | — | 0 |
| MoonBit (wasm) | 65.5 kB | 2.16 MB | 4.19 MB | 8.39 MB | 8.39 MB | 0 |
| Scala (Scala.js wasm) | — | — | — | — | — | 147 |

## ツールの版

| ツール | 版 |
| --- | ---: |
| esbuild | 0.28.2 |
| clang | clang version 23.1.6-wasi-sdk |
| rustc | rustc 1.97.0 (2d8144b78 2026-07-07) |
| zig | 0.17.1 |
| odin | dev-2026-12-nightly:709b1cf |
| wasmLd | LLD 23.1.6 |
| blood | blood 0.0.22 (#22a8a91f, store vintage #97d9c993) |
| swiftc | Swift version 6.4.4 (swift-6.4.4-RELEASE) |
| go | go version go1.27.5 linux/amd64 |
| tinygo | tinygo version 0.45.0 linux/amd64 (using go version go1.27.5 and LLVM version 22.1.4) |
| asc | Version 0.28.21 |
| moon | moon 0.1.20261218 (6ec65ea 2026-12-18) |
| scalaCli | Scala CLI version: 1.20.0 |
| wasmOpt | wasm-opt version 133 (version_133) |
