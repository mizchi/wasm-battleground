#!/usr/bin/env bash
# 計測に使うツールチェーンを .toolchains/ に入れる。版と SHA-256 はここで固定する。
# 使い方: scripts/setup.sh [NAME...]   (省略時は全部)
set -euo pipefail
cd "$(dirname "$0")/.."

case "$(uname -sm)" in
  "Linux x86_64") host=linux-x64 ;;
  "Linux aarch64") host=linux-arm64 ;;
  "Darwin arm64") host=macos-arm64 ;;
  *) echo "未対応の環境です: $(uname -sm)" >&2; exit 1 ;;
esac

gh=https://github.com
swift=https://download.swift.org/swift-6.4.4-release
# 名前 版 環境 sha256 strip URL
table="
blood 0.0.22 linux-x64 f2189452575967f00d754e8a9c67dc6a915f9d8e8110b65514dcf52547e20b7b 0 $gh/anomalyco/blood/releases/download/v0.0.22/blood-0.0.22-linux-x86_64.tar.gz
blood 0.0.22 linux-arm64 2a40114ff137097ea3910351f8859762712af567d5d4387ccf92ed15071da468 0 $gh/anomalyco/blood/releases/download/v0.0.22/blood-0.0.22-linux-arm64.tar.gz
blood 0.0.22 macos-arm64 c25990eff1787df0a1be04a66173f5f46c32d0c9c90766ec3b28a70d6f17d5c4 0 $gh/anomalyco/blood/releases/download/v0.0.22/blood-0.0.22-macos-arm64.tar.gz
wasi-sdk 35.0 linux-x64 92848e3c1e3ba924d88489232ab916af7e7ff143ae9dd5f0e437ee0ba4e88d72 1 $gh/WebAssembly/wasi-sdk/releases/download/wasi-sdk-35/wasi-sdk-35.0-x86_64-linux.tar.gz
wasi-sdk 35.0 linux-arm64 9f80f1cf1a9fcbcd205a9ac1f0a73b3e979b1f21a91838969429a4fd6401c76d 1 $gh/WebAssembly/wasi-sdk/releases/download/wasi-sdk-35/wasi-sdk-35.0-arm64-linux.tar.gz
wasi-sdk 35.0 macos-arm64 257b6c4cf1fa06006418c59e7c53a5ccf7d7020a8f18698ddef5550c17db3109 1 $gh/WebAssembly/wasi-sdk/releases/download/wasi-sdk-35/wasi-sdk-35.0-arm64-macos.tar.gz
binaryen 133 linux-x64 2dc9c7813f5375db93d96ead4b78222fcc3e2677bbb832297af4797782a37489 1 $gh/WebAssembly/binaryen/releases/download/version_133/binaryen-version_133-x86_64-linux.tar.gz
binaryen 133 linux-arm64 89c07ea56faf38d0fbecf36ca8ec0721756716185f265b568e133d427f299bf8 1 $gh/WebAssembly/binaryen/releases/download/version_133/binaryen-version_133-aarch64-linux.tar.gz
binaryen 133 macos-arm64 ad66da82ac13f163e424b1643f16c6dfcccc98b5966296b43e52d3cab04f84a8 1 $gh/WebAssembly/binaryen/releases/download/version_133/binaryen-version_133-arm64-macos.tar.gz
zig 0.17.1 linux-x64 3581863e3cbcfd0fce0efc682ce7e9e93da96668a977791d356a26d2a7e9b17a 1 https://ziglang.org/download/0.17.1/zig-x86_64-linux-0.17.1.tar.xz
zig 0.17.1 linux-arm64 a1546d5646eb184437918d6635ca6b762a0e889eac09cef720ee7a1ed3fe7795 1 https://ziglang.org/download/0.17.1/zig-aarch64-linux-0.17.1.tar.xz
zig 0.17.1 macos-arm64 75f1bc7a1e9852f17ec9a0c1895f767c4ec56d46bc8a834920eece1d0359dd8d 1 https://ziglang.org/download/0.17.1/zig-aarch64-macos-0.17.1.tar.xz
tinygo 0.45.0 linux-x64 a8557e525b8b125b02ca52b6ece5ec3bd9bda8e6d9a04321a3b3a9c5c82bc8a8 1 $gh/tinygo-org/tinygo/releases/download/v0.45.0/tinygo0.45.0.linux-amd64.tar.gz
tinygo 0.45.0 linux-arm64 20884c786bd891a6dc7f195d9fd71ddf2a9554039a039d9d5b986667cfb81576 1 $gh/tinygo-org/tinygo/releases/download/v0.45.0/tinygo0.45.0.linux-arm64.tar.gz
tinygo 0.45.0 macos-arm64 3feb25a3f5c0a9f95351724bd587611ff80fba29a6e26100d777ff8fe5c513a7 1 $gh/tinygo-org/tinygo/releases/download/v0.45.0/tinygo0.45.0.darwin-arm64.tar.gz
odin dev-2026-12 linux-x64 ba6a84b22abf05827792352b859a573ddca5c25c7fd1743ca9194609b11fec01 1 $gh/odin-lang/Odin/releases/download/dev-2026-12/odin-linux-amd64-dev-2026-12.tar.gz
odin dev-2026-12 linux-arm64 5355be842234b095c9ba3389f41f269aa8f207046b0027de263fec18f106d935 1 $gh/odin-lang/Odin/releases/download/dev-2026-12/odin-linux-arm64-dev-2026-12.tar.gz
odin dev-2026-12 macos-arm64 bb143e9cfcab34212fe431d40d8b728d75e6d1fd6491d7c0fa91cf97e07ec1fe 1 $gh/odin-lang/Odin/releases/download/dev-2026-12/odin-macos-arm64-dev-2026-12.tar.gz
scala-cli 1.20.0 linux-x64 f953bd7afdd45bbb0ae2596300299ab3fe2b8fdcd1ca39ed3edcabf21a6ee552 bin $gh/VirtusLab/scala-cli/releases/download/v1.20.0/scala-cli-x86_64-pc-linux-static.gz
scala-cli 1.20.0 linux-arm64 ee1dc0737db11ce554d3d409848161dc1f9234e6b340dd3ed115fa2aaa23fa6c bin $gh/VirtusLab/scala-cli/releases/download/v1.20.0/scala-cli-aarch64-pc-linux.gz
scala-cli 1.20.0 macos-arm64 6719daf5cc13d15eb61e8ffcf024e21618f18428a294d6fa33e0161f4d7eb342 bin $gh/VirtusLab/scala-cli/releases/download/v1.20.0/scala-cli-aarch64-apple-darwin.gz
swift-wasm-sdk 6.4.4 any 01e9c7af493f398d545050d5279901fff0fd9f3d0bd2fb345fd5ea862063a734 0 $swift/wasm-sdk/swift-6.4.4-RELEASE/swift-6.4.4-RELEASE_wasm.artifactbundle.tar.gz
swift 6.4.4 linux-x64 d43c5cd756284117b617ffc7a2bfa262073c2777eb13c26ef5f2fc68b6e28ef6 1 $swift/ubuntu2404/swift-6.4.4-RELEASE/swift-6.4.4-RELEASE-ubuntu24.04.tar.gz
"

