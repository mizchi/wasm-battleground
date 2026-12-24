use std::collections::HashMap;

fn xorshift32(x: &mut u32) -> u32 {
    *x ^= *x << 13;
    *x ^= *x >> 17;
    *x ^= *x << 5;
    *x
}

#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let keys = (n as u32 >> 1) + 1;
    let mut counts: HashMap<u32, i32> = HashMap::new();
    let mut x = 2463534242;
    for _ in 0..n {
        *counts.entry(xorshift32(&mut x) % keys).or_insert(0) += 1;
    }
    for key in (0..keys).step_by(3) {
        counts.remove(&key);
    }
    let mut h = counts.len() as i32;
    for key in 0..keys {
        if let Some(value) = counts.get(&key) {
            h = h.wrapping_mul(31).wrapping_add(key as i32 ^ value);
        }
    }
    h
}
