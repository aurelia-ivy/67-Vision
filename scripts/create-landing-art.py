"""Regenerate the original landing artwork. Requires Pillow and fontTools."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path("assets/image")
OUT.mkdir(parents=True, exist_ok=True)

def rect(d, box, fill):
    d.rectangle(box, fill=fill)

def poly(d, points, fill):
    d.polygon(points, fill=fill)

def sky_scene():
    im = Image.new("RGB", (480, 300))
    d = ImageDraw.Draw(im)
    for y in range(300):
        t = min(1, y / 245)
        a, b = (145, 210, 225), (209, 237, 239)
        col = tuple(round(x + (z-x)*t) for x, z in zip(a, b))
        d.line((0, y, 480, y), fill=col)
    # Fine wind lines and little drifting leaves.
    for x, y, w in [(24, 51, 35), (367, 64, 51), (82, 93, 19), (405, 111, 25)]:
        d.line((x, y, x+w, y-3), fill="#d0edf0", width=1)
    for x, y in [(29,94),(103,130),(345,96),(438,142),(56,201),(379,218),(151,187)]:
        poly(d, [(x,y),(x+3,y-1),(x+4,y+1),(x+2,y+3),(x,y+2)], "#79ad98")
        d.point((x+2,y), fill="#a6cfad")
    def cloud(circles, base, outline=True, fill="#f6faf7"):
        # Union of puffs, with a one-pixel blue outline and shaded underside.
        mask = Image.new("L", im.size)
        m = ImageDraw.Draw(mask)
        for x,y,rx,ry in circles:
            m.ellipse((x-rx,y-ry,x+rx,y+ry), fill=255)
        m.rectangle((base[0],base[1],base[2],base[3]), fill=255)
        from PIL import ImageFilter
        if outline:
            edge = mask.filter(ImageFilter.MaxFilter(3))
            im.paste("#79afbc", mask=edge)
        im.paste(fill, mask=mask)
    cloud([(233,143,20,25),(252,150,24,24),(210,166,25,27),(268,174,34,32),
           (186,191,33,31),(294,193,39,34),(159,221,38,29),(325,224,42,27)], (128,226,363,254))
    for box in [(196,159,222,179),(251,157,277,178),(178,184,207,207),(276,184,309,207)]:
        d.arc(box, 205, 315, fill="#d0e7ed", width=2)
    # A second, uneven bank of clouds overlaps the distant peaks.
    cloud([(-5,226,29,26),(23,235,23,20),(49,243,23,19),(79,242,25,19),
           (106,250,24,14),(137,247,27,17),(172,251,22,15),
           (307,250,28,17),(342,245,27,20),(377,247,24,17),
           (410,246,25,18),(435,239,25,21),(459,234,25,23),(490,225,30,28)], (0,247,480,255), fill="#e5f2f3")
    # Short, open curves suggest soft folds without outlining each puff.
    for box in [(171,209,195,224),(278,213,303,229),(114,242,136,252),
                (333,240,354,252),(19,237,36,248),(431,239,451,250)]:
        d.arc(box, 195, 320, fill="#d7eaf0", width=2)
    # A quiet road along the bottom of the scene.
    rect(d, (0,255,480,299), "#8db9bf")
    rect(d, (0,255,480,256), "#547f8a")
    rect(d, (0,258,480,270), "#b0d2d1")
    rect(d, (0,270,480,271), "#638b93")
    rect(d, (0,273,480,299), "#739ba5")
    rect(d, (0,273,480,274), "#5d8690")
    for x in range(-20, 500, 70):
        poly(d, [(x,285),(x+39,285),(x+37,288),(x-2,288)], "#eadb9a")
    im.save(OUT / "landing-sky.png", optimize=True)

def photo(name, background, draw):
    im = Image.new("RGB", (112, 112), background)
    d = ImageDraw.Draw(im)
    draw(d)
    im.resize((448,448), Image.Resampling.NEAREST).save(OUT / f"landing-{name}.png", optimize=True)

def desk(d):
    rect(d,(0,0,111,65),"#efd8c4")
    rect(d,(10,7,64,54),"#6f8390"); rect(d,(13,10,61,51),"#a7d9df")
    rect(d,(15,12,58,30),"#bde5e8")
    d.ellipse((41,14,53,26),fill="#f5d67c")
    poly(d,[(14,42),(25,29),(35,39),(44,32),(60,44),(60,50),(14,50)],"#80a49a")
    rect(d,(36,10,38,50),"#6f8390"); rect(d,(13,31,61,33),"#6f8390")
    rect(d,(0,66,111,111),"#c89578"); rect(d,(0,66,111,69),"#a87864")
    poly(d,[(11,78),(49,73),(65,89),(24,96)],"#745b57")
    poly(d,[(13,76),(49,72),(62,86),(24,92)],"#f8efdc")
    for i in range(3): d.line((24+i*2,79+i*3,46+i*2,76+i*3),fill="#c8b7a7",width=1)
    rect(d,(74,58,95,65),"#916b5b"); poly(d,[(76,65),(93,65),(90,81),(79,81)],"#c78367")
    d.line((85,60,85,34),fill="#577d66",width=2)
    for x,y in [(72,38),(87,32),(75,48),(88,43)]:
        d.ellipse((x,y,x+11,y+7),fill="#789c75")
    rect(d,(57,90,73,103),"#f0dfb5"); rect(d,(59,88,71,91),"#a17460")

def lake(d):
    rect(d,(0,0,111,52),"#a7d7df"); d.ellipse((74,10,91,27),fill="#f1d080")
    for x,y in [(8,15),(40,9),(54,24)]:
        rect(d,(x,y,x+16,y+2),"#d8ece7"); rect(d,(x+4,y-2,x+12,y+1),"#d8ece7")
    poly(d,[(0,56),(18,26),(35,45),(52,22),(78,52),(94,33),(111,49),(111,68),(0,68)],"#839c9c")
    poly(d,[(18,26),(10,41),(20,37),(26,41)],"#e5ece2")
    poly(d,[(52,22),(40,40),(51,35),(61,40)],"#eef0df")
    poly(d,[(0,60),(13,47),(26,55),(40,42),(54,57),(69,43),(85,56),(102,44),(111,51),(111,73),(0,73)],"#537774")
    rect(d,(0,67,111,111),"#82b9bd")
    for x,y,w in [(8,72,23),(42,77,19),(70,70,25),(11,87,29),(57,90,30),(80,102,21),(29,101,19)]:
        d.line((x,y,x+w,y),fill="#b8d9d2",width=2)
    poly(d,[(0,78),(11,83),(22,98),(37,111),(0,111)],"#547664")
    for x,y in [(3,71),(9,80),(16,90),(2,91)]:
        poly(d,[(x,y),(x-4,y+10),(x+4,y+10)],"#365e55")

def garden(d):
    rect(d,(0,0,111,53),"#b8dfe0")
    d.ellipse((80,8,95,23),fill="#f2d789")
    poly(d,[(0,60),(18,41),(32,52),(48,35),(67,53),(87,40),(111,51),(111,77),(0,77)],"#92ae91")
    rect(d,(0,62,111,111),"#7fa38a")
    for x,y,s in [(13,78,10),(39,63,9),(67,82,11),(93,64,9),(29,96,8),(101,96,7)]:
        d.line((x,y,x-2,111),fill="#547b61",width=2)
        poly(d,[(x,y+15),(x-9,y+9),(x-7,y+16),(x,y+19)],"#a6bd91")
        for dx,dy in [(0,-s//2),(s//2,0),(0,s//2),(-s//2,0)]:
            d.ellipse((x+dx-s//2,y+dy-s//2,x+dx+s//2,y+dy+s//2),fill="#f8efe0")
        d.rectangle((x-2,y-2,x+2,y+2),fill="#e2b660")
    for x,y in [(23,28),(74,35)]:
        poly(d,[(x,y),(x-6,y-4),(x-5,y+2),(x,y+3)],"#d58d9d")
        poly(d,[(x,y),(x+5,y-5),(x+7,y+1),(x,y+3)],"#d58d9d")

def city(d):
    rect(d,(0,0,111,111),"#dfb9c3")
    rect(d,(0,0,111,32),"#e9cbd0")
    d.ellipse((75,8,91,24),fill="#f5dfad")
    for x,w,h,c in [(0,23,50,"#8e8897"),(21,21,42,"#9a909f"),(42,20,58,"#878895"),(65,26,45,"#9892a0"),(91,21,54,"#827e8c")]:
        rect(d,(x,79-h,x+w,79),c)
        for yy in range(84-h,75,8):
            for xx in range(x+4,x+w-2,7): rect(d,(xx,yy,xx+2,yy+3),"#e6cfae")
    rect(d,(0,79,111,111),"#89949a")
    rect(d,(11,51,65,96),"#e3b6a4"); rect(d,(8,47,68,53),"#766e79")
    rect(d,(16,59,60,77),"#7e9295")
    for x in range(14,62,10): rect(d,(x,54,x+5,62),"#f1dfc6")
    rect(d,(18,80,34,96),"#708386"); rect(d,(40,81,57,92),"#ead3ad")
    d.line((0,98,111,98),fill="#656f77",width=2)
    for x in (80,102):
        rect(d,(x,65,x+2,97),"#726b72")
        d.ellipse((x-9,53,x+11,74),fill="#d492a4")
        d.ellipse((x-6,51,x+5,64),fill="#e7afbc")

sky_scene()
for name, bg, fn in [("desk","#efd8c4",desk),("lake","#a7d7df",lake),
                     ("garden","#b8dfe0",garden),("city","#dfb9c3",city)]:
    photo(name, bg, fn)

def cat_gif():
    src = Image.open(OUT / "banana-cat.png").convert("RGBA")
    src = src.resize((src.width//16,src.height//16), Image.Resampling.NEAREST)
    colors = [(0,0,0),(255,255,255),(240,209,118),(230,207,166),(154,123,92),
              (132,99,84),(218,163,160),(97,71,62)]
    # Index zero is transparent. A second black index preserves the eyes.
    palette = [(0,0,0)] + colors
    flat = [v for c in palette for v in c] + [0] * (768 - len(palette)*3)
    base = Image.new("P", (23,33), 0); base.putpalette(flat)
    for y in range(src.height):
        for x in range(src.width):
            r,g,b,a = src.getpixel((x,y))
            if not a or (x < 3 and 19 <= y <= 24): continue
            idx = min(range(len(colors)),key=lambda i:sum((v-w)**2 for v,w in zip((r,g,b),colors[i])))+1
            base.putpixel((x+4,y+1),idx)
    frames = []
    # Paw rises to the head, rubs twice, then lowers.
    motion = [(3,22),(3,19),(4,15),(6,11),(9,9),(12,9),(9,9),(12,9),
              (9,9),(12,9),(9,9),(12,9),(9,9),(12,9),(9,9),(6,11),(4,15),(3,19),(3,22)]
    for px,py in motion:
        fr = base.copy(); d = ImageDraw.Draw(fr)
        # Stepped arm with brown outline and cream center.
        def segment(bx,by,ex,ey):
            steps = max(abs(ex-bx),abs(ey-by),1)
            return [(round(bx+(ex-bx)*i/steps),round(by+(ey-by)*i/steps)) for i in range(steps+1)]
        if py < 15:
            points = segment(7,20,4,15) + segment(4,15,px,py)
        else:
            points = segment(7,22,px,py)
        for x,y in points: d.rectangle((x,y,x+2,y+2),fill=5)
        for x,y in points: d.rectangle((x+1,y+1,x+1,y+1),fill=4)
        d.rectangle((px-1,py-1,px+3,py+2),fill=5)
        d.rectangle((px,py,px+2,py+1),fill=4)
        frames.append(fr.resize((345,495),Image.Resampling.NEAREST))
    frames[0].save(OUT / "banana-cat-scrub.gif",save_all=True,append_images=frames[1:],
        duration=[280,70,70,70,110,110,110,110,110,110,110,110,110,110,110,70,70,70,280],
        loop=0,transparency=0,disposal=2,optimize=False)

cat_gif()
