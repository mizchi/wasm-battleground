package main

func xorshift32(x *uint32) uint32 {
	*x ^= *x << 13
	*x ^= *x >> 17
	*x ^= *x << 5
	return *x
}

//go:wasmexport run
func run(n int32) int32 {
	keys := uint32(n)>>1 + 1
	counts := map[uint32]int32{}
	x := uint32(2463534242)
	for range n {
		counts[xorshift32(&x)%keys]++
	}
	for key := uint32(0); key < keys; key += 3 {
		delete(counts, key)
	}
	h := int32(len(counts))
	for key := range keys {
		if value, ok := counts[key]; ok {
			h = h*31 + (int32(key) ^ value)
		}
	}
	return h
}

func main() {}
