export function run(n: i32): i32 {
  const keys: u32 = (n >> 1) + 1;
  const counts = new Map<u32, i32>();
  let x: u32 = 2463534242;
  for (let i = 0; i < n; i++) {
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    const key = x % keys;
    counts.set(key, counts.has(key) ? counts.get(key) + 1 : 1);
  }
  for (let key: u32 = 0; key < keys; key += 3) counts.delete(key);
  let h = counts.size;
  for (let key: u32 = 0; key < keys; key++) {
    if (counts.has(key)) h = h * 31 + (key ^ counts.get(key));
  }
  return h;
}
