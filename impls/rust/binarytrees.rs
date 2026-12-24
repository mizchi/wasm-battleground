struct Node {
    children: Option<(Box<Node>, Box<Node>)>,
}

fn make(depth: i32) -> Box<Node> {
    let children = if depth == 0 { None } else { Some((make(depth - 1), make(depth - 1))) };
    Box::new(Node { children })
}

fn count(node: &Node) -> i32 {
    match &node.children {
        None => 1,
        Some((left, right)) => 1 + count(left) + count(right),
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let mut total = count(&make(n + 1));
    let long_lived = make(n);
    for depth in (4..=n).step_by(2) {
        for _ in 0..1 << (n - depth + 4) {
            total = total.wrapping_add(count(&make(depth)));
        }
    }
    total.wrapping_add(count(&long_lived))
}
