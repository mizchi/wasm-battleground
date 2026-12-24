#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let n = n as usize;
    let mut composite = vec![0u8; n + 1];
    let mut i = 2;
    while i * i <= n {
        if composite[i] == 0 {
            let mut j = i * i;
            while j <= n {
                composite[j] = 1;
                j += i;
            }
        }
        i += 1;
    }
    composite[2..].iter().filter(|&&c| c == 0).count() as i32
}
