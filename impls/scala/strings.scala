import scala.scalajs.js.annotation.JSExportTopLevel

@JSExportTopLevel("run")
def run(n: Int): Int =
  val builder = StringBuilder()
  for i <- 0 until n do builder.append(i).append(',')
  val text = builder.toString

  var h = 0x811c9dc5
  for i <- 0 until text.length do h = (h ^ text.charAt(i)) * 0x01000193

  var sum = 0
  for part <- text.split(',') do sum += part.toInt
  h ^ sum
