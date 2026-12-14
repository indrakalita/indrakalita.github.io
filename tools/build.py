#!/usr/bin/env python3
"""
Builds the HTML pages from the text files in /content.

What it does:
  1. Writes every page in English (site root) and Assamese (/as/), each with its own
     title, description, canonical link and language links for search engines.
  2. Opens each page in a headless browser and saves the finished text into the HTML,
     so Google sees the full content without having to run JavaScript.
  3. Writes sitemap.xml.

You do not need to run this yourself: the GitHub Action in .github/workflows runs it
every time you change a file in /content and push. To run it on your computer:
    pip install playwright && python -m playwright install chromium
    python tools/build.py
If Playwright is not installed, step 2 is skipped; the site still works for visitors.
"""
import json, re, sys, html, datetime, threading, functools, http.server, socketserver
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
C = ROOT / "content"
SITE = json.loads((C / "site.json").read_text(encoding="utf-8"))
UI = {l: json.loads((C / "ui" / f"{l}.json").read_text(encoding="utf-8")) for l in ("en", "as")}
BEYOND = json.loads((C / "beyond.json").read_text(encoding="utf-8"))
BASE = SITE.get("siteUrl", "").rstrip("/")
LANGS = [l["code"] for l in SITE["languages"]]
DEFAULT = SITE.get("defaultLanguage", "en")

PAGES = [  # file, page id, title key, description source
    ("index.html", "home", None, "site"),
    ("research.html", "research", "research.title", "research.intro"),
    ("publications.html", "publications", "pubs.title", "pubs.intro"),
    ("resources.html", "resources", "res.title", "res.intro"),
    ("writing.html", "writing", "writing.title", "writing.intro"),
    ("bio.html", "bio", "bio.title", "bio"),
]


def tr(v, lang):
    if isinstance(v, dict):
        return v.get(lang) or v.get("en", "")
    return v or ""


def ui(key, lang):
    return UI[lang].get(key) or UI["en"].get(key, key)


def folder(lang):
    return "" if lang == DEFAULT else f"{lang}/"


def url(lang, file):
    return f"{BASE}/{folder(lang)}{'' if file == 'index.html' else file}"


def person_jsonld():
    edu = json.loads((C / "education.json").read_text(encoding="utf-8"))["items"]
    kw = json.loads((C / "interests.json").read_text(encoding="utf-8"))["keywords"]
    data = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": tr(SITE["name"], "en"),
        "alternateName": [tr(SITE["name"], "as"), tr(SITE["nameWithTitle"], "en")],
        "jobTitle": tr(SITE["role"], "en"),
        "worksFor": {"@type": "CollegeOrUniversity", "name": SITE["organisation"],
                     "department": {"@type": "Organization", "name": SITE["department"]}},
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": e["org"]} for e in edu],
        "email": "mailto:" + SITE["email"],
        "url": BASE + "/",
        "image": BASE + "/" + SITE["photo"],
        "description": tr(SITE.get("description"), "en"),
        "knowsAbout": kw,
        "knowsLanguage": ["en", "as", "hi"],
        "sameAs": [l["url"] for l in SITE.get("links", []) if l.get("url")],
    }
    return json.dumps(data, ensure_ascii=False, indent=2)


