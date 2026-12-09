"""Editable python-pptx recreation of the GMP oral solid dosage case-study slide."""

from math import cos, pi, radians, sin

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, MSO_AUTO_SIZE, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.oxml.xmlchemy import OxmlElement
from pptx.util import Emu, Inches, Pt

# The source image is 1280 x 720 px. These helpers use that pixel grid,
# which maps exactly to 13.333 x 7.5 inches at 96 px/in.
EMU_PER_PX = 9525
SLIDE_W_PX = 1280
SLIDE_H_PX = 720
FONT = "Arial"

NAVY = RGBColor(0x17, 0x3A, 0x5C)
CARD_BLUE = RGBColor(0xE9, 0xF1, 0xF8)
LABEL_BLUE = RGBColor(0xDC, 0xE6, 0xF0)
BAND_GRAY = RGBColor(0xF0, 0xF1, 0xF3)
DIVIDER_GRAY = RGBColor(0xD8, 0xD9, 0xDD)
ARROW_GRAY = RGBColor(0x62, 0x75, 0x88)
POWDER_GRAY = RGBColor(0x7E, 0x93, 0xA8)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)


def px(value):
    return Emu(int(round(value * EMU_PER_PX)))


def _round_stroke(shape):
    # python-pptx does not expose line caps/joins. These two XML attributes
    # are optional refinements; the shape remains editable as normal XML.
    try:
        ln = shape.line._get_or_add_ln()
        ln.set("cap", "rnd")
        if ln.find(qn("a:round")) is None:
            ln.append(OxmlElement("a:round"))
    except AttributeError:
        pass


def stroke(shape, color=NAVY, width=1.6):
    shape.line.color.rgb = color
    shape.line.width = Pt(width)
    _round_stroke(shape)


def fill(shape, color):
    if color is None:
        shape.fill.background()
    else:
        shape.fill.solid()
        shape.fill.fore_color.rgb = color


def line(slide, x1, y1, x2, y2, color=NAVY, width=1.6, name=None):
    shp = slide.shapes.add_connector(
        MSO_CONNECTOR.STRAIGHT, px(x1), px(y1), px(x2), px(y2)
    )
    stroke(shp, color, width)
    if name:
        shp.name = name
    return shp


def shape(
    slide,
    kind,
    x,
    y,
    w,
    h,
    fill_color=None,
    line_color=NAVY,
    line_width=1.6,
    name=None,
    rotation=None,
    adjustment=None,
):
    shp = slide.shapes.add_shape(kind, px(x), px(y), px(w), px(h))
    fill(shp, fill_color)
    if line_color is None:
        shp.line.fill.background()
    else:
        stroke(shp, line_color, line_width)
    if rotation is not None:
        shp.rotation = rotation
    if adjustment is not None and len(shp.adjustments):
        shp.adjustments[0] = adjustment
    if name:
        shp.name = name
    return shp


def oval(slide, cx, cy, r, fill_color=None, line_color=NAVY, line_width=1.6, name=None):
    return shape(
        slide,
        MSO_SHAPE.OVAL,
        cx - r,
        cy - r,
        2 * r,
        2 * r,
        fill_color,
        line_color,
        line_width,
        name,
    )


def path(
    slide,
    points,
    close=False,
    fill_color=None,
    line_color=NAVY,
    line_width=1.6,
    name=None,
):
    # Use one straight connector per segment rather than a custom freeform.
    # This costs some shape count, but renders consistently in PowerPoint,
    # LibreOffice and macOS Quick Look while keeping every segment editable.
    del fill_color  # Outlines sit on the white slide or band; no fill is needed.
    segments = []
    count = len(points) - 1 + (1 if close else 0)
    for i in range(count):
        p1 = points[i]
        p2 = points[(i + 1) % len(points)]
        segment_name = f"{name} segment {i + 1}" if name else None
        segments.append(
            line(slide, p1[0], p1[1], p2[0], p2[1], line_color, line_width, segment_name)
        )
    return segments


