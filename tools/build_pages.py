# Inserts the shared header and footer into the public pages.
# Usage: python3 tools/build_pages.py   (edit the src/pages/*.html templates, not public/*.html)
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "src" / "pages"

def header(active, dark):
    logo = "/img/logo-light.svg" if dark else "/img/logo-dark.svg"
    def link(href, key, name):
        cur = ' aria-current="page"' if name == active else ""
        return f'<a href="{href}"{cur} data-t="{key}"></a>'
    cta = '' if dark else ''
    return f'''<header class="hdr{' dark' if dark else ''}">
    <div class="wrap hdr-in">
      <a href="/" class="logo" aria-label="Whistle Cleaning Service home"><img src="{logo}" alt="Whistle Cleaning Service" width="176" height="45"></a>
      <nav class="nav" aria-label="Menu">
        {link("/services", "nav.services", "services")}
        {link("/prices", "nav.prices", "prices")}
        <a href="tel:" data-phone class="hide-sm"></a>
      </nav>
      <div class="langs" role="group" aria-label="Taal / Language"><button type="button" data-lang="nl">NL</button><button type="button" data-lang="en">EN</button></div>
      <a href="/prices" class="btn b-gold hide-sm" style="min-height: 46px; padding: 0 20px; font-size: 15px" data-t="cta.total"></a>
    </div>
  </header>'''

FOOTER = '''<footer class="ftr">
    <div class="wrap ftr-in">
      <div>
        <img src="/img/logo-light.svg" alt="Whistle Cleaning Service" width="176" height="45" style="height: 44px; width: auto">
        <p class="dim" style="margin: 20px 0 0; max-width: 340px" data-t="foot.about"></p>
      </div>
      <div class="col">
        <a href="/services" data-t="nav.services"></a>
        <a href="/prices" data-t="nav.prices"></a>
        <a href="/prices" data-t="nav.book"></a>
      </div>
      <div class="col">
        <a href="tel:" data-phone></a>
        <a href="mailto:" data-email hidden></a>
        <span class="dim" data-address></span>
      </div>
    </div>
    <div class="wrap ftr-base">
      <span data-legal data-t="foot.legal"></span>
      <a href="/privacy" data-t="foot.privacy"></a>
    </div>
  </footer>'''

for f in src.glob("*.html"):
    s = f.read_text()
    s = re.sub(r"<!--HEADER:(\w+):(\w+)-->", lambda m: header(m.group(1), m.group(2) == "dark"), s)
    s = s.replace("<!--FOOTER-->", FOOTER)
    (root / "public" / f.name).write_text(s)
    print("built", f.name)
