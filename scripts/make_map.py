#!/usr/bin/env python3
"""Regenerate the organism-by-scale map from datasets.csv.

Writes assets/map.svg and assets/map.png (1600x900, for the README),
assets/map_square.png and assets/map_square.svg (1200x1200, for social posts)
and assets/og.png (1200x630, link preview).

Needs only the standard library for the SVG. The PNG needs `pip install cairosvg`.
Run from the repo root:  python scripts/make_map.py
"""
import csv, math, os, re, sys
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV_PATH = os.path.join(ROOT, "datasets.csv")
OUT = os.path.join(ROOT, "assets")

SCALES = ["flask or plate", "bench", "pilot", "plant or field", "not stated"]
SCALE_LABEL = {
    "flask or plate": ["flask or", "plate"],
    "bench": ["bench"],
    "pilot": ["pilot"],
    "plant or field": ["plant or", "field"],
    "not stated": ["not", "stated"],
}
ORG_ORDER = ["Bacteria", "Yeasts", "Mixed communities", "Filamentous fungi", "Microalgae", "Multi-organism"]
ORG_LABEL = {"Filamentous fungi": "Fungi", "Mixed communities": "Mixed communities", "Multi-organism": "More than one"}

BG, BEIGE, BRIGHT, DIM = "#000000", "#D8CAB6", "#EFE5D6", "#8D8375"
GREEN, CORAL, FAINT = "#45C968", "#E85B3C", "#2A2620"
FONT = "Helvetica Neue, Helvetica, Arial, Liberation Sans, DejaVu Sans, sans-serif"
ECOLI_RE = re.compile(r"e\.\s*coli|escherichia", re.I)


def infer_scale(blob):
    b = blob.lower()
    if re.search(r"full-scale|industrial|10,000|commercial|plant|pond|raceway", b):
        return "plant or field"
    if re.search(r"pilot|100 l|20 l|10 l", b):
        return "pilot"
    if re.search(r"plate|flask|20 ml|50 ml|100 ml|bottle", b):
        return "flask or plate"
    return "bench"


def infer_org(blob):
    b = blob.lower()
    g = "Bacteria"
    if re.search(r"yeast|cerevisiae|pastorianus|yarrowia|rhodotorula|phaffii|pichia|wine", b): g = "Yeasts"
    if re.search(r"trichoderma|penicillium|fusarium|filamentous", b): g = "Filamentous fungi"
    if re.search(r"digester|biogas|sludge|wastewater|chain-elongation|mixed communit", b): g = "Mixed communities"
    if re.search(r"algae|nannochloropsis|raceway|chlorella", b): g = "Microalgae"
    return g


