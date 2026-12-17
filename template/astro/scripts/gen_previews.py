#!/usr/bin/env python3
"""Generate local UI-preview SVGs for the Klozon template marketplace.

Each template gets three views used as the list thumbnail and the detail carousel:
  1. desktop home   2. desktop inner/feature page   3. mobile view

The previews deliberately mimic each template's real interface so a visitor can
see what they will get. Local SVG keeps them crisp, offline and copyright-safe.
"""
from pathlib import Path
import html

OUT = Path(__file__).resolve().parents[1] / "public" / "previews"

TRAFFIC = [("#ff5f57"), ("#febc2e"), ("#28c840")]


def e(s):
    return html.escape(str(s), quote=True)


def R(x, y, w, h, fill, rx=0, stroke=None, sw=1, op=1):
    st = f' stroke="{e(stroke)}" stroke-width="{sw}"' if stroke else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" opacity="{op}"{st}/>'


def C(cx, cy, r, fill, op=1):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" opacity="{op}"/>'


def T(x, y, s, size=14, fill="#18181b", weight=400, anchor="start", ls=0, opacity=1):
    return (
        f'<text x="{x}" y="{y}" font-family="Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif" '
        f'font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}" '
        f'letter-spacing="{ls}" opacity="{opacity}">{e(s)}</text>'
    )


def multi(x, y, lines, size=30, lh=None, fill="#18181b", weight=700, anchor="start", ls=0):
    lh = lh or size * 1.18
    return "".join(T(x, y + i * lh, ln, size, fill, weight, anchor, ls) for i, ln in enumerate(lines))


def topbar(theme):
    bar = "#1e1e26" if theme["dark"] else "#f5f5f6"
    field = "#2a2a34" if theme["dark"] else "#ffffff"
    tcol = "#8b8b96" if theme["dark"] else "#a1a1aa"
    dots = "".join(C(46 + i * 20, 39, 6, c) for i, c in enumerate(TRAFFIC))
    s = R(18, 18, 1164, 42, bar)
    s += dots
    s += R(120, 27, 430, 24, field, rx=7, stroke=theme["line"])
    s += T(136, 43, theme["url"], 12, tcol)
    s += R(560, 27, 150, 24, field, rx=7, stroke=theme["line"])
    return s


def window(inner, theme):
    dark = theme["dark"]
    surface = "#101016" if dark else "#ffffff"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" viewBox="0 0 1200 750">
