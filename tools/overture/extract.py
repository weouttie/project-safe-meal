#!/usr/bin/env python3
"""Extract Overture Maps places for one area as Project Safe Meal records.

Reads the Overture Places theme straight from Overture's public bucket
(no account or key needed) or from parquet files you downloaded, keeps
the categories Project Safe Meal covers (food places and experiences),
drops closed and low-confidence records, folds duplicates, and writes one
JSON record per line in the format described in FORMAT.md. Every record
carries its upstream (overture), the Overture license (CDLA-Permissive-2.0),
its GERS id and the release it came from.

Requires Python 3.9+ and DuckDB:  pip install duckdb

Examples:
  # Flushing, Queens, food places and experiences, from the public bucket
  python3 tools/overture/extract.py --release 2026-12-16.0 \\
      --bbox -73.845,40.745,-73.815,40.775 --out flushing.ndjson

  # From parquet files you downloaded yourself
  python3 tools/overture/extract.py --release 2026-12-16.0 \\
      --parquet-dir ./overture-places --bbox ... --out area.ndjson

Releases are listed at https://docs.overturemaps.org/release/latest/
"""

import argparse
import json
import math
import re
import sys
from datetime import datetime, timezone

UPSTREAM = "overture"
UPSTREAM_LICENSE = "CDLA-Permissive-2.0"
PUBLIC_BUCKET = "s3://overturemaps-us-west-2/release/{release}/theme=places/type=place/*"

# Overture basic_category -> Project Safe Meal category, for food places.
FOOD_CATEGORIES = {
    "restaurant": "RESTAURANT",
    "casual_eatery": "RESTAURANT",
    "fast_food_restaurant": "RESTAURANT",
    "food_truck_stand": "RESTAURANT",
    "cafe": "CAFE",
    "coffee_shop": "CAFE",
    "smoothie_juice_bar": "CAFE",
    "bar": "BAR",
    "brewery": "BAR",
    "winery": "BAR",
    "distillery": "BAR",
    "farmers_market": "MARKET",
}

# Overture basic_category -> Project Safe Meal category, for experiences.
EXPERIENCE_CATEGORIES = {
    "park": "PARK",
    "national_park": "PARK",
    "nature_reserve": "NATURE",
    "forest": "NATURE",
    "mountain": "NATURE",
    "lake": "WATER",
    "beach": "WATER",
    "waterfall": "WATER",
    "island": "WATER",
    "recreational_trail_or_path": "TRAIL",
    "historic_site": "HISTORIC",
    "monument": "HISTORIC",
    "lighthouse": "HISTORIC",
    "bridge": "HISTORIC",
    "religious_landmark": "HISTORIC",
    "museum": "CULTURE",
    "theatre_venue": "CULTURE",
    "music_venue": "CULTURE",
    "planetarium": "CULTURE",
    "science_attraction": "CULTURE",
    "garden": "GARDEN",
    "farm": "FARM",
    "rural_attraction": "FARM",
    "zoo": "ANIMALS",
    "aquarium": "ANIMALS",
    "animal_attraction": "ANIMALS",
    "amusement_park": "FUN",
    "amusement_attraction": "FUN",
    "arcade": "FUN",
    "campground": "CAMPING",
    "marina": "WATER",
    "public_plaza": "PLAZA",
}

# Below this Overture confidence, records are mostly single-source and
# unconfirmed. Overture itself drops records at or below 0.2.
CONFIDENCE_FLOOR = 0.5

# Same normalized name within DUP_RADIUS_M = the same place listed twice.
# Same name out to REVIEW_RADIUS_M, or a similar name within
# DUP_RADIUS_M, is ambiguous: both go to the review list, nothing merged.
DUP_RADIUS_M = 50
REVIEW_RADIUS_M = 150

POINT_RE = re.compile(r"^POINT\s*\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)", re.IGNORECASE)
POLYGON_RE = re.compile(r"^(?:MULTI)?POLYGON\s*\(\s*\(+([^)]*)\)", re.IGNORECASE)


def coordinate_from_wkt(wkt):
    """(longitude, latitude) for a POINT, or the mean of a polygon's outer ring."""
    if not wkt:
        return None
    text = wkt.strip()
    m = POINT_RE.match(text)
    if m:
        return float(m.group(1)), float(m.group(2))
    m = POLYGON_RE.match(text)
    if m:
        points = []
        for pair in m.group(1).split(","):
            bits = pair.strip().strip("(").split()
            if len(bits) == 2:
                points.append((float(bits[0]), float(bits[1])))
        if points:
            return (sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points))
    return None


def compose_address(address):
    """One-line address from an Overture address entry; None when it has no street."""
    if not address or not (address.get("freeform") or "").strip():
        return None
    parts = [address.get(k) for k in ("freeform", "locality", "region", "postcode")]
    parts = [p.strip() for p in parts if isinstance(p, str) and p.strip()]
    country = address.get("country")
    if country == "US":
        country = "United States"
    if country:
        parts.append(country)
    return ", ".join(parts)