def arc_points(cx, cy, rx, ry, start, end, steps=18):
    # Screen coordinates: zero degrees points right, positive angles clockwise.
    return [
        (
            cx + rx * cos(radians(start + (end - start) * i / (steps - 1))),
            cy + ry * sin(radians(start + (end - start) * i / (steps - 1))),
        )
        for i in range(steps)
    ]


def quad_points(p0, p1, p2, steps=12):
    result = []
    for i in range(steps):
        t = i / (steps - 1)
        result.append(
            (
                (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
                (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
            )
        )
    return result


def wave_points(cx, y1, y2, amplitude=3.3, waves=2.0, steps=18):
    return [
        (cx + amplitude * sin(2 * pi * waves * i / (steps - 1)), y1 + (y2 - y1) * i / (steps - 1))
        for i in range(steps)
    ]


def rotated_point(cx, cy, x, y, angle):
    a = radians(angle)
    return (
        cx + x * cos(a) - y * sin(a),
        cy + x * sin(a) + y * cos(a),
    )


def arrowhead(slide, tip_x, tip_y, angle=0, size=8, color=ARROW_GRAY, name=None):
    # An unrotated isosceles triangle points up. Rotate it so its apex uses
    # the requested screen-coordinate angle, and place the rotated apex on tip.
    width = size * 0.86
    center_x = tip_x - cos(radians(angle)) * size / 2
    center_y = tip_y - sin(radians(angle)) * size / 2
    return shape(
        slide,
        MSO_SHAPE.ISOSCELES_TRIANGLE,
        center_x - width / 2,
        center_y - size / 2,
        width,
        size,
        color,
        None,
        name=name,
        rotation=angle + 90,
    )


def curved_arrow(slide, cx, cy, r, start, end, width=1.4):
    pts = arc_points(cx, cy, r, r, start, end, steps=18)
    path(slide, pts, line_width=width, name="Coating rotation arrow")
    tangent = end + (90 if end > start else -90)
    arrowhead(slide, pts[-1][0], pts[-1][1], tangent, 7, NAVY, "Coating rotation arrowhead")


def textbox(
    slide,
    x,
    y,
    w,
    h,
    content,
    size,
    bold=False,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    color=NAVY,
    name=None,
):
    box = slide.shapes.add_textbox(px(x), px(y), px(w), px(h))
    if name:
        box.name = name
    tf = box.text_frame
    tf.clear()
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.word_wrap = True
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = valign
    p = tf.paragraphs[0]
    p.alignment = align
    p.space_before = p.space_after = Pt(0)
    p.line_spacing = 1.0
    runs = [(content, bold)] if isinstance(content, str) else content
    for text, is_bold in runs:
        run = p.add_run()
        run.text = text
        run.font.name = FONT
        run.font.size = Pt(size)
        run.font.bold = is_bold
        run.font.color.rgb = color
    return box


def shape_text(shp, text, size, bold=False, color=NAVY):
    tf = shp.text_frame
    tf.clear()
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.word_wrap = False
    tf.auto_size = MSO_AUTO_SIZE.NONE
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    p.space_before = p.space_after = Pt(0)
    p.line_spacing = 1.0
    run = p.add_run()
    run.text = text
    run.font.name = FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color


def process_arrow(slide, cx):
    line(slide, cx - 15, 465, cx + 8, 465, ARROW_GRAY, 1.8, name="Process arrow shaft")
    arrowhead(slide, cx + 15, 465, 0, 9, ARROW_GRAY, "Process arrow head")


def draw_dispensing(slide):
    right = arc_points(112, 488, 9, 9, 0, 90, 7)
    left = arc_points(77, 488, 9, 9, 90, 180, 7)
    cup = [(65, 436), (126, 436), (121, 445), (121, 488)] + right[1:]
    cup += [(78, 497)] + left[1:] + [(68, 445)]
    path(slide, cup, True, WHITE, name="Dispensing beaker")
    for x, y in [(111, 449), (106, 464), (111, 479)]:
        line(slide, x, y, 121, y, width=1.35, name="Beaker graduation")
    powder = [(70, 483), (78, 474), (85, 469), (91, 460), (96, 465), (101, 471), (108, 476), (121, 484)]
    path(slide, powder, line_width=1.45, name="Powder mound")
    for i, xy in enumerate([(76, 489), (84, 484), (91, 490), (98, 482), (105, 489), (112, 486), (88, 477)]):
        oval(slide, xy[0], xy[1], 1.1, POWDER_GRAY, None, name=f"Powder granule {i + 1}")


def draw_granulation(slide):
    body = [
        (216, 444), (216, 468), (219, 477), (226, 485), (238, 490),
        (262, 490), (274, 485), (281, 477), (284, 468), (284, 444),
    ]
    path(slide, body, name="Granulation vessel")
    shape(slide, MSO_SHAPE.OVAL, 216, 436, 68, 16, WHITE, name="Granulation vessel rim")
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 246, 425, 7, 42, WHITE,
        line_width=1.5, adjustment=0.25, name="Granulation stirrer shaft"
    )
    shape(slide, MSO_SHAPE.OVAL, 228, 456, 23, 15, WHITE, line_width=1.5, rotation=-12, name="Granulation left paddle")
    shape(slide, MSO_SHAPE.OVAL, 250, 456, 23, 15, WHITE, line_width=1.5, rotation=12, name="Granulation right paddle")
    line(slide, 250, 464, 250, 471, width=1.5, name="Granulation paddle hub")
    line(slide, 229, 489, 223, 501, width=2.0, name="Granulation left leg")
    line(slide, 271, 489, 277, 501, width=2.0, name="Granulation right leg")


def draw_drying(slide):
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 363, 435, 85, 60, WHITE,
        line_width=1.7, adjustment=0.06, name="Drying oven"
    )
    shape(slide, MSO_SHAPE.RECTANGLE, 374, 445, 55, 40, None, line_width=1.5, name="Drying oven window")
    for i, cx in enumerate((390, 403, 416)):
        path(slide, wave_points(cx, 452, 478), line_width=1.45, name=f"Drying heat wave {i + 1}")
    oval(slide, 438, 455, 3.6, WHITE, line_width=1.4, name="Drying upper control")
    oval(slide, 438, 473, 3.6, WHITE, line_width=1.4, name="Drying lower control")
    shape(slide, MSO_SHAPE.RECTANGLE, 375, 495, 10, 6, WHITE, line_width=1.35, name="Drying left foot")
    shape(slide, MSO_SHAPE.RECTANGLE, 430, 495, 10, 6, WHITE, line_width=1.35, name="Drying right foot")


