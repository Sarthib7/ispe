from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.dml import MSO_LINE_DASH_STYLE
from pptx.oxml.xmlchemy import OxmlElement
from pptx.oxml.ns import qn

OUT = 'ONE-tablet-presentation-editable.pptx'
FONT = 'Arial'
NAVY = '173A5C'
BLUE = '00649D'
PRIMARY = '0456A1'
CYAN = '00AAD4'
TEXT = '17293D'
SECONDARY = '5D6875'
LINE = 'D3DAE2'
LIGHT = 'E9F1F8'
PALE = 'F4F7FA'
WHITE = 'FFFFFF'
GREEN = '218A5A'
RED = 'C63D62'
PURPLE = '6046C8'
ORANGE = 'D9762B'
GRAY = 'EFF1F4'


def I(v):
    return Inches(v)


def rgb(h):
    return RGBColor.from_string(h)


def blank_prs():
    prs = Presentation()
    prs.slide_width = I(13.333)
    prs.slide_height = I(7.5)
    while len(prs.slides):
        xml = prs.slides._sldIdLst
        rel = xml[0].rId
        prs.part.drop_rel(rel)
        xml.remove(xml[0])
    return prs


def add_slide(prs):
    return prs.slides.add_slide(prs.slide_layouts[6])


def fill_shape(shape, fill=WHITE, line=None, width=1.0, dash=None):
    if fill is None:
        shape.fill.background()
    else:
        shape.fill.solid()
        shape.fill.fore_color.rgb = rgb(fill)
    if line is None:
        shape.line.fill.background()
    else:
        shape.line.color.rgb = rgb(line)
        shape.line.width = Pt(width)
        if dash:
            shape.line.dash_style = dash
    return shape


def box(slide, x, y, w, h, fill=WHITE, line=LINE, radius=True, width=1.0):
    kind = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
    sh = slide.shapes.add_shape(kind, I(x), I(y), I(w), I(h))
    if radius:
        try:
            sh.adjustments[0] = 0.12
        except Exception:
            pass
    return fill_shape(sh, fill, line, width)


def write_in_shape(shape, text, size=16, bold=False, color=TEXT, align=PP_ALIGN.CENTER,
                   valign=MSO_ANCHOR.MIDDLE, margin=0.05, font=FONT):
    tf = shape.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = I(margin)
    tf.vertical_anchor = valign
    for n, line in enumerate(str(text).split('\n')):
        p = tf.paragraphs[0] if n == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(0)
        r = p.add_run()
        r.text = line
        r.font.name = font
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = rgb(color)
    return shape


def textbox(slide, x, y, w, h, text, size=16, bold=False, color=TEXT,
            align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, margin=0, font=FONT):
    sh = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    return write_in_shape(sh, text, size, bold, color, align, valign, margin, font)


def rich_text(slide, x, y, w, h, lines, size=16, color=TEXT, align=PP_ALIGN.LEFT,
              valign=MSO_ANCHOR.TOP, margin=0):
    sh = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    tf = sh.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = I(margin)
    tf.vertical_anchor = valign
    for pi, parts in enumerate(lines):
        p = tf.paragraphs[0] if pi == 0 else tf.add_paragraph()
        p.alignment = align
        p.space_after = Pt(0)
        for text, bold, part_color, part_size in parts:
            r = p.add_run()
            r.text = text
            r.font.name = FONT
            r.font.size = Pt(part_size or size)
            r.font.bold = bold
            r.font.color.rgb = rgb(part_color or color)
    return sh


def set_bullet(p, marl=0.24, indent=0.15):
    pPr = p._p.get_or_add_pPr()
    pPr.set('marL', str(int(I(marl))))
    pPr.set('indent', str(-int(I(indent))))
    for child in list(pPr):
        if child.tag in (qn('a:buNone'), qn('a:buChar'), qn('a:buFont')):
            pPr.remove(child)
    bu_font = OxmlElement('a:buFont')
    bu_font.set('typeface', FONT)
    pPr.append(bu_font)
    bu_char = OxmlElement('a:buChar')
    bu_char.set('char', '•')
    pPr.append(bu_char)


def bullets(slide, x, y, w, h, items, size=15, color=TEXT, gap=6, bold_first=False):
    sh = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    tf = sh.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    for n, item in enumerate(items):
        p = tf.paragraphs[0] if n == 0 else tf.add_paragraph()
        set_bullet(p)
        p.space_after = Pt(gap)
        p.line_spacing = 1.08
        r = p.add_run()
        r.text = item
        r.font.name = FONT
        r.font.size = Pt(size)
        r.font.color.rgb = rgb(color)
        r.font.bold = bold_first and n == 0
    return sh


def line(slide, x1, y1, x2, y2, color=NAVY, width=1.4, dash=None):
    ln = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, I(x1), I(y1), I(x2), I(y2))
    ln.line.color.rgb = rgb(color)
    ln.line.width = Pt(width)
    if dash:
        ln.line.dash_style = dash
    return ln


