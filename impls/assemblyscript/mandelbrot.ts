const LIMIT: i32 = 50;

function escape(cx: f64, cy: f64): i32 {
  let zr: f64 = 0.0;
  let zi: f64 = 0.0;
  let i = 0;
  while (i < LIMIT) {
    const r2 = zr * zr;
    const i2 = zi * zi;
    if (r2 + i2 > 4.0) break;
    zi = 2.0 * zr * zi + cy;
    zr = r2 - i2 + cx;
    i++;
  }
  return i;
}

export function run(n: i32): i32 {
  let total = 0;
  for (let y = 0; y < n; y++) {
    const cy = (2.0 * <f64>y) / <f64>n - 1.0;
    for (let x = 0; x < n; x++) {
      const cx = (2.0 * <f64>x) / <f64>n - 1.5;
      total += escape(cx, cy);
    }
  }
  return total;
}