def draw_milling(slide):
    path(slide, [(530, 427), (578, 427), (568, 449), (540, 449)], True, WHITE, name="Milling hopper")
    shape(slide, MSO_SHAPE.RECTANGLE, 546, 447, 17, 8, WHITE, line_width=1.5, name="Milling throat")
    arch = arc_points(563, 468, 28, 22, 180, 360, 18)
    body = [(535, 489), (535, 468)] + arch[1:] + [(591, 468), (591, 489)]
    path(slide, body, True, WHITE, name="Milling machine body")
    nozzle = [(589, 462), (600, 462), (600, 456), (612, 456), (612, 483), (600, 483), (600, 476), (589, 476)]
    path(slide, nozzle, True, WHITE, name="Milling outlet")
    shape(
        slide, MSO_SHAPE.GEAR_9, 543, 456, 28, 28, WHITE,
        line_width=1.35, name="Milling gear"
    )
    oval(slide, 557, 470, 5.2, WHITE, line_width=1.35, name="Milling gear hub")
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 526, 489, 70, 7, WHITE,
        line_width=1.6, adjustment=0.2, name="Milling base"
    )


def draw_blending(slide):
    shell = [
        (677, 434), (690, 428), (713, 456), (736, 428), (749, 434),
        (724, 482), (718, 487), (708, 487), (702, 482),
    ]
    path(slide, shell, True, WHITE, line_width=1.7, name="Blending V shell")
    shape(slide, MSO_SHAPE.OVAL, 674, 429, 19, 10, WHITE, line_width=1.45, rotation=-32, name="Blending left cap")
    shape(slide, MSO_SHAPE.OVAL, 733, 429, 19, 10, WHITE, line_width=1.45, rotation=32, name="Blending right cap")
    line(slide, 678, 438, 688, 432, width=1.15, name="Blending cap ridge")
    line(slide, 681, 441, 691, 435, width=1.15, name="Blending cap ridge")
    line(slide, 738, 432, 748, 438, width=1.15, name="Blending cap ridge")
    line(slide, 735, 435, 745, 441, width=1.15, name="Blending cap ridge")
    shape(slide, MSO_SHAPE.RECTANGLE, 707, 486, 12, 12, WHITE, line_width=1.5, name="Blending lower neck")
    shape(slide, MSO_SHAPE.RECTANGLE, 710, 497, 6, 7, WHITE, line_width=1.35, name="Blending pedestal stem")
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 692, 502, 42, 6, WHITE,
        line_width=1.5, adjustment=0.45, name="Blending pedestal base"
    )


