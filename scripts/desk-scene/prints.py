"""Original printed matter and brushwork for the studio desk."""

from pathlib import Path
from PIL import Image, ImageChops, ImageDraw
import math
import random

out = Path(__file__).resolve().parents[2] / "public/desk-scene"
out.mkdir(exist_ok=True)


def brush(im, points, width, ink, seed):
    rng = random.Random(seed)
    base = ImageDraw.Draw(im)
    for i in range(width):
        jitter = rng.uniform(-1, 1)
        if rng.random() < 0.08:
            continue
        pts = [
            (x, y + i - width / 2 + jitter + math.sin(x * 0.027 + i) * 2)
            for x, y in points
        ]
        start = int(rng.uniform(0, 0.08) * len(pts))
        end = int(rng.uniform(0.91, 1) * len(pts))
        base.line(pts[start:end], fill=ink, width=rng.choice([1, 2, 3]))


def brush_samples(knots):
    """Resample a brush gesture by distance; the third coordinate is pressure."""
    points = [knots[0], *knots, knots[-1]]
    samples = []
    for index in range(1, len(points) - 2):
        a, b, c, d = points[index-1:index+3]
        for step in range(65):
            t = step / 65
            sample = tuple(.5 * (2*q + (-p+r)*t + (2*p-5*q+4*r-s)*t*t
                                 + (-p+3*q-3*r+s)*t**3)
                           for p, q, r, s in zip(a,b,c,d))
            samples.append(sample)
    samples.append(knots[-1])
    arc, evenly_spaced = 0, []
    for index in range(len(samples)-1):
        x, y, radius = samples[index]
        nx, ny, nr = samples[index+1]
        length = math.hypot(nx-x, ny-y)
        while arc <= length and length > 0:
            t = arc/length
            evenly_spaced.append((x+(nx-x)*t, y+(ny-y)*t, max(0,radius+(nr-radius)*t)))
            arc += 2.5
        arc -= length
    result = []
    for i,(x,y,radius) in enumerate(evenly_spaced):
        before = evenly_spaced[max(0,i-1)]
        after = evenly_spaced[min(len(evenly_spaced)-1,i+1)]
        dx,dy = after[0]-before[0],after[1]-before[1]
        length = math.hypot(dx,dy) or 1
        result.append((x,y,radius,-dy/length,dx/length))
    return result


def paint_gesture(image, knots, ink, lighter, seed):
    """A loaded core, a split edge, and individual bristles lifting off the paper."""
    rng = random.Random(seed)
    samples = brush_samples(knots)
    mask = Image.new('L', image.size)
    cut = ImageDraw.Draw(mask)

    def strand(offset, start, end, frequency=.018, phase=0, flutter=0):
        points = []
        for i in range(start, end):
            x,y,r,nx,ny = samples[i]
            # Exaggerate the fraying only near the edge of the loaded brush.
            drift = flutter*(math.sin(i*frequency+phase)+.3*math.sin(i*.119+phase*2))
            w = offset*r + drift*min(1,r/8)
            points.append((x+nx*w, y+ny*w))
        return points

    count = len(samples)
    top = strand(-.89,0,count,.029,rng.random()*6,2.3)
    bottom = strand(.92,0,count,.036,rng.random()*6,1.8)
    cut.polygon(top + bottom[::-1], fill=255)

    for side in [-1,1]:
        for hair in range(36):
            offset = side*rng.uniform(.77,1.25)
            cursor = rng.randrange(12)
            while cursor < count:
                end = min(count, cursor+rng.randrange(10,90))
                if end-cursor > 2:
                    cut.line(strand(offset,cursor,end,rng.uniform(.01,.047),rng.random()*6,2.1),
                             fill=255,width=rng.choice([1,1,2,3]))
                cursor = end + rng.randrange(5,28)
    # Channels carved by a dry brush break across contours instead of becoming parallel rails.
    for _ in range(210):
        start = rng.randrange(count-6)
        length = rng.randrange(6,86)
        end = min(count,start+length)
        offset = rng.uniform(-1.12,1.12)
        if abs(offset)<.45 and rng.random()<.58:
            continue
        cut.line(strand(offset,start,end,rng.uniform(.014,.04),rng.random()*6,1.8),
                 fill=rng.choice((0,0,50,90)),width=rng.choice((1,1,2,3)))
    # Flecks of unprinted paper join into short slivers in the direction of travel.
    for _ in range(155):
        center = rng.randrange(6,count-6)
        offset = rng.uniform(-1,1)
        if abs(offset)<.5 and rng.random()<.65:
            continue
        for _ in range(rng.randrange(3,12)):
            i = max(0,min(count-2,center+rng.randrange(-7,8)))
            start = offset+rng.uniform(-.09,.09)
            length = min(count,i+rng.randrange(2,9))
            if length-i > 1:
                cut.line(strand(start,i,length), fill=rng.choice([0,30,70]), width=1)
    image.paste(ink, (0,0,*image.size), mask)

    # Fine lighter pigment stays inside the impression and occurs in broken, uneven groups.
    accents = Image.new('L', image.size)
    lighter_ink = ImageDraw.Draw(accents)
    for _ in range(65):
        start = rng.randrange(count-4)
        end = min(count,start+rng.randrange(8,80))
        offset = rng.choice((-1,1))*rng.uniform(.38,.96)
        lighter_ink.line(strand(offset,start,end,.028,rng.random()*6,1.3),
                         fill=rng.randrange(60,145),width=rng.choice((1,2)))
    image.paste(lighter,(0,0,*image.size),ImageChops.multiply(accents,mask))


