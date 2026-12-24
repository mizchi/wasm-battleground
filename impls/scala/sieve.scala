import scala.scalajs.js.annotation.JSExportTopLevel

@JSExportTopLevel("run")
def run(n: Int): Int =
  val composite = new Array[Byte](n + 1)
  var i = 2
  while i * i <= n do
    if composite(i) == 0 then
      var j = i * i
      while j <= n do
        composite(j) = 1
        j += i
    i += 1
  var count = 0
  for i <- 2 to n do if composite(i) == 0 then count += 1
  count
