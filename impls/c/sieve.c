#include "bench.h"

EXPORT int32_t run(int32_t n) {
  uint8_t *composite = calloc(n + 1, 1);
  for (int32_t i = 2; i * i <= n; i++) {
    if (composite[i]) continue;
    for (int32_t j = i * i; j <= n; j += i) composite[j] = 1;
  }
  int32_t count = 0;
  for (int32_t i = 2; i <= n; i++) {
    if (!composite[i]) count++;
  }
  free(composite);
  return count;
}