def draw_compression(slide):
    shape(slide, MSO_SHAPE.ROUNDED_RECTANGLE, 868, 425, 13, 7, WHITE, line_width=1.45, adjustment=0.2, name="Compression top knob")
    shape(slide, MSO_SHAPE.RECTANGLE, 843, 432, 62, 9, WHITE, line_width=1.7, name="Compression top beam")
    line(slide, 852, 441, 844, 493, width=1.8, name="Compression left frame")
    line(slide, 896, 441, 904, 493, width=1.8, name="Compression right frame")
    line(slide, 860, 441, 855, 493, width=1.1, name="Compression left inner frame")
    line(slide, 888, 441, 893, 493, width=1.1, name="Compression right inner frame")
    shape(slide, MSO_SHAPE.RECTANGLE, 871, 441, 6, 15, WHITE, line_width=1.4, name="Compression upper stem")
    punch = [(865, 455), (883, 455), (883, 462), (878, 462), (878, 477), (870, 477), (870, 462), (865, 462)]
    path(slide, punch, True, WHITE, line_width=1.5, name="Compression punch")
    shape(slide, MSO_SHAPE.RECTANGLE, 852, 468, 45, 24, WHITE, line_width=1.6, name="Compression die table")
    granules = [(856, 484), (862, 482), (867, 485), (873, 480), (879, 484), (885, 482), (891, 484)]
    path(slide, granules, line_width=1.2, name="Compression granule bed")
    path(slide, [(838, 493), (910, 493), (916, 504), (832, 504)], True, WHITE, line_width=1.7, name="Compression base")
    shape(slide, MSO_SHAPE.RECTANGLE, 842, 504, 10, 4, WHITE, line_width=1.25, name="Compression left foot")
    shape(slide, MSO_SHAPE.RECTANGLE, 895, 504, 10, 4, WHITE, line_width=1.25, name="Compression right foot")


