use std::fmt::Write;

#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let mut text = String::new();
    for i in 0..n {
        write!(text, "{i},").unwrap();
    }

    let mut h = 0x811c9dc5u32;
    for byte in text.bytes() {
        h = (h ^ byte as u32).wrapping_mul(0x01000193);
    }

    let mut sum = 0i32;
    for part in text.split(',') {
        if !part.is_empty() {
            sum = sum.wrapping_add(part.parse::<i32>().unwrap());
        }
    }
    h as i32 ^ sum
}
