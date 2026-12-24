const std = @import("std");
const allocator = std.heap.wasm_allocator;

fn xorshift32(x: *u32) u32 {
    x.* ^= x.* << 13;
    x.* ^= x.* >> 17;
    x.* ^= x.* << 5;
    return x.*;
}

fn quicksort(a: []i32, lo: i32, hi: i32) void {
    if (lo >= hi) return;
    const pivot = a[@intCast(lo + ((hi - lo) >> 1))];
    var i = lo;
    var j = hi;
    while (i <= j) {
        while (a[@intCast(i)] < pivot) i += 1;
        while (a[@intCast(j)] > pivot) j -= 1;
        if (i <= j) {
            std.mem.swap(i32, &a[@intCast(i)], &a[@intCast(j)]);
            i += 1;
            j -= 1;
        }
    }
    quicksort(a, lo, j);
    quicksort(a, i, hi);
}

export fn run(n: i32) i32 {
    const a = allocator.alloc(i32, @intCast(n)) catch unreachable;
    defer allocator.free(a);
    var x: u32 = 2463534242;
    for (a) |*v| v.* = @bitCast(xorshift32(&x));
    quicksort(a, 0, n - 1);
    var h: i32 = 0;
    for (a) |v| h = h *% 31 +% v;
    return h;
}
