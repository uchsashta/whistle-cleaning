"""Makes the link-preview image (1200x630) of every page, in Dutch and English, into public/og/.
Run after changing page titles or photos:  python3 scripts/og-images.py"""
import json, subprocess, textwrap, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og")
W, H = 1200, 630
INK, SUN, WHITE, GREY = (15, 15, 15), (242, 200, 17), (255, 255, 255), (178, 175, 165)
FONT = "/usr/share/fonts/opentype/inter/"
f = lambda name, size: ImageFont.truetype(FONT + name, size)
TITLE, KICK, BODY, BTN = "InterDisplay-Medium.otf", "Inter-SemiBold.otf", "Inter-Medium.otf", "Inter-SemiBold.otf"
TEXT = {
    "nl": {"facts": ["Vanaf €25 per uur", "Apparatuur inbegrepen", "Elke dag 07:00–22:00"], "cta": "Bekijk je prijs  →", "area": "Amsterdam · Amstelveen · Diemen"},
    "en": {"facts": ["From €25 per hour", "Equipment included", "Every day 07:00–22:00"], "cta": "See your price  →", "area": "Amsterdam · Amstelveen · Diemen"},
}

logo_png = "/tmp/og-logo.png"
subprocess.run(["rsvg-convert", "-h", "52", os.path.join(ROOT, "public/img/logo-light.svg"), "-o", logo_png], check=True)
logo = Image.open(logo_png).convert("RGBA")
pages = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "scripts/og-text.mjs")]))

# where the cleaner stands in each photo (0 = left edge, 1 = right edge), so the crop keeps them in view
FOCUS = {"hero": 0.63, "deep": 0.41, "move": 0.36, "regular": 0.62}

def cover(img, w, h, focus=0.5):
    s = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x = min(max(round(img.width * focus - w / 2), 0), img.width - w)
    y = (img.height - h) // 2
    return img.crop((x, y, x + w, y + h))

def fit_title(d, text, width, max_lines=3):
    for size in (64, 58, 52, 47, 42):
        font = f(TITLE, size)
        avg = font.getlength("abcdefghijklmnopqrstuvwxyz") / 26
        lines = textwrap.wrap(text, width=max(8, int(width / avg)), break_on_hyphens=False)
        if len(lines) <= max_lines and all(font.getlength(l) <= width for l in lines):
            return font, lines, size
    return font, lines[:max_lines], size

os.makedirs(OUT, exist_ok=True)
for p in pages:
    t = TEXT[p["lang"]]
    im = Image.new("RGB", (W, H), INK)
    # photo on the right, with a yellow edge
    photo = cover(Image.open(os.path.join(ROOT, "public/img", p["img"] + ".jpg")).convert("RGB"), 470, H, FOCUS.get(p["img"], 0.5))
    im.paste(photo, (W - 470, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([W - 470 - 10, 0, W - 470, H], fill=SUN)
    # left: logo, kicker, title, facts, button
    x, maxw = 64, W - 470 - 10 - 64 - 48
    im.paste(logo, (x, 56), logo)
    y = 168
    d.rectangle([x, y + 11, x + 32, y + 14], fill=SUN)
    d.text((x + 46, y), p["kicker"].upper(), font=f(KICK, 20), fill=SUN, spacing=2)
    font, lines, size = fit_title(d, p["title"], maxw)
    y += 48
    for line in lines:
        d.text((x, y), line, font=font, fill=WHITE)
        y += int(size * 1.1)
    y += 18
    facts = t["facts"]
    while True:  # shrink, then drop the last fact, until it fits next to the photo
        for fs in (21, 19, 18):
            line = "  ·  ".join(facts)
            if f(BODY, fs).getlength(line) <= maxw: break
        else:
            facts = facts[:-1]; continue
        break
    d.text((x, y), line, font=f(BODY, fs), fill=GREY)
    # the offer, as a sticker on the photo
    if p.get("offer"):
        of = f(BTN, 22)
        words = p["offer"].split(" ")
        lines, cur = [], ""
        for w in words:  # two lines at most, about 18 characters wide
            if len(cur + " " + w) > 18 and cur: lines.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        lines.append(cur)
        bw2 = int(max(of.getlength(l) for l in lines)) + 44
        bh2 = 26 * len(lines) + 34
        bx, byy = W - 36 - bw2, H - 52 - bh2
        sticker = Image.new("RGBA", (bw2, bh2), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sticker)
        sd.rounded_rectangle([0, 0, bw2 - 1, bh2 - 1], radius=14, fill=SUN + (255,))
        for k, l in enumerate(lines):
            sd.text((22, 15 + 26 * k), l, font=of, fill=INK)
        sticker = sticker.rotate(4, resample=Image.BICUBIC, expand=True)
        shadow = Image.new("RGBA", sticker.size, (0, 0, 0, 0))
        shadow.paste((0, 0, 0, 90), (0, 0), sticker)
        shadow = shadow.filter(ImageFilter.GaussianBlur(8))
        im.paste(shadow, (bx + 4, byy + 8), shadow)
        im.paste(sticker, (bx, byy), sticker)
    # button + area at the bottom
    by = H - 56 - 60
    bf = f(BTN, 24)
    bw = int(bf.getlength(t["cta"])) + 56
    d.rounded_rectangle([x, by, x + bw, by + 60], radius=8, fill=SUN)
    d.text((x + 28, by + 15), t["cta"], font=bf, fill=INK)
    d.text((x + bw + 24, by + 18), "cleaning.whistlesolutions.nl", font=f(BODY, 20), fill=GREY)
    im.save(os.path.join(OUT, f"{p['id']}-{p['lang']}.jpg"), quality=86, optimize=True, progressive=True)
print(len(pages), "images in", OUT)
