"""Render pixel-exact Atlassian Marketplace logos (512x512, 144x144) and banner (1120x548) for MedGrid Graph."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "docs" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

SANS_BOLD = "C:/Windows/Fonts/segoeuib.ttf"
SANS_REG = "C:/Windows/Fonts/segoeui.ttf"


def fnt(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


BG = (9, 13, 22)
PANEL = (15, 23, 42)
BORDER = (34, 48, 76)
BLUE = (56, 189, 248)
EMERALD = (52, 211, 153)
ROSE = (251, 113, 133)
WHITE = (248, 250, 252)
MUTED = (148, 163, 184)


def draw_centered_text(d, text, cx, y, font, fill):
    bbox = d.textbbox((0, 0), text, font=font)
    w = bbox[2] - bbox[0]
    d.text((cx - w // 2, y), text, font=font, fill=fill)


def render_logos():
    img = Image.new("RGB", (512, 512), (10, 17, 34))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([24, 24, 488, 488], radius=96, fill=(14, 26, 52), outline=BLUE, width=8)
    # Medical cross + Teamwork Graph connected nodes above label
    nodes = [(256, 118), (156, 224), (356, 224), (256, 326)]
    edges = [(0, 1), (0, 2), (1, 3), (2, 3), (1, 2)]
    for i, j in edges:
        d.line([nodes[i], nodes[j]], fill=BLUE, width=8)
    for idx, (nx, ny) in enumerate(nodes):
        col = EMERALD if idx == 0 else (ROSE if idx == 3 else BLUE)
        d.ellipse([nx - 26, ny - 26, nx + 26, ny + 26], fill=(19, 39, 76), outline=col, width=7)
    # Plus inside top hub
    d.line([(256, 104), (256, 132)], fill=WHITE, width=6)
    d.line([(242, 118), (270, 118)], fill=WHITE, width=6)

    draw_centered_text(d, "MEDGRID", 256, 396, fnt(SANS_BOLD, 50), WHITE)

    p512 = ASSETS / "medgrid_logo_512x512.png"
    img.save(p512, "PNG", optimize=True)
    img144 = img.resize((144, 144), Image.Resampling.LANCZOS)
    img144.save(ASSETS / "medgrid_logo_144x144.png", "PNG", optimize=True)


def render_banner_1120x548():
    img = Image.new("RGB", (1120, 548), BG)
    d = ImageDraw.Draw(img)

    d.rounded_rectangle([24, 24, 1096, 524], radius=22, fill=PANEL, outline=BORDER, width=2)
    d.text((54, 46), "MedGrid Graph", font=fnt(SANS_BOLD, 44), fill=WHITE)
    d.text((54, 102), "Atlassian Forge Healthcare Teamwork Graph, FDA Recall Gate & HIPAA SOP Auditor", font=fnt(SANS_REG, 21), fill=BLUE)

    pills = [
        ("Runs on Atlassian", "Zero External PHI Egress", EMERALD),
        ("Teamwork Graph BFS", "Jira + Confluence + Rovo", BLUE),
        ("15 / 15 Tests PASS", "Free Cloud Listing", ROSE),
    ]
    for i, (t1, t2, col) in enumerate(pills):
        x = 54 + i * 336
        d.rounded_rectangle([x, 152, x + 314, 232], radius=12, fill=(12, 19, 34), outline=col, width=2)
        d.text((x + 18, 166), t1, font=fnt(SANS_BOLD, 18), fill=col)
        d.text((x + 18, 194), t2, font=fnt(SANS_REG, 14), fill=MUTED)

    cards = [
        ("Clinical Recall Gate", "Maps affected hospital wards and\nquarantined devices in Jira panels."),
        ("Confluence SOP Audit", "Detects sterilization & calibration\nSOP drift past HIPAA thresholds."),
        ("Rovo Clinical Copilot", "Runs trace-device-graph & SOP\naudit actions inside Rovo Chat."),
    ]
    cy0 = 266
    for i, (head, desc) in enumerate(cards):
        x = 54 + i * 336
        d.rounded_rectangle([x, cy0, x + 314, 488], radius=14, fill=(10, 16, 30), outline=BORDER, width=2)
        d.text((x + 20, cy0 + 22), head, font=fnt(SANS_BOLD, 19), fill=WHITE)
        d.text((x + 20, cy0 + 64), desc, font=fnt(SANS_REG, 15), fill=MUTED)

    img.save(ASSETS / "medgrid_banner_1120x548.png", "PNG", optimize=True)


if __name__ == "__main__":
    render_logos()
    render_banner_1120x548()
    print("RENDERED MedGrid Marketplace assets cleanly")
