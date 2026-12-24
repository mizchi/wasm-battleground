package main

func xorshift32(x *uint32) uint32 {
	*x ^= *x << 13
	*x ^= *x >> 17
	*x ^= *x << 5
	return *x
}

func quicksort(a []int32, lo, hi int32) {
	if lo >= hi {
		return
	}
	pivot := a[lo+((hi-lo)>>1)]
	i, j := lo, hi
	for i <= j {
		for a[i] < pivot {
			i++
		}
		for a[j] > pivot {
			j--
		}
		if i <= j {
			a[i], a[j] = a[j], a[i]
			i++
			j--
		}
	}
	quicksort(a, lo, j)
	quicksort(a, i, hi)
}

//go:wasmexport run
func run(n int32) int32 {
	a := make([]int32, n)
	x := uint32(2463534242)
	for i := range a {
		a[i] = int32(xorshift32(&x))
	}
	quicksort(a, 0, n-1)
	h := int32(0)
	for _, v := range a {
		h = h*31 + v
	}
	return h
}

func main() {}
