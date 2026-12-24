package main

type node struct {
	left, right *node
}

func build(depth int32) *node {
	if depth == 0 {
		return &node{}
	}
	return &node{build(depth - 1), build(depth - 1)}
}

func (n *node) count() int32 {
	if n.left == nil {
		return 1
	}
	return 1 + n.left.count() + n.right.count()
}

//go:wasmexport run
func run(n int32) int32 {
	total := build(n + 1).count()
	longLived := build(n)
	for depth := int32(4); depth <= n; depth += 2 {
		for range int32(1) << (n - depth + 4) {
			total += build(depth).count()
		}
	}
	return total + longLived.count()
}

func main() {}
