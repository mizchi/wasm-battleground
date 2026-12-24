import scala.scalajs.js.annotation.JSExportTopLevel

final class Node(val left: Node, val right: Node):
  def count: Int = if left == null then 1 else 1 + left.count + right.count

def make(depth: Int): Node =
  if depth == 0 then Node(null, null) else Node(make(depth - 1), make(depth - 1))

@JSExportTopLevel("run")
def run(n: Int): Int =
  var total = make(n + 1).count
  val longLived = make(n)
  for depth <- 4 to n by 2 do
    for _ <- 0 until (1 << (n - depth + 4)) do total += make(depth).count
  total + longLived.count