def arrow(slide, x1, y1, x2, y2, color='72869B', width=1.5, dash=None):
    ln = line(slide, x1, y1, x2, y2, color, width, dash)
    lnxml = ln.line._get_or_add_ln()
    tail = lnxml.find(qn('a:tailEnd'))
    if tail is None:
        tail = OxmlElement('a:tailEnd')
        lnxml.append(tail)
    tail.set('type', 'triangle')
    tail.set('w', 'med')
    tail.set('len', 'med')
    return ln


def meta(slide, num, label, right=''):
    textbox(slide, 0.62, 0.26, 5.5, 0.2, f'{num:02d} · {label}', 8.5, True, SECONDARY)
    if right:
        textbox(slide, 8.0, 0.26, 4.7, 0.2, right, 8.5, False, SECONDARY, PP_ALIGN.RIGHT)
    line(slide, 0.62, 0.58, 12.72, 0.58, LINE, 0.8)


def title(slide, text, size=27):
    textbox(slide, 0.62, 0.72, 12.0, 0.55, text, size, True, NAVY)


def footer(slide, text):
    textbox(slide, 0.62, 7.20, 12.1, 0.16, text, 7.4, False, SECONDARY)


def crop_image(src, dst_dir, name, ratio):
    dst_dir = Path(dst_dir)
    dst_dir.mkdir(exist_ok=True)
    dst = dst_dir / name
    if dst.exists():
        return str(dst)
    im = Image.open(src).convert('RGB')
    w, h = im.size
    cur = w / h
    if cur > ratio:
        nw = int(h * ratio)
        x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:
        nh = int(w / ratio)
        y = (h - nh) // 2
        im = im.crop((0, y, w, y + nh))
    im.save(dst, quality=92)
    return str(dst)


def picture(slide, path, x, y, w, h):
    return slide.shapes.add_picture(str(path), I(x), I(y), width=I(w), height=I(h))


def section_box(slide, x, y, w, h, label, color, fill='F8FAFC'):
    sh = box(slide, x, y, w, h, fill, color, True, 1.2)
    textbox(slide, x + 0.15, y + 0.11, w - 0.3, 0.2, label, 8.5, True, color)
    return sh


def simple_node(slide, x, y, w, h, label, color=BLUE, fill=WHITE, size=10.5):
    sh = box(slide, x, y, w, h, fill, color, True, 1.1)
    write_in_shape(sh, label, size, True, color, margin=0.02)
    return sh


def bullet_pair(slide, x, y, w, head, body, color=NAVY, head_size=12.2, body_size=10.2):
    dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, I(x), I(y + 0.08), I(0.07), I(0.07))
    fill_shape(dot, CYAN, None)
    textbox(slide, x + 0.15, y, w - 0.15, 0.18, head, head_size, True, color)
    textbox(slide, x + 0.15, y + 0.20, w - 0.15, 0.34, body, body_size, False, TEXT)


def card_title_body(slide, x, y, w, h, heading, items, accent=BLUE):
    box(slide, x, y, w, h, LIGHT, LINE, True, 0.8)
    textbox(slide, x + 0.22, y + 0.18, w - 0.44, 0.28, heading, 15, True, accent)
    bullets(slide, x + 0.25, y + 0.58, w - 0.5, h - 0.74, items, 11.2, TEXT, 5)


def slide_title(prs):
    slide = add_slide(prs)
    meta(slide, 1, 'Team One', 'ISPE International Emerging Leader Hackathon')
    textbox(slide, 0.62, 0.88, 5.5, 0.65, 'ONE.', 34, True, NAVY)
    textbox(slide, 0.62, 1.58, 8.8, 0.68,
            'Operational Network for Execution.\nOne connected pharma site for tablet manufacturing.',
            17, False, TEXT)
    cards = [
        ('photos/asrs.jpg', '01 · Warehouse', 'Stock and staging', 'Pick and stage materials. The WMS owns stock.'),
        ('photos/press-tuebingen.jpg', '02 · Manufacturing', 'Compression', 'Supply the line and send a sample. The MES owns the batch.'),
        ('photos/hplc.jpg', '03 · Quality lab', 'Test and release', 'Test the sample and share the result. The LIMS owns the result.'),
    ]
    xs = [0.62, 4.73, 8.84]
    for x, (img, kick, head, body) in zip(xs, cards):
        w = 3.87
        ratio = w / 2.35
        src = crop_image(img, 'pptx_assets', Path(img).stem + '-title.jpg', ratio)
        box(slide, x, 2.55, w, 3.85, WHITE, LINE, True, 0.8)
        picture(slide, src, x, 2.55, w, 2.35)
        textbox(slide, x + 0.18, 5.02, w - 0.36, 0.16, kick, 7.8, True, CYAN)
        textbox(slide, x + 0.18, 5.25, w - 0.36, 0.24, head, 13.2, True, NAVY)
        textbox(slide, x + 0.18, 5.58, w - 0.36, 0.48, body, 9.4, False, TEXT)
    footer(slide, 'Photos: QmcBeQ3G7DZCmY84uPgT (CC BY 4.0) · Robin Müller (CC BY-SA 3.0) · Martin Schaier (CC BY 4.0) · Wikimedia Commons')
    return slide


