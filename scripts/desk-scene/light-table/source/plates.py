"""Prepare the two printed separations and matching CRT phosphor from the MDT master."""
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
SIZE = (1440, 1080)
PAPER = (243, 235, 211)
CYAN = (0, 144, 165)
VERMILION = (234, 61, 33)
OVERPRINT = (37, 53, 67)
# The HTML surface sits within the curved glass. This is its rectangle in tube UV pixels.
APERTURE = (81, 81, 1359, 999)
WEB_SIZE = (720, 540)


def font(size):
    for face in ('/System/Library/Fonts/Supplemental/Courier New Bold.ttf', 'DejaVuSansMono-Bold.ttf'):
        try:
            return ImageFont.truetype(face, size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def wordmark(width, center_y):
    """Scale the original browser wordmark, including its overhanging italic T.

    The portable mask combines the glyph outlines of the portfolio boot at
    325acd3 with its measured CSS stripes. No installed Impact font is needed.
    """
    original = Image.open(HERE / 'striped-mdt.png').convert('L')
    height = round(width * original.height / original.width)
    letters = original.resize((width, height), Image.Resampling.LANCZOS)
    plate = Image.new('L', SIZE)
    plate.paste(letters, ((SIZE[0] - width) // 2, center_y - height // 2))
    return plate


def register_targets(draw):
    for x, dx in ((113,-1), (1327,1)):
        for y, dy in ((120,-1), (931,1)):
            draw.line((x+dx*9,y,x+dx*44,y),fill=255,width=2)
            draw.line((x,y+dy*9,x,y+dy*36),fill=255,width=2)
    for x in (67,1373):
        y, radius = 531, 12
        draw.ellipse((x-radius,y-radius,x+radius,y+radius),outline=255,width=3)
        draw.line((x-radius-8,y,x+radius+8,y),fill=255,width=2)
        draw.line((x,y-radius-8,x,y+radius+8),fill=255,width=2)


def ink_separation(letters, cyan):
    # Opposing step wedges run from a solid ink into a screened tint on the
    # other side of the sheet. Each separation retains the complete glyphs.
    dots = Image.new('L', SIZE)
    draw = ImageDraw.Draw(dots)
    pitch = 10
    for row, y in enumerate(range(0, SIZE[1]+pitch, pitch)):
        for x in range((row % 2)*pitch//2, SIZE[0]+pitch, pitch):
            amount = max(0, min(1, (x - 420) / 600))
            strength = 1-amount if cyan else amount
            if strength >= 1:
                draw.rectangle((x-pitch//2,y-pitch//2,x+pitch//2,y+pitch//2),fill=255)
            elif strength > 0:
                radius = round(7 * strength ** .55)
                draw.ellipse((x-radius,y-radius,x+radius,y+radius),fill=255)
    mask = ImageChops.multiply(letters, dots)
    register_targets(ImageDraw.Draw(mask))
    return ImageChops.offset(mask, -8 if cyan else 8, 3 if cyan else -3)


def proof():
    letters = wordmark(1088,526)
    cyan, orange = (ink_separation(letters, value) for value in (True,False))
    stock = Image.new('RGB', SIZE, PAPER)
    first = Image.composite(Image.new('RGB', SIZE, CYAN), stock, cyan)
    second = Image.composite(Image.new('RGB',SIZE,OVERPRINT),Image.new('RGB',SIZE,VERMILION),cyan)
    page = Image.composite(second, first, orange)
    draw = ImageDraw.Draw(page)
    draw.text((1303,117),'PROOF  01',font=font(27),fill=OVERPRINT,anchor='ra')
    for x, color in ((139,CYAN),(204,VERMILION),(269,OVERPRINT)):
        draw.rectangle((x,888,x+52,915),fill=color)
    for x, color in ((363,CYAN),(428,VERMILION)):
        for row in range(4):
            for col in range(8):
                cx,cy=x+col*7+(row%2)*3,891+row*7
                draw.ellipse((cx-2,cy-2,cx+2,cy+2),fill=color)
    page.save(HERE/'paper.png',optimize=True)


def scope():
    radial = Image.radial_gradient('L').resize(SIZE,Image.Resampling.BICUBIC)
    field = ImageOps.colorize(radial,(15,51,150),(3,11,54))
    letters = wordmark(930,451)
    halo = letters.filter(ImageFilter.GaussianBlur(9))
    for layer, light in ((halo,(33,57,76)),(letters,(199,226,243))):
        field = ImageChops.add(field,ImageOps.colorize(layer,(0,0,0),light))
    draw=ImageDraw.Draw(field)
    for x,dx in ((119,1),(1321,-1)):
        for y,dy in ((122,1),(928,-1)):
            draw.line((x,y,x+dx*25,y),fill=(74,113,185),width=3)
            draw.line((x,y,x,y+dy*17),fill=(74,113,185),width=3)
    for n in range(33):
        x=477+n*15
        draw.line((x,939,x,939+(9 if n%8==0 else 4)),fill=(75,122,194),width=2)
    raster=Image.new('L',SIZE,255)
    lines=ImageDraw.Draw(raster)
    for y in range(1,SIZE[1],6):
        lines.line((0,y,SIZE[0],y),fill=239)
    field=ImageChops.multiply(field,raster.convert('RGB'))
    field.save(HERE/'phosphor.png',optimize=True)
    field.crop(APERTURE).resize(WEB_SIZE,Image.Resampling.LANCZOS).save(HERE.parent/'signal.webp',quality=94,method=6)
    mask=Image.new('RGBA',WEB_SIZE,'white')
    mask.putalpha(letters.crop(APERTURE).resize(WEB_SIZE,Image.Resampling.LANCZOS))
    mask.save(HERE.parent/'registration.webp',lossless=True,method=6)


if __name__ == '__main__':
    proof()
    scope()
