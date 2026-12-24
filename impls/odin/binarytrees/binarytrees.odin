package kernel

import "base:runtime"

Node :: struct {
	left, right: ^Node,
}

build :: proc(depth: i32) -> ^Node {
	if depth == 0 do return new(Node)
	return new_clone(Node{build(depth - 1), build(depth - 1)})
}

count :: proc(node: ^Node) -> i32 {
	return node.left == nil ? 1 : 1 + count(node.left) + count(node.right)
}

drop :: proc(node: ^Node) {
	if node.left != nil {
		drop(node.left)
		drop(node.right)
	}
	free(node)
}

count_temporary :: proc(depth: i32) -> i32 {
	tree := build(depth)
	defer drop(tree)
	return count(tree)
}

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	context.allocator = runtime.default_wasm_allocator()
	total := count_temporary(n + 1)
	long_lived := build(n)
	defer drop(long_lived)
	for depth := i32(4); depth <= n; depth += 2 {
		for _ in 0 ..< i32(1) << uint(n - depth + 4) do total += count_temporary(depth)
	}
	return total + count(long_lived)
}
