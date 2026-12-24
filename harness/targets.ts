// 比較対象の一覧。言語を足すときは、ここに 1 項目と impls/<言語>/ を加える。
import { delimiter, dirname, join } from "node:path";
import { requireTool, root, swiftSdk, type ToolName } from "./tools.ts";

export type Profile = "speed" | "size";

export interface Command {
  file: string;
  args: string[];
  cwd?: string;
  env?: Record<string, string | undefined>;
}

export interface BuildInput {
  task: string;
  profile: Profile;
  /** 出力先。kind が module なら空のディレクトリ、wasm ならファイル名 */
  out: string;
  /** 対象ごとのキャッシュ置き場 */
  cache: string;
}

export interface Target {
  id: string;
  label: string;
  /** wasm: run を書き出す単体の wasm。module: main.js が run を書き出す ES モジュール */
  kind: "wasm" | "module";
  tools: ToolName[];
  /** wasm GC を使う (wasm-opt に渡す機能が変わる) */
  gc?: boolean;
  /** コンパイラーに速度優先とサイズ優先の区別がない */
  singleProfile?: boolean;
  /** ツールのほかに必要なファイル */
  files?: string[];
  /** 既定の安全性とメモリー管理 */
  notes: string;
  build(input: BuildInput): Command;
}

const impl = (...path: string[]) => join(root, "impls", ...path);
const bySpeed = <T>(profile: Profile, speed: T, size: T) => (profile === "speed" ? speed : size);

function rust({ task, profile, out }: BuildInput): Command {
  return {
    file: requireTool("rustc"),
    args: [
      "--edition=2024", "--target=wasm32-unknown-unknown", "--crate-type=cdylib", "--crate-name=kernel",
      "-C", `opt-level=${bySpeed(profile, "3", "z")}`,
      "-C", "lto=fat", "-C", "codegen-units=1", "-C", "panic=abort", "-C", "strip=symbols", "-C", "target-feature=+simd128",
      impl("rust", `${task}.rs`), "-o", out,
    ],
  };
}

function swift(embedded: boolean) {
  const lib = join(swiftSdk, "swift.xctoolchain/usr/lib");
  return ({ task, profile, out }: BuildInput): Command => ({
    file: requireTool("swiftc"),
    args: [
      "-target", "wasm32-unknown-wasip1", "-sdk", join(swiftSdk, "WASI.sdk"),
      "-resource-dir", join(lib, embedded ? "swift" : "swift_static"),
      "-static-stdlib", "-wmo", "-parse-as-library", "-module-name", "kernel",
      bySpeed(profile, "-O", "-Osize"),
      ...["-mexec-model=reactor", "--no-wasm-opt", "-resource-dir", join(lib, "clang")].flatMap((arg) => ["-Xclang-linker", arg]),
      "-Xlinker", "--strip-all",
      ...(embedded ? ["-enable-experimental-feature", "Embedded", "-Xlinker", "-lc++", "-Xlinker", "-lswift_Concurrency"] : []),
      impl("swift", `${task}.swift`), "-o", out,
    ],
  });
}

function moonbit(backend: "wasm-gc" | "wasm") {
  return ({ task, cache }: BuildInput): Command => ({
    file: requireTool("moon"),
    args: ["build", task, "--release", "--strip", "--target", backend, "--target-dir", cache],
    cwd: impl("moonbit"),
  });
}

/** moon は出力先のファイル名を選べないため、ビルド後にここから写す */
export const moonbitOutput = (target: Target, { task, cache }: BuildInput): string | undefined =>
  target.id.startsWith("moonbit")
    ? join(cache, target.gc ? "wasm-gc" : "wasm", "release/build", task, `${task}.wasm`)
    : undefined;

