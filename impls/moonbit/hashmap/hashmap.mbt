///|
fn xorshift32(x : UInt32) -> UInt32 {
  let x = x ^ (x << 13)
  let x = x ^ (x >> 17)
  x ^ (x << 5)
}

///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let keys = (n.reinterpret_as_uint() >> 1) + 1
  let counts : Map[UInt32, Int32] = Map([])
  let mut x = 2463534242U
  for _ in 0..<n {
    x = xorshift32(x)
    let key = x % keys
    counts[key] = counts.get_or_default(key, 0) + 1
  }
  for key = 0U; key < keys; key = key + 3 {
    counts.remove(key)
  }
  let mut h = counts.length()
  for key = 0U; key < keys; key = key + 1 {
    if counts.get(key) is Some(value) {
      h = h * 31 + (key.reinterpret_as_int() ^ value)
    }
  }
  h
}
