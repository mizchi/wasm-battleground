const std = @import("std");
const allocator = std.heap.wasm_allocator;

export fn run(n: i32) i32 {
    var text: std.ArrayList(u8) = .empty;
    defer text.deinit(allocator);
    var i: i32 = 0;
    while (i < n) : (i += 1) text.print(allocator, "{d},", .{i}) catch unreachable;

    var h: u32 = 0x811c9dc5;
    for (text.items) |byte| h = (h ^ byte) *% 0x01000193;

    var sum: i32 = 0;
    var parts = std.mem.splitScalar(u8, text.items, ',');
    while (parts.next()) |part| {
        if (part.len != 0) sum +%= std.fmt.parseInt(i32, part, 10) catch unreachable;
    }
    return @as(i32, @bitCast(h)) ^ sum;
}
