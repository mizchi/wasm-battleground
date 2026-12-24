# 引数はそのまま harness/cli.ts に渡る。例: just bench --target rust,blood --task sort
node := env("BENCH_NODE", "node")

default:
    @just --list

# ツールチェーンと npm の依存を入れる
setup *names:
    pnpm install
    scripts/setup.sh {{ names }}

# 対象ごとに必要なツールがそろっているかを表示する
doctor *args:
    {{ node }} harness/cli.ts doctor {{ args }}

# コンパイルして wasm-opt をかける
build *args:
    {{ node }} harness/cli.ts build {{ args }}

# 全成果物の結果を参照実装と突き合わせる
verify *args:
    {{ node }} harness/cli.ts verify {{ args }}

# 速度を計測し、RESULTS.md を書く
bench *args:
    {{ node }} harness/cli.ts run {{ args }}

# build、verify、bench を続けて行う
all *args:
    {{ node }} harness/cli.ts all {{ args }}

typecheck:
    pnpm run typecheck
