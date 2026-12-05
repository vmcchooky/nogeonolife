#!/usr/bin/env python3
"""Soát bản đồ trước khi mở trình duyệt — xuất PNG từ đúng dữ liệu của app.

    python3 scripts/preview-atlas.py --theme dark --open asean,usa,africa

Vẽ theo cùng quy tắc với `src/components/AtlasMap.tsx`:
  · đất vẽ bằng XOR từng subpath = fill-rule "evenodd" của SVG (hồ tự trừ)
  · vùng chưa mở: đất xám; vùng đã mở: đất sáng, cắt bằng quầng tròn (mask)
  · lộ trình nối các vùng theo thứ tự chặng, vẽ dần tới chặng xa nhất đã mở
  · nhãn địa danh chỉ hiện ở vùng đã mở (tier 1 luôn hiện)

Đây là công cụ soát nội bộ, không nằm trong bundle.
"""
from __future__ import annotations

import argparse
import json
import math
import re
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
GEOMETRY = json.loads((ROOT / "src/lib/atlas-geometry.json").read_text())
REGIONS_SRC = (ROOT / "src/lib/regions.ts").read_text()

SEA = 2  # hệ số phóng to khi xuất PNG (1000×500 → 2000×1000)

PALETTE = {
    "light": {
        "water": "#E4EAF6",
        "land_locked": "#CBD2DE",
        "land_open": "#FFFFFF",
        "coast": "#AFB9C9",
        "grid": "#D5DCE8",
        "equator": "#9AA6B8",
        "ink": "#16161C",
        "accent": "#3A4353",
        "glow": "#8E9BB0",
        "route_pending": "#C3CBDA",
        "route_done": "#3A4353",
        "label": "#707B8C",
    },
    "dark": {
        "water": "#08090F",
        "land_locked": "#14181F",
        "land_open": "#1E2432",
        "coast": "#3C4454",
        "grid": "#1B2028",
        "equator": "#313A49",
        "ink": "#E8EBF4",
        "accent": "#E8EBF4",
        "glow": "#4C5769",
        "route_pending": "#333B4A",
        "route_done": "#E8EBF4",
        "label": "#7C8698",
    },
}

W, H = GEOMETRY["width"], GEOMETRY["height"]
SCALE, TX, TY = GEOMETRY["projection"]["scale"], GEOMETRY["projection"]["tx"], GEOMETRY["projection"]["ty"]


def project(lon: float, lat: float) -> tuple[float, float]:
    lam, phi = math.radians(lon), math.radians(lat)
    p2, p4 = phi * phi, phi ** 4
    x = lam * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)))
    y = -phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))
    return x * SCALE + TX, y * SCALE + TY


def parse_regions() -> list[dict]:
    """Bóc từng khối vùng trong regions.ts (đủ trường cho bản xem trước)."""
    blocks = re.split(r"\n  \{\n(?=    id: )", REGIONS_SRC)[1:]
    parsed = []
    for block in blocks:
        rid = re.search(r'id: "([^"]+)"', block).group(1)
        title = re.search(r'title: "([^"]+)"', block).group(1)
        anchor = re.search(r"anchor: \{ lon: (-?[\d.]+), lat: (-?[\d.]+) \}", block)
        halo = re.search(r"halo: \{ lon: (-?[\d.]+), lat: (-?[\d.]+), radiusKm: (\d+) \}", block)
        labels = [
            {
                "text": m.group(1),
                "lon": float(m.group(2)),
                "lat": float(m.group(3)),
                "tier": int(m.group(4)) if m.group(4) else 2,
                "ocean": "ocean: true" in m.group(0),
            }
            for m in re.finditer(
                r'\{ text: "([^"]+)", lon: (-?[\d.]+), lat: (-?[\d.]+)(?:, tier: (\d))?[^}]*\}', block
            )
        ]
        parsed.append(
            {
                "global": 'kind: "global"' in block,
                "id": rid,
                "title": title,
                "anchor": (float(anchor.group(1)), float(anchor.group(2))),
                "halo": (float(halo.group(1)), float(halo.group(2)), int(halo.group(3))),
                "labels": labels,
            }
        )
    return parsed


def subpath_polygons(path: str) -> list[list[tuple[float, float]]]:
    polys = []
    for sub in re.findall(r"M[^M]*", path):
        numbers = [float(n) for n in re.findall(r"-?\d+(?:\.\d+)?", sub)]
        pts = [(numbers[i], numbers[i + 1]) for i in range(0, len(numbers) - 1, 2)]
        if len(pts) > 2:
            polys.append(pts)
    return polys


def land_mask(size: tuple[int, int], sf: int) -> Image.Image:
    mask = Image.new("1", size, 0)
    for poly in subpath_polygons(GEOMETRY["land"]):
        layer = Image.new("1", size, 0)
        ImageDraw.Draw(layer).polygon([(x * sf, y * sf) for x, y in poly], fill=1)
        mask = ImageChops.logical_xor(mask, layer)
    return mask


def soft_circle(size, centre, radius, sf, power=1.0):
    """Mô phỏng radialGradient của SVG: opacity giảm dần từ tâm ra mép.

    Vẽ ~24 vòng đồng tâm thay cho việc gọi thư viện ngoài; mỗi vòng là một
    bước alpha, chồng lên nhau theo phép "lighter" để ra gradient mượt.
    """
    layer = Image.new("L", size, 0)
    draw = ImageDraw.Draw(layer)
    cx, cy = centre[0] * sf, centre[1] * sf
    full = radius * sf
    steps = 26
    for step in range(steps, 0, -1):
        r = full * step / steps
        t = step / steps
        alpha = int(255 * (1 - t) ** 1.6 * power)
        if alpha <= 0:
            continue
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=alpha)
    return layer


