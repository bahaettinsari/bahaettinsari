#!/usr/bin/env python3
"""Site rules from docs/superpowers/specs/2026-12-13-branchen-galerie-design.md.
Run: python3 tests/check_site.py  -> exit 0 and "OK n pages" when every rule holds."""
import re, sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CASES = ["fall-cafe.html", "fall-restaurant.html", "fall-einzelhandel.html", "fall-showroom.html",
         "fall-ecommerce.html", "fall-b2b.html", "fall-medizintechnik.html", "fall-kongress.html"]
SEO_PAGES = ["seo-projekt.html", "meta-description-checker.html", "search-console-kennzahlen.html", "meta-description-laenge.html", "geo-seo-unterschied.html",
             "ratgeber.html", "minijob-rechner.html", "werkstudent.html", "mindestlohn.html",
             "urlaubsanspruch.html", "brueckentage.html", "marketing-kalender.html", "lebenslauf-werkstudent.html",
             "bewerbung-mit-ki.html", "stundenlohn-rechner.html", "notenrechner.html", "kalenderwoche.html",
             "arbeitstage.html", "marketing-rechner.html", "zeichenzaehler.html", "utm-generator.html"]
REDIRECTS = {"konzept.html": "fall-cafe.html", "konzept-ecommerce.html": "fall-ecommerce.html",
             "konzept-b2b.html": "fall-b2b.html"}
BANNED_NAMES = ["GLIMM", "NAHT", "TAKTO", "Kavelo", "Olvari", "Brisna", "Lumeka", "Vardeno", "Strevlo", "Morvexa", "Quorvia"]  # no invented brands at all, see docs/markenpruefung.md
NEVA = ["200+ Neukunden", "CPA < 5", "CPA &lt; 5"]
MAX_WORDS = 150
BASE = "https://bahaettinsari.github.io/bahaettinsari/"


class Page(HTMLParser):
    """Collects copy words outside mockups, mockup roots and relative links."""
    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}

    def __init__(self):
        super().__init__()
        self.stack, self.words, self.mockups, self.hrefs = [], 0, [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        mk = any(re.fullmatch(r"mk-[a-z0-9-]+", c) for c in (a.get("class") or "").split())
        if mk:
            self.mockups.append(a)
        if a.get("href"):
            self.hrefs.append(a["href"])
        if tag not in self.VOID:
            self.stack.append((tag, mk))

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        tags = [t for t, _ in self.stack]
        in_mock = any(mk for _, mk in self.stack)
        if "main" in tags and not in_mock and ({"p", "figcaption"} & set(tags)):
            self.words += len(data.split())


def parse(path):
    p = Page()
    p.feed(path.read_text(encoding="utf-8"))
    return p


def check_common(path, text, p, planned=()):
    errs = []
    if "GTM-W425PBH4" in text and "function loadGTM" not in text:
        errs.append("GTM id outside consent loader")
    if "assets/theme.css" in text and 'class="aurora"' in text:
        errs.append("dark aurora styling on light-theme page")
    if "function loadGTM" not in text or 'id="cookie-banner"' not in text:
        errs.append("missing consent snippet or cookie banner")
    for href in p.hrefs:
        rel = href.split("#")[0].split("?")[0]
        if not rel or re.match(r"^(https?:|mailto:|tel:|data:)", href) or rel == "./":
            continue
        if not (ROOT / rel).exists() and rel not in planned:
            errs.append(f"broken link {href}")
    return errs


def check_case(path, planned=()):
    text = path.read_text(encoding="utf-8")
    p = parse(path)
    errs = check_common(path, text, p, planned)
    if "Erfundenes Beispiel" not in text:
        errs.append("missing 'Erfundenes Beispiel'")
    if "Planwerte" not in text and "Modellbeispiel" not in text:
        errs.append("missing 'Planwerte'/'Modellbeispiel'")
    if p.words > MAX_WORDS:
        errs.append(f"copy has {p.words} words > {MAX_WORDS}")
    if not p.mockups:
        errs.append("no mockups")
    for m in p.mockups:
        if m.get("role") != "img" or not m.get("aria-label"):
            errs.append(f"mockup {m.get('class')} lacks role=img/aria-label")
    for s in NEVA:
        if s in text:
            errs.append(f"Neva figure on case page: {s}")
    for n in BANNED_NAMES:
        if re.search(rf"\b{n}", text, 0 if n.isupper() else re.I):
            errs.append(f"banned brand name {n}")
    if f'rel="canonical" href="{BASE}{path.name}"' not in text:
        errs.append("canonical missing/wrong")
    return errs


def check_redirects():
    errs = []
    for old, new in REDIRECTS.items():
        f = ROOT / old
        if not f.exists():
            errs.append(f"{old} missing (old LinkedIn links would 404)")
            continue
        t = f.read_text(encoding="utf-8")
        if f'url={new}"' not in t or f'href="{new}"' not in t:
            errs.append(f"{old} does not redirect to {new}")
        if not (ROOT / new).exists():
            errs.append(f"redirect target {new} missing")
    return errs


def check_nav():
    errs = []
    if re.search(r"classList\.remove\([^)]*'in'", (ROOT / "assets/site.js").read_text()):
        errs.append("site.js removes 'in': .rv cards from fx.js would vanish after their reveal")
    for f in ROOT.glob("*.html"):
        if f.name in REDIRECTS:
            continue
        t = f.read_text(encoding="utf-8")
        if re.search(r'href="[^"]*konzept(-[a-z0-9]+)?\.html', t):
            errs.append(f"{f.name} still links konzept*.html")
        if 'class="top"' in t and not re.search(r'<nav aria-label="Hauptnavigation"><a href="[^"]*"[^>]*>Start</a><a href="[^"]*branchen\.html"[^>]*>Portfolio</a>', t):
            errs.append(f"{f.name} main nav does not start with Start, Portfolio")
        if f.name != "datenschutz.html" and "assets/theme.css" not in t:
            errs.append(f"{f.name} lacks light theme")
        for n in BANNED_NAMES:
            if re.search(rf"\b{n}", t, 0 if n.isupper() else re.I):
                errs.append(f"{f.name}: banned brand name {n}")
    return errs


def check_sitemap():
    t = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    errs = [f"sitemap lacks {u}" for u in ["branchen.html"] + CASES + SEO_PAGES if f"{BASE}{u}<" not in t]
    errs += [f"sitemap still lists {u}" for u in REDIRECTS if f"{BASE}{u}<" in t]
    return errs


def main():
    phase = sys.argv[1] if len(sys.argv) > 1 else "all"
    errs, n = [], 0
    targets = CASES if phase == "all" else [c for c in CASES if c in sys.argv[1:]] or CASES
    for name in targets:
        f = ROOT / name
        if not f.exists():
            errs.append(f"{name}: missing")
            continue
        n += 1
        # single-page runs tolerate links to pages later tasks create; "all" does not
        planned = () if phase == "all" else set(CASES) | {"branchen.html"}
        errs += [f"{name}: {e}" for e in check_case(f, planned)]
    if phase == "all":
        for name in ["branchen.html"] + SEO_PAGES:
            b = ROOT / name
            if not b.exists():
                errs.append(f"{name}: missing")
                continue
            n += 1
            errs += [f"{name}: {e}" for e in check_common(b, b.read_text(encoding="utf-8"), parse(b))]
        errs += check_redirects() + check_nav() + check_sitemap()
    for e in errs:
        print("FAIL", e)
    if errs:
        sys.exit(1)
    print(f"OK {n} pages")


if __name__ == "__main__":
    main()
