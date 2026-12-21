"""Build the Mecca Hotel profile from approved local assets.

Run with Python 3 + reportlab + Pillow. Font paths may be overridden with
MECCA_PROFILE_FONT_DIR (Georgia / Calibri TrueType files). System fonts are
embedded in the PDF; ReportLab's standard fonts are a portable fallback.
"""
from __future__ import annotations

import io
import json
import math
import os
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
ASSETS = ROOT / "web/public/images"
DEST = ROOT / "web/public/docs/mecca-hotel-profile.pdf"
PDF = OUT / "mecca-hotel-profile.pdf"
W, H = 1440, 810
NAVY = "#061226"
PANEL = "#08162d"
GOLD = "#d4a050"
LINE = "#a97e3f"
WHITE = "#f7f3eb"
BODY = "#ddd9d2"
MUTED = "#c6bfb4"
SITE = "https://mecca-hotel.com"
INSTAGRAM = "https://www.instagram.com/mecca.hotel?lqvp=MXBmbXl6eGwybXhoMA=="
MAPS = "https://maps.app.goo.gl/YgYg5Fvig1WbzgfN6"
FONT_DIR = Path(os.environ.get("MECCA_PROFILE_FONT_DIR", "C:/Windows/Fonts"))


def fonts():
    variants = {
        "Title": ("georgia.ttf", "Times-Roman"),
        "TitleItalic": ("georgiai.ttf", "Times-Italic"),
        "Body": ("calibril.ttf", "Helvetica"),
        "BodyMedium": ("calibri.ttf", "Helvetica"),
        "BodyBold": ("calibrib.ttf", "Helvetica-Bold"),
    }
    found = {}
    for key, (filename, fallback) in variants.items():
        path = FONT_DIR / filename
        if path.exists():
            pdfmetrics.registerFont(TTFont(key, str(path)))
            found[key] = key
        else:
            found[key] = fallback
    return found


FONTS = fonts()
IMAGE_SOURCES = {}


def col(value):
    return colors.HexColor(value)


def text(c, value, x, y, size=18, face="Body", color=BODY):
    c.setFillColor(col(color))
    t=c.beginText(x,y)
    t.setFont(FONTS[face],size)
    t.setCharSpace(0)
    t.textOut(value)
    c.drawText(t)


def centered(c, value, x, y, size=18, face="Body", color=BODY):
    width=pdfmetrics.stringWidth(value,FONTS[face],size)
    text(c,value,x-width/2,y,size,face,color)


def tracked(c, value, x, y, size=11, tracking=2.5, color=GOLD, centered_at=None):
    c.saveState()
    c.setFillColor(col(color))
    width = pdfmetrics.stringWidth(value, FONTS["BodyBold"], size) + max(0, len(value)-1)*tracking
    if centered_at is not None:
        x = centered_at-width/2
    t = c.beginText(x, y)
    t.setFont(FONTS["BodyBold"], size)
    t.setCharSpace(tracking)
    t.textOut(value)
    c.drawText(t)
    c.restoreState()


def paragraph(c, value, x, top, width, size=19, leading=28, color=BODY, face="Body"):
    lines, current = [], ""
    for word in value.split():
        trial = f"{current} {word}".strip()
        if current and pdfmetrics.stringWidth(trial, FONTS[face], size) > width:
            lines.append(current)
            current = word
        else:
            current = trial
    if current:
        lines.append(current)
    for i, line in enumerate(lines):
        text(c,line,x,top-i*leading,size,face,color)
    return top-len(lines)*leading


def rule(c, x1, y, x2, width=.65, color=LINE):
    c.setStrokeColor(col(color))
    c.setLineWidth(width)
    c.line(x1, y, x2, y)


def diamond(c, cx, cy, size=2.7, color=GOLD):
    c.setFillColor(col(color))
    p = c.beginPath()
    p.moveTo(cx, cy+size)
    p.lineTo(cx+size, cy)
    p.lineTo(cx, cy-size)
    p.lineTo(cx-size, cy)
    p.close()
    c.drawPath(p, fill=1, stroke=0)


