import scala.scalajs.js.annotation.JSExportTopLevel

def xorshift32(seed: Int): Int =
  var x = seed
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  x

def quicksort(a: Array[Int], lo: Int, hi: Int): Unit =
  if lo < hi then
    val pivot = a(lo + ((hi - lo) >> 1))
    var i = lo
    var j = hi
    while i <= j do
      while a(i) < pivot do i += 1
      while a(j) > pivot do j -= 1
      if i <= j then
        val t = a(i)
        a(i) = a(j)
        a(j) = t
        i += 1
        j -= 1
    quicksort(a, lo, j)
    quicksort(a, i, hi)

@JSExportTopLevel("run")
def run(n: Int): Int =
  val a = new Array[Int](n)
  var x = 2463534242L.toInt
  for i <- 0 until n do
    x = xorshift32(x)
    a(i) = x
  quicksort(a, 0, n - 1)
  var h = 0
  for v <- a do h = h * 31 + v
  h
