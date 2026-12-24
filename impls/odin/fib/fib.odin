package kernel

import "base:runtime"

fib :: proc(n: i32) -> i32 {
	return n < 2 ? n : fib(n - 1) + fib(n - 2)
}

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	return fib(n)
}