def wallpaper():
    canvas = Image.new('RGB',(1680,1050),'#17656a')
    # Broad chisel brush: a long loaded downstroke, a low pivot and a dry uphill exit.
    ribbon = [(-220,765,6),(45,715,31),(230,628,60),(495,523,91),
              (735,496,66),(890,524,44),(1040,611,69),(1160,691,63),
              (1250,724,46),(1358,677,51),(1496,539,42),(1593,396,24),(1681,292,2)]
    paint_gesture(canvas,ribbon,'#279991','#61baab',2261)
    # A second, partial impression frays from the body at the wide brush's trailing edge.
    drag = [(-120,785,1),(122,700,5),(333,594,18),(549,526,16),(705,506,7),(819,515,1)]
    paint_gesture(canvas,drag,'#53b4a5','#80c3b3',688)
    # The dry return splits into a group of pointed bristles before the loaded edge ends.
    return_edge = [(1249,738,0),(1346,694,5),(1440,609,12),(1516,509,8),
                   (1575,419,4),(1617,368,.1)]
    paint_gesture(canvas,return_edge,'#45a89c','#72c1af',334)
    slash = [(-160,745,2),(78,766,4),(289,695,6),(446,583,6),
             (552,446,4),(577,428,3),(548,495,6),(533,559,10),
             (586,599,12),(718,613,12),(885,597,10),(1068,589,7),
             (1224,604,8),(1348,631,11),(1417,635,9),(1508,599,6),
             (1590,519,3),(1639,455,0)]
    # One violet gesture, with a slightly misregistered underprint visible on the curl.
    underprint = [(x+1.5,y+3,r*1.02) for x,y,r in slash]
    paint_gesture(canvas,underprint,'#967ca5','#b092b3',61)
    paint_gesture(canvas,slash,'#684484','#9774aa',61)
    return canvas


def jazz(wall=False):
    if wall:
        return wallpaper()
    w, h = 1600, 900
    im = Image.new("RGB", (w, h), "#f2e9d8")

    def path(points):
        values = []
        pts = [points[0], *points, points[-1]]
        for i in range(1, len(pts) - 2):
            a, b, c, d = pts[i - 1 : i + 3]
            for j in range(100):
                t = j / 100
                values.append(
                    tuple(
                        (
                            2 * b[k]
                            + (-a[k] + c[k]) * t
                            + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                            + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t * t * t
                        )
                        / 2
                        for k in [0, 1]
                    )
                )
        return values

    for shift in [-690, 50, 790]:

        def sweep(points, depth, ink, seed):
            brush(im, [(x, y + shift) for x, y in path(points)], depth, ink, seed)

        sweep(
            [
                (-360, 620),
                (50, 527),
                (470, 325),
                (275, 409),
                (712, 315),
                (1001, 192),
                (1078, 137),
                (847, 228),
                (1328, 147),
                (1840, -20),
            ],
            93,
            "#009d9d",
            32,
        )
        sweep(
            [
                (-350, 711),
                (91, 538),
                (465, 421),
                (563, 391),
                (382, 479),
                (741, 337),
                (1073, 267),
                (1360, 152),
                (1685, 122),
            ],
            34,
            "#35c5b2",
            19,
        )
        sweep(
            [
                (-350, 512),
                (126, 466),
                (271, 509),
                (325, 509),
                (378, 429),
                (466, 266),
                (466, 399),
                (520, 439),
                (728, 357),
                (1017, 220),
                (1121, 246),
                (1155, 193),
                (1249, 114),
                (1228, 209),
                (1331, 213),
                (1788, 89),
            ],
            12,
            "#653589",
            10,
        )
    return im


if __name__ == "__main__":
    jazz(True).save(out / "wallpaper.webp", quality=88)
