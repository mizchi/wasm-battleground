package kernel

import "base:runtime"

@(export)
run :: proc "c" (size: i32) -> i32 {
	context = runtime.default_context()
	context.allocator = runtime.default_wasm_allocator()
	n := int(size)
	composite := make([]u8, n + 1)
	defer delete(composite)
	for i := 2; i * i <= n; i += 1 {
		if composite[i] != 0 do continue
		for j := i * i; j <= n; j += i do composite[j] = 1
	}
	count: i32
	for c in composite[2:] {
		if c == 0 do count += 1
	}
	return count
}
