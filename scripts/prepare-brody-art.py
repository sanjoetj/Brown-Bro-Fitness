"""Crop approved complete drawings without warping or joining anatomy.

Requires Pillow. Source contact sheets are retained in attached_assets.
"""
import json
from io import BytesIO
from collections import deque
from pathlib import Path
from shutil import copyfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter

SOURCE = Path("attached_assets/generated_images")
OUTPUT = Path("artifacts/brown-bro-fitness/public/brody-exercises")
OUTPUT.mkdir(parents=True, exist_ok=True)


def sheet(number):
    return SOURCE / (
        "brody-complete-basic.png" if number == 1
        else f"brody-complete-{number:02d}.png"
    )


# Explicit reviewed rectangles: generators sometimes change contact-sheet layout.
# Every rectangle selects one complete drawing, never a separate body part.
frames = {
    "squat": (1, [(0, 0, 511, 461), (513, 0, 1024, 461)]),
    "push": (1, [(0, 464, 511, 765), (513, 464, 1024, 765)]),
    "superman": (1, [(0, 770, 511, 1024), (513, 770, 1024, 1024)]),
    "birdDog": (2, [(0, 0, 511, 338), (513, 0, 1024, 338)]),
    "sidePlank": (2, [(0, 685, 511, 1024), (513, 685, 1024, 1024)]),
    "lunge": (3, [(0, 0, 256, 509), (256, 0, 511, 509)]),
    "forearmPlank": (4, [(0, 343, 511, 680), (513, 343, 1024, 680)]),
    "plank": (4, [(0, 685, 511, 1024), (513, 685, 1024, 1024)]),
    "highKnees": (5, [(0, 0, 253, 509), (258, 0, 509, 509)]),
    "stepJacks": (5, [(514, 0, 765, 509), (770, 0, 1024, 509)]),
    "mountainClimber": (5, [(0, 770, 511, 1024), (514, 770, 1024, 1024)]),
    "skater": (6, [(514, 0, 1024, 338), (514, 0, 1024, 338)]),
    "inclinePushUp": (6, [(0, 344, 511, 680), (513, 344, 1024, 680)]),
    "tricepDip": (6, [(0, 685, 511, 1024), (513, 685, 1024, 1024)]),
    "gobletSquat": (7, [(0, 0, 339, 509), (344, 0, 679, 509)]),
    "weightedLunge": (7, [(0, 514, 339, 1024), (686, 0, 1024, 509)]),
    "weightedHinge": (7, [(686, 514, 1024, 1024), (686, 514, 1024, 1024)]),
    "floorPress": (8, [(0, 0, 511, 253), (514, 0, 1024, 253)]),
    "press": (8, [(516, 514, 767, 1024), (770, 514, 1024, 1024)]),
    "carry": (9, [(0, 514, 339, 1024), (0, 514, 339, 1024)]),
    "weightedCalf": (9, [(344, 514, 679, 1024), (686, 514, 1024, 1024)]),
    "squatToPress": (10, [(0, 0, 254, 509), (256, 0, 511, 509)]),
    "weightedTwist": (10, [(0, 685, 511, 1024), (514, 685, 1024, 1024)]),
    "suitcase": (11, [(0, 342, 254, 681), (0, 342, 254, 681)]),
    "barbellSquat": (11, [(0, 688, 511, 1024), (514, 688, 1024, 1024)]),
    "legPress": (12, [(0, 0, 511, 338), (514, 0, 1024, 338)]),
    "chestPress": (12, [(0, 344, 511, 680), (514, 344, 1024, 680)]),
    "seatedCableRow": (13, [(0, 0, 511, 338), (514, 0, 1024, 338)]),
    "rower": (13, [(0, 344, 511, 679), (514, 344, 1024, 679)]),
    "bike": (13, [(0, 686, 254, 1024), (772, 686, 1024, 1024)]),
    "treadmill": (14, [(0, 0, 339, 338), (686, 0, 1024, 338)]),
    "seatedCalf": (14, [(0, 377, 339, 679), (686, 377, 1024, 679)]),
    "hanging": (15, [(0, 514, 254, 1024), (257, 514, 510, 1024)]),
    "twist": (15, [(514, 514, 766, 1024), (770, 514, 1024, 1024)]),
    "weightedSquat": (16, [(0, 0, 254, 509), (257, 0, 510, 509)]),
    "barbellHinge": (16, [(514, 0, 766, 509), (770, 0, 1024, 509)]),
    "core": (16, [(0, 514, 511, 1024), (514, 514, 1024, 1024)]),
}