def map_record(raw, layers):
    """A Project Safe Meal candidate, or (None, reason)."""
    basic = raw.get("basicCategory")
    if "place" in layers and basic in FOOD_CATEGORIES:
        layer, category = "place", FOOD_CATEGORIES[basic]
    elif "experience" in layers and basic in EXPERIENCE_CATEGORIES:
        layer, category = "experience", EXPERIENCE_CATEGORIES[basic]
    else:
        return None, "category"
    if raw.get("operatingStatus") == "permanently_closed":
        return None, "closed"
    confidence = raw.get("confidence")
    if not isinstance(confidence, (int, float)) or confidence < CONFIDENCE_FLOOR:
        return None, "confidence"
    name = (raw.get("name") or "").strip()
    if not name:
        return None, "missing-name"
    lat, lng = raw.get("latitude"), raw.get("longitude")
    if not isinstance(lat, (int, float)) or not isinstance(lng, (int, float)) or math.isnan(lat) or math.isnan(lng):
        return None, "missing-coords"
    addresses = raw.get("addresses") or []
    address = compose_address(addresses[0]) if addresses else None
    # A food place needs a street address; a lake or a trail often has none.
    if layer == "place" and not address:
        return None, "missing-address"
    detail = (raw.get("taxonomyPrimary") or "").strip()
    return {
        "layer": layer,
        "name": name,
        "category": category,
        "categoryDetail": detail if detail and detail != basic else basic,
        "latitude": round(lat, 7),
        "longitude": round(lng, 7),
        "address": address,
        "website": raw.get("website"),
        "phone": raw.get("phone"),
        "_gersId": raw["id"],
        "_confidence": confidence,
    }, None


def normalize_name(name):
    lowered = (name or "").lower().replace("&", " and ")
    lowered = re.sub(r"['’]", "", lowered)
    lowered = re.sub(r"[^a-z0-9]+", " ", lowered).strip()
    lowered = re.sub(r"\s+", " ", lowered)
    return lowered[4:] if lowered.startswith("the ") else lowered


def haversine_m(a, b):
    r = 6371000.0
    d_lat = math.radians(b["latitude"] - a["latitude"])
    d_lng = math.radians(b["longitude"] - a["longitude"])
    s = math.sin(d_lat / 2) ** 2 + math.cos(math.radians(a["latitude"])) * math.cos(math.radians(b["latitude"])) * math.sin(d_lng / 2) ** 2
    return 2 * r * math.asin(math.sqrt(s))


def _levenshtein(a, b):
    if abs(len(a) - len(b)) > 2:
        return 99
    row = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev, row[0] = row[0], i
        for j in range(1, len(b) + 1):
            cur = row[j]
            row[j] = min(row[j] + 1, row[j - 1] + 1, prev + (0 if a[i - 1] == b[j - 1] else 1))
            prev = cur
    return row[len(b)]


def names_similar(a, b):
    if a == b:
        return True
    short, long_ = (a, b) if len(a) <= len(b) else (b, a)
    if len(short) >= 4 and long_.startswith(short):
        return True
    return len(short) >= 6 and _levenshtein(a, b) <= 2


def dedupe(candidates):
    """(kept, duplicates, review). Deterministic; ambiguous pairs are held out, never merged."""
    by_id = {}
    for c in candidates:
        by_id.setdefault(c["_gersId"], c)
    unique = sorted(by_id.values(), key=lambda c: c["_gersId"])
    norm = {c["_gersId"]: normalize_name(c["name"]) for c in unique}
    cell = 0.002
    grid = {}
    for c in unique:
        grid.setdefault((math.floor(c["longitude"] / cell), math.floor(c["latitude"] / cell)), []).append(c)
    pairs = []
    for c in unique:
        cx, cy = math.floor(c["longitude"] / cell), math.floor(c["latitude"] / cell)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for o in grid.get((cx + dx, cy + dy), []):
                    if o["_gersId"] <= c["_gersId"]:
                        continue
                    d = haversine_m(c, o)
                    if d > REVIEW_RADIUS_M:
                        continue
                    same = norm[c["_gersId"]] == norm[o["_gersId"]]
                    if same and d <= DUP_RADIUS_M:
                        pairs.append((c, o, "duplicate", None, d))
                    elif same:
                        pairs.append((c, o, "review", "same-name-nearby", d))
                    elif d <= DUP_RADIUS_M and names_similar(norm[c["_gersId"]], norm[o["_gersId"]]):
                        pairs.append((c, o, "review", "similar-name-same-place", d))
    held = set()
    review = []
    for a, b, kind, reason, d in pairs:
        if kind == "review":
            held.update((a["_gersId"], b["_gersId"]))
            review.append({"a": a["_gersId"], "b": b["_gersId"], "aName": a["name"], "bName": b["name"], "reason": reason, "distanceMeters": round(d)})
    parent = {c["_gersId"]: c["_gersId"] for c in unique if c["_gersId"] not in held}

    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x

    for a, b, kind, _, _ in pairs:
        if kind == "duplicate" and a["_gersId"] in parent and b["_gersId"] in parent:
            ra, rb = find(a["_gersId"]), find(b["_gersId"])
            if ra != rb:
                parent[ra] = rb
    clusters = {}
    for c in unique:
        if c["_gersId"] in parent:
            clusters.setdefault(find(c["_gersId"]), []).append(c)
    kept, duplicates = [], []
    for members in clusters.values():
        members.sort(key=lambda m: (-m["_confidence"], m["_gersId"]))
        kept.append(members[0])
        for m in members[1:]:
            duplicates.append({"gersId": m["_gersId"], "keptGersId": members[0]["_gersId"]})
    kept.sort(key=lambda c: c["_gersId"])
    review.sort(key=lambda r: r["a"])
    return kept, duplicates, review


