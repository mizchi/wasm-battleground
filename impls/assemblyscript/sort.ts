function quicksort(a: Int32Array, lo: i32, hi: i32): void {
  if (lo >= hi) return;
  const pivot = a[lo + ((hi - lo) >> 1)];
  let i = lo;
  let j = hi;
  while (i <= j) {
    while (a[i] < pivot) i++;
    while (a[j] > pivot) j--;
    if (i <= j) {
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
      i++;
      j--;
    }
  }
  quicksort(a, lo, j);
  quicksort(a, i, hi);
}

export function run(n: i32): i32 {
  const a = new Int32Array(n);
  let x: u32 = 2463534242;
  for (let i = 0; i < n; i++) {
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    a[i] = x;
  }
  quicksort(a, 0, n - 1);
  let h = 0;
  for (let i = 0; i < n; i++) h = h * 31 + a[i];
  return h;
}
