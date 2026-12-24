#include "bench.h"

typedef struct Node {
  struct Node *left, *right;
} Node;

static Node *make(int32_t depth) {
  Node *node = malloc(sizeof *node);
  node->left = depth == 0 ? NULL : make(depth - 1);
  node->right = depth == 0 ? NULL : make(depth - 1);
  return node;
}

static int32_t count(const Node *node) {
  return node->left == NULL ? 1 : 1 + count(node->left) + count(node->right);
}

static void drop(Node *node) {
  if (node->left != NULL) {
    drop(node->left);
    drop(node->right);
  }
  free(node);
}

static int32_t count_temporary(int32_t depth) {
  Node *tree = make(depth);
  int32_t nodes = count(tree);
  drop(tree);
  return nodes;
}

EXPORT int32_t run(int32_t n) {
  uint32_t total = count_temporary(n + 1);
  Node *long_lived = make(n);
  for (int32_t depth = 4; depth <= n; depth += 2) {
    int32_t iterations = 1 << (n - depth + 4);
    for (int32_t i = 0; i < iterations; i++) total += count_temporary(depth);
  }
  total += count(long_lived);
  drop(long_lived);
  return total;
}
