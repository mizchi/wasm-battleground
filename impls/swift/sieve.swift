@_expose(wasm, "run")
@_cdecl("run")
public func run(_ size: Int32) -> Int32 {
  let n = Int(size)
  var composite = [UInt8](repeating: 0, count: n + 1)
  var i = 2
  while i * i <= n {
    if composite[i] == 0 {
      var j = i * i
      while j <= n {
        composite[j] = 1
        j += i
      }
    }
    i += 1
  }
  var count: Int32 = 0
  for c in composite[2...] where c == 0 { count += 1 }
  return count
}
