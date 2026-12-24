///|
const LIMIT = 50

///|
fn escape(cx : Double, cy : Double) -> Int32 {
  let mut zr = 0.0
  let mut zi = 0.0
  let mut i = 0
  while i < LIMIT {
    let r2 = zr * zr
    let i2 = zi * zi
    if r2 + i2 > 4.0 {
      break
    }
    zi = 2.0 * zr * zi + cy
    zr = r2 - i2 + cx
    i += 1
  }
  i
}

///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let size = n.to_double()
  let mut total = 0
  for y in 0..<n {
    let cy = 2.0 * y.to_double() / size - 1.0
    for x in 0..<n {
      let cx = 2.0 * x.to_double() / size - 1.5
      total += escape(cx, cy)
    }
  }
  total
}
