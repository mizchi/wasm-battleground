let limit: Int32 = 50

func escape(_ cx: Double, _ cy: Double) -> Int32 {
  var zr = 0.0
  var zi = 0.0
  var i: Int32 = 0
  while i < limit {
    let r2 = zr * zr
    let i2 = zi * zi
    if r2 + i2 > 4.0 { break }
    zi = 2.0 * zr * zi + cy
    zr = r2 - i2 + cx
    i += 1
  }
  return i
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  var total: Int32 = 0
  for y in 0..<n {
    let cy = 2.0 * Double(y) / Double(n) - 1.0
    for x in 0..<n {
      let cx = 2.0 * Double(x) / Double(n) - 1.5
      total += escape(cx, cy)
    }
  }
  return total
}
