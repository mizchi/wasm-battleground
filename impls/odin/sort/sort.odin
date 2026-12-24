package kernel

import "base:runtime"

xorshift32 :: proc(x: ^u32) -> u32 {
	x^ ~= x^ << 13
	x^ ~= x^ >> 17
	x^ ~= x^ << 5
	return x^
}

quicksort :: proc(a: []i32, lo, hi: i32) {
	if lo >= hi do return
	pivot := a[lo + ((hi - lo) >> 1)]
	i, j := lo, hi
	for i <= j {
		for a[i] < pivot do i += 1
		for a[j] > pivot do j -= 1
		if i <= j {
			a[i], a[j] = a[j], a[i]
			i += 1
			j -= 1
		}
	}
	quicksort(a, lo, j)
	quicksort(a, i, hi)
}

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	context.allocator = runtime.default_wasm_allocator()
	a := make([]i32, n)
	defer delete(a)
	x: u32 = 2463534242
	for &v in a do v = i32(xorshift32(&x))
	quicksort(a, 0, n - 1)
	h: i32
	for v in a do h = h * 31 + v
	return h
}
