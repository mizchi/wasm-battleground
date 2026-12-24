#include "bench.h"
#include <stdio.h>
#include <string.h>

typedef struct {
  char *data;
  size_t length, capacity;
} Text;

static void append(Text *t, const char *part, size_t length) {
  if (t->length + length + 1 > t->capacity) {
    while (t->length + length + 1 > t->capacity) t->capacity = t->capacity ? t->capacity * 2 : 16;
    t->data = realloc(t->data, t->capacity);
  }
  memcpy(t->data + t->length, part, length);
  t->length += length;
  t->data[t->length] = '\0';
}

EXPORT int32_t run(int32_t n) {
  Text text = {0};
  append(&text, "", 0);
  for (int32_t i = 0; i < n; i++) {
    char number[12];
    append(&text, number, snprintf(number, sizeof number, "%d", (int)i));
    append(&text, ",", 1);
  }

  uint32_t h = 0x811c9dc5;
  for (size_t i = 0; i < text.length; i++) h = (h ^ (uint8_t)text.data[i]) * 0x01000193;

  uint32_t sum = 0;
  for (char *part = strtok(text.data, ","); part != NULL; part = strtok(NULL, ",")) {
    sum += (uint32_t)strtol(part, NULL, 10);
  }
  free(text.data);
  return h ^ sum;
}
