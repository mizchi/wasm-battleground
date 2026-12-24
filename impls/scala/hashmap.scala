import scala.collection.mutable
import scala.scalajs.js.annotation.JSExportTopLevel

def xorshift32(seed: Int): Int =
  var x = seed
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  x

@JSExportTopLevel("run")
def run(n: Int): Int =
  val keys = (n >> 1) + 1
  val counts = mutable.HashMap.empty[Int, Int]
  var x = 2463534242L.toInt
  for _ <- 0 until n do
    x = xorshift32(x)
    val key = Integer.remainderUnsigned(x, keys)
    counts(key) = counts.getOrElse(key, 0) + 1
  for key <- 0 until keys by 3 do counts -= key
  var h = counts.size
  for key <- 0 until keys do
    for value <- counts.get(key) do h = h * 31 + (key ^ value)
  h
