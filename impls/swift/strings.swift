@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  var text = ""
  for i in 0..<n {
    text += String(i)
    text += ","
  }

  var h: UInt32 = 0x811c_9dc5
  for byte in text.utf8 { h = (h ^ UInt32(byte)) &* 0x0100_0193 }

  var sum: Int32 = 0
  for part in text.utf8.split(separator: UInt8(ascii: ",")) { sum &+= Int32(Substring(part))! }
  return Int32(bitPattern: h) ^ sum
}
