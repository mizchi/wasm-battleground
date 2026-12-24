final class Node {
  let left: Node?
  let right: Node?

  init(_ left: Node?, _ right: Node?) {
    self.left = left
    self.right = right
  }

  func count() -> Int32 {
    guard let left, let right else { return 1 }
    return 1 + left.count() + right.count()
  }
}

func make(_ depth: Int32) -> Node {
  depth == 0 ? Node(nil, nil) : Node(make(depth - 1), make(depth - 1))
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  var total = make(n + 1).count()
  let longLived = make(n)
  for depth in stride(from: Int32(4), through: n, by: 2) {
    for _ in 0..<(Int32(1) << (n - depth + 4)) { total += make(depth).count() }
  }
  return total + longLived.count()
}
