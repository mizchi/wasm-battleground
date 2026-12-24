func xorshift32(_ x: inout UInt32) -> UInt32 {
  x ^= x << 13
  x ^= x >> 17
  x ^= x << 5
  return x
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  let keys = (UInt32(n) >> 1) + 1
  var counts: [UInt32: Int32] = [:]
  var x: UInt32 = 2_463_534_242
  for _ in 0..<n { counts[xorshift32(&x) % keys, default: 0] += 1 }
  for key in stride(from: UInt32(0), to: keys, by: 3) { counts[key] = nil }
  var h = Int32(counts.count)
  for key in 0..<keys {
    if let value = counts[key] { h = h &* 31 &+ (Int32(bitPattern: key) ^ value) }
  }
  return h
}