def isolate(image):
    """Keep intact art; remove exterior white, sheet borders and stray fragments."""
    image = image.convert("RGBA")
    width, height = image.size
    r, g, b, _ = image.split()
    low = ImageChops.darker(ImageChops.darker(r, g), b)
    high = ImageChops.lighter(ImageChops.lighter(r, g), b)
    white = ImageChops.multiply(low.point(lambda v: 255 if v > 225 else 0),
        ImageChops.subtract(high, low).point(lambda v: 255 if v < 25 else 0))
    # Solve connectivity on a small mask, then apply it to the original pixels.
    small = (max(1, width // 4), max(1, height // 4))
    mask = white.resize(small, Image.Resampling.BOX).point(lambda v: 255 if v > 250 else 0)
    px = mask.load(); sw, sh = small
    seen = set(); queue = deque()
    for x in range(sw):
        for y in (0, sh - 1):
            if px[x, y] and (x, y) not in seen:
                seen.add((x, y)); queue.append((x, y))
    for y in range(sh):
        for x in (0, sw - 1):
            if px[x, y] and (x, y) not in seen:
                seen.add((x, y)); queue.append((x, y))
    exterior = Image.new("L", small); ep = exterior.load()
    while queue:
        x, y = queue.popleft(); ep[x, y] = 255
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < sw and 0 <= ny < sh and (nx, ny) not in seen and px[nx, ny]:
                seen.add((nx, ny)); queue.append((nx, ny))
    exterior = exterior.filter(ImageFilter.MaxFilter(3)).resize(image.size, Image.Resampling.NEAREST)
    alpha = ImageChops.invert(ImageChops.multiply(exterior, white))
    image.putalpha(alpha)
    coarse = alpha.resize(small, Image.Resampling.BOX).point(lambda v: 255 if v > 8 else 0)
    cp = coarse.load(); visited = set(); components = []
    for y in range(sh):
        for x in range(sw):
            if cp[x, y] < 64 or (x, y) in visited:
                continue
            component = []; todo = [(x, y)]; visited.add((x, y))
            while todo:
                cx, cy = todo.pop(); component.append((cx, cy))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < sw and 0 <= ny < sh and (nx, ny) not in visited and cp[nx, ny] >= 64:
                            visited.add((nx, ny)); todo.append((nx, ny))
            components.append(component)
    largest = max(map(len, components), default=0)
    keep = Image.new("L", small); kp = keep.load()
    for component in components:
        xs, ys = zip(*component)
        area = (max(xs) - min(xs) + 1) * (max(ys) - min(ys) + 1)
        is_border = len(component) / area < .06 and len(component) < largest * .8
        if not is_border and len(component) >= largest * .15:
            for x, y in component: kp[x, y] = 255
    keep = keep.filter(ImageFilter.MaxFilter(3)).resize(image.size, Image.Resampling.NEAREST)
    image.putalpha(ImageChops.multiply(alpha, keep))
    bbox = image.getchannel("A").getbbox()
    if not bbox: raise ValueError("Empty illustration rectangle")
    image = image.crop(bbox)
    scale = min(530 / image.width, 390 / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (560, 420))
    canvas.alpha_composite(image, ((560 - image.width) // 2, 410 - image.height))
    return canvas


def save_pair(key, source, rectangles):
    image = Image.open(source)
    if image.size != (1024, 1024):
        raise ValueError(f"Unexpected source dimensions: {source}")
    for stage, box in enumerate(rectangles):
        tile = image.crop(box).convert("RGBA")
        draw = ImageDraw.Draw(tile)
        w, h = tile.size
        # Contact-sheet rules are outside the complete figures' white margins.
        draw.rectangle((0, 0, w - 1, 3), fill="white")
        draw.rectangle((0, h - 4, w - 1, h - 1), fill="white")
        draw.rectangle((0, 0, 3, h - 1), fill="white")
        draw.rectangle((w - 4, 0, w - 1, h - 1), fill="white")
        if key == "inclinePushUp" and stage == 0:
            # A neighboring skater crosses the sheet rule above this drawing.
            # This rectangle is entirely above/right of the push-up figure.
            draw.rectangle((310, 0, w - 1, 91), fill="white")
        if key == "treadmill":
            # Remove generated captions without cropping the character's head.
            left, right = (142, 180) if stage == 0 else (104, 146)
            draw.rectangle((0, 0, w - 1, 20), fill="white")
            draw.rectangle((0, 20, left, 35), fill="white")
            draw.rectangle((right, 20, w - 1, 35), fill="white")
            # Caption strokes touch the skull outline. Keep the original
            # copper pixels and their one-pixel outline, not the extra text.
            copper = Image.new("L", tile.size)
            cp, tp = copper.load(), tile.load()
            for y in range(21, 36):
                for x in range(left, right + 1):
                    r, g, b, _ = tp[x, y]
                    if r > g + 15 and g > b + 8:
                        cp[x, y] = 255
            contour = copper.filter(ImageFilter.MaxFilter(3)).load()
            for y in range(21, 36):
                for x in range(left, right + 1):
                    if not contour[x, y]:
                        tp[x, y] = (255, 255, 255, 255)
        encoded = BytesIO()
        isolate(tile).save(encoded, format="WEBP", quality=91, method=4)
        (OUTPUT / f"{key}-{stage}.webp").write_bytes(encoded.getvalue())
    print(f"Prepared {key}", flush=True)


for key, (number, boxes) in frames.items():
    save_pair(key, sheet(number), boxes)

for entry in json.loads((SOURCE / "brody-complete-refinements.json").read_text()):
    key = entry["key"]
    boxes = [(0, 0, 509, 1024), (514, 0, 1024, 1024)]
    if key == "deadBug":
        boxes = [(0, 0, 509, 509), (514, 514, 1024, 1024)]
    save_pair(key, entry["path"], boxes)

# Reuse an intact complete setup figure where the same setup is appropriate.
for target, original in [
    ("skater-0", "squat-0"),
    ("weightedHinge-0", "weightedSquat-0"),
    ("carry-0", "weightedSquat-0"),
    ("bridge-0", "core-0"),
]:
    copyfile(OUTPUT / f"{original}.webp", OUTPUT / f"{target}.webp")

print(f"Prepared {len(list(OUTPUT.glob('*.webp')))} complete exercise illustrations.")