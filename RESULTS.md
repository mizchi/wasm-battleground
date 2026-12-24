# 計測結果

`node harness/cli.ts report` が生成する。手で編集しない。方法と読み方は [README](README.md) にある。

- 日時: 2026-12-24
- 機械: Intel(R) Xeon(R) Processor @ 2.30GHz、4 コア、16 GiB、linux x64 6.18.44-fc-v5705
- エンジン: Node v24.24.0 (V8 13.6.233.17-node.66)、Bun 1.4.5 (JavaScriptCore)
- 設定: 3 周、暖機と計測は各 250 ms 以上、wasm-opt あり

## 速度

speed プロファイル、暖機後の 1 回あたりの時間 (ms)。各周回の中央値のうち、最良のもの。幾何平均は、課題ごとの最速を 1 とした比の平均。

### Node (V8)

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zig | 1.16× | 3.93\* | 7.95 | **3.84** | 3.66 | 15.6 | **3.88\*** | **28.9** | 10.8\* | 2.47\* |
| Rust | 1.18× | 3.94\* | 7.98 | 3.84\* | 3.13\* | 15.3 | 4.04\* | 41.3 | 6.34\* | 3.67 |
| C (clang) | 1.28× | 3.94 | 8.02\* | 4.81\* | **2.98** | **15.1** | 4.16 | 33.4 | 6.11\* | 7.99 |
| Blood | 1.39× | 7.60\* | 8.09\* | 5.02 | 4.42\* | 15.6\* | 4.04 | 112\* | **4.38** | **2.40** |
| Odin | 1.45× | **3.24** | 8.27\* | 4.63 | 3.19\* | 15.6\* | 4.99 | 114 | 10.5\* | 4.04\* |
| TinyGo | 1.70× | 6.81 | 8.13\* | 5.26\* | 3.67\* | 15.2\* | 4.42 | 78.8 | 21.7 | 5.02 |
| MoonBit (wasm-gc) | 1.72× | 6.82 | 8.21 | 4.88 | 4.53\* | 15.7\* | 5.37 | 29.2\* | 16.8\* | 13.6\* |
| Scala (Scala.js wasm) | 1.86× | 8.73 | 8.60 | 4.98\* | 4.14\* | 16.4 | 5.41 | 37.4 | 24.4\* | 11.3\* |
| Swift | 1.99× | 7.65 | 8.26 | 5.10 | 5.76\* | 16.1 | 4.67 | 81.7\* | 10.7 | 20.7\* |
| Swift (Embedded) | 2.01× | 9.55\* | 8.25 | 6.29\* | 5.78 | 15.9 | 4.67 | 76.1 | 10.4 | 16.6 |
| MoonBit (wasm) | 2.22× | 6.80 | **7.86** | 5.71 | 4.06 | 17.5\* | 6.74 | 104\* | 23.0\* | 19.5 |
| JavaScript | 2.25× | 17.3 | 8.25\* | 6.00\* | 5.94\* | 20.6 | 7.65 | 46.7\* | 17.7\* | 11.6 |
| Go | 2.89× | 23.0\* | 8.66 | 7.19\* | 6.35\* | 23.8 | 7.67\* | 208\* | 18.6\* | 11.5 |
| AssemblyScript | 2.92× | 6.85 | 8.08 | 10.7\* | 10.9\* | 22.8\* | 15.1 | 166\* | 14.3\* | 15.3\* |

最良の周回と 2 番目の周回の開き: 中央値 4.6%、最大 101.6%。\* は 5% を超えたもの。

誤差の目安: JavaScript は speed と size で同じ成果物を 2 回測っている。その差は中央値 0.9%、最大 11.7%。

### Bun (JavaScriptCore)

