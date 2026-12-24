import scala.scalajs.js.annotation.JSExportTopLevel

def fib(n: Int): Int = if n < 2 then n else fib(n - 1) + fib(n - 2)

@JSExportTopLevel("run")
def run(n: Int): Int = fib(n)
