import scala.scalajs.js.annotation.JSExportTopLevel

final val Limit = 50

def escape(cx: Double, cy: Double): Int =
  var zr = 0.0
  var zi = 0.0
  var r2 = 0.0
  var i2 = 0.0
  var i = 0
  while i < Limit && r2 + i2 <= 4.0 do
    zi = 2.0 * zr * zi + cy
    zr = r2 - i2 + cx
    r2 = zr * zr
    i2 = zi * zi
    i += 1
  i

@JSExportTopLevel("run")
def run(n: Int): Int =
  var total = 0
  var y = 0
  while y < n do
    val cy = 2.0 * y / n - 1.0
    var x = 0
    while x < n do
      total += escape(2.0 * x / n - 1.5, cy)
      x += 1
    y += 1
  total