def draw_coating(slide):
    shape(slide, MSO_SHAPE.OVAL, 995, 427, 72, 72, WHITE, line_width=1.8, name="Coating pan")
    path(slide, arc_points(1029, 464, 32, 32, 120, 245, 18), line_width=1.2, name="Coating pan inner rim")
    pellets = [
        (1013, 466), (1025, 463), (1038, 467), (1009, 477), (1021, 476),
        (1033, 478), (1045, 477), (1018, 488), (1032, 488),
    ]
    for i, xy in enumerate(pellets):
        oval(slide, xy[0], xy[1], 6.2, WHITE, line_width=1.35, name=f"Coating pellet {i + 1}")
    curved_arrow(slide, 1029, 463, 20, 300, 220)
    curved_arrow(slide, 1029, 463, 17, 330, 410)
    line(slide, 1012, 493, 1004, 503, width=2.0, name="Coating left leg")
    line(slide, 1046, 493, 1054, 503, width=2.0, name="Coating right leg")


def draw_packaging(slide):
    cx, cy, angle = 1188, 465, -28
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, cx - 21, cy - 37.5, 42, 75, WHITE,
        line_width=1.8, rotation=angle, adjustment=0.16, name="Packaging blister card"
    )
    for row, local_y in enumerate((-26, -9, 9, 26)):
        for col, local_x in enumerate((-10, 10)):
            x, y = rotated_point(cx, cy, local_x, local_y, angle)
            oval(slide, x, y, 6.4, WHITE, line_width=1.45, name=f"Blister pocket {row * 2 + col + 1}")


def draw_process(slide):
    draw_dispensing(slide)
    draw_granulation(slide)
    draw_drying(slide)
    draw_milling(slide)
    draw_blending(slide)
    draw_compression(slide)
    draw_coating(slide)
    draw_packaging(slide)
    for cx in (173, 328, 483, 637, 793, 951, 1108):
        process_arrow(slide, cx)


def draw_molecule(slide):
    central = [(319, 642), (333, 648), (333, 662), (320, 668), (309, 660), (310, 647)]
    outer = [(318, 630), (347, 639), (345, 666), (314, 679), (302, 653)]
    for i in range(len(central)):
        line(slide, *central[i], *central[(i + 1) % len(central)], width=1.55, name="Molecule ring bond")
    external_bonds = [
        ((318, 637), central[0]), ((343, 642), central[1]), ((341, 663), central[2]),
        ((315, 672), central[3]), ((307, 652), central[4]),
    ]
    for p1, p2 in external_bonds:
        line(slide, *p1, *p2, width=1.55, name="Molecule outer bond")
    for i, xy in enumerate(outer):
        oval(slide, xy[0], xy[1], 7.4, WHITE, line_width=1.8, name=f"Molecule outer atom {i + 1}")
    for i, xy in enumerate(central):
        oval(slide, xy[0], xy[1], 2.0, NAVY, None, name=f"Molecule ring atom {i + 1}")


def draw_tablet(slide):
    line(slide, 579, 648, 579, 662, width=1.7, name="Tablet left side")
    line(slide, 633, 648, 633, 662, width=1.7, name="Tablet right side")
    path(slide, arc_points(606, 662, 27, 13, 0, 180, 18), line_width=1.7, name="Tablet lower edge")
    shape(slide, MSO_SHAPE.OVAL, 579, 635, 54, 27, WHITE, line_width=1.8, name="Tablet top")
    line(slide, 590, 657, 624, 638, width=1.8, name="Tablet score line")


def draw_shield(slide):
    shield = quad_points((990, 624), (1000, 629), (1013, 634), 8)
    shield += [(1013, 652)]
    shield += quad_points((1013, 652), (1011, 668), (990, 679), 12)[1:]
    shield += quad_points((990, 679), (969, 668), (967, 652), 12)[1:]
    shield += [(967, 634)]
    shield += quad_points((967, 634), (980, 629), (990, 624), 8)[1:]
    path(slide, shield, True, None, line_width=2.0, name="GMP shield")
    path(slide, [(977, 651), (986, 660), (1004, 641)], line_width=2.6, name="GMP shield check")


