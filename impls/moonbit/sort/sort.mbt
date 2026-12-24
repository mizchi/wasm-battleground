///|
fn xorshift32(x : UInt32) -> UInt32 {
  let x = x ^ (x << 13)
  let x = x ^ (x >> 17)
  x ^ (x << 5)
}

///|
fn quicksort(a : FixedArray[Int32], lo : Int32, hi : Int32) -> Unit {
  if lo >= hi {
    return
  }
  let pivot = a[lo + ((hi - lo) >> 1)]
  let mut i = lo
  let mut j = hi
  while i <= j {
    while a[i] < pivot {
      i += 1
    }
    while a[j] > pivot {
      j -= 1
    }
    if i <= j {
      let t = a[i]
      a[i] = a[j]
      a[j] = t
      i += 1
      j -= 1
    }
  }
  quicksort(a, lo, j)
  quicksort(a, i, hi)
}

///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let a = FixedArray::make(n, 0)
  let mut x = 2463534242U
  for i in 0..<n {
    x = xorshift32(x)
    a[i] = x.reinterpret_as_int()
  }
  quicksort(a, 0, n - 1)
  let mut h = 0
  for v in a {
    h = h * 31 + v
  }
  h
}