def slide_what_is_one(prs):
    slide = add_slide(prs)
    meta(slide, 2, 'What is ONE', 'Problem and answer')
    title(slide, 'Each plane works. The handovers fail.')
    rows = [
        ('01', 'Material waits', 'The warehouse has stock, but manufacturing does not know exactly where the sealed container is.'),
        ('02', 'Valid materials can fail together', 'Each material can be inside specification. A bad combination of valid materials can still create a bad batch.'),
        ('03', 'Proof is fragmented', 'Scans, airlock states, robot events, sensor values, and sample custody live in different systems.'),
        ('04', 'Exceptions bounce', 'A wrong container or blocked granulation line crosses several teams before someone owns the decision.'),
    ]
    y = 1.55
    for num, head, body in rows:
        line(slide, 0.62, y - 0.10, 12.72, y - 0.10, LINE, 0.8)
        textbox(slide, 0.62, y, 0.55, 0.18, num, 9.5, False, SECONDARY)
        textbox(slide, 1.35, y - 0.02, 3.5, 0.25, head, 13.4, True, NAVY)
        textbox(slide, 5.20, y - 0.02, 7.3, 0.42, body, 10.5, False, TEXT)
        y += 0.84
    line(slide, 0.62, y - 0.10, 12.72, y - 0.10, LINE, 0.8)
    band = box(slide, 0.62, 5.40, 12.1, 1.28, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 0.92, 5.63, 11.4, 0.25, 'ONE is the coordination and evidence layer', 14.5, True, WHITE)
    textbox(slide, 0.92, 5.99, 11.4, 0.42,
            'One shared handover record across warehouse, manufacturing, and quality control. The planes keep authority: WMS owns stock, MES owns the batch, LIMS owns the result. ONE does not replace them.',
            10.2, False, 'E5F7FB')
    return slide


def slide_real_equipment(prs):
    slide = add_slide(prs)
    meta(slide, 4, 'Real equipment', 'Reference photos, not our pilot site')
    title(slide, 'The machines work. The record between them does not.', 25)
    cards = [
        ('photos/agv.jpg', 'Warehouse', 'AGV fleet', 'A numbered vehicle moves a sealed tote to the airlock.', 'Task state: fleet manager'),
        ('photos/airlock-crop.jpg', 'Transfer', 'Material airlock', 'Door, interlock, and cycle count are logged by the room.', 'Door state: facility control'),
        ('photos/press-tuebingen.jpg', 'Manufacturing', 'Rotary press', 'Force, weight, and speed become batch evidence.', 'Batch record: MES'),
        ('photos/hplc.jpg', 'Quality', 'Sample test', 'The sealed sample is tested and the result is reviewed.', 'Result: LIMS'),
    ]
    xs = [0.62, 3.78, 6.94, 10.10]
    for x, (img, kick, head, body, sor) in zip(xs, cards):
        w = 2.90
        src = crop_image(img, 'pptx_assets', Path(img).stem + '-grid.jpg', w / 1.72)
        box(slide, x, 1.48, w, 4.05, WHITE, LINE, True, 0.8)
        picture(slide, src, x, 1.48, w, 1.72)
        textbox(slide, x + 0.15, 3.35, w - 0.3, 0.15, kick.upper(), 7.2, True, CYAN)
        textbox(slide, x + 0.15, 3.57, w - 0.3, 0.24, head, 12.2, True, NAVY)
        textbox(slide, x + 0.15, 3.90, w - 0.3, 0.58, body, 9.1, False, TEXT)
        textbox(slide, x + 0.15, 4.93, w - 0.3, 0.25, sor, 7.7, False, SECONDARY)
    band = box(slide, 0.62, 5.86, 12.1, 0.86, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 0.90, 6.05, 3.8, 0.22, 'Four systems. Four proofs. No shared handover.', 12.2, True, WHITE)
    textbox(slide, 5.02, 6.00, 7.35, 0.35,
            'Each asset proves its own step. The gap is the transfer between them: who held the tote, when the door opened, and which sample it became.',
            8.8, False, 'E5F7FB')
    footer(slide, 'Photos: Wikimedia Commons · ek robotics GmbH (CC BY-SA 4.0) · Eliran t (CC BY-SA 4.0) · Robin Müller (CC BY-SA 3.0) · Martin Schaier (CC BY 4.0)')
    return slide


