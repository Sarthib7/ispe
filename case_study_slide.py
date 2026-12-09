from pathlib import Path
from pptx import Presentation
from pptx.util import Inches
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from build_editable_pptx import (
    add_slide, meta, title, box, textbox, write_in_shape, arrow, footer,
    NAVY, BLUE, CYAN, TEXT, SECONDARY, LINE, LIGHT, PRIMARY, WHITE, blank_prs
)


def add_case_study_slide(prs):
    slide = add_slide(prs)
    meta(slide, 3, 'Case study', 'GMP manufacturing, oral solid dose')
    title(slide, 'Case study: a GMP tablet.')

    box(slide, 0.62, 1.34, 12.1, 1.18, LIGHT, LINE, True, 0.8)
    textbox(slide, 0.92, 1.55, 11.4, 0.24, 'Our example: small-molecule drug product manufacturing', 13.5, True, NAVY)
    textbox(slide, 0.92, 1.91, 11.4, 0.34,
            'A tablet, the oral solid dosage form. Non-sterile, but not unregulated. Manufactured under GMP requirements for product quality, patient safety, and regulatory compliance.',
            9.8, False, TEXT)

    textbox(slide, 0.62, 2.86, 12.1, 0.24, 'Overview of the manufacturing process', 12.2, True, BLUE, PP_ALIGN.CENTER)

    steps = ['Dispensing', 'Granulation', 'Drying', 'Milling', 'Blending', 'Compression', 'Coating', 'Packaging']
    x0, gap, w, h, y = 0.62, 0.18, 1.36, 0.68, 3.35
    centers = []
    for i, step in enumerate(steps):
        x = x0 + i * (w + gap)
        sh = box(slide, x, y, w, h, WHITE, BLUE, True, 1.1)
        write_in_shape(sh, step, 9.7, True, BLUE, margin=0.02)
        centers.append((x, x + w, y + h / 2))
        if i:
            prev_right = x0 + (i - 1) * (w + gap) + w
            arrow(slide, prev_right + 0.025, y + h / 2, x - 0.025, y + h / 2, '72869B', 1.0)

    aspects = [
        ('Small molecule', 'small-molecule drug product'),
        ('Oral solid dosage form', 'tablet'),
        ('GMP-regulated manufacturing', 'quality, safety, compliance'),
    ]
    xs = [0.62, 4.73, 8.84]
    for x, (head, sub) in zip(xs, aspects):
        box(slide, x, 4.62, 3.87, 1.02, LIGHT, LINE, True, 0.8)
        textbox(slide, x + 0.18, 4.83, 3.51, 0.22, head, 11.2, True, NAVY, PP_ALIGN.CENTER)
        textbox(slide, x + 0.18, 5.15, 3.51, 0.18, sub, 8.4, False, SECONDARY, PP_ALIGN.CENTER)

    note = box(slide, 0.62, 6.02, 12.1, 0.58, PRIMARY, PRIMARY, True, 0)
    write_in_shape(note, 'ONE covers the handovers into and out of this process: material in, sample out, evidence returned.', 10.2, True, WHITE, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE, 0.1)
    return slide


if __name__ == '__main__':
    prs = blank_prs()
    add_case_study_slide(prs)
    prs.save('case-study-test.pptx')
    print('written case-study-test.pptx', Path('case-study-test.pptx').stat().st_size)