<defs><clipPath id="win"><rect x="18" y="18" width="1164" height="714" rx="16"/></clipPath></defs>
<rect width="1200" height="750" fill="{theme['page']}"/>
<g clip-path="url(#win)">
<R_PLACEHOLDER>
{topbar(theme)}
{inner}
</g>
<rect x="18" y="18" width="1164" height="714" rx="16" fill="none" stroke="{theme['line']}" stroke-width="1.5"/>
</svg>'''.replace("<R_PLACEHOLDER>", R(18, 18, 1164, 714, surface))


def nav(theme, active="home"):
    ink = theme["ink"]
    soft = theme["soft"]
    s = R(52, 92, 22, 22, theme["accent"], rx=6)
    s += T(82, 109, theme["brand"], 15, ink, 750, ls=0.5)
    xs = [560, 660, 760, 860]
    for i, label in enumerate(theme["nav"]):
        s += T(xs[i], 109, label, 12.5, theme["accent"] if (active == label) else soft, 500)
    s += R(1010, 91, 132, 30, theme["accent"], rx=8)
    s += T(1076, 110, theme["cta"], 12, "#ffffff", 650, "middle")
    s += R(52, 130, 1090, 1, theme["line"])
    return s


def bar_chart(x, y, w, h, accent, dark):
    grid = "#262631" if dark else "#eeeef1"
    s = ""
    for i in range(1, 4):
        s += R(x, y + h * i / 4, w, 1, grid)
    vals = [0.35, 0.5, 0.42, 0.68, 0.6, 0.86, 0.78, 1.0]
    bw = w / len(vals) * 0.55
    gap = w / len(vals)
    for i, v in enumerate(vals):
        bh = h * v
        s += R(x + i * gap + (gap - bw) / 2, y + h - bh, bw, bh, accent, rx=3, op=0.5 + 0.5 * v)
    return s


def visual(theme):
    """Right-side hero visual, keyed by template kind."""
    a = theme["accent"]
    dark = theme["dark"]
    card = "#17171f" if dark else "#ffffff"
    line = theme["line"]
    ink = theme["ink"]
    soft = theme["soft"]
    k = theme["kind"]
    x, y, w, h = 636, 158, 506, 344
    s = ""

    if k == "saas":
        s += R(x, y, w, h, card, rx=14, stroke=line)
        s += R(x, y, w, 40, "#1f1f29" if dark else "#fafafa", rx=14)
        s += "".join(C(x + 22 + i * 16, y + 20, 4, a, 0.3 + i * 0.1) for i in range(3))
        s += T(x + 78, y + 25, "dashboard / overview", 11, soft)
        s += R(x + 22, y + 58, 118, 74, "#1c1c24" if dark else "#f7f7f9", rx=8, stroke=line)
        s += T(x + 34, y + 80, "MRR", 10, soft)
        s += T(x + 34, y + 112, "$48,290", 22, ink, 730)
        s += T(x + 34, y + 127, "+18.4%", 10, a, 650)
        s += R(x + 154, y + 58, 330, 168, "#1c1c24" if dark else "#f7f7f9", rx=8, stroke=line)
        s += bar_chart(x + 176, y + 80, 286, 128, a, dark)
        s += R(x + 22, y + 146, 118, 80, "#1c1c24" if dark else "#f7f7f9", rx=8, stroke=line)
        s += T(x + 34, y + 168, "Active users", 10, soft)
        s += T(x + 34, y + 200, "12,480", 22, ink, 730)
        for i in range(4):
            s += R(x + 154 + i * 84, y + 240, 72, 46, "#1c1c24" if dark else "#f7f7f9", rx=7, stroke=line)
            s += R(x + 166 + i * 84, y + 252, 30, 5, soft, rx=2, op=0.5)
            s += R(x + 166 + i * 84, y + 264, 48, 5, a, rx=2, op=0.7)

    elif k == "docs":
        s += R(x, y, w, h, card, rx=14, stroke=line)
        s += R(x, y, 150, h, "#1a1a22" if dark else "#fafafa", rx=14)
        s += T(x + 18, y + 30, "GETTING STARTED", 9, soft, 650, ls=1)
        for i, item in enumerate(["Introduction", "Quick start", "Schemas", "Routes", "MCP server", "CLI reference"]):
            yy = y + 58 + i * 34
            if i == 1:
                s += R(x + 10, yy - 16, 132, 26, theme["accent-soft"], rx=6)
            s += R(x + 20, yy - 5, 6, 6, a if i == 1 else soft, rx=1)
            s += T(x + 34, yy, item, 11.5, a if i == 1 else soft, 600 if i == 1 else 400)
        s += T(x + 172, y + 34, "Quick start", 20, ink, 720)
        s += R(x + 172, y + 48, 300, 1, line)
        for i, lw in enumerate([260, 310, 220, 290, 180]):
            s += R(x + 172, y + 70 + i * 18, lw, 6, soft, rx=3, op=0.35)
        cy = y + 178
        s += R(x + 172, cy, 314, 132, "#111119" if dark else "#f6f6f8", rx=8, stroke=line)
        s += R(x + 172, cy, 314, 26, "#1f1f29" if dark else "#ededf0", rx=8)
        s += "".join(C(x + 190 + i * 14, cy + 13, 3, TRAFFIC[i]) for i in range(3))
        code = [(a, "npm i @klozon/core"), (soft, "const site = await load()"), (soft, "site.pages.map(render)"), (a, "// agent-ready ✓")]
        for i, (col, txt) in enumerate(code):
            s += T(x + 188, cy + 52 + i * 22, txt, 11.5, col)

    elif k == "ecommerce":
        s += R(x, y, w, h, card, rx=14, stroke=line)
        s += T(x + 22, y + 34, "New arrivals", 16, ink, 700)
        s += R(x + 414, y + 22, 70, 24, theme["accent-soft"], rx=12)
        s += T(x + 449, y + 38, "View all", 10, a, 600, "middle")
        tiles = [("#f0d9cf", "Studio chair"), ("#dfe7e0", "Ceramic vase"), ("#e6e2f0", "Desk lamp"), ("#f2e6d0", "Linen throw")]
        for i, (col, name) in enumerate(tiles):
            tx = x + 22 + (i % 2) * 240
            ty = y + 54 + (i // 2) * 140
            s += R(tx, ty, 222, 128, "#1c1c24" if dark else "#fafafa", rx=9, stroke=line)
            s += R(tx + 10, ty + 10, 202, 78, col, rx=6)
            s += C(tx + 111, ty + 49, 26, "#ffffff", 0.45)
            s += T(tx + 12, ty + 108, name, 11, ink, 600)
            s += T(tx + 210, ty + 108, f"${79 + i * 30}", 11, a, 700, "end")

    elif k == "knowledge":
        s += R(x, y, w, h, card, rx=14, stroke=line)
        s += R(x + 16, y + 16, 300, 180, "#1c1c24" if dark else "#f5f0ea", rx=10, stroke=line)
        s += C(x + 166, y + 106, 30, a, 0.9)
        s += T(x + 168, y + 114, "▶", 22, "#ffffff", 700, "middle")
        s += T(x + 32, y + 216, "Product Design Masterclass", 14, ink, 700)
        s += T(x + 32, y + 236, "24 chapters · 6h 12m · by Sarah Chen", 11, soft)
        s += R(x + 32, y + 250, 220, 6, theme["line"], rx=3)
        s += R(x + 32, y + 250, 132, 6, a, rx=3)
        s += R(x + 334, y + 16, 156, 180, "#1c1c24" if dark else "#fafafa", rx=10, stroke=line)
        for i in range(5):
            yy = y + 34 + i * 32
            s += C(x + 350, yy, 8, a if i < 2 else theme["line"])
            s += R(x + 366, yy - 4, 108, 5, soft, rx=2, op=0.5)
            s += R(x + 366, yy + 5, 76, 4, soft, rx=2, op=0.3)
        s += R(x + 334, y + 208, 156, 30, a, rx=8)
        s += T(x + 412, y + 227, "Enroll now", 11, "#ffffff", 650, "middle")

    else:  # corporate / agency / topic => editorial insight panels
        s += R(x, y, w, h, card, rx=14, stroke=line)
        s += R(x, y, w, 44, "#1f1f29" if dark else "#fafafa", rx=14)
        s += T(x + 20, y + 28, theme["brand"] + " / insights", 11, soft)
        heads = ["Trusted by teams", "Built for scale", "Measured results"]
        for i in range(3):
            tx = x + 20 + i * 160
            s += R(tx, y + 62, 148, 96, "#1c1c24" if dark else "#fafafa", rx=9, stroke=line)
            s += R(tx + 12, y + 74, 30, 30, a, rx=8, op=0.85)
            s += T(tx + 12, y + 132, heads[i], 10.5, ink, 600)
            s += R(tx + 12, y + 142, 90, 5, soft, rx=2, op=0.4)
        big = ["98%", "4.9/5", "24/7"]
        for i, val in enumerate(big):
            tx = x + 20 + i * 160
            s += R(tx, y + 174, 148, 148, "#1c1c24" if dark else "#f7f7f9", rx=9, stroke=line)
            s += T(tx + 74, y + 240, val, 34, a, 740, "middle")
            s += T(tx + 74, y + 268, ["Satisfaction", "Avg. rating", "Support"][i], 10, soft, 500, "middle")
            s += bar_chart(tx + 20, y + 286, 108, 24, a, dark)
    return s


def home(theme):
    ink, soft, a = theme["ink"], theme["soft"], theme["accent"]
    s = nav(theme)
    s += R(56, 180, 132, 24, theme["accent-soft"], rx=12)
    s += T(122, 196, theme["eyebrow"], 10.5, a, 700, "middle", ls=0.5)
    s += multi(56, 258, theme["hero"], size=44, lh=54, fill=ink, weight=760, ls=-1)
    s += multi(56, 400, theme["sub"], size=14, lh=22, fill=soft, weight=400)
    s += R(56, 464, 150, 42, a, rx=9)
    s += T(131, 490, theme["cta"], 13, "#ffffff", 650, "middle")
    s += R(216, 464, 132, 42, "#ffffff" if not theme["dark"] else "#1c1c24", rx=9, stroke=theme["line"])
    s += T(282, 490, theme["cta2"], 13, ink, 600, "middle")
    s += visual(theme)
    feats = theme["features"]
    for i, f in enumerate(feats):
        fx = 56 + i * 366
        s += R(fx, 552, 348, 138, "#ffffff" if not theme["dark"] else "#141419", rx=11, stroke=theme["line"])
        s += R(fx + 16, 568, 30, 30, theme["accent-soft"], rx=8)
        s += T(fx + 31, 589, str(i + 1), 13, a, 700, "middle")
        s += T(fx + 16, 630, f, 14, ink, 680)
        s += R(fx + 16, 646, 220, 6, soft, rx=3, op=0.3)
        s += R(fx + 16, 660, 160, 6, soft, rx=3, op=0.22)
    return s


def pricing_inner(theme):
    ink, soft, a = theme["ink"], theme["soft"], theme["accent"]
    s = nav(theme, active=theme["nav"][1])
    s += T(56, 196, theme["innerTitle"], 30, ink, 740, ls=-0.5)
    s += T(56, 224, theme["innerSub"], 13, soft)
    plans = [("Starter", "$0"), ("Pro", "$29"), ("Scale", "$99")]
    for i, (name, price) in enumerate(plans):
        px = 56 + i * 366
        hl = i == 1
        s += R(px, 262, 348, 388, "#ffffff" if not theme["dark"] else "#141419", rx=14,
               stroke=a if hl else theme["line"], sw=2 if hl else 1)
        if hl:
            s += R(px + 250, 278, 82, 24, a, rx=12)
            s += T(px + 291, 294, "Popular", 10, "#ffffff", 650, "middle")
        s += T(px + 24, 312, name, 17, ink, 700)
        s += T(px + 24, 366, price, 40, ink, 760, ls=-1)
        s += T(px + 24, 392, "/ month", 12, soft)
        s += R(px + 24, 410, 300, 1, theme["line"])
        for j in range(6):
            yy = 438 + j * 30
            s += C(px + 32, yy - 4, 7, theme["accent-soft"])
            s += T(px + 32, yy, "✓", 9, a, 700, "middle")
            s += R(px + 48, yy - 4, 200 + (j % 3) * 30, 7, soft, rx=3, op=0.35)
        s += R(px + 24, 622, 300, 36, a if hl else theme["line"], rx=8)
        s += T(px + 174, 645, "Get started", 12, "#ffffff" if hl else ink, 650, "middle")
    return s


def docs_inner(theme):
    ink, soft, a = theme["ink"], theme["soft"], theme["accent"]
    s = nav(theme, active="Docs")
    s += T(56, 186, "Documentation", 26, ink, 740)
    s += R(56, 210, 230, 1, theme["line"])
    # sidebar
    s += R(56, 232, 250, 420, "#fafafa" if not theme["dark"] else "#141419", rx=12, stroke=theme["line"])
    groups = [("START", ["Overview", "Installation", "Quick start"]),
              ("CORE", ["Schemas", "Routes", "Views", "MCP server"]),
              ("CLI", ["Commands", "Templates"])]
    gy = 262
    for gname, items in groups:
        s += T(76, gy, gname, 9, soft, 650, ls=1)
        gy += 20
        for it in items:
            sel = it == "Schemas"
            if sel:
                s += R(68, gy - 15, 226, 26, theme["accent-soft"], rx=6)
            s += T(84, gy, it, 12, a if sel else soft, 600 if sel else 400)
            gy += 27
        gy += 12
    # article
    s += T(348, 254, "Schemas", 24, ink, 740)
    s += T(348, 282, "The single source of truth for content models and validation.", 12.5, soft)
    for i, lw in enumerate([720, 690, 740, 620]):
        s += R(348, 316 + i * 22, lw, 7, soft, rx=3, op=0.3)
    s += R(348, 420, 720, 210, "#111119" if theme["dark"] else "#f6f6f8", rx=10, stroke=theme["line"])
    s += R(348, 420, 720, 30, "#1f1f29" if theme["dark"] else "#ededf0", rx=10)
    s += T(366, 440, "page.yaml", 10.5, soft)
    codelines = [("schema:", soft), ("  type: object", soft), ("  fields:", soft),
                 ("    title: { type: string, required: true }", a), ("    slug:  { type: string }", a)]
    for i, (col, txt) in enumerate(codelines):
        s += T(368, 478 + i * 26, txt, 12, col)
    return s


def commerce_inner(theme):
    ink, soft, a = theme["ink"], theme["soft"], theme["accent"]
    s = nav(theme, active=theme["nav"][0])
    s += T(56, 192, "Catalog", 28, ink, 740)
    for i, f in enumerate(["All", "New", "Popular"]):
        fx = 880 + i * 92
        s += R(fx, 168, 82, 28, a if i == 0 else theme["line"], rx=14)
        s += T(fx + 41, 186, f, 11, "#ffffff" if i == 0 else ink, 600, "middle")
    cols = ["#e9d9cf", "#dbe5dc", "#e4def0", "#f1e5cf", "#dce8ef", "#f0dada"]
    names = ["Chair", "Vase", "Lamp", "Throw", "Shelf", "Planter"]
    for i in range(6):
        cx = 56 + (i % 3) * 366
        cy = 232 + (i // 3) * 232
        s += R(cx, cy, 348, 212, "#ffffff" if not theme["dark"] else "#141419", rx=12, stroke=theme["line"])
        s += R(cx + 10, cy + 10, 328, 136, cols[i], rx=8)
        s += C(cx + 174, cy + 78, 34, "#ffffff", 0.4)
        s += T(cx + 14, cy + 176, names[i], 13, ink, 650)
        s += T(cx + 334, cy + 176, f"${39 + i * 25}", 13, a, 700, "end")
        s += R(cx + 268, cy + 182, 66, 24, a, rx=6)
        s += T(cx + 301, cy + 198, "Add", 10, "#ffffff", 650, "middle")
    return s


def mobile(theme):
    ink, soft, a = theme["ink"], theme["soft"], theme["accent"]
    page = theme["page"]
    s = f'<rect width="1200" height="750" fill="{theme["accent-soft"]}"/>'
    # three phones showing different screens
    screens = [("home", theme["hero"][0], theme["brand"]),
               ("list", "Explore", "Collection"),
               ("detail", "Get started", "Overview")]
    for idx, (kind, headline, tag) in enumerate(screens):
        px = 250 + idx * 240
        py = 70
        pw, ph = 210, 610
        body = "#ffffff" if not theme["dark"] else "#101016"
        s += R(px - 6, py - 6, pw + 12, ph + 12, body, rx=32, stroke=theme["line"], sw=2)
        s += R(px, py, pw, ph, body, rx=27)
        s += R(px + 78, py + 10, 54, 8, theme["line"], rx=4)
        s += R(px + 14, py + 34, 26, 26, a, rx=7)
        s += T(px + 48, py + 52, theme["brand"], 12, ink, 750)
        s += T(px + pw - 16, py + 52, "☰", 15, soft, 600, "end")
        s += R(px + 14, py + 70, pw - 28, 1, theme["line"])
        if kind == "home":
            s += R(px + 14, py + 88, 96, 18, theme["accent-soft"], rx=9)
            s += T(px + 62, py + 101, tag, 8.5, a, 700, "middle")
            s += multi(px + 14, py + 142, [headline[:16], headline[16:32] or " "], 15, 20, ink, 760)
            s += R(px + 14, py + 196, pw - 28, 30, a, rx=8)
            s += T(px + pw / 2, py + 216, theme["cta"], 10, "#ffffff", 650, "middle")
            for i in range(3):
                cy = py + 250 + i * 108
                s += R(px + 14, cy, pw - 28, 96, "#fafafa" if not theme["dark"] else "#17171f", rx=10, stroke=theme["line"])
                s += R(px + 26, cy + 12, pw - 52, 46, theme["accent-soft"] if i == 0 else theme["line"], rx=6)
                s += R(px + 26, cy + 66, 100, 6, soft, rx=3, op=0.4)
                s += R(px + 26, cy + 78, 66, 5, soft, rx=3, op=0.25)
        elif kind == "list":
            s += T(px + 14, py + 104, headline, 16, ink, 740)
            for i in range(4):
                cy = py + 126 + i * 112
                s += R(px + 14, cy, pw - 28, 100, "#fafafa" if not theme["dark"] else "#17171f", rx=10, stroke=theme["line"])
                s += R(px + 14, cy, 76, 100, theme["accent-soft"] if i % 2 == 0 else theme["line"], rx=10)
                s += R(px + 100, cy + 18, 84, 7, ink, rx=3, op=0.7)
                s += R(px + 100, cy + 36, 64, 6, soft, rx=3, op=0.4)
                s += R(px + 100, cy + 62, 48, 14, a, rx=5)
        else:
            s += T(px + 14, py + 104, headline, 16, ink, 740)
            s += R(px + 14, py + 122, pw - 28, 120, theme["accent-soft"], rx=10)
            s += C(px + pw / 2, py + 182, 26, a, 0.85)
            for i in range(6):
                s += R(px + 14, py + 260 + i * 26, pw - 28 - (i % 3) * 24, 7, soft, rx=3, op=0.3)
        s += R(px + 60, py + ph - 16, 90, 5, ink, rx=3, op=0.7)
    return s


THEMES = {
    "saas-landing": {
        "brand": "NOVA", "accent": "#6366f1", "accent-soft": "#eef2ff", "dark": True, "page": "#e9e9f5",
        "url": "nova.app/dashboard", "kind": "saas", "eyebrow": "AI PRODUCT PLATFORM",
        "hero": ["Launch your AI", "product faster."],
        "sub": ["Everything you need to ship, measure and grow —", "without the boilerplate."],
        "nav": ["Product", "Pricing", "Changelog", "Docs"], "cta": "Start free", "cta2": "Book demo",
        "features": ["Usage-based pricing", "Changelog & updates", "SEO ready"],
        "innerTitle": "Simple, transparent pricing", "innerSub": "Start free. Scale when you are ready.",
    },
    "corporate-standard": {
        "brand": "AXIOM", "accent": "#2563eb", "accent-soft": "#eff6ff", "dark": False, "page": "#eef3fc",
        "url": "axiom.co", "kind": "corp", "eyebrow": "ENTERPRISE PARTNER",
        "hero": ["Engineering trust", "at scale."],
        "sub": ["Capability-driven site built to convert", "visitors into qualified inquiries."],
        "nav": ["Solutions", "Services", "Insights", "About"], "cta": "Contact us", "cta2": "Our work",
        "features": ["Inquiry conversion", "Dynamic pages", "Pagination & SEO"],
        "innerTitle": "Partnership that scales", "innerSub": "Flexible engagement for enterprise teams.",
    },
    "agency-services": {
        "brand": "FORM&CO", "accent": "#b45309", "accent-soft": "#fef3c7", "dark": False, "page": "#faf5ec",
        "url": "formandco.studio", "kind": "agency", "eyebrow": "B2B CONSULTING & AGENCY",
        "hero": ["Ideas that", "move markets."],
        "sub": ["Strategy, design and counsel for ambitious", "brands — with cases to prove it."],
        "nav": ["Services", "Work", "Team", "Contact"], "cta": "Start a project", "cta2": "See work",
        "features": ["Services & cases", "Team directory", "Lead intake"],
        "innerTitle": "Engagements for every stage", "innerSub": "Clear scope, measurable outcomes.",
    },
    "docs-blog": {
        "brand": "docs.", "accent": "#0d9488", "accent-soft": "#ccfbf1", "dark": False, "page": "#eafaf7",
        "url": "docs.klozon.dev/guide", "kind": "docs", "eyebrow": "DOCUMENTATION & BLOG",
        "hero": ["Docs your team", "will actually read."],
        "sub": ["Structured doc trees, articles and search —", "with AI-ready SEO built in."],
        "nav": ["Guides", "Reference", "Blog", "Changelog"], "cta": "Get started", "cta2": "Search docs",
        "features": ["Structured doc tree", "Authors & tags", "AI-ready SEO"],
        "innerTitle": "Documentation that scales", "innerSub": "Everything your users need, organized.",
    },
    "topic-showcase": {
        "brand": "FOCUS", "accent": "#8b5cf6", "accent-soft": "#ede9fe", "dark": True, "page": "#efecfa",
        "url": "focus.studio/topic", "kind": "topic", "eyebrow": "FEATURE STORY 2026",
        "hero": ["The future of", "interfaces is here."],
        "sub": ["An editorial showcase with sticky chapters", "and immersive visual highlights."],
        "nav": ["Story", "Chapters", "Highlights", "FAQ"], "cta": "Read the story", "cta2": "Watch film",
        "features": ["Full-bleed hero", "Sticky chapter nav", "Editorial stories"],
        "innerTitle": "Follow the story", "innerSub": "One narrative, beautifully paced.",
    },
    "ecommerce-store": {
        "brand": "MART", "accent": "#e11d48", "accent-soft": "#ffe4e6", "dark": False, "page": "#fdeef1",
        "url": "mart.shop/new", "kind": "ecommerce", "eyebrow": "MODERN STOREFRONT",
        "hero": ["Objects worth", "keeping around."],
        "sub": ["A considered catalog with cart, collections", "and order intake built in."],
        "nav": ["Shop", "Collections", "About", "FAQ"], "cta": "Shop now", "cta2": "New arrivals",
        "features": ["Product catalog", "Cart & checkout", "Order intake"],
        "innerTitle": "Shop the collection", "innerSub": "Thoughtfully made, fairly priced.",
    },
    "knowledge-commerce": {
        "brand": "LEARN", "accent": "#ea580c", "accent-soft": "#ffedd5", "dark": False, "page": "#fff2e6",
        "url": "learn.academy/courses", "kind": "knowledge", "eyebrow": "LEARN FROM EXPERTS",
        "hero": ["Master skills", "that matter."],
        "sub": ["Courses, memberships and previews —", "a complete knowledge business."],
        "nav": ["Courses", "Membership", "Instructors", "Blog"], "cta": "Browse courses", "cta2": "Membership",
        "features": ["Course catalog", "Membership tiers", "Free previews"],
        "innerTitle": "Find your next course", "innerSub": "Learn at your own pace.",
    },
}

INNER = {
    "saas": pricing_inner, "corp": pricing_inner, "agency": pricing_inner,
    "topic": pricing_inner, "docs": docs_inner, "ecommerce": commerce_inner,
    "knowledge": commerce_inner,
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    count = 0
    for tid, theme in THEMES.items():
        # Derive shared palette tokens from the light/dark flag.
        theme["ink"] = "#fafafa" if theme["dark"] else "#18181b"
        theme["soft"] = "#a1a1aa" if theme["dark"] else "#71717a"
        theme["line"] = "#2c2c36" if theme["dark"] else "#e4e4e7"
        inner_fn = INNER[theme["kind"]]
        views = [
            ("1", home(theme)),
            ("2", inner_fn(theme)),
            ("3", mobile(theme)),
        ]
        for suffix, body in views:
            svg = window(body, theme)
            (OUT / f"{tid}-{suffix}.svg").write_text(svg, encoding="utf-8")
            count += 1
    print(f"wrote {count} SVGs to {OUT}")


if __name__ == "__main__":
    main()
