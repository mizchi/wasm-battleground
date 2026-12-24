package kernel

import "base:runtime"

xorshift32 :: proc(x: ^u32) -> u32 {
	x^ ~= x^ << 13
	x^ ~= x^ >> 17
	x^ ~= x^ << 5
	return x^
}

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	context.allocator = runtime.default_wasm_allocator()
	keys := (u32(n) >> 1) + 1
	counts: map[u32]i32
	defer delete(counts)
	x: u32 = 2463534242
	for _ in 0 ..< n do counts[xorshift32(&x) % keys] += 1
	for key := u32(0); key < keys; key += 3 do delete_key(&counts, key)
	h := i32(len(counts))
	for key in 0 ..< keys {
		if value, ok := counts[key]; ok do h = h * 31 + (i32(key) ~ value)
	}
	return h
}
