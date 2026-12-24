///|
fn fib(n : Int32) -> Int32 {
  if n < 2 {
    n
  } else {
    fib(n - 1) + fib(n - 2)
  }
}

///|
#export_name("run")
pub fn run(n : Int32) -> Int32 {
  fib(n)
}