|  | 幾何平均 | fib | mandelbrot | nbody | sieve | sort | sha256 | binarytrees | hashmap | strings |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Zig | 1.26× | 6.60 | **7.95\*** | 5.98\* | 3.52\* | 16.4 | 3.80\* | **23.6\*** | 10.7\* | 2.91 |
| Rust | 1.28× | 6.61 | 8.41 | 5.87\* | 3.08\* | 15.2 | **3.70** | 48.3\* | 6.24 | 3.49\* |
| C (clang) | 1.37× | 6.66 | 7.95\* | 4.64 | **2.83** | **14.7** | 5.83\* | 39.9\* | 6.26 | 7.19 |
| Blood | 1.39× | 8.49\* | 8.22\* | 4.89 | 4.53 | 15.7\* | 4.62\* | 101 | **4.56** | **2.40** |
| Odin | 1.62× | **4.40** | 7.97\* | 13.6 | 3.02 | 18.5 | 4.87\* | 113\* | 10.3 | 3.30 |
| TinyGo | 1.70× | 9.73 | 8.14 | 4.79\* | 3.55\* | 15.7 | 5.19 | 79.7\* | 19.9\* | 4.43 |
| Swift (Embedded) | 1.86× | 9.14 | 8.49 | 4.81 | 6.07 | 16.2 | 4.72 | 61.3\* | 10.3 | 16.0\* |
| Swift | 1.92× | 8.51 | 8.43 | 4.85\* | 6.38\* | 16.5 | 4.57 | 68.6 | 10.3\* | 18.9\* |
| MoonBit (wasm-gc) | 2.18× | 7.69 | 8.37 | **4.61** | 4.84\* | 14.8 | 9.18\* | 72.9 | 21.4\* | 23.2 |
| MoonBit (wasm) | 2.23× | 8.42 | 8.36 | 5.68 | 4.07\* | 17.4\* | 7.45 | 100.0 | 21.8\* | 19.2\* |
| Scala (Scala.js wasm) | 2.44× | 10.3 | 8.54 | 4.72\* | 5.12\* | 15.1\* | 6.86 | 76.6\* | 34.3 | 33.6\* |
| JavaScript | 2.44× | 11.9\* | 9.07\* | 8.96 | 5.91 | 16.9 | 8.49 | 66.6 | 11.1\* | 33.0\* |
| Go | 2.71× | 23.5\* | 9.09\* | 6.49 | 5.91\* | 25.7\* | 7.35\* | 194\* | 16.6\* | 10.2\* |
| AssemblyScript | 2.74× | 8.31 | 8.36\* | 9.43 | 9.52\* | 21.9 | 15.7\* | 153 | 12.6\* | 13.5\* |

最良の周回と 2 番目の周回の開き: 中央値 4.2%、最大 120.5%。\* は 5% を超えたもの。

誤差の目安: JavaScript は speed と size で同じ成果物を 2 回測っている。その差は中央値 4.1%、最大 7.5%。

### 計測できなかったもの

| 対象 | 課題 | プロファイル | エンジン | 理由 |
| --- | ---: | ---: | ---: | ---: |
| AssemblyScript | strings | size | Node (V8) | Command failed: /opt/node24/bin/node /home/user/wasm-battleground/harness/runner.mjs {"entry":"/home/user/wasm-battleground/dist/size/assemblyscript/strings/kernel.wasm","calls":[[100000,-1236459973]],"warmupMs":250,"sampleMs":250} |
| AssemblyScript | strings | size | Bun (JavaScriptCore) | Command failed: /root/.bun/bin/bun /home/user/wasm-battleground/harness/runner.mjs {"entry":"/home/user/wasm-battleground/dist/size/assemblyscript/strings/kernel.wasm","calls":[[100000,-1236459973]],"warmupMs":250,"sampleMs":250} |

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
| JavaScript | 1.00× | 0.98× |
| C (clang) | 1.06× | 1.00× |
| Rust | 1.10× | 1.00× |
| Zig | 1.17× | 1.09× |
| Odin | 1.03× | 1.06× |
| Blood | 1.13× | 1.08× |
| Swift | 1.05× | 1.05× |
| Swift (Embedded) | 0.98× | 1.02× |
| Go | 1.05× | 1.03× |
| TinyGo | 1.09× | 1.07× |
| AssemblyScript | 1.00× | 1.05× |
| MoonBit (wasm-gc) | 0.99× | 0.96× |
| MoonBit (wasm) | 1.06× | 1.05× |
| Scala (Scala.js wasm) | 1.01× | 1.04× |

## 起動

ファイルを読んでから `run` を呼べるまでの時間と、最初の 1 回の時間 (ms)。speed プロファイル、課題をまたいだ中央値。

|  | Node (V8) 起動 | 初回 ÷ 暖機後 | Bun (JavaScriptCore) 起動 | 初回 ÷ 暖機後 |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 0.56 | 1.3× | 1.13 | 1.5× |
| C (clang) | 1.44 | 1.5× | 1.32 | 1.3× |
| Rust | 1.65 | 1.5× | 1.34 | 1.3× |
| Zig | 1.33 | 1.4× | 1.15 | 1.3× |
| Odin | 1.50 | 1.4× | 1.25 | 1.2× |
| Blood | 1.45 | 1.6× | 1.26 | 1.7× |
| Swift | 13.2 | 2.0× | 25.4 | 1.4× |
| Swift (Embedded) | 1.61 | 1.5× | 1.48 | 1.5× |
| Go | 16.2 | 1.4× | 16.2 | 1.2× |
| TinyGo | 1.87 | 1.4× | 1.53 | 1.4× |
| AssemblyScript | 1.49 | 1.3× | 1.24 | 1.4× |
| MoonBit (wasm-gc) | 1.37 | 1.7× | 1.07 | 1.1× |
| MoonBit (wasm) | 1.56 | 1.5× | 1.20 | 1.3× |
| Scala (Scala.js wasm) | 3.14 | 1.9× | 3.75 | 1.3× |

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
| Go | 2.42 MB | 7.34 MB | 8.91 MB | 7.34 MB | 8.91 MB | 10 |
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
