fn xorshift32(x: &mut u32) -> u32 {
    *x ^= *x << 13;
    *x ^= *x >> 17;
    *x ^= *x << 5;
    *x
}

fn quicksort(a: &mut [i32], lo: i32, hi: i32) {
    if lo >= hi {
        return;
    }
    let pivot = a[(lo + ((hi - lo) >> 1)) as usize];
    let mut i = lo;
    let mut j = hi;
    while i <= j {
        while a[i as usize] < pivot {
            i += 1;
        }
        while a[j as usize] > pivot {
            j -= 1;
        }
        if i <= j {
            a.swap(i as usize, j as usize);
            i += 1;
            j -= 1;
        }
    }
    quicksort(a, lo, j);
    quicksort(a, i, hi);
}

#[unsafe(no_mangle)]
pub extern "C" fn run(n: i32) -> i32 {
    let mut x = 2463534242;
    let mut a: Vec<i32> = (0..n).map(|_| xorshift32(&mut x) as i32).collect();
    quicksort(&mut a, 0, n - 1);
    a.iter().fold(0i32, |h, &v| h.wrapping_mul(31).wrapping_add(v))
}