def ornament(c, x, y, width=70):
    rule(c, x, y, x+width/2-6, .9)
    diamond(c, x+width/2, y)
    rule(c, x+width/2+6, y, x+width, .9)


def notch_path(c, x, y, width, height, radius=13):
    r = radius
    p = c.beginPath()
    p.moveTo(x+r, y)
    p.lineTo(x+width-r, y)
    p.curveTo(x+width-r, y+r*.55, x+width-r*.55, y+r, x+width, y+r)
    p.lineTo(x+width, y+height-r)
    p.curveTo(x+width-r*.55, y+height-r, x+width-r, y+height-r*.55, x+width-r, y+height)
    p.lineTo(x+r, y+height)
    p.curveTo(x+r, y+height-r*.55, x+r*.55, y+height-r, x, y+height-r)
    p.lineTo(x, y+r)
    p.curveTo(x+r*.55, y+r, x+r, y+r*.55, x+r, y)
    p.close()
    return p


def panel(c, x, y, width, height, radius=13, fill=PANEL):
    c.setFillColor(col(fill))
    c.setStrokeColor(col(LINE))
    c.setLineWidth(.9)
    c.drawPath(notch_path(c, x, y, width, height, radius), stroke=1, fill=1)


def source_image(name):
    path = ASSETS / name
    IMAGE_SOURCES[name] = str(path.relative_to(ROOT))
    img = Image.open(path).convert("RGB")
    if img.width > 2560:
        img.thumbnail((2560, 2560), Image.Resampling.LANCZOS)
    data = io.BytesIO()
    img.save(data, "JPEG", quality=94, subsampling=0)
    data.seek(0)
    return img, ImageReader(data)


def image(c, name, x, y, width, height, frame=False, contain=False):
    img, reader = source_image(name)
    scale = min(width/img.width, height/img.height) if contain else max(width/img.width, height/img.height)
    iw, ih = img.width*scale, img.height*scale
    c.saveState()
    path = notch_path(c, x, y, width, height, 12) if frame else c.beginPath()
    if not frame:
        path.rect(x, y, width, height)
    c.clipPath(path, stroke=0, fill=0)
    if contain:
        c.setFillColor(col(NAVY))
        c.rect(x,y,width,height,fill=1,stroke=0)
    c.drawImage(reader, x+(width-iw)/2, y+(height-ih)/2, iw, ih)
    c.restoreState()
    if frame:
        c.setStrokeColor(col(LINE))
        c.setLineWidth(.85)
        c.drawPath(notch_path(c,x,y,width,height,12),stroke=1,fill=0)


def logo(c, x, y, width=110, height=138):
    path = ASSETS / "logo-dark.png"
    IMAGE_SOURCES[path.name] = str(path.relative_to(ROOT))
    img = Image.open(path).convert("RGBA")
    img = img.crop(img.getbbox())
    iw, ih = img.size
    scale = min(width/iw, height/ih)
    c.drawImage(ImageReader(img), x+(width-iw*scale)/2, y+(height-ih*scale)/2, iw*scale, ih*scale, mask="auto")


def base(c, section, number, footer=True):
    c.setFillColor(col(NAVY))
    c.rect(0,0,W,H,fill=1,stroke=0)
    tracked(c, f"{number:02d} / {section.upper()}", 60, 758, 12, 2.6)
    rule(c,60,742,104,.85)
    if footer:
        rule(c,60,39,1380,.5)
        tracked(c, f"{number:02d} / {section.upper()}",60,21,8,2.3,color=MUTED)
        tracked(c,"MECCA HOTEL - TASHKENT, UZBEKISTAN",0,21,8,2.6,color=MUTED,centered_at=1130)


