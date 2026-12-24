import scala.scalajs.js.annotation.JSExportTopLevel

final val SolarMass = 4.0 * 3.141592653589793 * 3.141592653589793
final val Days = 365.24

final class Body(var x: Double, var y: Double, var z: Double, vx0: Double, vy0: Double, vz0: Double, mass0: Double):
  var vx: Double = vx0 * Days
  var vy: Double = vy0 * Days
  var vz: Double = vz0 * Days
  val mass: Double = mass0 * SolarMass

def system(): Array[Body] = Array(
  Body(0, 0, 0, 0, 0, 0, 1),
  Body(
    4.84143144246472090e+00, -1.16032004402742839e+00, -1.03622044471123109e-01,
    1.66007664274403694e-03, 7.69901118419740425e-03, -6.90460016972063023e-05, 9.54791938424326609e-04),
  Body(
    8.34336671824457987e+00, 4.12479856412430479e+00, -4.03523417114321381e-01,
    -2.76742510726241190e-03, 4.99852801234917238e-03, 2.30417297573763929e-05, 2.85885980666130812e-04),
  Body(
    1.28943695621391310e+01, -1.51111514016986312e+01, -2.23307578892655734e-01,
    2.96460137564761618e-03, 2.37847173959480950e-03, -2.96589568540237556e-05, 4.36624404335156298e-05),
  Body(
    1.53796971148509165e+01, -2.59193146099879641e+01, 1.79258772950371181e-01,
    2.68067772490389322e-03, 1.62824170038242295e-03, -9.51592254519715870e-05, 5.15138902046611451e-05),
)

def offsetMomentum(bodies: Array[Body]): Unit =
  var px, py, pz = 0.0
  for b <- bodies do
    px += b.vx * b.mass
    py += b.vy * b.mass
    pz += b.vz * b.mass
  val sun = bodies(0)
  sun.vx = -px / SolarMass
  sun.vy = -py / SolarMass
  sun.vz = -pz / SolarMass

def advance(bodies: Array[Body], dt: Double): Unit =
  for i <- 0 until bodies.length do
    val a = bodies(i)
    for j <- i + 1 until bodies.length do
      val b = bodies(j)
      val dx = a.x - b.x
      val dy = a.y - b.y
      val dz = a.z - b.z
      val d2 = dx * dx + dy * dy + dz * dz
      val mag = dt / (d2 * math.sqrt(d2))
      val ma = a.mass * mag
      val mb = b.mass * mag
      a.vx -= dx * mb
      a.vy -= dy * mb
      a.vz -= dz * mb
      b.vx += dx * ma
      b.vy += dy * ma
      b.vz += dz * ma
  for b <- bodies do
    b.x += dt * b.vx
    b.y += dt * b.vy
    b.z += dt * b.vz

def energy(bodies: Array[Body]): Double =
  var e = 0.0
  for i <- 0 until bodies.length do
    val a = bodies(i)
    e += 0.5 * a.mass * (a.vx * a.vx + a.vy * a.vy + a.vz * a.vz)
    for j <- i + 1 until bodies.length do
      val b = bodies(j)
      val dx = a.x - b.x
      val dy = a.y - b.y
      val dz = a.z - b.z
      e -= a.mass * b.mass / math.sqrt(dx * dx + dy * dy + dz * dz)
  e

@JSExportTopLevel("run")
def run(n: Int): Int =
  val bodies = system()
  offsetMomentum(bodies)
  for _ <- 0 until n do advance(bodies, 0.01)
  (energy(bodies) * 1e9).toInt
