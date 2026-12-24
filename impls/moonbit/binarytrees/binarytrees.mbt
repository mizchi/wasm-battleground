///|
priv struct Node {
  left : Node?
  right : Node?
}

///|
fn make(depth : Int32) -> Node {
  if depth == 0 {
    { left: None, right: None, }
  } else {
    { left: Some(make(depth - 1)), right: Some(make(depth - 1)), }
  }
}

///|
fn Node::count(self : Node) -> Int32 {
  match (self.left, self.right) {
    (Some(left), Some(right)) => 1 + left.count() + right.count()
    _ => 1
  }
}

///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let mut total = make(n + 1).count()
  let long_lived = make(n)
  for depth = 4; depth <= n; depth = depth + 2 {
    for _ in 0..<(1 << (n - depth + 4)) {
      total += make(depth).count()
    }
  }
  total + long_lived.count()
}
