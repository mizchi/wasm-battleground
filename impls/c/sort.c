#include "bench.h"

static void quicksort(int32_t *a, int32_t lo, int32_t hi) {
  if (lo >= hi) return;
  int32_t pivot = a[lo + ((hi - lo) >> 1)];
  int32_t i = lo;
  int32_t j = hi;
  while (i <= j) {
    while (a[i] < pivot) i++;
    while (a[j] > pivot) j--;
    if (i <= j) {
      int32_t t = a[i];
      a[i] = a[j];
      a[j] = t;
      i++;
      j--;
    }
  }
  quicksort(a, lo, j);
  quicksort(a, i, hi);
}

EXPORT int32_t run(int32_t n) {
  int32_t *a = malloc(n * sizeof *a);
  uint32_t x = 2463534242;
  for (int32_t i = 0; i < n; i++) a[i] = xorshift32(&x);
  quicksort(a, 0, n - 1);
  uint32_t h = 0;
  for (int32_t i = 0; i < n; i++) h = h * 31 + a[i];
  free(a);
  return h;
}
