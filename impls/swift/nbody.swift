let solarMass = 4.0 * 3.141592653589793 * 3.141592653589793
let days = 365.24

struct Body {
  var x, y, z, vx, vy, vz, mass: Double

  init(_ x: Double, _ y: Double, _ z: Double, _ vx: Double, _ vy: Double, _ vz: Double, _ mass: Double) {
    self.x = x
    self.y = y
    self.z = z
    self.vx = vx * days
    self.vy = vy * days
    self.vz = vz * days
    self.mass = mass * solarMass
  }
}

func system() -> [Body] {
  [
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
  ]
}

func offsetMomentum(_ bodies: inout [Body]) {
  var (px, py, pz) = (0.0, 0.0, 0.0)
  for b in bodies {
    px += b.vx * b.mass
    py += b.vy * b.mass
    pz += b.vz * b.mass
  }
  bodies[0].vx = -px / solarMass
  bodies[0].vy = -py / solarMass
  bodies[0].vz = -pz / solarMass
}

func advance(_ bodies: inout [Body], _ dt: Double) {
  for i in bodies.indices {
    var a = bodies[i]
    for j in (i + 1)..<bodies.count {
      var b = bodies[j]
      let dx = a.x - b.x
      let dy = a.y - b.y
      let dz = a.z - b.z
      let d2 = dx * dx + dy * dy + dz * dz
      let mag = dt / (d2 * d2.squareRoot())
      let ma = a.mass * mag
      let mb = b.mass * mag
      a.vx -= dx * mb
      a.vy -= dy * mb
      a.vz -= dz * mb
      b.vx += dx * ma
      b.vy += dy * ma
      b.vz += dz * ma
      bodies[j] = b
    }
    bodies[i] = a
  }
  for i in bodies.indices {
    bodies[i].x += dt * bodies[i].vx
    bodies[i].y += dt * bodies[i].vy
    bodies[i].z += dt * bodies[i].vz
  }
}

func energy(_ bodies: [Body]) -> Double {
  var e = 0.0
  for (i, a) in bodies.enumerated() {
    e += 0.5 * a.mass * (a.vx * a.vx + a.vy * a.vy + a.vz * a.vz)
    for b in bodies[(i + 1)...] {
      let dx = a.x - b.x
      let dy = a.y - b.y
      let dz = a.z - b.z
      e -= a.mass * b.mass / (dx * dx + dy * dy + dz * dz).squareRoot()
    }
  }
  return e
}

@_expose(wasm, "run")
@_cdecl("run")
public func run(_ n: Int32) -> Int32 {
  var bodies = system()
  offsetMomentum(&bodies)
  for _ in 0..<n { advance(&bodies, 0.01) }
  return Int32(energy(bodies) * 1e9)
}
