#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
হিরো সেকশনের বাংলাদেশ ম্যাপ-অ্যানিমেশনের ডেটা (assets/js/bd-map-data.js) তৈরির স্ক্রিপ্ট (ঐচ্ছিক)

সীমানার উৎস: geoBoundaries (CC BY 4.0) — PyPI প্যাকেজ `bd-offline-geocoder`-এর ভেতরের
  bgd_admin2.geojson (৬৪ জেলা), bgd_admin3.geojson (উপজেলা), bgd_admin4_simplified.geojson (ইউনিয়ন)

ব্যবহার:
    pip install shapely bd-offline-geocoder
    python3 _tools/build_hero_map_data.py /path/to/bd_offline_geocoder/data/boundaries

বদলাতে চাইলে নিচের TARGET_* ঠিক করে আবার চালান (অন্য জেলা/উপজেলা/ইউনিয়নও দেখানো যাবে)।
"""
import json
import math
import sys
from pathlib import Path

from shapely.geometry import shape, MultiPolygon, Polygon

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
OUT = Path(__file__).resolve().parent.parent / "assets" / "js" / "bd-map-data.js"

TARGET_DISTRICT = "Munshiganj"
TARGET_UPAZILA = "Sreenagar"
TARGET_UNION_NAME = "Baraikhali"      # TARGET_UPAZILA-র ভেতরের ইউনিয়ন

LON0, LAT0, K = 88.0, 26.7, 1000.0
COS = math.cos(math.radians(23.7))


def proj(lon, lat):
    return ((lon - LON0) * COS * K, (LAT0 - lat) * K)


def load(name):
    return json.load(open(SRC / name, encoding="utf-8"))["features"]


def polys(geom):
    if isinstance(geom, Polygon):
        return [geom]
    if isinstance(geom, MultiPolygon):
        return list(geom.geoms)
    return [g for g in getattr(geom, "geoms", []) if isinstance(g, Polygon)]


def path_of(geom, tol, dec, min_area=0.0):
    g = geom.simplify(tol, preserve_topology=True)
    parts = []
    for p in polys(g):
        if p.area < min_area:
            continue
        for ring in [p.exterior] + list(p.interiors):
            pts = [proj(x, y) for x, y in ring.coords]
            s = "M" + " ".join("%.*f,%.*f" % (dec, x, dec, y) for x, y in pts[:-1]) + "Z"
            parts.append(s)
    return "".join(parts)


def centroid(geom):
    c = geom.centroid
    if not geom.contains(c):
        c = geom.representative_point()
    return proj(c.x, c.y)


def mst_edges(points, start):
    """Prim: লাইনগুলো শুরুর বিন্দু থেকে ছড়িয়ে পড়ার ক্রমে সাজানো (অ্যানিমেশনে ধাপে ধাপে আঁকা হয়)।"""
    n = len(points)
    done = {start}
    edges = []
    while len(done) < n:
        best = None
        for i in done:
            for j in range(n):
                if j in done:
                    continue
                d = math.dist(points[i], points[j])
                if best is None or d < best[0]:
                    best = (d, i, j)
        _, i, j = best
        edges.append((i, j))
        done.add(j)
    return edges


def edge_paths(points, edges, dec):
    return ["M%.*f,%.*f L%.*f,%.*f" % (dec, points[i][0], dec, points[i][1], dec, points[j][0], dec, points[j][1]) for i, j in edges]


def dots(points, dec):
    return "".join("M%.*f,%.*f h0.01" % (dec, x, dec, y) for x, y in points)


def bbox(geom):
    x0, y0, x1, y1 = geom.bounds
    ax, ay = proj(x0, y1)
    bx, by = proj(x1, y0)
    return [round(ax, 1), round(ay, 1), round(bx - ax, 1), round(by - ay, 1)]


def main():
    a2, a3, a4 = load("bgd_admin2.geojson"), load("bgd_admin3.geojson"), load("bgd_admin4_simplified.geojson")

    # ---- জেলা ----
    dist = [(f["properties"]["adm2_name"], shape(f["geometry"])) for f in a2]
    d_paths = [path_of(g, 0.012, 0, min_area=0.0006) for _, g in dist]
    d_pts = [centroid(g) for _, g in dist]
    mun_idx = [n for n, _ in dist].index(TARGET_DISTRICT)
    start = [n for n, _ in dist].index(TARGET_DISTRICT)   # শুরু = মুন্সিগঞ্জ (আগে "Dhaka" ছিল — তাই dEdgeTo-তে ঢাকা বাদ পড়ত)
    d_edges = mst_edges(d_pts, start)
    mun_geom = dist[mun_idx][1]
    out = {
        "w": round((92.8 - LON0) * COS * K), "h": round((LAT0 - 20.5) * K),
        "districts": d_paths, "mun": mun_idx,
        "dEdges": edge_paths(d_pts, d_edges, 0), "dNodes": dots(d_pts, 0),
        "dEdgeTo": [j for _, j in d_edges],
    }

    # ---- জেলার উপজেলা ----
    ups = [(f["properties"]["adm3_name"], shape(f["geometry"])) for f in a3 if f["properties"]["adm2_name"] == TARGET_DISTRICT]
    u_pts = [centroid(g) for _, g in ups]
    sree_idx = [n for n, _ in ups].index(TARGET_UPAZILA)
    u_edges = mst_edges(u_pts, [n for n, _ in ups].index("Munshiganj Sadar"))
    out["mun_d"] = {
        "box": bbox(mun_geom), "outline": path_of(mun_geom, 0.0015, 1),
        "upazilas": [path_of(g, 0.0015, 1) for _, g in ups], "sel": sree_idx,
        "edges": edge_paths(u_pts, u_edges, 1), "nodes": dots(u_pts, 1),
    }

    # ---- উপজেলার ইউনিয়ন ----
    sg = ups[sree_idx][1]
    uni = [(f["properties"]["shapeName"], shape(f["geometry"])) for f in a4 if shape(f["geometry"]).representative_point().within(sg)]
    n_pts = [centroid(g) for _, g in uni]
    names = [n for n, _ in uni]
    t_idx = names.index(TARGET_UNION_NAME)
    s_idx = names.index("Sreenagar") if "Sreenagar" in names else 0
    n_edges = mst_edges(n_pts, s_idx)
    out["sree_d"] = {
        "box": bbox(sg), "outline": path_of(sg, 0.0004, 1),
        "unions": [path_of(g, 0.0004, 1) for _, g in uni], "sel": t_idx,
        "edges": edge_paths(n_pts, n_edges, 1), "nodes": dots(n_pts, 1),
        "tbox": bbox(uni[t_idx][1]), "tc": [round(n_pts[t_idx][0], 1), round(n_pts[t_idx][1], 1)],
    }

    js = "/* স্বয়ংক্রিয়ভাবে তৈরি — _tools/build_hero_map_data.py । সীমানা: geoBoundaries (CC BY 4.0) */\nwindow.BNB_MAP=" + json.dumps(out, separators=(",", ":")) + ";\n"
    OUT.write_text(js, encoding="utf-8")
    print("লেখা হয়েছে:", OUT, "(%d KB)" % (len(js) // 1024), "| জেলা", len(d_paths), "উপজেলা", len(ups), "ইউনিয়ন", len(uni), names)


if __name__ == "__main__":
    main()
