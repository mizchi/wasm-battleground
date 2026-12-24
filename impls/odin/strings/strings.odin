package kernel

import "base:runtime"
import "core:strconv"
import "core:strings"

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	context.allocator = runtime.default_wasm_allocator()
	builder := strings.builder_make()
	defer strings.builder_destroy(&builder)
	for i in 0 ..< n {
		strings.write_int(&builder, int(i))
		strings.write_byte(&builder, ',')
	}
	text := strings.to_string(builder)

	h: u32 = 0x811c9dc5
	for i in 0 ..< len(text) do h = (h ~ u32(text[i])) * 0x01000193

	sum: i32
	for part in strings.split_iterator(&text, ",") {
		if part != "" {
			value, _ := strconv.parse_int(part, 10)
			sum += i32(value)
		}
	}
	return i32(h) ~ sum
}
