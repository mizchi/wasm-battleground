///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  let builder = StringBuilder()
  for i in 0..<n {
    builder.write_string(i.to_string())
    builder.write_char(',')
  }
  let text = builder.to_string()
  let mut h = 0x811c9dc5U
  for i in 0..<text.length() {
    h = (h ^ text.code_unit_at(i).to_uint()) * 0x01000193
  }
  let mut sum = 0
  for part in text.split(",") {
    if !part.is_empty() {
      sum += try! @string.parse_int(part, radix=10)
    }
  }
  h.reinterpret_as_int() ^ sum
}
