func fib(_ n: Int32) -> Int32 {
  n < 2 ? n : fib(n - 1) + fib(n - 2)
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  fib(n)
}