def head(file, pid, title_key, desc_src, lang):
    name = tr(SITE["name"], lang)
    if pid == "home":
        title = f"{name} | {tr(SITE['role'], lang)}, {SITE['organisation']}"
        desc = tr(SITE.get("description"), lang)
    else:
        title = f"{ui(title_key, lang)} | {name}"
        desc = tr(BEYOND.get("shortBio"), lang) if desc_src == "bio" else ui(desc_src, lang)
    e = html.escape
    root = "" if lang == DEFAULT else "../"
    alts = "\n".join(f'  <link rel="alternate" hreflang="{l}" href="{url(l, file)}">' for l in LANGS)
    alts += f'\n  <link rel="alternate" hreflang="x-default" href="{url(DEFAULT, file)}">'
    locale = {"en": "en_US", "as": "as_IN"}
    ld = f'\n  <script type="application/ld+json">\n{person_jsonld()}\n  </script>' if pid == "home" else ""
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(title)}</title>
  <meta name="description" content="{e(desc)}">
  <meta name="author" content="{e(tr(SITE['name'], 'en'))}">
  <link rel="canonical" href="{url(lang, file)}">
{alts}
  <meta property="og:type" content="{'profile' if pid == 'home' else 'website'}">
  <meta property="og:site_name" content="{e(name)}">
  <meta property="og:title" content="{e(title)}">
  <meta property="og:description" content="{e(desc)}">
  <meta property="og:url" content="{url(lang, file)}">
  <meta property="og:image" content="{BASE}/{SITE['photo']}">
  <meta property="og:locale" content="{locale.get(lang, lang)}">
  <meta name="twitter:card" content="summary">
  <meta name="theme-color" content="#EEF3F5" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0C1A21" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="{root}assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{root}assets/img/apple-touch-icon.png">
  <link rel="preload" href="{root}assets/fonts/literata-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{root}assets/css/style.css">
  <script>
    (function () {{ var t; try {{ t = localStorage.getItem("theme"); }} catch (e) {{}}
      if (!t) t = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", t); }})();
  </script>
  <script src="{root}assets/vendor/marked.min.js" defer></script>
  <script src="{root}assets/js/icons.js" defer></script>
  <script src="{root}assets/js/app.js" defer></script>{ld}
</head>
'''


def body(pid, lang, root, inner=None):
    skip = html.escape(ui("skip", lang))
    if inner is None:
        inner = ('  <div id="site-header"></div>\n'
                 '  <main id="main" aria-busy="true"><p class="loading">Loading…</p></main>\n'
                 '  <div id="site-footer"></div>')
    return f'''<body data-page="{pid}" data-lang="{lang}" data-root="{root}">
  <a class="skip-link" href="#main">{skip}</a>
{inner}
</body>
</html>
'''


def write_shells():
    out = []
    for lang in LANGS:
        (ROOT / folder(lang)).mkdir(exist_ok=True)
        root = "" if lang == DEFAULT else "../"
        for file, pid, tk, ds in PAGES:
            path = ROOT / folder(lang) / file
            h = head(file, pid, tk, ds, lang)
            path.write_text(h + body(pid, lang, root), encoding="utf-8")
            out.append((path, h, pid, lang, root))
    # 404 page: served for any missing address, so it uses absolute paths
    nf = head("index.html", "home", None, "site", "en")
    nf = re.sub(r'<title>.*?</title>', '<title>Page not found | ' + html.escape(tr(SITE["name"], "en")) + '</title>', nf)
    nf = re.sub(r'\s*<link rel="(canonical|alternate)"[^>]*>', '', nf)
    nf = re.sub(r'\s*<script type="application/ld\+json">.*?</script>', '', nf, flags=re.S)
    nf = nf.replace('href="assets/', 'href="/assets/').replace('src="assets/', 'src="/assets/')
    nf = nf.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta name="robots" content="noindex">')
    (ROOT / "404.html").write_text(nf + body("notfound", "en", "/"), encoding="utf-8")
    return out


def write_sitemap():
    today = datetime.date.today().isoformat()
    rows = []
    for file, *_ in PAGES:
        for lang in LANGS:
            alts = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{url(l, file)}"/>' for l in LANGS)
            rows.append(f"  <url><loc>{url(lang, file)}</loc><lastmod>{today}</lastmod>{alts}</url>")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8")


def prerender(pages):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright is not installed: pages were written without pre-rendered text.")
        return
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as srv:
        port = srv.server_address[1]
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(reduced_motion="reduce")
            for path, h, pid, lang, root in pages:
                rel = path.relative_to(ROOT).as_posix()
                pg.goto(f"http://127.0.0.1:{port}/{rel}")
                pg.wait_for_selector("#main:not([aria-busy])", timeout=20000)
                parts = pg.evaluate("""() => ['#site-header', '#main', '#site-footer']
                    .map(s => document.querySelector(s).outerHTML)""")
                inner = "\n".join("  " + x for x in parts)
                inner = re.sub(r'<svg class="rainfield".*?</svg>', '', inner, flags=re.S)  # decorative; redrawn by JS
                inner = inner.replace('class="site-header scrolled"', 'class="site-header"')
                path.write_text(h + body(pid, lang, root, inner), encoding="utf-8")
                print("pre-rendered", rel)
            b.close()
        srv.shutdown()


if __name__ == "__main__":
    pages = write_shells()
    write_sitemap()
    prerender(pages)
    print("Done.")
