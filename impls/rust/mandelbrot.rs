const LIMIT: i32 = 50;

fn escape(cx: f64, cy: f64) -> i32 {
    let mut zr = 0.0;
    let mut zi = 0.0;
    let mut i = 0;
    while i < LIMIT {
        let r2 = zr * zr;
        let i2 = zi * zi;
        if r2 + i2 > 4.0 {
            break;
        }
        zi = 2.0 * zr * zi + cy;
        zr = r2 - i2 + cx;
        i += 1;
    }
    i
}

#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let mut total = 0;
    for y in 0..n {
        let cy = 2.0 * y as f64 / n as f64 - 1.0;
        for x in 0..n {
            let cx = 2.0 * x as f64 / n as f64 - 1.5;
            total += escape(cx, cy);
        }
    }
    total
}
