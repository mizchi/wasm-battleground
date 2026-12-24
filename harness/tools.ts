// 外部ツールの場所と版。環境変数、.toolchains/、PATH の順に探す。
import { execFileSync } from "node:child_process";
import { accessSync, constants, existsSync } from "node:fs";
import { delimiter, join, resolve } from "node:path";

export const root = resolve(import.meta.dirname, "..");
const toolchains = join(root, ".toolchains");
export const swiftSdk = join(
  toolchains,
  "swift-wasm-sdk/swift-6.4.4-RELEASE_wasm.artifactbundle/swift-6.4.4-RELEASE_wasm/wasm32-unknown-wasip1",
);

interface Tool {
  /** 場所を上書きする環境変数 */
  env: string;
  /** .toolchains/ または node_modules/ からの相対パス */
  local?: string;
  /** PATH で探す名前 */
  command?: string;
  version: string[];
}

const definitions = {
  clang: { env: "WASI_CLANG", local: ".toolchains/wasi-sdk/bin/clang", version: ["--version"] },
  wasmLd: { env: "WASM_LD", local: ".toolchains/wasi-sdk/bin/wasm-ld", version: ["--version"] },
  rustc: { env: "RUSTC", command: "rustc", version: ["--version"] },
  zig: { env: "ZIG", local: ".toolchains/zig/zig", command: "zig", version: ["version"] },
  go: { env: "GO", command: "go", version: ["version"] },
  tinygo: { env: "TINYGO", local: ".toolchains/tinygo/bin/tinygo", command: "tinygo", version: ["version"] },
  odin: { env: "ODIN", local: ".toolchains/odin/odin", command: "odin", version: ["version"] },
  asc: { env: "ASC", local: "node_modules/.bin/asc", version: ["--version"] },
  moon: { env: "MOON", command: "moon", version: ["version"] },
  blood: { env: "BLOOD", local: ".toolchains/blood/blood", command: "blood", version: ["--version"] },
  swiftc: { env: "SWIFTC", local: ".toolchains/swift/usr/bin/swiftc", command: "swiftc", version: ["--version"] },
  scalaCli: { env: "SCALA_CLI", local: ".toolchains/scala-cli/scala-cli", command: "scala-cli", version: ["version"] },
  esbuild: { env: "ESBUILD", local: "node_modules/.bin/esbuild", version: ["--version"] },
  wasmOpt: { env: "WASM_OPT", local: ".toolchains/binaryen/bin/wasm-opt", command: "wasm-opt", version: ["--version"] },
  bun: { env: "BUN", command: "bun", version: ["--version"] },
} satisfies Record<string, Tool>;

export type ToolName = keyof typeof definitions;

function onPath(command: string): string | undefined {
  for (const dir of (process.env.PATH ?? "").split(delimiter)) {
    const file = join(dir, command);
    try {
      accessSync(file, constants.X_OK);
      return file;
    } catch {}
  }
}

export function findTool(name: ToolName): string | undefined {
  const tool: Tool = definitions[name];
  const override = process.env[tool.env];
  if (override) return override;
  if (tool.local && existsSync(join(root, tool.local))) return join(root, tool.local);
  return tool.command && onPath(tool.command);
}

export function requireTool(name: ToolName): string {
  const path = findTool(name);
  if (!path) throw new Error(`${name} が見つかりません (環境変数 ${definitions[name].env} でも指定できます)`);
  return path;
}

export function toolVersion(name: ToolName): string {
  const out = execFileSync(requireTool(name), definitions[name].version, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const lines = out.split("\n").map((line) => line.trim()).filter(Boolean);
  // 前置きの行を出すツールがあるため、数字を含む最初の行を採る
  const line = lines.find((line) => /\d+\.\d+|dev-\d/.test(line)) ?? lines[0] ?? "不明";
  // 手元のパスとコミットの URL は結果に残さない
  return line.replace(/^\/\S+ version /, "").replace(/ \(https:.*\)$/, "");
}