def star(c, cx, cy, radius=15):
    p=c.beginPath()
    for i in range(10):
        angle=math.pi/2+i*math.pi/5
        r=radius if i%2==0 else radius*.42
        x,y=cx+math.cos(angle)*r,cy+math.sin(angle)*r
        if i==0:p.moveTo(x,y)
        else:p.lineTo(x,y)
    p.close()
    c.setFillColor(col(GOLD))
    c.drawPath(p,fill=1,stroke=0)


def bed_icon(c,cx,cy):
    c.setStrokeColor(col(GOLD));c.setLineWidth(1.2)
    c.roundRect(cx-15,cy-5,30,13,2,stroke=1,fill=0)
    c.line(cx-17,cy-9,cx-17,cy+13);c.line(cx+17,cy-9,cx+17,cy+2)
    c.line(cx-17,cy-5,cx+17,cy-5)
    c.roundRect(cx-11,cy+1,10,5,1.1,stroke=1,fill=0)
    c.roundRect(cx+1,cy+1,10,5,1.1,stroke=1,fill=0)


def room_icon(c,cx,cy):
    c.setStrokeColor(col(GOLD));c.setLineWidth(1.2)
    c.rect(cx-13,cy-10,17,25,stroke=1,fill=0)
    c.rect(cx-3,cy-15,17,25,stroke=1,fill=0)
    c.circle(cx+8,cy-3,1.1,stroke=1,fill=0)


def pin_icon(c,cx,cy):
    c.setStrokeColor(col(GOLD));c.setLineWidth(1.2)
    p=c.beginPath();p.moveTo(cx,cy-17)
    p.curveTo(cx-22,cy+8,cx-10,cy+21,cx,cy+18)
    p.curveTo(cx+10,cy+21,cx+22,cy+8,cx,cy-17)
    c.drawPath(p,stroke=1,fill=0);c.circle(cx,cy+7,5,stroke=1,fill=0)


def bullet(c,value,x,y,size=19):
    diamond(c,x,y+4,2)
    text(c,value,x+18,y,size=size)


def link(c,label,url,x,y,size=20,face="BodyMedium",color=WHITE):
    text(c,label,x,y,size,face,color)
    width=pdfmetrics.stringWidth(label,FONTS[face],size)
    rule(c,x,y-6,x+width,.55)
    c.linkURL(url,(x,y-10,x+width,y+size+2),relative=0,thickness=0)


def qr_code(c,url,x,y,size):
    c.setFillColor(colors.white);c.rect(x-8,y-8,size+16,size+16,stroke=0,fill=1)
    widget=qr.QrCodeWidget(url)
    bounds=widget.getBounds(); scale=size/(bounds[2]-bounds[0])
    drawing=Drawing(size,size,transform=[scale,0,0,scale,-bounds[0]*scale,-bounds[1]*scale])
    drawing.add(widget);renderPDF.draw(drawing,c,x,y)
    c.linkURL(url,(x-8,y-8,x+size+8,y+size+8),relative=0,thickness=0)


