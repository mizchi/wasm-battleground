const std = @import("std");
const allocator = std.heap.wasm_allocator;

fn xorshift32(x: *u32) u32 {
    x.* ^= x.* << 13;
    x.* ^= x.* >> 17;
    x.* ^= x.* << 5;
    return x.*;
}

export fn run(n: i32) i32 {
    const keys = (@as(u32, @intCast(n)) >> 1) + 1;
    var counts: std.AutoHashMapUnmanaged(u32, i32) = .empty;
    defer counts.deinit(allocator);
    var x: u32 = 2463534242;
    var i: i32 = 0;
    while (i < n) : (i += 1) {
        const entry = counts.getOrPut(allocator, xorshift32(&x) % keys) catch unreachable;
        if (!entry.found_existing) entry.value_ptr.* = 0;
        entry.value_ptr.* += 1;
    }
    var key: u32 = 0;
    while (key < keys) : (key += 3) _ = counts.remove(key);
    var h: i32 = @intCast(counts.count());
    key = 0;
    while (key < keys) : (key += 1) {
        if (counts.get(key)) |value| h = h *% 31 +% (@as(i32, @intCast(key)) ^ value);
    }
    return h;
}
