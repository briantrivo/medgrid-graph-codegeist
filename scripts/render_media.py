"""Render 2 screenshots (1280x720) + 45s 1080p walkthrough video for MedGrid Graph."""
import math
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / "screenshots"
DEMO = ROOT / "demo"
TMP = ROOT / ".tmp_frames"


def font(size: int, bold: bool = False):
    paths = [
        ("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
        ("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
    ]
    for p in paths:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def box(d, xy, r, fill, outline=None, w=2):
    d.rounded_rectangle(xy, radius=r, fill=fill, outline=outline, width=w)


def draw_hero(W=1280, H=720) -> Image.Image:
    img = Image.new("RGB", (W, H), "#070B14")
    d = ImageDraw.Draw(img)
    for x in range(0, W, 64):
        d.line([(x, 0), (x, H)], fill="#0D1424", width=1)
    for y in range(0, H, 64):
        d.line([(0, y), (W, y)], fill="#0D1424", width=1)

    box(d, (40, 28, 495, 62), 16, "#13293D", "#2DD4BF", 2)
    d.text((58, 34), "CODEGEIST 2026 · APPS FOR SPECIALIZED INDUSTRIES", font=font(15, True), fill="#5EEAD4")
    d.text((40, 74), "MedGrid Graph — Hospital Teamwork Graph & FDA Recall Gate", font=font(34, True), fill="#F8FAFC")
    d.text((40, 118), "Zero-egress Atlassian Forge + Rovo Agent tracing Biomedical Devices -> Hospital Wards -> Jira -> Confluence SOPs", font=font(18), fill="#94A3B8")

    # Left Graph Canvas Card
    box(d, (40, 162, 810, 684), 18, "#0F172A", "#1E293B", 2)
    d.text((64, 184), "Multi-Hop Hospital Teamwork Graph (BFS Depth = 3)", font=font(21, True), fill="#F8FAFC")
    d.text((64, 214), "Root Node: Alaris Syringe Pump #AL2  |  Gate: IMMEDIATE_FDA_LOCKDOWN (0/100)", font=font(15, True), fill="#FB7185")

    nodes = {
        "pump": (135, 420, "BiomedicalDevice", "Alaris Pump #AL2", "#38BDF8"),
        "icu": (345, 290, "HospitalWard", "ICU North (18 Beds)", "#2DD4BF"),
        "nicu": (345, 395, "HospitalWard", "Neonatal ICU (12 Beds)", "#2DD4BF"),
        "jira": (345, 505, "JiraIncident", "MED-104 (P1 + PHI)", "#FBBF24"),
        "fda": (345, 610, "FDARecall", "FDA-Z-2026-0891", "#FB7185"),
        "nurse": (635, 315, "Clinician", "RN Lin (ICU Safety)", "#34D399"),
        "chen": (635, 455, "Clinician", "Dr. Chen (Chief Biomed)", "#34D399"),
        "sop": (635, 585, "ConfluenceSOP", "SOP-ICU-09 (124d stale)", "#A78BFA"),
    }
    edges = [
        ("pump", "icu", "DEPLOYED_IN", "#334155"),
        ("pump", "nicu", "DEPLOYED_IN", "#334155"),
        ("pump", "jira", "REPORTED_AGAINST", "#FBBF24"),
        ("pump", "fda", "AFFECTED_BY_RECALL", "#FB7185"),
        ("pump", "sop", "GOVERNED_BY", "#A78BFA"),
        ("icu", "nurse", "OWNED_BY", "#334155"),
        ("jira", "chen", "OWNED_BY", "#334155"),
    ]
    for u, v, rel, col in edges:
        x1, y1 = nodes[u][0], nodes[u][1]
        x2, y2 = nodes[v][0], nodes[v][1]
        d.line([(x1, y1), (x2, y2)], fill=col, width=3)
        d.text(((x1 + x2)//2 - 40, (y1 + y2)//2 - 14), rel, font=font(11, True), fill="#94A3B8")

    for k, (nx, ny, ntype, lbl, col) in nodes.items():
        d.ellipse((nx - 24, ny - 24, nx + 24, ny + 24), fill="#090D16", outline=col, width=3)
        d.text((nx - 58, ny + 28), lbl, font=font(13, True), fill="#E2E8F0")

    # Right KPI + Escalation Card
    box(d, (834, 162, 1240, 684), 18, "#0F172A", "#FB7185", 2)
    d.text((860, 186), "Live Patient Safety Gate", font=font(21, True), fill="#FB7185")
    metrics = [
        ("Decision", "IMMEDIATE_FDA_LOCKDOWN", "#FB7185"),
        ("Exposed Capacity", "30 Critical ICU/NICU Beds", "#5EEAD4"),
        ("HIPAA PHI Guard", "MED-104 Flagged (-25 pts)", "#FBBF24"),
        ("SOP Staleness", "SOP-ICU-09 = 124d (>90d)", "#A78BFA"),
        ("Escalation Chain", "Biomed -> ICU -> CMO -> HIPAA", "#34D399"),
        ("Unit Test Proof", "15/15 Node + Graph Tests PASS", "#38BDF8"),
    ]
    my = 235
    for k, v, c in metrics:
        box(d, (858, my, 1216, my + 62), 10, "#090E1A", "#1E293B", 1)
        d.text((874, my + 8), k, font=font(13), fill="#94A3B8")
        d.text((874, my + 30), v, font=font(16, True), fill=c)
        my += 72
    return img


def draw_audit(W=1280, H=720) -> Image.Image:
    img = Image.new("RGB", (W, H), "#070B14")
    d = ImageDraw.Draw(img)
    for x in range(0, W, 64):
        d.line([(x, 0), (x, H)], fill="#0D1424", width=1)
    for y in range(0, H, 64):
        d.line([(0, y), (W, y)], fill="#0D1424", width=1)

    box(d, (40, 28, 430, 62), 16, "#172554", "#38BDF8", 2)
    d.text((58, 34), "TEAMWORK GRAPH + HIPAA SOP DRIFT AUDIT", font=font(15, True), fill="#7DD3FC")
    d.text((40, 74), "3-Ward Hospital Benchmark & Cypher Query Architecture", font=font(34, True), fill="#F8FAFC")
    d.text((40, 118), "Zero external egress · Pure Runs-on-Atlassian ES module · Verified by 15/15 automated contract tests", font=font(18), fill="#94A3B8")

    wards = [
        ("Alaris Syringe Pump #AL2 (ICU + NICU)", "IMMEDIATE_FDA_LOCKDOWN · Score 0/100", "#FB7185", [
            "• FDA Recall Bulletin FDA-Z-2026-0891 (Class III) linked via AFFECTED_BY_RECALL",
            "• 30 Critical Beds exposed across ICU North (18) & Neonatal ICU (12)",
            "• Confluence SOP-ICU-09 unreviewed for 124 days (>90d Joint Commission limit)",
            "• Jira MED-104 attachment flagged for HIPAA PHI -> Escalated to CMO & HIPAA Officer",
        ]),
        ("GE 3T MRI Scanner #MR7 (Radiology B)", "QUARANTINE_REQUIRED · Score 35/100", "#FBBF24", [
            "• Biomedical calibration overdue by 38 days (FDA Class II threshold >30d = -35 pts)",
            "• Confluence SOP-RAD-04 shielding check stale at 97 days (-30 pts)",
            "• 6 Radiology Suite B beds isolated pending Dr. R. Patel sign-off",
        ]),
        ("Masimo Pulse Oximeter #OX9 (Outpatient)", "SAFE_TO_OPERATE · Score 100/100", "#34D399", [
            "• Fresh Confluence SOP-OUT-02 reviewed 18 days ago; 0 overdue calibration days",
            "• Zero open Jira clinical incidents and zero HIPAA PHI warnings (24 Beds clear)",
        ]),
    ]
    wy = 165
    for title, status, col, lines in wards:
        h_box = 60 + 28 * len(lines)
        box(d, (40, wy, 1240, wy + h_box), 14, "#0F172A", col, 2)
        d.text((64, wy + 16), title, font=font(20, True), fill="#F8FAFC")
        d.text((820, wy + 18), status, font=font(17, True), fill=col)
        ly = wy + 50
        for ln in lines:
            d.text((64, ly), ln, font=font(16), fill="#CBD5E1")
            ly += 27
        wy += h_box + 18

    return img


def build_video(hero_img: Image.Image, audit_img: Image.Image):
    DEMO.mkdir(parents=True, exist_ok=True)
    if TMP.exists():
        shutil.rmtree(TMP)
    TMP.mkdir(parents=True, exist_ok=True)

    slides = [
        ("01  HOSPITAL CLINICAL SAFETY CHALLENGE",
         "FDA device recalls span wards, Jira tickets & Confluence SOPs.",
         "MedGrid Graph connects biomedical assets via Teamwork Graph BFS.", hero_img),
        ("02  TEAMWORK GRAPH MULTI-HOP TRAVERSAL",
         "Traces Alaris Pump -> ICU/NICU (30 beds) -> MED-104 -> SOP-ICU-09.",
         "Zero external egress: cypherQuery stays inside Atlassian Cloud.", hero_img),
        ("03  3-WARD BENCHMARK & HIPAA AUDIT",
         "Class III Recall = 0/100 Lockdown | MRI Drift = Quarantine | Oximeter = 100/100.",
         "Verified with 15/15 Node.js unit, graph & Forge resolver tests PASS.", audit_img),
    ]

    frame_idx = 0
    fps = 30
    sec_per_slide = 14
    total_frames = fps * sec_per_slide
    f_banner = font(26, True)
    f_sub = font(20)
    for title, l1, l2, base in slides:
        scaled = base.resize((1920, 1080), Image.Resampling.LANCZOS)
        for fi in range(total_frames):
            frame = scaled.copy()
            d = ImageDraw.Draw(frame)
            box(d, (60, 930, 1860, 1052), 18, "#070B14", "#2DD4BF", 2)
            d.text((92, 944), title, font=f_banner, fill="#5EEAD4")
            d.text((92, 984), f"{l1}  {l2}", font=f_sub, fill="#E2E8F0")
            # Smooth progress bar at bottom
            prog = (fi + 1) / total_frames
            d.rectangle((92, 1026, int(92 + 1736 * prog), 1034), fill="#38BDF8")
            frame.save(TMP / f"f_{frame_idx:05d}.jpg", quality=90)
            frame_idx += 1

    out_mp4 = DEMO / "medgrid_graph_demo_1080p.mp4"
    cmd = [
        "ffmpeg", "-y", "-framerate", str(fps),
        "-i", str(TMP / "f_%05d.jpg"),
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    shutil.rmtree(TMP)
    print(f"VIDEO OK: {out_mp4} ({out_mp4.stat().st_size} bytes)")


if __name__ == "__main__":
    SHOTS.mkdir(parents=True, exist_ok=True)
    h = draw_hero()
    a = draw_audit()
    h.save(SHOTS / "medgrid_graph_hero_1280x720.png", optimize=True)
    a.save(SHOTS / "medgrid_sop_audit_1280x720.png", optimize=True)
    build_video(h, a)
    print("MEDIA COMPLETE")