def slide_simple_architecture(prs):
    slide = add_slide(prs)
    meta(slide, 5, 'System diagram', 'Required artifact 1 of 7')
    title(slide, 'One simple system diagram.')
    section_box(slide, 0.62, 1.38, 12.1, 0.98, 'ONE', PURPLE, 'FBFAFF')
    one = simple_node(slide, 5.45, 1.70, 2.45, 0.42, 'ONE', PURPLE, WHITE, 11.5)
    top_y = 2.66
    section_box(slide, 0.62, top_y, 3.65, 3.75, 'WAREHOUSE', BLUE, 'F8FBFE')
    section_box(slide, 4.84, top_y, 3.65, 3.75, 'MANUFACTURING', GREEN, 'F8FCFA')
    section_box(slide, 9.06, top_y, 3.65, 3.75, 'QUALITY CONTROL', RED, 'FFFAFB')
    wx = 1.02
    simple_node(slide, wx, 3.18, 2.85, 0.45, 'WMS', BLUE)
    simple_node(slide, wx, 4.02, 2.85, 0.45, 'Fleet', BLUE)
    simple_node(slide, wx, 4.86, 2.85, 0.45, 'Robot', BLUE)
    arrow(slide, 2.45, 3.63, 2.45, 4.02, BLUE, 1.2)
    arrow(slide, 2.45, 4.47, 2.45, 4.86, BLUE, 1.2)
    mx = 5.24
    simple_node(slide, mx, 3.02, 2.85, 0.43, 'MES', GREEN)
    simple_node(slide, mx, 3.68, 2.85, 0.43, 'Orchestrator', GREEN)
    simple_node(slide, mx, 4.34, 2.85, 0.43, 'Tasks', GREEN)
    simple_node(slide, mx, 5.00, 1.32, 0.43, 'Airlock', ORANGE)
    simple_node(slide, mx + 1.53, 5.00, 1.32, 0.43, 'Equipment', GREEN)
    arrow(slide, 6.67, 3.45, 6.67, 3.68, GREEN, 1.2)
    arrow(slide, 6.67, 4.11, 6.67, 4.34, GREEN, 1.2)
    arrow(slide, 6.67, 4.77, 6.67, 5.00, GREEN, 1.2)
    qx = 9.46
    simple_node(slide, qx, 3.18, 2.85, 0.45, 'LIMS', RED)
    simple_node(slide, qx, 4.02, 2.85, 0.45, 'Receipt', RED)
    simple_node(slide, qx, 4.86, 1.32, 0.45, 'Testing', RED)
    simple_node(slide, qx + 1.53, 4.86, 1.32, 0.45, 'Result', RED)
    arrow(slide, 10.88, 3.63, 10.88, 4.02, RED, 1.2)
    arrow(slide, 10.12, 5.09, 10.78, 5.09, RED, 1.2)
    arrow(slide, 3.87, 5.09, 5.24, 5.09, BLUE, 1.3)
    arrow(slide, 8.09, 5.21, 9.46, 4.25, RED, 1.3)
    arrow(slide, 6.67, 2.36, 2.45, 3.18, PURPLE, 1.0, MSO_LINE_DASH_STYLE.DASH)
    arrow(slide, 6.67, 2.36, 6.67, 3.02, PURPLE, 1.0, MSO_LINE_DASH_STYLE.DASH)
    arrow(slide, 6.67, 2.36, 10.88, 3.18, PURPLE, 1.0, MSO_LINE_DASH_STYLE.DASH)
    footer(slide, 'Component view only. Detailed architecture is in the backup slides.')
    return slide


def slide_workflow(prs):
    slide = add_slide(prs)
    meta(slide, 6, 'End-to-end workflow', 'Required artifact 2 of 7')
    title(slide, 'One batch. One connected flow.')
    steps_top = [
        ('1', 'Order', PURPLE), ('2', 'Pick', BLUE), ('3', 'Airlock', ORANGE), ('4', 'Dispense', GREEN), ('5', 'Tablets', GREEN)
    ]
    steps_bottom = [
        ('6', 'Output', GREEN), ('7', 'Sample airlock', ORANGE), ('8', 'QC receipt', RED), ('9', 'Review', RED), ('10', 'Decision', PURPLE)
    ]
    xs = [0.62, 3.10, 5.58, 8.06, 10.54]
    w = 2.15
    for (num, label, col), x in zip(steps_top, xs):
        simple_node(slide, x, 1.78, w, 0.62, f'{num} · {label}', col, WHITE, 10.2)
    for a, b in zip(xs[:-1], xs[1:]):
        arrow(slide, a + w + 0.06, 2.09, b - 0.06, 2.09, '72869B', 1.2)
    arrow(slide, 11.62, 2.40, 11.62, 4.02, '72869B', 1.2)
    bottom_xs = list(reversed(xs))
    for (num, label, col), x in zip(steps_bottom, bottom_xs):
        simple_node(slide, x, 4.02, w, 0.62, f'{num} · {label}', col, WHITE, 10.2)
    for a, b in zip(bottom_xs[:-1], bottom_xs[1:]):
        arrow(slide, a - 0.06, 4.33, b + w + 0.06, 4.33, '72869B', 1.2)
    ready = simple_node(slide, 0.62, 5.18, 2.15, 0.54, 'Product ready', GREEN, 'F3FAF6', 10.2)
    arrow(slide, 1.70, 4.64, 1.70, 5.18, GREEN, 1.2)
    note = box(slide, 3.25, 5.12, 9.47, 0.72, LIGHT, LINE, True, 0.8)
    write_in_shape(note, 'ONE tracks handover state and priority. MES remains the GMP authority. Exceptions escalate to the accountable owner.', 10.3, False, TEXT, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, 0.12)
    textbox(slide, 0.62, 6.30, 2.2, 0.18, 'Warehouse', 9, True, BLUE)
    textbox(slide, 2.20, 6.30, 2.2, 0.18, 'Manufacturing', 9, True, GREEN)
    textbox(slide, 4.10, 6.30, 2.2, 0.18, 'Quality control', 9, True, RED)
    textbox(slide, 6.02, 6.30, 2.2, 0.18, 'Shared record', 9, True, PURPLE)
    return slide