def load(path=CSV_PATH):
    out = []
    with open(path, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            blob = " ".join(r.get(k, "") for k in ("section", "name", "what_it_is", "good_for"))
            scale = (r.get("scale") or "").strip() or infer_scale(blob)
            org = (r.get("organism_group") or "").strip() or infer_org(blob)
            sc = (r.get("single_cell") or "").strip().lower()
            if not sc:
                sc = "yes" if re.search(r"cytometr|single-cell", blob.lower()) else "no"
            pp = (r.get("pilot_or_plant") or "").strip().lower() or ("yes" if scale in ("pilot", "plant or field") else "no")
            out.append({
                "name": r["name"], "url": r["data"].strip(), "org": org, "scale": scale,
                "single": sc == "yes", "pp": pp == "yes",
                "notank": (r.get("scale_span") or "").strip().lower() == "no tank data",
                "ecoli": bool(ECOLI_RE.search(r["name"] + " " + r["what_it_is"])),
            })
    return out


def stats(rows):
    return {
        "total": len(rows),
        "pp": sum(r["pp"] for r in rows),
        "pp_ecoli": sum(r["pp"] and r["ecoli"] for r in rows),
        "single": sum(r["single"] for r in rows),
        "ecoli": sum(r["ecoli"] for r in rows),
        "by_org": {o: sum(r["org"] == o for r in rows) for o in sorted({r["org"] for r in rows})},
        "by_scale": {s: sum(r["scale"] == s for r in rows) for s in SCALES},
    }


def text(x, y, s, size, fill=BEIGE, anchor="start", weight="400", extra=""):
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>')


def render(rows, W, H, title_size, head_size, label_size, base_pitch, footer=True, compact=False):
    st = stats(rows)
    orgs = [o for o in ORG_ORDER if o in st["by_org"]] + [o for o in st["by_org"] if o not in ORG_ORDER]
    pad = 56 if W < 1300 else 64
    label_w = (W * 0.215) if W >= 1500 else (W * 0.2)
    gx0 = pad + label_w
    colw = (W - pad - gx0) / len(SCALES)
    top = pad + title_size * 1.15
    sub = ""
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
             f'aria-label="Map of {st["total"]} public microbial datasets by organism and scale">',
             f'<rect width="{W}" height="{H}" fill="{BG}"/>']
    ty = pad + title_size * 0.8
    parts.append(text(pad, ty, f'{st["total"]} public datasets, by organism and scale', title_size, BRIGHT, weight="600"))
    sy = ty + head_size * 1.25
    EC = '<tspan font-style="italic">E. coli</tspan>'
    if st["pp_ecoli"] == 0:
        l1 = "each dot is one dataset."
        l2 = f'only {st["pp"]} are pilot or plant scale, and none are {EC}'
    else:
        l1 = "each dot is one dataset."
        l2 = f'{st["pp"]} are pilot or plant scale, {st["pp_ecoli"]} with {EC}'
    if W < 1300:
        parts.append(text(pad, sy, l1, head_size, BEIGE))
        parts.append(text(pad, sy + head_size * 1.25, l2, head_size, BEIGE))
        hy = sy + head_size * 1.25 + head_size * 3.0
    else:
        parts.append(text(pad, sy, l1 + " " + l2, head_size, BEIGE))
        hy = sy + head_size * 2.9
    # headers
    for i, s in enumerate(SCALES):
        cx = gx0 + colw * (i + 0.5)
        lines = SCALE_LABEL[s]
        for k, ln in enumerate(lines):
            parts.append(text(cx, hy + k * head_size * 1.05, ln, head_size, BRIGHT if s in ("pilot", "plant or field") else BEIGE, "middle", "600"))
    head_bottom = hy + head_size * 1.05 * 1 + 10
    foot_h = (label_size * 3.2) if footer else pad * 0.6
    avail = H - foot_h - head_bottom - 8
    # cells
    cells = {}
    for r in rows:
        cells.setdefault((r["org"], r["scale"]), []).append(r)
    for v in cells.values():
        v.sort(key=lambda r: (not r["ecoli"], not r["single"]))
    best = None
    for pitch in range(int(base_pitch), 13, -1):
        per = max(1, int((colw - 18) // pitch))
        need = [max([math.ceil(len(cells.get((o, s), [])) / per) for s in SCALES] + [1]) for o in orgs]
        hts = [n * pitch + 22 for n in need]
        if sum(hts) <= avail:
            best = (pitch, per, hts)
            break
    if best is None:
        pitch, per = 14, max(1, int((colw - 18) // 14))
        need = [max([math.ceil(len(cells.get((o, s), [])) / per) for s in SCALES] + [1]) for o in orgs]
        best = (pitch, per, [n * pitch + 22 for n in need])
    pitch, per, hts = best
    extra = avail - sum(hts)
    hts = [h + extra / len(hts) for h in hts]
    r_dot = pitch * 0.36
    stroke = max(2.2, pitch * 0.11)
    # pilot/plant band
    y = head_bottom
    band_x = gx0 + colw * 2
    parts.append(f'<rect x="{band_x:.1f}" y="{hy - head_size * 2.4:.1f}" width="{colw * 2:.1f}" height="{(y + sum(hts)) - (hy - head_size * 2.4) + 6:.1f}" '
                 f'fill="none" stroke="{BEIGE}" stroke-opacity="0.35" stroke-width="2" rx="10"/>')
    parts.append(text(band_x + colw, hy - head_size * 1.5, f'{st["pp"]} of {st["total"]}', head_size, GREEN, "middle", "600"))
    for oi, o in enumerate(orgs):
        h = hts[oi]
        cy_mid = y + h / 2
        if oi > 0:
            parts.append(f'<line x1="{pad}" x2="{W - pad}" y1="{y:.1f}" y2="{y:.1f}" stroke="{BEIGE}" stroke-opacity="0.14"/>')
        lab = ORG_LABEL.get(o, o)
        if compact:
            parts.append(text(pad, cy_mid + label_size * 0.35, f'{lab}  <tspan fill="{DIM}">{st["by_org"][o]}</tspan>', label_size, BRIGHT, weight="500"))
        else:
            parts.append(text(pad, cy_mid + label_size * 0.05, lab, label_size, BRIGHT, weight="500"))
            parts.append(text(pad, cy_mid + label_size * 1.1, str(st["by_org"][o]), label_size * 0.85, DIM))
        for si, s in enumerate(SCALES):
            items = cells.get((o, s), [])
            n = len(items)
            if not n:
                continue
            nrows = math.ceil(n / per)
            ncols_first = min(per, n)
            block_h = nrows * pitch
            x0 = gx0 + colw * si + (colw - min(per, n) * pitch) / 2 + pitch / 2
            y0 = y + (h - block_h) / 2 + pitch / 2
            for k, it in enumerate(items):
                rr, cc = divmod(k, per)
                cx, cy = x0 + cc * pitch, y0 + rr * pitch
                fill = CORAL if it["ecoli"] else BEIGE
                if it["single"]:
                    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_dot + stroke * 0.9:.1f}" fill="none" stroke="{GREEN}" stroke-width="{stroke:.1f}"/>')
                if it["notank"]:
                    # hollow dot: the set has no tank or culture data
                    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_dot * 0.72:.1f}" fill="none" stroke="{fill}" stroke-width="{max(2.0, r_dot * 0.28):.1f}"/>')
                else:
                    parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_dot * 0.82:.1f}" fill="{fill}"/>')
        y += h
    if footer:
        fy = H - pad * 0.55 - label_size * 1.15
        lx = pad
        for fill, ring, lab in ((BEIGE, False, "dataset"), (CORAL, False, "includes E. coli"), (BEIGE, True, "single-cell data"), (BEIGE, None, "no tank data")):
            if ring is None:
                parts.append(f'<circle cx="{lx + 11}" cy="{fy - label_size * 0.3:.1f}" r="{label_size * 0.22:.1f}" fill="none" stroke="{fill}" stroke-width="3"/>')
            elif ring:
                parts.append(f'<circle cx="{lx + 11}" cy="{fy - label_size * 0.3:.1f}" r="{label_size * 0.42:.1f}" fill="none" stroke="{GREEN}" stroke-width="3"/>')
            if ring is not None:
                parts.append(f'<circle cx="{lx + 11}" cy="{fy - label_size * 0.3:.1f}" r="{label_size * 0.27:.1f}" fill="{fill}"/>')
            if lab == "includes E. coli":
                parts.append(text(lx + 30, fy, 'includes <tspan font-style="italic">E. coli</tspan>', label_size * 0.8, BEIGE))
                lx += 30 + label_size * 0.8 * 8.4 + 26
            else:
                parts.append(text(lx + 30, fy, lab, label_size * 0.8, BEIGE))
                lx += 30 + label_size * 0.8 * len(lab) * 0.56 + 26
        parts.append(text(W - pad, fy + label_size * 1.25 if W < 1300 else fy, "ritaachour.github.io/cells-and-tanks", label_size * 0.8, DIM, "end"))
    parts.append("</svg>")
    return "\n".join(parts)


VARIANTS = {
    # name: (W, H, title, head, label, pitch)
    "map": (1600, 900, 46, 28, 28, 32),
    "map_square": (1200, 1200, 52, 32, 30, 34),
    "og": (1200, 630, 40, 24, 24, 26),
}


def main():
    rows = load()
    os.makedirs(OUT, exist_ok=True)
    st = stats(rows)
    print(f"{st['total']} datasets, {st['pp']} pilot or plant, {st['pp_ecoli']} of those with E. coli, {st['single']} single-cell")
    try:
        import cairosvg
    except ImportError:
        cairosvg = None
        print("cairosvg not installed: writing SVG only", file=sys.stderr)
    for name, (W, H, a, b, c, p) in VARIANTS.items():
        svg = render(rows, W, H, a, b, c, p, compact=(name == 'og'))
        with open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg)
        if cairosvg:
            cairosvg.svg2png(bytestring=svg.encode("utf-8"), write_to=os.path.join(OUT, name + ".png"))
    if cairosvg:
        print("wrote", ", ".join(n + ".png" for n in VARIANTS))


if __name__ == "__main__":
    main()