def page_one(c):
    base(c,"Hotel Overview",1,footer=False)
    image(c,"facade-4k.webp",0,0,W,H)
    # A single alpha mask avoids the hairline seams of adjacent transparent rectangles.
    overlay=Image.new("RGBA",(W,H))
    data=[]
    for py in range(H):
        y=H-py
        bottom=.78*max(0,1-y/420)**1.2
        for x in range(W):
            left=.97 if x<440 else .96*max(0,1-(x-440)/650)**1.8
            alpha=1-(1-.21)*(1-left)*(1-bottom)
            data.append((6,18,38,round(255*alpha)))
    overlay.putdata(data)
    c.drawImage(ImageReader(overlay),0,0,W,H,mask="auto")
    tracked(c,"01 / HOTEL OVERVIEW",60,758,12,2.6)
    rule(c,60,742,104,.85)
    text(c,"A thoughtful stay",60,655,49,"Title",WHITE)
    text(c,"in Tashkent.",60,595,49,"Title",WHITE)
    text(c,"Mecca Hotel",60,532,51,"TitleItalic",GOLD)
    ornament(c,60,493,74)
    paragraph(c,"Mecca Hotel welcomes you to Tashkent, Uzbekistan, with 30 guest rooms and four-star hospitality.",60,448,388,19,28)
    paragraph(c,"Discover welcoming guest rooms, Saji Nusantara Restaurant and the rooftop setting of 7oz Espresso.",60,321,388,19,28)
    text(c,"A warm welcome.",60,169,24,"TitleItalic",GOLD)
    text(c,"A memorable stay.",60,136,24,"TitleItalic",GOLD)
    logo(c,1260,625,115,145)

    panel(c,480,58,892,267)
    tracked(c,"KEY FACTS",0,290,16,3.3,centered_at=926)
    ornament(c,823,274,206)
    cx=[595,808,1027,1245]
    for i in range(1,4):
        c.setStrokeColor(col(LINE));c.setLineWidth(.45);c.line(701+(i-1)*220,173,701+(i-1)*220,254)
    for i in range(4):star(c,cx[0]-52+i*35,226,13)
    tracked(c,"CLASS RATING",0,191,11,1.8,centered_at=cx[0])
    bed_icon(c,cx[1],246);centered(c,"30",cx[1],209,34,"Title",WHITE);centered(c,"Guest Rooms",cx[1],185,15,"BodyMedium",GOLD)
    room_icon(c,cx[2],246);centered(c,"2",cx[2],209,34,"Title",WHITE);centered(c,"Room Types",cx[2],185,15,"BodyMedium",GOLD)
    pin_icon(c,cx[3],246);centered(c,"Tashkent",cx[3],210,29,"Title",WHITE);centered(c,"Uzbekistan",cx[3],185,15,"BodyMedium",GOLD)
    rule(c,509,154,1344,.55)
    tracked(c,"ACCOMMODATION",520,128,10,2.2)
    text(c,"Standard Room & Deluxe Room with Balcony",520,99,17,"Title",WHITE)
    tracked(c,"DINING",927,128,10,2.2)
    text(c,"Saji Nusantara & 7oz Espresso",927,99,20,"Title",WHITE)
    c.showPage()


def page_two(c):
    base(c,"Stay & Dining",2)
    text(c,"A welcoming",60,675,49,"Title",WHITE)
    text(c,"place to stay.",60,615,49,"TitleItalic",GOLD)
    paragraph(c,"Choose from two room types across our 30 guest rooms.",60,565,430,19,28)
    ornament(c,60,476,70)
    tracked(c,"ACCOMMODATION",115,441,13,2.4)
    bed_icon(c,80,436)
    bullet(c,"Standard Room",118,405,20)
    bullet(c,"Deluxe Room with Balcony",118,376,20)
    paragraph(c,"Warm interiors and carefully prepared spaces to settle into.",60,332,430,18,26)
    rule(c,60,266,500,.65)
    tracked(c,"DINING EXPERIENCE",115,231,13,2.4)
    c.setStrokeColor(col(GOLD));c.setLineWidth(1.1);c.circle(80,226,21,stroke=1,fill=0)
    c.line(76,214,76,237);c.line(71,229,81,229);c.line(72,237,72,230);c.line(80,237,80,230);c.line(88,214,88,237)
    bullet(c,"Saji Nusantara Restaurant",118,195,18)
    bullet(c,"7oz Espresso",118,166,18)
    bullet(c,"Lounge Bar - Soonest",118,137,18)
    text(c,"Lounge Bar photography: Soonest",60,82,15,"Body",MUTED)
    image(c,"room-front-4k.webp",570,300,800,450,frame=True)
    image(c,"dining-4k.webp",570,60,392,220.5,frame=True)
    panel(c,978,60,392,220.5)
    tracked(c,"7OZ ESPRESSO",0,196,14,2.4,centered_at=1174)
    ornament(c,1114,176,120)
    centered(c,"Soonest",1174,130,32,"TitleItalic",WHITE)
    c.showPage()


