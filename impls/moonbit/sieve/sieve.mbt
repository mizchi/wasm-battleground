///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let composite : FixedArray[Byte] = FixedArray::make(n + 1, 0)
  for i = 2; i * i <= n; i = i + 1 {
    if composite[i] != 0 {
      continue
    }
    for j = i * i; j <= n; j = j + i {
      composite[j] = 1
    }
  }
  let mut count = 0
  for i in 2..<(n + 1) {
    if composite[i] == 0 {
      count += 1
    }
  }
  count
}
