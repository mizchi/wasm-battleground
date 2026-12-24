// C には標準のハッシュ表がないので、線形探索・後方シフト削除の表を書いている。
#include "bench.h"

typedef struct {
  uint32_t key;
  int32_t value; // 0 は空き
} Slot;

typedef struct {
  Slot *slots;
  uint32_t mask, size;
} Map;

static uint32_t home(const Map *m, uint32_t key) {
  uint32_t h = key * 0x9e3779b9u;
  return (h ^ (h >> 16)) & m->mask;
}

static Slot *find(const Map *m, uint32_t key) {
  uint32_t i = home(m, key);
  while (m->slots[i].value != 0 && m->slots[i].key != key) i = (i + 1) & m->mask;
  return &m->slots[i];
}

static void grow(Map *m) {
  Map next = {calloc((m->mask + 1) * 2, sizeof(Slot)), m->mask * 2 + 1, m->size};
  for (uint32_t i = 0; i <= m->mask; i++) {
    if (m->slots[i].value != 0) *find(&next, m->slots[i].key) = m->slots[i];
  }
  free(m->slots);
  *m = next;
}

static void increment(Map *m, uint32_t key) {
  Slot *slot = find(m, key);
  if (slot->value != 0) {
    slot->value++;
    return;
  }
  *slot = (Slot){key, 1};
  if (++m->size * 4 > (m->mask + 1) * 3) grow(m);
}

static void delete(Map *m, uint32_t key) {
  Slot *slot = find(m, key);
  if (slot->value == 0) return;
  uint32_t hole = slot - m->slots;
  m->slots[hole].value = 0;
  m->size--;
  for (uint32_t i = (hole + 1) & m->mask; m->slots[i].value != 0; i = (i + 1) & m->mask) {
    if (((i - home(m, m->slots[i].key)) & m->mask) >= ((i - hole) & m->mask)) {
      m->slots[hole] = m->slots[i];
      m->slots[i].value = 0;
      hole = i;
    }
  }
}

EXPORT int32_t run(int32_t n) {
  uint32_t keys = (n >> 1) + 1;
  Map counts = {calloc(16, sizeof(Slot)), 15, 0};
  uint32_t x = 2463534242;
  for (int32_t i = 0; i < n; i++) increment(&counts, xorshift32(&x) % keys);
  for (uint32_t key = 0; key < keys; key += 3) delete(&counts, key);
  uint32_t h = counts.size;
  for (uint32_t key = 0; key < keys; key++) {
    int32_t value = find(&counts, key)->value;
    if (value != 0) h = h * 31 + (key ^ value);
  }
  free(counts.slots);
  return h;
}
