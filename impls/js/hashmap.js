export function run(n) {
  const keys = (n >> 1) + 1;
  const counts = new Map();
  let x = 2463534242;
  for (let i = 0; i < n; i++) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    const key = (x >>> 0) % keys;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  for (let key = 0; key < keys; key += 3) counts.delete(key);
  let h = counts.size;
  for (let key = 0; key < keys; key++) {
    const value = counts.get(key);
    if (value !== undefined) h = (Math.imul(h, 31) + (key ^ value)) | 0;
  }
  return h;
}
