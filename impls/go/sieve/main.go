package main

//go:wasmexport run
func run(size int32) int32 {
	n := int(size)
	composite := make([]uint8, n+1)
	for i := 2; i*i <= n; i++ {
		if composite[i] != 0 {
			continue
		}
		for j := i * i; j <= n; j += i {
			composite[j] = 1
		}
	}
	count := int32(0)
	for _, c := range composite[2:] {
		if c == 0 {
			count++
		}
	}
	return count
}

func main() {}