def choose_balcony_photo():
    new=ASSETS/"balcony-room-tv-4k.webp"
    return new.name if new.exists() else "balcony-4k.webp"


def page_three(c):
    base(c,"Discover & Connect",3)
    text(c,"Find your",60,675,49,"Title",WHITE)
    text(c,"Mecca moment.",60,615,46,"TitleItalic",GOLD)
    paragraph(c,"Explore Mecca Hotel in Tashkent, Uzbekistan. Take a closer look at the rooms, dining and rooftop spaces before your visit.",60,562,430,19,28)
    ornament(c,60,430,70)
    tracked(c,"OUR WEBSITE",60,395,12,2.5)
    link(c,"mecca-hotel.com",SITE,60,361,24,"Title",WHITE)
    tracked(c,"INSTAGRAM",60,302,12,2.5)
    link(c,"@mecca.hotel",INSTAGRAM,60,267,24,"Title",WHITE)
    tracked(c,"FIND US",60,208,12,2.5)
    text(c,"Tashkent, Uzbekistan",60,174,24,"Title",WHITE)
    link(c,"Open Mecca Hotel on Maps",MAPS,60,137,18,"Body",GOLD)
    text(c,"Plan your stay. Discover Mecca.",60,80,22,"TitleItalic",GOLD)

    selected=choose_balcony_photo()
    image(c,selected,570,300,800,450,frame=True)
    panel(c,570,60,800,220)
    tracked(c,"PLAN YOUR VISIT",602,241,12,2.6)
    text(c,"Mecca Hotel",602,196,36,"Title",WHITE)
    text(c,"30 rooms. Four-star hospitality.",602,163,19,"Body",BODY)
    link(c,"Explore our website",SITE,602,119,18,"BodyMedium",GOLD)
    text(c,"Scan for the hotel location",602,84,16,"Body",MUTED)
    qr_code(c,MAPS,1166,85,164)
    c.showPage()


def build():
    OUT.mkdir(parents=True,exist_ok=True)
    DEST.parent.mkdir(parents=True,exist_ok=True)
    c=canvas.Canvas(str(PDF),pagesize=(W,H),pageCompression=1)
    c.setTitle("Mecca Hotel - Hotel Profile")
    c.setAuthor("Mecca Hotel")
    c.setSubject("Mecca Hotel overview, accommodation, dining and official contact links")
    c.setCreator("Mecca Hotel profile generator")
    page_one(c);page_two(c);page_three(c)
    c.save()
    DEST.write_bytes(PDF.read_bytes())
    manifest={
        "title":"Mecca Hotel - Hotel Profile",
        "pages":3,
        "pageSizePoints":[W,H],
        "visualReference":["hadith-hotel-2/web/public/docs/hadith-hotel-profile-summary.pdf","hadith-hotel-2/HADITH HOTEL PROFILE PRESENTATION 09.07.2026.pdf"],
        "verifiedFacts":["30 rooms","Four-star Class Rating","Standard Room","Deluxe Room with Balcony","Tashkent, Uzbekistan","Saji Nusantara Restaurant","7oz Espresso and Lounge Bar photography unavailable: Soonest"],
        "officialLinks":{"website":SITE,"instagram":INSTAGRAM,"maps":MAPS},
        "contactNote":"No verified local telephone or email was found; none is invented or printed.",
        "imageSources":IMAGE_SOURCES,
        "fonts":FONTS,
        "pdf":str(PDF.relative_to(ROOT)),
        "publicCopy":str(DEST.relative_to(ROOT)),
    }
    (OUT/"profile-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"pdf":str(PDF),"publicCopy":str(DEST),"bytes":PDF.stat().st_size,"pages":3},indent=2))


if __name__=="__main__":
    build()
