class Node {
  constructor(left, right) {
    this.left = left;
    this.right = right;
  }
}

function make(depth) {
  return depth === 0 ? new Node(null, null) : new Node(make(depth - 1), make(depth - 1));
}

function count(node) {
  return node.left === null ? 1 : 1 + count(node.left) + count(node.right);
}

export function run(n) {
  let total = count(make(n + 1));
  const longLived = make(n);
  for (let depth = 4; depth <= n; depth += 2) {
    const iterations = 1 << (n - depth + 4);
    for (let i = 0; i < iterations; i++) total = (total + count(make(depth))) | 0;
  }
  return (total + count(longLived)) | 0;
}