def slide_pilot(prs):
    slide = add_slide(prs)
    meta(slide, 7, 'Pilot and roadmap', 'Brief deliverables')
    title(slide, 'Pilot proposal and roadmap.')
    card_title_body(slide, 0.62, 1.55, 5.90, 3.60, 'Pilot proposal', [
        'Prove one material handover at one site.',
        'Prove one sample return at one site.',
        'Use one batch identity across scan, seal, airlock, task, and result events.',
        'Pass three gates: evidence works, tasks work, people accept it.'
    ], BLUE)
    card_title_body(slide, 6.82, 1.55, 5.90, 3.60, 'Roadmap', [
        'Repeat the same handover pattern.',
        'Add equipment and sites by configuration.',
        'Reuse the schema across material types and robots.',
        'Scale by reuse, not redesign.'
    ], BLUE)
    band = box(slide, 0.62, 5.55, 12.1, 0.88, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 0.90, 5.75, 2.4, 0.24, 'Scale rule', 13, True, WHITE)
    textbox(slide, 3.05, 5.70, 9.25, 0.36, 'Add another line, material type, robot, or airlock by configuration. Do not add another point-to-point integration.', 10.5, False, 'E5F7FB')
    return slide


def set_cell(cell, text, size=9, bold=False, color=TEXT, fill=None, align=PP_ALIGN.LEFT):
    if fill:
        cell.fill.solid()
        cell.fill.fore_color.rgb = rgb(fill)
    tf = cell.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = I(0.06)
    tf.margin_top = tf.margin_bottom = I(0.03)
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = FONT
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = rgb(color)


def slide_responsibilities(prs):
    slide = add_slide(prs)
    meta(slide, 7, 'Clear responsibilities', 'Success criterion, named exactly')
    title(slide, 'Clear responsibilities.')
    rows = [
        ('Fact', 'System of record', 'Accountable role'),
        ('Production order, recipe, route', 'PAS-X MES', 'Production'),
        ('Material lot and release status', 'SAP EWM', 'Supply chain'),
        ('Vehicle state and task priority', 'Fleet manager', 'Engineering'),
        ('Airlock state, pressure cascade, cleaning evidence', 'Facility control', 'Engineering and EHS'),
        ('Sample, test request, result', 'LabWare LIMS', 'QC'),
        ('Batch disposition', 'MES, signed by the QP', 'QA'),
        ('Handover record, chain of custody', 'ONE Handover Bus, append only', 'Site flow owner'),
    ]
    shape = slide.shapes.add_table(len(rows), 3, I(0.62), I(1.42), I(12.1), I(3.85))
    table = shape.table
    table.columns[0].width = I(4.75)
    table.columns[1].width = I(4.10)
    table.columns[2].width = I(3.25)
    for ri, row in enumerate(rows):
        table.rows[ri].height = I(0.40 if ri else 0.34)
        for ci, val in enumerate(row):
            fill = LIGHT if ri == 0 or ri == len(rows) - 1 else (PALE if ri % 2 == 0 else WHITE)
            set_cell(table.cell(ri, ci), val, 8.8 if ri else 8.0, ri == 0 or ci == 0 or ri == len(rows)-1,
                     NAVY if ri == 0 or ci == 0 else TEXT, fill)
    band = box(slide, 0.62, 5.55, 12.1, 0.88, LIGHT, LINE, True, 0.8)
    textbox(slide, 0.90, 5.73, 2.2, 0.22, 'Adoption rule', 12.5, True, NAVY)
    textbox(slide, 3.02, 5.67, 9.25, 0.42,
            'One owner per fact, never a shared one. ONE owns exactly one row. This adds a single validation scope and does not force requalification of the six systems above it.',
            9.6, False, TEXT)
    footer(slide, 'Reference: APQ Guide: Cultural Excellence and Pharma 4.0 Holistic Digital Enablement.')
    return slide


def slide_people(prs):
    slide = add_slide(prs)
    meta(slide, 8, 'People and change', 'Brief deliverable')
    title(slide, 'People and change.')
    textbox(slide, 0.62, 1.28, 10.5, 0.34, 'A people and change plan covering ownership, training, communication and acceptance.', 14.2, False, TEXT)
    textbox(slide, 0.62, 1.88, 4.5, 0.25, 'Good communication', 15.5, True, NAVY)
    card_title_body(slide, 0.62, 2.30, 5.90, 2.55, 'Participative change management', [
        'Involve employees actively.',
        'Let employees test the robots.',
        'Let employees shape the workflows.'
    ], BLUE)
    card_title_body(slide, 6.82, 2.30, 5.90, 2.55, 'Reskilling and upskilling', [
        'Maintain employability.',
        'Qualify employees for new tasks.',
        'Train by role and by exception.'
    ], BLUE)
    band = box(slide, 0.62, 5.24, 12.1, 1.10, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 0.90, 5.48, 3.1, 0.24, 'Ownership: the lead operator', 13.2, True, WHITE)
    textbox(slide, 4.25, 5.39, 8.05, 0.52,
            'One lead operator can control several robots. Training uses the responsibility table. The site flow owner communicates changes and runs exception drills before go-live.',
            9.6, False, 'E5F7FB')
    return slide


