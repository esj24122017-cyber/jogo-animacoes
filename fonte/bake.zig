// baker de luz: sol + céu + 2 rebotes (entra por portas, janelas e buracos) e AO
const V = @Vector(3, f32);
const Node = struct { lo: V, hi: V, a: u32, n: u32 };
var T: [*]f32 = undefined;
var F: [*]u8 = undefined; // 1 = folhagem: deixa passar metade da luz
var ids: [*]u32 = undefined;
var nodes: [*]Node = undefined;
var used: u32 = 1;
var io: [*]f32 = undefined;
var seed: u32 = 1;
fn mem(comptime X: type, n: usize) [*]X {
    const pages = (n * @sizeOf(X) + 65535) / 65536;
    const old: usize = @intCast(@wasmMemoryGrow(0, pages));
    return @ptrFromInt(old * 65536);
}
export fn init(n: u32, samples: u32) [*]f32 {
    T = mem(f32, n * 9); F = mem(u8, n); ids = mem(u32, n); nodes = mem(Node, n * 2);
    io = mem(f32, samples * 6);
    return T;
}
export fn flags() [*]u8 { return F; }
export fn buf() [*]f32 { return io; }
fn vert(t: u32, k: u32) V { const i = t * 9 + k * 3; return .{ T[i], T[i + 1], T[i + 2] }; }
fn mid(t: u32, ax: usize) f32 { const s: [3]f32 = vert(t, 0) + vert(t, 1) + vert(t, 2); return s[ax]; }
fn split(at: u32, a: u32, n: u32) void {
    var lo: V = @splat(1e9); var hi: V = @splat(-1e9);
    for (a..a + n) |i| for (0..3) |k| { const v = vert(ids[i], @intCast(k)); lo = @min(lo, v); hi = @max(hi, v); };
    nodes[at] = .{ .lo = lo, .hi = hi, .a = a, .n = n };
    if (n <= 4) return;
    const d = hi - lo;
    const ax: usize = if (d[0] > d[1] and d[0] > d[2]) 0 else if (d[1] > d[2]) 1 else 2;
    var l: i64 = a; var r: i64 = a + n - 1; const k: i64 = a + n / 2;
    while (l < r) {
        const p = mid(ids[@intCast(k)], ax); var i = l; var j = r;
        while (i <= j) {
            while (mid(ids[@intCast(i)], ax) < p) i += 1;
            while (mid(ids[@intCast(j)], ax) > p) j -= 1;
            if (i <= j) { const x = ids[@intCast(i)]; ids[@intCast(i)] = ids[@intCast(j)]; ids[@intCast(j)] = x; i += 1; j -= 1; }
        }
        if (j < k) l = i;
        if (k < i) r = j;
    }
    const c = used; used += 2;
    nodes[at].a = c; nodes[at].n = 0;
    split(c, a, n / 2); split(c + 1, a + n / 2, n - n / 2);
}
export fn build(n: u32) void { for (0..n) |i| ids[i] = @intCast(i); used = 1; split(0, 0, n); }
fn dot(a: V, b: V) f32 { return @reduce(.Add, a * b); }
fn cross(a: V, b: V) V { return .{ a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0] }; }
fn mul(a: V, s: f32) V { return a * @as(V, @splat(s)); }
fn norm(a: V) V { return mul(a, 1 / @sqrt(dot(a, a) + 1e-20)); }
fn rnd() f32 { seed ^= seed << 13; seed ^= seed >> 17; seed ^= seed << 5; return @as(f32, @floatFromInt(seed >> 8)) / 16777216.0; }
const Hit = struct { t: f32, id: u32 };
fn trace(o: V, d: V, any: bool) Hit {
    var best = Hit{ .t = 1e9, .id = 0 };
    const inv = @as(V, @splat(1)) / d;
    var st: [64]u32 = undefined; var sp: usize = 1; st[0] = 0;
    while (sp > 0) {
        sp -= 1; const nd = nodes[st[sp]];
        const a = (nd.lo - o) * inv; const b = (nd.hi - o) * inv;
        const near = @reduce(.Max, @min(a, b)); const far = @reduce(.Min, @max(a, b));
        if (far < @max(near, 0) or near > best.t) continue;
        if (nd.n == 0) { const l = nodes[nd.a]; const r = nodes[nd.a + 1]; const lf: u32 = if (dot(l.lo + l.hi - r.lo - r.hi, d) < 0) 0 else 1; st[sp] = nd.a + 1 - lf; st[sp + 1] = nd.a + lf; sp += 2; continue; }
        for (nd.a..nd.a + nd.n) |i| {
            const t = ids[i]; const p0 = vert(t, 0); const e1 = vert(t, 1) - p0; const e2 = vert(t, 2) - p0;
            const p = cross(d, e2); const det = dot(e1, p); if (@abs(det) < 1e-9) continue;
            const s = o - p0; const u = dot(s, p) / det; if (u < 0 or u > 1) continue;
            const q = cross(s, e1); const v = dot(d, q) / det; if (v < 0 or u + v > 1) continue;
            const k = dot(e2, q) / det;
            if (k > 0.002 and k < best.t) {
                if (F[t] == 1 and rnd() < 0.5) continue;
                best = .{ .t = k, .id = t };
                if (any) return best;
            }
        }
    }
    return best;
}
const SUN = V{ 0.54, 0.73, 0.42 };
const SKY = V{ 0.62, 0.74, 1.0 };
fn sun(p: V, n: V) V {
    const d = norm(SUN + V{ rnd() - 0.5, rnd() - 0.5, rnd() - 0.5 } * @as(V, @splat(0.04)));
    const c = dot(n, d);
    if (c <= 0 or trace(p, d, true).t < 1e9) return @splat(0);
    return mul(.{ 1.25, 1.08, 0.82 }, c);
}
fn hemi(n: V) V {
    const z = rnd() * 2 - 1; const a = rnd() * 6.2831853; const r = @sqrt(1 - z * z);
    return norm(n + V{ r * @cos(a), r * @sin(a), z });
}
export fn bake(count: u32, rays: u32, first: u32) void {
    for (0..count) |s| {
        seed = (first + @as(u32, @intCast(s))) *% 2654435761 | 1;
        const e = io + s * 6;
        const n = norm(.{ e[3], e[4], e[5] });
        const p = V{ e[0], e[1], e[2] } + mul(n, 0.01);
        var direct: V = @splat(0); var ind: V = @splat(0); var open: f32 = 0;
        for (0..4) |_| direct += sun(p, n);
        for (0..rays) |_| {
            var o = p; var d = hemi(n); var w: V = @splat(1);
            for (0..4) |b| {
                const h = trace(o, d, false);
                if (b == 0 and h.t > 0.8) open += 1;
                if (h.t >= 1e9) { ind += w * SKY; break; }
                var m = norm(cross(vert(h.id, 1) - vert(h.id, 0), vert(h.id, 2) - vert(h.id, 0)));
                if (dot(m, d) > 0) m = -m;
                o = o + mul(d, h.t) + mul(m, 0.01);
                w *= @splat(0.75);
                ind += w * sun(o, m);
                d = hemi(m);
            }
        }
        const k: f32 = @floatFromInt(rays);
        const ao = 0.55 + 0.45 * open / k;
        const c = mul(direct, 0.25) + mul(ind, ao / k) + V{ 0.17, 0.17, 0.19 };
        const o3: [3]f32 = c; for (o3, 0..) |x, j| e[j] = @min(255, @sqrt(x * 0.5) * 255);
    }
}
