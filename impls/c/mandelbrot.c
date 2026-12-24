#include "bench.h"

enum { LIMIT = 50 };

static int32_t escape(double cx, double cy) {
  double zr = 0.0, zi = 0.0;
  int32_t i = 0;
  while (i < LIMIT) {
    double r2 = zr * zr;
    double i2 = zi * zi;
    if (r2 + i2 > 4.0) break;
    zi = 2.0 * zr * zi + cy;
    zr = r2 - i2 + cx;
    i++;
  }
  return i;
}

EXPORT int32_t run(int32_t n) {
  uint32_t total = 0;
  for (int32_t y = 0; y < n; y++) {
    double cy = 2.0 * y / n - 1.0;
    for (int32_t x = 0; x < n; x++) {
      double cx = 2.0 * x / n - 1.5;
      total += escape(cx, cy);
    }
  }
  return total;
}
