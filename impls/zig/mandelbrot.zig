const limit = 50;

fn escape(cx: f64, cy: f64) i32 {
    var zr: f64 = 0.0;
    var zi: f64 = 0.0;
    var i: i32 = 0;
    while (i < limit) : (i += 1) {
        const zr2 = zr * zr;
        const zi2 = zi * zi;
        if (zr2 + zi2 > 4.0) break;
        zi = 2.0 * zr * zi + cy;
        zr = zr2 - zi2 + cx;
    }
    return i;
}

export fn run(n: i32) i32 {
    const size: f64 = @floatFromInt(n);
    var total: i32 = 0;
    var y: i32 = 0;
    while (y < n) : (y += 1) {
        const cy = 2.0 * @as(f64, @floatFromInt(y)) / size - 1.0;
        var x: i32 = 0;
        while (x < n) : (x += 1) {
            const cx = 2.0 * @as(f64, @floatFromInt(x)) / size - 1.5;
            total += escape(cx, cy);
        }
    }
    return total;
}
