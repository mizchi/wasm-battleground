package main

import (
	"strconv"
	"strings"
)

//go:wasmexport run
func run(n int32) int32 {
	var builder strings.Builder
	for i := range n {
		builder.WriteString(strconv.Itoa(int(i)))
		builder.WriteByte(',')
	}
	text := builder.String()

	h := uint32(0x811c9dc5)
	for i := range len(text) {
		h = (h ^ uint32(text[i])) * 0x01000193
	}

	sum := int32(0)
	for part := range strings.SplitSeq(text, ",") {
		if part != "" {
			value, _ := strconv.Atoi(part)
			sum += int32(value)
		}
	}
	return int32(h) ^ sum
}

func main() {}
