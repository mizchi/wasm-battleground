const std = @import("std");
const allocator = std.heap.wasm_allocator;

export fn run(size: i32) i32 {
    const n: usize = @intCast(size);
    const composite = allocator.alloc(u8, n + 1) catch unreachable;
    defer allocator.free(composite);
    @memset(composite, 0);
    var i: usize = 2;
    while (i * i <= n) : (i += 1) {
        if (composite[i] != 0) continue;
        var j = i * i;
        while (j <= n) : (j += i) composite[j] = 1;
    }
    var count: i32 = 0;
    for (composite[2..]) |c| {
        if (c == 0) count += 1;
    }
    return count;
}