def voyage_points(regions):
    return [project(*r["anchor"]) for r in regions]


def polyline_through(points, samples=24):
    """Catmull-Rom, giống `voyagePath()` trong component."""
    out = [points[0]]
    for index in range(len(points) - 1):
        p0 = points[index - 1] if index > 0 else points[index]
        p1, p2 = points[index], points[index + 1]
        p3 = points[index + 2] if index + 2 < len(points) else p2
        for step in range(1, samples + 1):
            t = step / samples
            t2, t3 = t * t, t * t * t
            out.append(
                (
                    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t
                           + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
                           + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t
                           + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
                           + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
                )
            )
    return out


def km_to_units(km: float) -> float:
    return (km / 111.32) * ((math.pi / 180) * 0.8707 * SCALE)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--theme", default="light", choices=PALETTE)
    parser.add_argument("--open", default="", help="id vùng đã mở, cách nhau dấu phẩy")
    parser.add_argument("--out", default="")
    args = parser.parse_args()

    palette = PALETTE[args.theme]
    opened = {item.strip() for item in args.open.split(",") if item.strip()}
    regions = parse_regions()
    size = (W * SEA, H * SEA)

    # 1. đất: nền khoá + lớp mở cắt bằng quầng
    base = Image.new("RGB", size, palette["water"])
    mask_land = land_mask(size, SEA)
    base.paste(palette["land_locked"], mask=mask_land.convert("L"))

    halo_layer = Image.new("L", size, 0)
    global_open = any(r.get("global") and r["id"] in opened for r in regions)
    if global_open:
        halo_layer = Image.new("L", size, 255)
    for region in regions:
        if region["id"] not in opened:
            continue
        if region.get("global"):
            continue
        lon, lat, km = region["halo"]
        halo_layer = ImageChops.lighter(
            halo_layer, soft_circle(size, project(lon, lat), km_to_units(km), SEA)
        )
    open_mask = ImageChops.multiply(mask_land.convert("L"), halo_layer)
    base.paste(palette["land_open"], mask=open_mask)

    draw = ImageDraw.Draw(base, "RGBA")
    font = ImageFont.load_default()

    # 2. lưới + xích đạo
    def to_px(line):
        return [(x * SEA, y * SEA) for x, y in
                ((float(a), float(b)) for a, b in re.findall(r"[ML]([-\d.]+) ([-\d.]+)", line))]

    for line in GEOMETRY["graticule"]["meridians"] + GEOMETRY["graticule"]["parallels"]:
        draw.line(to_px(line), fill=palette["grid"], width=SEA)
    for special in GEOMETRY["special"]:
        draw.line(to_px(special["d"]), fill=palette["equator"],
                  width=(2 if special["kind"] == "equator" else 1) * SEA)

    # 3. cung "chặng tiếp theo": từ vùng đang chọn tới vùng kế tiếp chưa mở
    if opened:
        from_index = max((i for i, r in enumerate(regions) if r["id"] in opened), default=0)
        for step in range(1, len(regions) + 1):
            cand = regions[(from_index + step) % len(regions)]
            if cand["id"] in opened:
                continue
            a = project(*regions[from_index]["anchor"])
            b = project(*cand["anchor"])
            dx, dy = b[0] - a[0], b[1] - a[1]
            ln = math.hypot(dx, dy) or 1
            off = ln * 0.22 * (1 if dx * dy < 0 else -1)
            cx, cy = (a[0] + b[0]) / 2 - dy / ln * off, (a[1] + b[1]) / 2 + dx / ln * off
            curve = []
            for i in range(41):
                t = i / 40
                curve.append(((1-t)**2 * a[0] + 2*(1-t)*t*cx + t*t*b[0],
                              (1-t)**2 * a[1] + 2*(1-t)*t*cy + t*t*b[1]))
            draw.line([(x * SEA, y * SEA) for x, y in curve], fill=palette["route_done"], width=2 * SEA)
            mid = ((a[0] + 2*cx + b[0]) / 4, (a[1] + 2*cy + b[1]) / 4)
            draw.text((mid[0]*SEA - 40, mid[1]*SEA - 12), f"CHANG TIEP · {cand['title'].upper()}",
                      fill=palette["ink"], font=font)
            break

    # 4. nhãn + pin
    for index, region in enumerate(regions):
        is_open = region["id"] in opened
        lon, lat = region["anchor"]
        cx, cy = project(lon, lat)
        cx, cy = cx * SEA, cy * SEA
        r = 11 * SEA
        if region.get("global"):
            g = 13 * SEA
            if is_open:
                draw.ellipse([cx - g, cy - g, cx + g, cy + g], fill=palette["accent"])
            else:
                draw.ellipse([cx - g, cy - g, cx + g, cy + g], outline=palette["accent"], width=2 * SEA)
            draw.text((cx + g + 6, cy - 6), region["title"], fill=palette["ink"], font=font)
            continue
        if is_open:
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=palette["accent"])
            draw.text((cx + r + 6, cy - 6), region["title"], fill=palette["ink"], font=font)
        else:
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=palette["water"],
                         outline=palette["accent"], width=2 * SEA)
            draw.text((cx - 4, cy - 5), str(index + 1), fill=palette["accent"], font=font)

    for region in regions:
        if region["id"] not in opened or region.get("global"):
            continue
        for label in region["labels"]:
            if label["tier"] > 2:
                continue
            lx, ly = project(label["lon"], label["lat"])
            draw.text((lx * SEA - 10, ly * SEA), label["text"] if label["ocean"] else label["text"].upper(), fill=palette["label"], font=font)

    out = Path(args.out) if args.out else ROOT / "docs" / f"atlas-{args.theme}.png"
    base.save(out)
    print(f"{len(regions)} vùng · {len(opened)} đã mở · {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
