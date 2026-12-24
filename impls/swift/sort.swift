func xorshift32(_ x: inout UInt32) -> UInt32 {
  x ^= x << 13
  x ^= x >> 17
  x ^= x << 5
  return x
}

func quicksort(_ a: inout [Int32], _ lo: Int, _ hi: Int) {
  if lo >= hi { return }
  let pivot = a[lo + ((hi - lo) >> 1)]
  var i = lo
  var j = hi
  while i <= j {
    while a[i] < pivot { i += 1 }
    while a[j] > pivot { j -= 1 }
    if i <= j {
      a.swapAt(i, j)
      i += 1
      j -= 1
    }
  }
  quicksort(&a, lo, j)
  quicksort(&a, i, hi)
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  var x: UInt32 = 2_463_534_242
  var a = [Int32]()
  a.reserveCapacity(Int(n))
  for _ in 0..<n { a.append(Int32(bitPattern: xorshift32(&x))) }
  quicksort(&a, 0, a.count - 1)
  var h: Int32 = 0
  for v in a { h = h &* 31 &+ v }
  return h
}
