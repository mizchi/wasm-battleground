// Go・TinyGo・Swift などのランタイムが要求する WASI preview1 の最小実装。
// Node と Bun で同じものを使うため、node:wasi ではなく自前で持つ。
// ファイルは一切見せない。標準出力と標準エラーは stderr に流す。
const BADF = 8;
const NOSYS = 52;

export function createWasi() {
  let memory;
  const view = () => new DataView(memory.buffer);
  const empty = (countPtr, sizePtr) => {
    view().setUint32(countPtr, 0, true);
    view().setUint32(sizePtr, 0, true);
    return 0;
  };

  const known = {
    args_get: () => 0,
    args_sizes_get: empty,
    environ_get: () => 0,
    environ_sizes_get: empty,
    clock_res_get(_id, ptr) {
      view().setBigUint64(ptr, 1000n, true);
      return 0;
    },
    clock_time_get(id, _precision, ptr) {
      const ms = id === 0 ? Date.now() : performance.now();
      view().setBigUint64(ptr, BigInt(Math.round(ms * 1e6)), true);
      return 0;
    },
    // 実行ごとに経路が変わらないよう、乱数は固定の列を返す。
    random_get(ptr, length) {
      const bytes = new Uint8Array(memory.buffer, ptr, length);
      let x = 0x9e3779b9;
      for (let i = 0; i < length; i++) {
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        bytes[i] = x;
      }
      return 0;
    },
    fd_write(fd, iovs, count, writtenPtr) {
      if (fd !== 1 && fd !== 2) return BADF;
      let written = 0;
      let text = "";
      for (let i = 0; i < count; i++) {
        const ptr = view().getUint32(iovs + i * 8, true);
        const length = view().getUint32(iovs + i * 8 + 4, true);
        text += new TextDecoder().decode(new Uint8Array(memory.buffer, ptr, length));
        written += length;
      }
      process.stderr.write(text);
      view().setUint32(writtenPtr, written, true);
      return 0;
    },
    fd_fdstat_get(fd, ptr) {
      if (fd > 2) return BADF;
      new Uint8Array(memory.buffer, ptr, 24).fill(0);
      view().setUint8(ptr, 2); // character device
      return 0;
    },
    fd_fdstat_set_flags: () => 0,
    fd_prestat_get: () => BADF,
    fd_close: () => BADF,
    fd_seek: () => BADF,
    poll_oneoff: () => NOSYS,
    sched_yield: () => 0,
    proc_exit(code) {
      throw new Error(`proc_exit(${code})`);
    },
  };

  return {
    imports: new Proxy(known, {
      get: (target, name) => target[name] ?? (() => NOSYS),
    }),
    attach(exports) {
      memory = exports.memory;
    },
  };
}