def slide_recommendations(prs):
    slide = add_slide(prs)
    meta(slide, 9, 'Recommendations', 'Supplier and industry recommendations')
    title(slide, 'Build the missing standard.')
    box(slide, 0.62, 1.45, 12.1, 3.82, LIGHT, LINE, True, 0.8)
    textbox(slide, 0.92, 1.72, 4.3, 0.28, 'Still to be developed', 16, True, NAVY)
    textbox(slide, 5.20, 1.76, 2.3, 0.18, 'Not covered today', 9.2, False, SECONDARY)
    items = [
        ('Event schema', 'Define scan, seal, airlock, task, and result events.'),
        ('Mapping guide', 'Reuse ISA-95, OPC UA, SiLA 2, and VDA 5050.'),
        ('Validation guidance', 'Cover the append-only record.'),
        ('Evidence guidance', 'Support review by exception.'),
    ]
    xs = [0.92, 6.82]
    ys = [2.28, 3.55]
    for idx, ((head, body), x, y) in enumerate(zip(items, xs * 2, [ys[0], ys[0], ys[1], ys[1]])):
        bullet_pair(slide, x, y, 5.15, head, body, NAVY, 12.4, 10.2)
    band = box(slide, 0.62, 5.58, 12.1, 0.90, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 0.90, 5.78, 1.5, 0.22, 'The ask', 13, True, WHITE)
    ask1 = box(slide, 2.60, 5.75, 4.65, 0.44, PRIMARY, '79B7D9', True, 0.8)
    write_in_shape(ask1, 'Publish one open handover schema.', 10.5, True, WHITE)
    ask2 = box(slide, 7.45, 5.75, 4.65, 0.44, PRIMARY, '79B7D9', True, 0.8)
    write_in_shape(ask2, 'Prove it in one pilot.', 10.5, True, WHITE)
    footer(slide, 'Reference: ISA-95, OPC UA, SiLA 2, VDA 5050, and ISPE Baseline Guide Volume 8.')
    return slide


def slide_thankyou(prs):
    slide = add_slide(prs)
    meta(slide, 10, 'Open discussion', 'Thank you')
    textbox(slide, 0.62, 1.35, 8.5, 0.65, 'Thank you.', 38, True, NAVY)
    textbox(slide, 0.62, 2.25, 8.5, 0.42, 'Questions and discussion. Team One.', 18, False, TEXT)
    prompts = [
        'Which handover would you test first?',
        'Which owner needs more clarity?',
        'What evidence would you expect in the pilot?'
    ]
    y = 3.25
    for n, q in enumerate(prompts, 1):
        line(slide, 0.62, y - 0.12, 9.0, y - 0.12, LINE, 0.8)
        textbox(slide, 0.62, y, 0.4, 0.2, f'{n:02d}', 9, False, SECONDARY)
        textbox(slide, 1.18, y - 0.03, 7.6, 0.28, q, 14, True, NAVY)
        y += 0.75
    line(slide, 0.62, y - 0.12, 9.0, y - 0.12, LINE, 0.8)
    note = box(slide, 9.55, 3.18, 3.15, 2.10, LIGHT, LINE, True, 0.8)
    write_in_shape(note, 'Backup slides follow.\n\nDetailed architecture\nQC release testing', 13, True, NAVY, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, 0.18)
    return slide


def detail_node(slide, x, y, w, h, head, sub, color=BLUE):
    sh = box(slide, x, y, w, h, WHITE, color, True, 1.0)
    textbox(slide, x + 0.08, y + 0.07, w - 0.16, 0.17, head, 8.8, True, color, PP_ALIGN.CENTER)
    textbox(slide, x + 0.08, y + 0.28, w - 0.16, h - 0.32, sub, 6.8, False, SECONDARY, PP_ALIGN.CENTER)
    return sh