def add_card(slide):
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 36, 108, 1212, 229, CARD_BLUE, None,
        adjustment=0.065, name="Example card"
    )
    textbox(
        slide, 81, 126, 800, 34,
        "Our Example: Small-Molecule Drug Product Manufacturing",
        20, True, name="Card heading"
    )
    for i, y in enumerate((187, 229, 271)):
        oval(slide, 85, y, 4.3, NAVY, None, name=f"Card bullet dot {i + 1}")
    textbox(
        slide, 109, 176, 1110, 30,
        "Small-molecule pharmaceutical product in the form of a tablet (oral solid dosage form)",
        19, name="Tablet dosage bullet"
    )
    textbox(
        slide, 109, 218, 800, 30,
        [("Non-sterile,", True), (" but not unregulated", False)],
        19, name="Non-sterile bullet"
    )
    textbox(
        slide, 109, 260, 1110, 30,
        "Manufactured under Good Manufacturing Practice (GMP) requirements to ensure product quality,",
        19, name="GMP bullet first line"
    )
    textbox(
        slide, 109, 290, 700, 30,
        "patient safety, and regulatory compliance",
        19, name="GMP bullet second line"
    )


def add_process_labels(slide):
    labels = [
        ("Dispensing", 28, 132), ("Granulation", 180, 142), ("Drying", 340, 135),
        ("Milling", 489, 128), ("Blending", 643, 137), ("Compression", 806, 141),
        ("Coating", 970, 128), ("Packaging", 1120, 133),
    ]
    for text, x, w in labels:
        box = shape(
            slide, MSO_SHAPE.ROUNDED_RECTANGLE, x, 510, w, 42, LABEL_BLUE, None,
            adjustment=0.18, name=f"{text} label"
        )
        shape_text(box, text, 14.5)


def add_key_aspects(slide):
    line(slide, 40, 596, 1240, 596, DIVIDER_GRAY, 1.0, name="Divider line")
    shape(
        slide, MSO_SHAPE.ROUNDED_RECTANGLE, 35, 616, 1214, 74, BAND_GRAY, None,
        adjustment=0.14, name="Key aspects band"
    )
    textbox(slide, 66, 635, 150, 36, "Key Aspects", 19, True, valign=MSO_ANCHOR.MIDDLE, name="Key Aspects heading")
    line(slide, 253, 630, 253, 679, RGBColor(0x9E, 0xA4, 0xAC), 1.1, name="Key aspects vertical divider")

    draw_molecule(slide)
    textbox(slide, 377, 637, 160, 28, "Small Molecule", 16, valign=MSO_ANCHOR.MIDDLE, name="Small Molecule text")

    draw_tablet(slide)
    textbox(slide, 656, 628, 260, 25, "Oral Solid Dosage Form", 16, name="Oral solid dosage text")
    textbox(slide, 656, 653, 120, 25, "(Tablet)", 16, name="Tablet parenthetical text")

    draw_shield(slide)
    textbox(slide, 1036, 628, 190, 25, "GMP-Regulated", 16, name="GMP regulated text")
    textbox(slide, 1036, 653, 170, 25, "Manufacturing", 16, name="GMP manufacturing text")


def add_case_study_slide(prs):
    """Add a blank editable case-study slide to `prs` and return it."""
    prs.slide_width = px(SLIDE_W_PX)
    prs.slide_height = px(SLIDE_H_PX)
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = WHITE

    textbox(
        slide, 52, 31, 1170, 50,
        "Case Study: GMP Manufacturing of an Oral Solid Dosage Form",
        28.5, True, name="Slide title"
    )
    add_card(slide)
    textbox(
        slide, 390, 374, 500, 32,
        "Overview of the Manufacturing Process",
        18.5, True, PP_ALIGN.CENTER, name="Process section heading"
    )
    draw_process(slide)
    add_process_labels(slide)
    add_key_aspects(slide)
    return slide


if __name__ == "__main__":
    presentation = Presentation()
    add_case_study_slide(presentation)
    presentation.save("case-study-test.pptx")
    print("Wrote case-study-test.pptx")
