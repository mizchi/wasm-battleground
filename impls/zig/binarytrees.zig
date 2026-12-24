const std = @import("std");
const allocator = std.heap.wasm_allocator;

const Node = struct {
    left: ?*Node,
    right: ?*Node,

    fn make(depth: i32) *Node {
        const node = allocator.create(Node) catch unreachable;
        node.* = if (depth == 0)
            .{ .left = null, .right = null }
        else
            .{ .left = make(depth - 1), .right = make(depth - 1) };
        return node;
    }

    fn count(node: *const Node) i32 {
        const left = node.left orelse return 1;
        return 1 + left.count() + node.right.?.count();
    }

    fn drop(node: *Node) void {
        if (node.left) |left| {
            left.drop();
            node.right.?.drop();
        }
        allocator.destroy(node);
    }
};

fn countTemporary(depth: i32) i32 {
    const tree = Node.make(depth);
    defer tree.drop();
    return tree.count();
}

export fn run(n: i32) i32 {
    var total = countTemporary(n + 1);
    const long_lived = Node.make(n);
    defer long_lived.drop();
    var depth: i32 = 4;
    while (depth <= n) : (depth += 2) {
        var i = @as(i32, 1) << @intCast(n - depth + 4);
        while (i > 0) : (i -= 1) total +%= countTemporary(depth);
    }
    return total +% long_lived.count();
}
