"""Geometry, script-manifest, and indirect-rebound reachability validator for G1320: Hydra Bellows."""

import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CANVAS_W = 1120
CANVAS_H = 640


def extract_object_block(text, key):
    m = re.search(rf"{key}\s*:\s*\{{", text)
    if not m:
        return None
    start = m.end() - 1
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return None


def extract_array_block(text, key):
    m = re.search(rf"{key}\s*:\s*\[", text)
    if not m:
        return "[]"
    start = m.end() - 1
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "[":
            depth += 1
        elif text[i] == "]":
            depth -= 1
            if depth == 0:
                return text[start : i + 1]
    return "[]"


def parse_js_objects(arr_text):
    items = []
    depth = 0
    start = None
    for i, ch in enumerate(arr_text):
        if ch == "{":
            if depth == 0:
                start = i
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and start is not None:
                items.append(arr_text[start : i + 1])
                start = None
    return items


def num_prop(block, name, default=0.0):
    m = re.search(rf"\b{name}\s*:\s*([-+]?(?:\d*\.\d+|\d+)(?:\s*\*\s*Math\.PI|\s*/\s*\d+|))", block)
    if not m:
        m2 = re.search(rf"\b{name}\s*:\s*Math\.PI\s*/\s*(\d+)", block)
        if m2:
            return math.pi / float(m2.group(1))
        return default
    expr = m.group(1).replace("Math.PI", str(math.pi))
    try:
        return float(eval(expr, {"__builtins__": {}}, {}))
    except Exception:
        return default


def str_prop(block, name):
    m = re.search(rf"\b{name}\s*:\s*'([^']+)'", block)
    return m.group(1) if m else None


def raycast_segment(ox, oy, dx, dy, ax, ay, bx, by):
    sx = bx - ax
    sy = by - ay
    denom = dx * sy - dy * sx
    if abs(denom) < 1e-7:
        return None
    qpx = ax - ox
    qpy = ay - oy
    t = (qpx * sy - qpy * sx) / denom
    u = (qpx * dy - qpy * dx) / denom
    if t > 1e-4 and 0 <= u <= 1:
        seg_len = math.hypot(sx, sy) or 1.0
        nx, ny = -sy / seg_len, sx / seg_len
        if nx * dx + ny * dy > 0:
            nx, ny = -nx, -ny
        return (t, ox + t * dx, oy + t * dy, nx, ny)
    return None


def raycast_circle(ox, oy, dx, dy, cx, cy, r):
    fx, fy = ox - cx, oy - cy
    b = 2 * (fx * dx + fy * dy)
    c = fx * fx + fy * fy - r * r
    disc = b * b - 4 * c
    if disc < 0:
        return None
    t = (-b - math.sqrt(disc)) * 0.5
    return t if t > 1e-4 else None


def check_script_manifest():
    html_path = os.path.join(ROOT, "index.html")
    with open(html_path, "r", encoding="utf-8") as f:
        html = f.read()
    scripts = re.findall(r'<script[^>]+src="([^"]+)"', html)
    assert len(scripts) >= 15, f"Expected >= 15 script tags, found {len(scripts)}"
    for s in scripts:
        full = os.path.join(ROOT, s.replace("/", os.sep))
        assert os.path.isfile(full), f"Missing script referenced in index.html: {s}"
    print(f"[OK] Verified {len(scripts)} script files referenced in index.html")


def validate_level(lvl_num):
    path = os.path.join(ROOT, "js", "levels", f"level{lvl_num}.js")
    assert os.path.isfile(path), f"Missing level file: {path}"
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()

    bellows_blk = extract_object_block(src, "bellows")
    bx = num_prop(bellows_blk, "x")
    by = num_prop(bellows_blk, "y")
    assert 40 <= bx <= CANVAS_W - 40 and 40 <= by <= CANVAS_H - 40, f"Level {lvl_num} bellows out of bounds"

    walls = []
    for w_blk in parse_js_objects(extract_array_block(src, "walls")):
        cx = num_prop(w_blk, "cx")
        cy = num_prop(w_blk, "cy")
        length = num_prop(w_blk, "length", 120)
        angle = num_prop(w_blk, "angle", 0)
        half = length * 0.5
        ax, ay = cx - math.cos(angle) * half, cy - math.sin(angle) * half
        bx_w, by_w = cx + math.cos(angle) * half, cy + math.sin(angle) * half
        walls.append((ax, ay, bx_w, by_w))

    hearths = []
    for h_blk in parse_js_objects(extract_array_block(src, "hearths")):
        hid = str_prop(h_blk, "id")
        hx = num_prop(h_blk, "x")
        hy = num_prop(h_blk, "y")
        assert 40 <= hx <= CANVAS_W - 40 and 40 <= hy <= CANVAS_H - 40, f"Level {lvl_num} hearth {hid} out of bounds"
        hearths.append((hid, hx, hy))

    assert len(hearths) >= 2, f"Level {lvl_num} needs at least 2 hearths"
    hearth_ids = {h[0] for h in hearths}

    links_blk = extract_array_block(src, "links")
    for a, b in re.findall(r"\[\s*'([^']+)'\s*,\s*'([^']+)'\s*\]", links_blk):
        assert a in hearth_ids and b in hearth_ids, f"Level {lvl_num} invalid link {a}->{b}"

    # Verify indirect rebound reachability for every hearth across aim sweep
    reached = set()
    for deg in range(-78, 79, 1):
        ang = math.radians(deg)
        ox = bx + math.cos(ang) * 44
        oy = by + math.sin(ang) * 44
        dx, dy = math.cos(ang), math.sin(ang)
        bounces = 0
        for _ in range(4):
            best_t = None
            best_hit = None
            for ax, ay, wx, wy in walls:
                hit = raycast_segment(ox, oy, dx, dy, ax, ay, wx, wy)
                if hit and (best_t is None or hit[0] < best_t):
                    best_t = hit[0]
                    best_hit = hit
            for hid, hx, hy in hearths:
                ht = raycast_circle(ox, oy, dx, dy, hx, hy, 34)
                if ht and (best_t is None or ht < best_t):
                    if bounces >= 1:
                        reached.add(hid)
                    best_t = ht
                    best_hit = None
                    break
            if not best_hit:
                break
            _, hx_w, hy_w, nx, ny = best_hit
            dot = dx * nx + dy * ny
            dx = dx - 2 * dot * nx
            dy = dy - 2 * dot * ny
            ox = hx_w + nx * 2
            oy = hy_w + ny * 2
            bounces += 1

    missing = hearth_ids - reached
    assert not missing, f"Level {lvl_num} hearths unreachable by indirect rebound: {missing}"
    print(f"[OK] Level {lvl_num}: {len(hearths)} hearths, {len(walls)} walls, all hearths reachable via indirect rebound")


if __name__ == "__main__":
    check_script_manifest()
    for n in range(1, 6):
        validate_level(n)
    print("ALL LEVEL VALIDATIONS PASSED")