def slide_detailed_architecture(prs):
    slide = add_slide(prs)
    meta(slide, 11, 'Backup', 'Detailed architecture')
    title(slide, 'Detailed architecture.', 24)
    section_box(slide, 0.62, 1.25, 12.1, 1.15, 'ONE CONTROL PLANE', PURPLE, 'FBFAFF')
    detail_node(slide, 0.92, 1.55, 2.55, 0.62, 'Architecture One', 'orders · state · visibility', PURPLE)
    detail_node(slide, 3.82, 1.55, 2.55, 0.62, 'Decision rules', 'materials · equipment · quality', PURPLE)
    detail_node(slide, 6.72, 1.55, 2.55, 0.62, 'Event store', 'state · proof · audit', PURPLE)
    detail_node(slide, 9.62, 1.55, 2.55, 0.62, 'Dashboard', 'orders · tasks · exceptions', PURPLE)
    for x in [3.48, 6.38, 9.28]:
        arrow(slide, x, 1.86, x + 0.30, 1.86, PURPLE, 1.0)
    y = 2.62
    section_box(slide, 0.62, y, 3.65, 4.25, 'WAREHOUSE', BLUE, 'F8FBFE')
    section_box(slide, 4.84, y, 3.65, 4.25, 'MANUFACTURING', GREEN, 'F8FCFA')
    section_box(slide, 9.06, y, 3.65, 4.25, 'QUALITY CONTROL', RED, 'FFFAFB')
    detail_node(slide, 0.92, 3.02, 3.05, 0.62, 'WMS', 'inventory · lot status · warehouse record', BLUE)
    detail_node(slide, 0.92, 3.84, 3.05, 0.62, 'Fleet manager', 'movement instruction · robot mission', BLUE)
    detail_node(slide, 0.92, 4.66, 1.42, 0.62, 'Released stock', 'approved materials', BLUE)
    detail_node(slide, 2.55, 4.66, 1.42, 0.62, 'Pick + stage', 'scan lot · seal tote', BLUE)
    detail_node(slide, 0.92, 5.55, 3.05, 0.62, 'WMS handover', 'material leaves warehouse control', BLUE)
    arrow(slide, 2.45, 3.64, 2.45, 3.84, BLUE, 1.0)
    arrow(slide, 2.45, 4.46, 2.45, 4.66, BLUE, 1.0)
    arrow(slide, 2.34, 4.97, 2.55, 4.97, BLUE, 1.0)
    arrow(slide, 2.45, 5.28, 2.45, 5.55, BLUE, 1.0)
    detail_node(slide, 5.14, 2.98, 3.05, 0.60, 'MES', 'recipe · equipment · batch record', GREEN)
    detail_node(slide, 5.14, 3.72, 1.42, 0.62, 'Orchestrator', 'tasks · gates · recovery', GREEN)
    detail_node(slide, 6.77, 3.72, 1.42, 0.62, 'Tasks', 'retrieve · verify · execute', GREEN)
    detail_node(slide, 5.14, 4.55, 1.42, 0.62, 'Airlock', 'tote · interlock', ORANGE)
    detail_node(slide, 6.77, 4.55, 1.42, 0.62, 'Dispensing', 'identity · weight', GREEN)
    detail_node(slide, 5.14, 5.36, 1.42, 0.62, 'Processing', 'granulation · compression', GREEN)
    detail_node(slide, 6.77, 5.36, 1.42, 0.62, 'IPC sample', 'weight · seal · priority', RED)
    arrow(slide, 6.67, 3.58, 6.67, 3.72, GREEN, 1.0)
    arrow(slide, 6.56, 4.03, 6.77, 4.03, GREEN, 1.0)
    arrow(slide, 6.67, 4.34, 6.67, 4.55, GREEN, 1.0)
    arrow(slide, 6.56, 4.86, 6.77, 4.86, GREEN, 1.0)
    arrow(slide, 6.56, 5.67, 6.77, 5.67, GREEN, 1.0)
    detail_node(slide, 9.36, 3.02, 3.05, 0.62, 'LIMS', 'sample receipt · test execution · review', RED)
    detail_node(slide, 9.36, 3.84, 1.42, 0.62, 'Receipt', 'scan · seal', RED)
    detail_node(slide, 10.99, 3.84, 1.42, 0.62, 'Testing', 'assay · physical tests', RED)
    detail_node(slide, 10.99, 4.72, 1.42, 0.62, 'Result', 'reviewed status', RED)
    arrow(slide, 10.88, 3.64, 10.88, 3.84, RED, 1.0)
    arrow(slide, 10.78, 4.15, 10.99, 4.15, RED, 1.0)
    arrow(slide, 11.70, 4.46, 11.70, 4.72, RED, 1.0)
    arrow(slide, 3.97, 5.86, 5.14, 4.86, BLUE, 1.2)
    arrow(slide, 8.19, 5.67, 9.36, 4.15, RED, 1.2)
    arrow(slide, 11.70, 5.34, 8.19, 3.28, RED, 1.0, MSO_LINE_DASH_STYLE.DASH)
    footer(slide, 'Backup detail. Use only for questions.')
    return slide


