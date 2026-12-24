package kernel

import "base:runtime"

LIMIT :: 50

escape :: proc(cx, cy: f64) -> i32 {
	zr, zi: f64
	i: i32
	for i < LIMIT {
		r2 := zr * zr
		i2 := zi * zi
		if r2 + i2 > 4.0 do break
		zi = 2.0 * zr * zi + cy
		zr = r2 - i2 + cx
		i += 1
	}
	return i
}

@(export)
run :: proc "c" (n: i32) -> i32 {
	context = runtime.default_context()
	total: i32
	for y in 0 ..< n {
		cy := 2.0 * f64(y) / f64(n) - 1.0
		for x in 0 ..< n {
			cx := 2.0 * f64(x) / f64(n) - 1.5
			total += escape(cx, cy)
		}
	}
	return total
}