export const targets: Target[] = [
  {
    id: "js", label: "JavaScript", kind: "module", tools: ["esbuild"], singleProfile: true,
    notes: "基準。エンジンの GC、範囲外は undefined",
    build: ({ task, out }) => ({
      file: requireTool("esbuild"),
      args: [impl("js", `${task}.js`), "--minify", "--format=esm", `--outfile=${join(out, "main.js")}`, "--log-level=warning"],
    }),
  },
  {
    id: "c", label: "C (clang)", kind: "wasm", tools: ["clang"],
    notes: "検査なし、malloc (dlmalloc)",
    build: ({ task, profile, out }) => ({
      file: requireTool("clang"),
      args: [
        "--target=wasm32-wasip1", "-mexec-model=reactor", bySpeed(profile, "-O3", "-Oz"), "-msimd128", "--no-wasm-opt",
        "-nostartfiles", "-Wl,--no-entry", "-Wl,--strip-all", impl("c", `${task}.c`), "-o", out,
      ],
    }),
  },
  {
    id: "rust", label: "Rust", kind: "wasm", tools: ["rustc"],
    notes: "範囲検査あり、桁あふれは折り返し、所有権",
    build: rust,
  },
  {
    id: "zig", label: "Zig", kind: "wasm", tools: ["zig"],
    notes: "ReleaseFast / ReleaseSmall は検査なし、アロケーターを明示",
    build: ({ task, profile, out, cache }) => ({
      file: requireTool("zig"),
      args: [
        "build-exe", impl("zig", `${task}.zig`), "-target", "wasm32-freestanding",
        "-mcpu=mvp+simd128+bulk_memory+sign_ext+nontrapping_fptoint+mutable_globals+multivalue+reference_types",
        "-O", bySpeed(profile, "ReleaseFast", "ReleaseSmall"),
        "-fstrip", "-fno-entry", "--export=run", `-femit-bin=${out}`, "--cache-dir", cache,
      ],
    }),
  },
  {
    id: "odin", label: "Odin", kind: "wasm", tools: ["odin", "wasmLd"],
    notes: "範囲検査あり、桁あふれは折り返し、アロケーターを明示",
    build: ({ task, profile, out }) => ({
      file: requireTool("odin"),
      args: [
        "build", impl("odin", task), "-target:freestanding_wasm32", "-no-entry-point", `-o:${profile}`,
        "-target-features:simd128,bulk-memory,sign-ext,nontrapping-fptoint,mutable-globals", `-out:${out}`,
      ],
      env: { PATH: [dirname(requireTool("wasmLd")), process.env.PATH].join(delimiter) },
    }),
  },
  {
    id: "blood", label: "Blood", kind: "wasm", tools: ["blood", "clang", "wasmLd"],
    notes: "範囲検査あり、桁あふれは trap、所有権",
    build: ({ task, profile, out }) => ({
      file: requireTool("blood"),
      args: [
        "build", `battleground.${task}.run`, "--emit", "cdylib", "--target", "wasm32-unknown-unknown",
        "--release", "--opt", bySpeed(profile, "3", "z"), "-o", out,
      ],
      cwd: impl("blood"),
      env: { BLOOD_CC: requireTool("clang"), BLOOD_WASM_LD: requireTool("wasmLd") },
    }),
  },
  {
    id: "swift", label: "Swift", kind: "wasm", tools: ["swiftc"], files: [swiftSdk],
    notes: "範囲検査あり、桁あふれは trap、参照カウント",
    build: swift(false),
  },
  {
    id: "swift-embedded", label: "Swift (Embedded)", kind: "wasm", tools: ["swiftc"], files: [swiftSdk],
    notes: "Swift と同じ。実行時の型情報を持たない部分集合",
    build: swift(true),
  },
  {
    id: "go", label: "Go", kind: "wasm", tools: ["go"], singleProfile: true,
    notes: "範囲検査あり、桁あふれは折り返し、GC をバイナリーに内蔵",
    build: ({ task, out }) => ({
      file: requireTool("go"),
      args: ["build", "-buildmode=c-shared", "-ldflags=-s -w", "-trimpath", "-o", out, `./${task}`],
      cwd: impl("go"),
      env: { GOOS: "wasip1", GOARCH: "wasm" },
    }),
  },
  {
    id: "tinygo", label: "TinyGo", kind: "wasm", tools: ["tinygo", "go"],
    notes: "Go と同じソース。範囲検査あり、GC を内蔵",
    build: ({ task, profile, out }) => ({
      file: requireTool("tinygo"),
      args: [
        "build", "-target=wasip1", "-buildmode=c-shared", `-opt=${bySpeed(profile, "2", "z")}`,
        "-no-debug", "-panic=trap", "-scheduler=none", "-o", out, `./${task}`,
      ],
      cwd: impl("go"),
      env: { PATH: [dirname(requireTool("tinygo")), process.env.PATH].join(delimiter) },
    }),
  },
  {
    id: "assemblyscript", label: "AssemblyScript", kind: "wasm", tools: ["asc"],
    notes: "範囲検査あり、桁あふれは折り返し、GC を内蔵",
    build: ({ task, profile, out }) => ({
      file: requireTool("asc"),
      args: [impl("assemblyscript", `${task}.ts`), bySpeed(profile, "-O3", "-Oz"), "--enable", "simd", "--use", "abort=", "-o", out],
    }),
  },
  {
    id: "moonbit-gc", label: "MoonBit (wasm-gc)", kind: "wasm", tools: ["moon"], gc: true, singleProfile: true,
    notes: "範囲検査あり、桁あふれは折り返し、エンジンの GC",
    build: moonbit("wasm-gc"),
  },
  {
    id: "moonbit", label: "MoonBit (wasm)", kind: "wasm", tools: ["moon"], singleProfile: true,
    notes: "範囲検査あり、桁あふれは折り返し、参照カウント",
    build: moonbit("wasm"),
  },
  {
    id: "scala", label: "Scala (Scala.js wasm)", kind: "module", tools: ["scalaCli"], gc: true, singleProfile: true,
    notes: "範囲外は wasm の trap 任せ、桁あふれは折り返し、エンジンの GC。JS のローダーが必要",
    build: ({ task, out, cache }) => ({
      file: requireTool("scalaCli"),
      args: [
        "--power", "package", impl("scala", `${task}.scala`), "--js", "--js-emit-wasm", "--js-mode", "full",
        "--js-module-kind", "es", "--scala", "3.10.1", "--js-version", "1.23.0", "--server=false", "--workspace", join(cache, task), "-f", "-o", out,
      ],
      // scala-cli はネイティブ実行ファイルで JAVA_TOOL_OPTIONS を読まない。プロキシーの設定などを引き継ぐ
      env: { JAVA_OPTS: process.env.JAVA_OPTS ?? process.env.JAVA_TOOL_OPTIONS },
    }),
  },
];