def slide_qc_backup(prs):
    slide = add_slide(prs)
    meta(slide, 12, 'Backup', 'QC release testing')
    title(slide, 'Backup: QC release testing.', 24)
    textbox(slide, 0.62, 1.12, 11.8, 0.18, 'Specification per ICH Q6A, methods per Ph. Eur. The tests QC must run, and the standards behind them.', 8.5, False, SECONDARY)
    textbox(slide, 0.62, 1.43, 5.8, 0.18, 'Required for release of an immediate-release tablet', 8.8, True, BLUE)
    release_rows = [
        ('Test', 'Ph. Eur.', 'Why it stays in the laboratory'),
        ('Description', 'visual', 'Appearance of the finished tablet'),
        ('Identification', '2.2.29 or 2.2.24', 'Confirms the active in the unit'),
        ('Assay', '2.2.29', 'Content against the label claim'),
        ('Related substances', '2.2.29, ICH Q3B', 'Degradation products at trace level'),
        ('Uniformity of dosage units', '2.9.40', 'Content uniformity below 25 mg or 25 %'),
        ('Dissolution', '2.9.3', 'Disintegration 2.9.1 only where justified'),
        ('Water content', '2.5.12', 'Where the form or the stability needs it'),
        ('Microbial limits', '2.6.12, 2.6.13, 5.1.4', 'Unless justified and omitted'),
    ]
    shp = slide.shapes.add_table(len(release_rows), 3, I(0.62), I(1.68), I(5.95), I(3.05))
    tab = shp.table
    tab.columns[0].width = I(1.95); tab.columns[1].width = I(1.35); tab.columns[2].width = I(2.65)
    for ri,row in enumerate(release_rows):
        tab.rows[ri].height = I(0.30)
        for ci,val in enumerate(row):
            set_cell(tab.cell(ri,ci), val, 6.5 if ri else 6.8, ri==0 or ci==0, NAVY if ri==0 or ci==0 else TEXT, LIGHT if ri==0 else (PALE if ri%2==0 else WHITE))
    textbox(slide, 6.78, 1.43, 5.8, 0.18, 'Measured in line instead', 8.8, True, BLUE)
    inline_rows = [
        ('Step', 'In-line measurement'),
        ('Dispensing', 'Net weight, identity'),
        ('Granulation', 'Impeller torque'),
        ('Drying', 'Moisture by NIR'),
        ('Milling', 'Particle size'),
        ('Blending', 'Blend uniformity'),
        ('Compression', 'Compression force'),
        ('Coating', 'Coating thickness'),
        ('Packaging', 'Seal and code check'),
    ]
    shp = slide.shapes.add_table(len(inline_rows), 2, I(6.78), I(1.68), I(5.95), I(3.05))
    tab = shp.table
    tab.columns[0].width = I(2.30); tab.columns[1].width = I(3.65)
    for ri,row in enumerate(inline_rows):
        tab.rows[ri].height = I(0.30)
        for ci,val in enumerate(row):
            set_cell(tab.cell(ri,ci), val, 6.7 if ri else 7.0, ri==0 or ci==0, NAVY if ri==0 or ci==0 else TEXT, LIGHT if ri==0 else (PALE if ri%2==0 else WHITE))
    textbox(slide, 0.62, 4.84, 5.95, 0.28, 'Hardness 2.9.8, friability 2.9.7 and individual tablet weight are in-process controls, not part of the specification.', 6.7, False, SECONDARY)
    textbox(slide, 6.78, 4.84, 5.95, 0.28, 'Time sensitivity decides where a measurement belongs. Release tests can afford hours.', 6.7, False, SECONDARY)
    box(slide, 0.62, 5.36, 5.95, 1.25, LIGHT, LINE, True, 0.8)
    textbox(slide, 0.84, 5.52, 2.5, 0.18, 'Standards that carry this', 8.8, True, NAVY)
    textbox(slide, 0.84, 5.78, 5.45, 0.58, 'ISA-95 / IEC 62264 places every box on a level. OPC UA carries equipment and PAT data. OPC UA LADS covers analytical devices. SiLA 2 covers instrument services. VDA 5050 covers the fleet.', 6.8, False, TEXT)
    box(slide, 6.78, 5.36, 5.95, 1.25, PRIMARY, PRIMARY, True, 0)
    textbox(slide, 7.00, 5.52, 3.4, 0.18, 'The connection that is still missing', 8.8, True, WHITE)
    textbox(slide, 7.00, 5.78, 5.45, 0.58, 'VDA 5050 ends at the vehicle, OPC UA at the equipment, LADS and SiLA 2 at the instrument, ISA-95 at the MES. None transfers custody of a batch between warehouse, manufacturing and the laboratory.', 6.8, False, 'E5F7FB')
    return slide


def slide_case_study(prs):
    try:
        from case_study_slide import add_case_study_slide
        return add_case_study_slide(prs)
    except Exception as exc:
        slide = add_slide(prs)
        meta(slide, 3, 'Case study', 'GMP manufacturing, oral solid dose')
        title(slide, 'Case study module missing.')
        textbox(slide, 0.62, 1.6, 10, 0.4, f'case_study_slide.py import failed: {exc}', 12, False, RED)
        return slide


def build(output=OUT):
    prs = blank_prs()
    slide_title(prs)
    slide_what_is_one(prs)
    slide_case_study(prs)
    slide_real_equipment(prs)
    slide_simple_architecture(prs)
    slide_workflow(prs)
    slide_responsibilities(prs)
    slide_people(prs)
    slide_recommendations(prs)
    slide_thankyou(prs)
    slide_detailed_architecture(prs)
    slide_qc_backup(prs)
    prs.save(output)
    return output


if __name__ == '__main__':
    out = build()
    prs = Presentation(out)
    print('written', out, 'slides', len(prs.slides), 'bytes', Path(out).stat().st_size)
    for i, sl in enumerate(prs.slides, 1):
        texts = []
        pics = 0
        for sh in sl.shapes:
            if sh.shape_type == 13:
                pics += 1
            if hasattr(sh, 'text') and sh.text.strip():
                texts.append(' '.join(sh.text.split()))
        print(i, 'shapes', len(sl.shapes), 'pictures', pics, '|', ' / '.join(texts[:3])[:120])