digest() { if command -v sha256sum >/dev/null; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }

mkdir -p .toolchains/cache
while read -r name version platform sha strip url; do
  [[ -n "$name" && ( "$platform" == "$host" || "$platform" == any ) ]] || continue
  if (( $# )) && [[ " $* " != *" $name "* ]]; then continue; fi
  dir=.toolchains/$name-$version
  if [[ -f "$dir/.ok" ]]; then echo "済み  $name $version"; continue; fi
  file=.toolchains/cache/${url##*/}
  if [[ ! -f "$file" ]] || [[ "$(digest "$file")" != "$sha" ]]; then
    echo "取得  $name $version"
    curl -fsSL --retry 3 -o "$file" "$url"
  fi
  [[ "$(digest "$file")" == "$sha" ]] || { echo "SHA-256 が一致しません: $file" >&2; exit 1; }
  mkdir -p "$dir"
  if [[ "$strip" == bin ]]; then
    gzip -dc "$file" >"$dir/$name" && chmod +x "$dir/$name"
  else
    tar -xf "$file" -C "$dir" --strip-components="$strip"
  fi
  touch "$dir/.ok"
  ln -sfn "$name-$version" ".toolchains/$name"
  echo "展開  $name $version"
done <<<"$table"

# 以下は自動では入れない。Rust だけはターゲットの追加まで行う。
command -v rustup >/dev/null && rustup target add wasm32-unknown-unknown >/dev/null 2>&1 && echo "済み  rust wasm32-unknown-unknown"
for need in java:https://adoptium.net swift:https://www.swift.org/install/ rustc:https://rustup.rs go:https://go.dev/dl/ moon:https://www.moonbitlang.com/download/; do
  command -v "${need%%:*}" >/dev/null || [[ -d .toolchains/${need%%:*} ]] || echo "未導入  ${need%%:*} (${need#*:})。該当する言語は計測時に飛ばします"
done
