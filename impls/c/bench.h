#pragma once
#include <stdint.h>
#include <stdlib.h>

#define EXPORT __attribute__((export_name("run")))

static inline uint32_t xorshift32(uint32_t *x) {
  *x ^= *x << 13;
  *x ^= *x >> 17;
  *x ^= *x << 5;
  return *x;
}
