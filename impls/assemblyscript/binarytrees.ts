class Node {
  constructor(
    public left: Node | null,
    public right: Node | null,
  ) {}
}

function make(depth: i32): Node {
  return depth == 0 ? new Node(null, null) : new Node(make(depth - 1), make(depth - 1));
}

function count(node: Node): i32 {
  const left = node.left;
  return left === null ? 1 : 1 + count(left) + count(node.right!);
}

export function run(n: i32): i32 {
  let total = count(make(n + 1));
  const longLived = make(n);
  for (let depth = 4; depth <= n; depth += 2) {
    const iterations = 1 << (n - depth + 4);
    for (let i = 0; i < iterations; i++) total += count(make(depth));
  }
  return total + count(longLived);
}
