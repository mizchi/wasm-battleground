package main

const limit = 50

func escape(cx, cy float64) int32 {
	zr, zi := 0.0, 0.0
	i := int32(0)
	for i < limit {
		r2 := zr * zr
		i2 := zi * zi
		if r2+i2 > 4.0 {
			break
		}
		zi = 2.0*zr*zi + cy
		zr = r2 - i2 + cx
		i++
	}
	return i
}

//go:wasmexport run
func run(n int32) int32 {
	total := int32(0)
	for y := range n {
		cy := 2.0*float64(y)/float64(n) - 1.0
		for x := range n {
			cx := 2.0*float64(x)/float64(n) - 1.5
			total += escape(cx, cy)
		}
	}
	return total
}

func main() {}