def to_record(c, release, retrieved_at):
    """The published record (FORMAT.md)."""
    out = {k: v for k, v in c.items() if not k.startswith("_")}
    out["id"] = "overture:" + c["_gersId"]
    out["provenance"] = {
        "upstream": UPSTREAM,
        "license": UPSTREAM_LICENSE,
        "upstreamId": c["_gersId"],
        "release": release,
        "confidence": round(c["_confidence"], 4),
        "retrievedAt": retrieved_at,
    }
    return {"id": out.pop("id"), **out}


QUERY = """
SELECT id, names.primary, basic_category, taxonomy.primary, confidence,
       operating_status, CAST(geometry AS VARCHAR), addresses, websites[1], phones[1]
FROM read_parquet(?)
WHERE bbox.xmax >= ? AND bbox.xmin <= ? AND bbox.ymax >= ? AND bbox.ymin <= ?
"""


def read_overture(source, bbox):
    import duckdb  # imported here so the pure functions above test without it

    xmin, ymin, xmax, ymax = bbox
    con = duckdb.connect()
    if source.startswith("s3://"):
        con.execute("INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2';")
    cur = con.execute(QUERY, [source, xmin, xmax, ymin, ymax])
    while True:
        rows = cur.fetchmany(5000)
        if not rows:
            return
        for r in rows:
            coord = coordinate_from_wkt(r[6])
            if coord is None:
                continue
            lng, lat = coord
            if not (xmin <= lng <= xmax and ymin <= lat <= ymax):
                continue
            yield {
                "id": r[0], "name": r[1], "basicCategory": r[2], "taxonomyPrimary": r[3],
                "confidence": r[4], "operatingStatus": r[5], "latitude": lat, "longitude": lng,
                "addresses": [{k: (a or {}).get(k) for k in ("freeform", "locality", "postcode", "region", "country")} for a in (r[7] or [])],
                "website": r[8], "phone": r[9],
            }


def parse_bbox(text):
    vals = [float(v) for v in text.split(",")]
    if len(vals) != 4 or vals[0] >= vals[2] or vals[1] >= vals[3]:
        raise argparse.ArgumentTypeError("bbox must be xmin,ymin,xmax,ymax (west,south,east,north)")
    return vals


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--release", required=True, help="Overture release, e.g. 2026-12-16.0")
    p.add_argument("--bbox", required=True, type=parse_bbox, help="west,south,east,north in degrees")
    p.add_argument("--out", required=True, help="NDJSON output file")
    p.add_argument("--layers", default="place,experience", help="place, experience, or both (default)")
    p.add_argument("--parquet-dir", help="read local parquet files instead of the public bucket")
    p.add_argument("--review-out", help="also write ambiguous pairs (held out) to this file")
    args = p.parse_args(argv)

    layers = {l.strip() for l in args.layers.split(",") if l.strip()}
    source = (args.parquet_dir.rstrip("/") + "/*.parquet") if args.parquet_dir else PUBLIC_BUCKET.format(release=args.release)
    retrieved_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    rejected = {}
    candidates = []
    for raw in read_overture(source, args.bbox):
        cand, reason = map_record(raw, layers)
        if cand is None:
            rejected[reason] = rejected.get(reason, 0) + 1
        else:
            candidates.append(cand)
    kept, duplicates, review = dedupe(candidates)
    with open(args.out, "w", encoding="utf-8") as fh:
        for c in kept:
            fh.write(json.dumps(to_record(c, args.release, retrieved_at), ensure_ascii=False) + "\n")
    if args.review_out:
        with open(args.review_out, "w", encoding="utf-8") as fh:
            for r in review:
                fh.write(json.dumps(r, ensure_ascii=False) + "\n")
    by_layer = {}
    for c in kept:
        by_layer[c["layer"]] = by_layer.get(c["layer"], 0) + 1
    print(json.dumps({"written": len(kept), "byLayer": by_layer, "duplicatesFolded": len(duplicates), "heldForReview": len(review), "rejected": rejected}), file=sys.stderr)


if __name__ == "__main__":
    main()
