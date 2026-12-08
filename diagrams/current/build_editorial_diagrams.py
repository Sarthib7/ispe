"""Editorial diagram generator following the diagram-design style guide.
Monochrome ink/paper, one accent maximum, hairline rules, Geist typography."""
from pathlib import Path

INK='#1a1a1a'; MUTED='#4f5d75'; SOFT='#6b7280'; PAPER='#f5f5f5'; PAPER2='#ececec'
RULE='rgba(26,26,26,0.14)'; ACCENT='#bf4520'; ACCENT_TINT='rgba(191,69,32,0.07)'
WHITE='#ffffff'
SANS="Geist,system-ui,sans-serif"; MONO="'Geist Mono',ui-monospace,monospace"

def esc(t):
    return t.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

class SVG:
    def __init__(s,w,h):
        s.w=w; s.h=h; s.parts=[]
    def rect(s,x,y,w,h,fill=WHITE,stroke=INK,sw=1,rx=6,dash=None,opacity=1):
        d=f' stroke-dasharray="{dash}"' if dash else ''
        s.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d} opacity="{opacity}"/>')
    def text(s,x,y,t,size=12,fill=INK,weight=400,family=None,anchor='start',spacing=None,style=''):
        fam=family or SANS
        sp=f' letter-spacing="{spacing}"' if spacing else ''
        st=f' font-style="{style}"' if style else ''
        s.parts.append(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}"{sp}{st}>{esc(t)}</text>')
    def lines_text(s,x,y,lines,size=10,fill=MUTED,family=None,anchor='start',lh=1.5,weight=400):
        for i,ln in enumerate(lines):
            s.text(x,y+i*size*lh,ln,size,fill,weight,family,anchor)
    def arrow(s,x1,y1,x2,y2,color=MUTED,sw=1.4,dash=None,mid=None):
        d=f' stroke-dasharray="{dash}"' if dash else ''
        if mid:
            pts=f'{x1},{y1} {mid[0]},{mid[1]} {x2},{y2}'
            s.parts.append(f'<polyline points="{pts}" fill="none" stroke="{color}" stroke-width="{sw}"{d} marker-end="url(#ah)"/>')
        else:
            s.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"{d} marker-end="url(#ah)"/>')
    def line(s,x1,y1,x2,y2,color=RULE,sw=1,dash=None):
        d=f' stroke-dasharray="{dash}"' if dash else ''
        s.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}"{d}/>')
    def eyebrow(s,x,y,t,color=SOFT):
        s.text(x,y,t.upper(),8,color,500,MONO,spacing='0.18em')
    def alabel(s,x,y,t,color=MUTED,anchor='middle'):
        s.text(x,y,t,8.5,color,400,MONO,anchor,spacing='0.04em')
    def node(s,x,y,w,h,title,sub=None,accent=False,title_size=12.5):
        if accent:
            s.rect(x,y,w,h,ACCENT_TINT,ACCENT,1.4,7)
        else:
            s.rect(x,y,w,h,WHITE,INK,1,7)
        cy=y+22 if sub else y+h/2+4
        s.text(x+w/2,cy,title,title_size,ACCENT if accent else INK,600,SANS,'middle')
        if sub:
            if isinstance(sub,str): sub=[sub]
            s.lines_text(x+w/2,cy+15,sub,9.5,MUTED,MONO,'middle',lh=1.55)
    def render(s,defs_extra=''):
        defs=(f'<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
              f'<path d="M 0 1 L 9 5 L 0 9" fill="none" stroke="{MUTED}" stroke-width="1.4"/></marker>{defs_extra}</defs>')
        body=''.join(s.parts)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}">'
                f'{defs}<rect width="{s.w}" height="{s.h}" fill="{PAPER}"/>{body}</svg>')

# ---------------------------------------------------------------- system map
def system_map(focus=False):
    s=SVG(1600,768)
    s.eyebrow(48,40,'ONE · Operational Network for Execution')
    s.text(48,64,'One coordination layer. Three operating planes. MES remains the GMP authority.',12.5,MUTED)
    s.parts.append('<g transform="translate(0,-52)">')

    # ONE coordination strip
    s.rect(48,136,1504,118,PAPER2,INK,0.8,8)
    s.eyebrow(68,162,'ONE · coordination layer')
    boxes=[('ONE',['order intake + dashboard','workflow state + priority']),
           ('READINESS CHECKS',['material, equipment','quality status']),
           ('EVENT + EVIDENCE',['task state, scans, alarms','audit-trail context']),
           ('EXCEPTION VISIBILITY',['owner, reason, status','escalation + recovery'])]
    bx=68
    for t,sub in boxes:
        s.node(bx,172,346,66,t,sub)
        bx+=372
    s.text(68,246,'ONE coordinates visibility. It does not replace WMS, MES, or LIMS as the system of record.',9.5,SOFT,400,MONO)

    # planes
    py=290; ph=420
    # warehouse
    if focus: s.parts.append('<g opacity="0.22">')
    s.rect(48,py,400,ph,PAPER2,INK,0.8,8)
    s.eyebrow(68,py+26,'Warehouse plane')
    s.node(78,py+44,340,64,'WMS',['inventory, lot status','picking, warehouse record'])
    s.node(78,py+148,340,64,'Warehouse fleet manager',['movement mission','robot traffic + docking'])
    s.node(78,py+252,340,72,'Warehouse execution',['released stock, pick + stage','sealed tote handover'])
    s.arrow(248,py+108,248,py+148)
    s.arrow(248,py+212,248,py+252)
    s.lines_text(78,py+362,['System of record: WMS','Proof: lot scan, seal, location, handover'],9,SOFT,MONO,'start',1.7)
    if focus: s.parts.append('</g>')

    # manufacturing (accent plane border is ink; focal nodes use accent)
    s.rect(488,py,660,ph,WHITE,INK,1.2,8)
    s.eyebrow(508,py+26,'Manufacturing plane',INK)
    s.node(518,py+44,600,64,'MES · GMP authority',['recipe, material use, equipment suitability','batch execution, electronic batch record'])
    s.node(518,py+148,600,80,'Orchestrated manufacturing execution',['transport tasks + equipment tasks','scans, interlocks, routing, state proof','exceptions escalate to MES · no GMP decisions'],accent=True)
    s.node(518,py+272,150,68,'Material airlock',['sealed tote','interlock'],title_size=11)
    s.node(698,py+272,420,68,'Validated batch equipment',['dispense, granulate, blend, compress, coat','scales, torque, NIR, force, weight, hardness, vision'],title_size=11.5)
    s.arrow(818,py+108,818,py+148)
    s.alabel(830,py+133,'MES mission',anchor='start')
    s.arrow(818,py+228,818,py+272,dash='4 3')
    s.alabel(830,py+255,'orchestrated tasks',anchor='start')
    s.arrow(668,py+306,698,py+306)
    s.lines_text(518,py+368,['Boundary: MES decides recipe sequence and validated equipment use.','Orchestrated execution runs the work.'],9,SOFT,MONO,'start',1.7)

    # qc
    if focus: s.parts.append('<g opacity="0.22">')
    s.rect(1188,py,364,ph,PAPER2,INK,0.8,8)
    s.eyebrow(1208,py+26,'QC plane')
    s.node(1218,py+44,304,64,'LIMS',['sample receipt, testing','result review + status'])
    s.node(1218,py+148,304,64,'QC workflow',['receipt scan, test','review, result'])
    s.node(1218,py+252,304,72,'Quality result',['result status','OOS link if needed'])
    s.arrow(1370,py+108,1370,py+148)
    s.arrow(1370,py+212,1370,py+252)
    s.lines_text(1218,py+362,['System of record: LIMS','QC owns sample validity + result review'],9,SOFT,MONO,'start',1.7)
    if focus: s.parts.append('</g>')

    # cross-plane arrows, labeled, no numbers
    s.arrow(230,254,230,py+44,dash='4 3')
    s.alabel(242,py+16,'readiness + instruction',anchor='start')
    s.arrow(818,254,818,py+44,dash='4 3')
    s.alabel(830,py+16,'equipment readiness + order',anchor='start')
    s.arrow(248,py+288,248,py+330,color=MUTED)  # internal already; skip
    # material to airlock
    s.arrow(418,py+288,518,py+306,mid=(470,py+306),sw=1.6)
    s.alabel(462,py+272,'sealed material')
    # sample out
    s.node(1128,py+272,72,68,'Airlock',['sample'],title_size=10)
    s.arrow(1118,py+306,1128,py+306,sw=1.6)
    s.arrow(1200,py+306,1218,py+212,INK,1.5)
    # results up to ONE
    s.arrow(1532,py+252,1532,254,dash='4 3')
    s.alabel(1452,272,'quality result')
    s.arrow(1050,py+44,1050,254,dash='4 3')
    s.alabel(1062,py+34,'batch status + evidence',anchor='start')

    # boundary rule
    s.line(48,744,1552,744,RULE,1)
    s.text(48,770,'Boundary rule: MES owns GMP decisions and batch-critical records. ONE owns visibility. Orchestrated execution owns logistics and task coordination.',11,MUTED)
    s.text(48,792,'Humans analyze physical exceptions before automation resumes.',11,MUTED)
    s.parts.append('</g>')
    return s.render()

# ---------------------------------------------------------------- e2e flow
def e2e_flow():
    s=SVG(1600,720)
    s.eyebrow(48,40,'End-to-end workflow')
    s.text(48,64,'Material moves left to right. The reviewed result returns underneath. One batch identifier connects every step.',12.5,MUTED)
    s.parts.append('<g transform="translate(0,-40)">')
    # legend
    s.line(1230,76,1266,76,MUTED,1.6)
    s.text(1274,80,'material or sample',9,MUTED,400,MONO)
    s.line(1390,76,1426,76,MUTED,1.6,'4 3')
    s.text(1434,80,'result or decision',9,MUTED,400,MONO)

    ROW=190; RH=190
    s.node(48,ROW,200,RH,'Warehouse',['released lot','quantity checked','WMS pick confirmed','sealed tote staged'],title_size=13)
    # airlock with door marks
    s.node(298,ROW,150,RH,'Material airlock',['scan identity','interlock controlled','sealed entry'],title_size=12)
    s.line(314,ROW+18,314,ROW+RH-18,INK,1.2)
    s.line(432,ROW+18,432,ROW+RH-18,INK,1.2)
    # manufacturing execution, accent focal
    MX=498; MW=580; MH=230
    s.rect(MX,ROW-20,MW,MH,ACCENT_TINT,ACCENT,1.5,8)
    s.text(MX+MW/2,ROW+8,'Manufacturing execution',14,ACCENT,600,SANS,'middle')
    s.text(MX+MW/2,ROW+28,'MES decides · orchestrated tasks execute · one layer',9.5,MUTED,400,MONO,'middle')
    chips=['Dispense','Granulate','Blend','Compress']
    cw=104; gap=18; cx=MX+55; cy=ROW+52
    for i,c in enumerate(chips):
        x=cx+i*(cw+gap)
        s.rect(x,cy,cw,36,WHITE,INK,1,5)
        s.text(x+cw/2,cy+23,c,10.5,INK,500,SANS,'middle')
        if i<3:
            s.arrow(x+cw+2,cy+18,x+cw+gap-2,cy+18,INK,1.2)
    s.text(MX+MW/2,cy+62,'coat / inspect where the recipe requires it',9.5,MUTED,400,MONO,'middle')
    s.text(MX+MW/2,cy+92,'IPC sample created, sealed, and linked to the batch ID',10,INK,500,MONO,'middle')
    s.lines_text(MX+MW/2,cy+124,['equipment suitability, material use, and process evidence','stay in the MES electronic batch record'],9,MUTED,MONO,'middle',1.6)

    s.node(1128,ROW,150,RH,'Sample airlock',['scan ID + seal','interlock controlled'],title_size=12)
    s.line(1144,ROW+18,1144,ROW+RH-18,INK,1.2)
    s.line(1262,ROW+18,1262,ROW+RH-18,INK,1.2)
    s.node(1328,ROW,224,RH,'QC / LIMS',['sealed sample receipt','accept or reject','test and review','result status'],title_size=13)

    # forward arrows + labels
    s.arrow(248,ROW+95,298,ROW+95,INK,1.6)
    s.alabel(273,ROW+118,'tote')
    s.arrow(448,ROW+95,498,ROW+95,INK,1.6)
    s.alabel(473,ROW+118,'entry')
    s.arrow(1078,ROW+95,1128,ROW+95,INK,1.6)
    s.alabel(1103,ROW+115,'sample')
    s.arrow(1278,ROW+95,1328,ROW+95,INK,1.6)
    s.alabel(1303,ROW+115,'custody')

    # return path: one continuous dashed line into manufacturing bottom
    RET=556
    s.parts.append(f'<polyline points="1440,{ROW+RH} 1440,{RET} 920,{RET} 920,{ROW+MH-20+10}" fill="none" stroke="{MUTED}" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#ah)"/>')
    s.alabel(970,RET+22,'reviewed result returns to MES · evidence linked to the batch',anchor='start')
    # release
    s.rect(518,RET-40,280,72,INK,INK,1,7)
    s.text(518+140,RET-12,'Batch / product ready',12.5,PAPER,600,SANS,'middle')
    s.text(518+140,RET+12,'MES review · QA disposition',9,'#bfc0c0',400,MONO,'middle')
    s.arrow(640,ROW+MH-20+2,640,RET-40,MUTED,1.4,'4 3')
    s.alabel(652,ROW+MH+34,'batch disposition',anchor='start')

    # proof strip as plain text block, hairline above (deletion over boxes)
    s.line(48,660,1552,660,RULE,1)
    s.eyebrow(48,690,'Proof at each handover')
    s.text(320,690,'Identity, seal state, time, location, and owner. One batch ID links material use, process evidence, sample custody, QC result, and release.',11,MUTED)
    s.text(320,716,'Exception: a scan, seal, or status mismatch stops the handover and escalates to MES and QA.',11,INK)
    s.parts.append('</g>')
    return s.render()


# ---------------------------------------------------------------- manufacturing zoom
def manufacturing_zoom():
    s=SVG(1600,720)
    s.eyebrow(48,40,'Manufacturing plane · zoomed view')
    s.text(48,64,'Only manufacturing. MES decides. Orchestrated execution runs the work. Warehouse and QC connect at the edges.',12.5,MUTED)

    # Edge stubs: inputs and outputs at the plane boundary.
    s.arrow(48,560,120,560,INK,1.8)
    s.alabel(60,540,'sealed material',anchor='start')
    s.alabel(60,578,'from warehouse',anchor='start')

    # MES authority tier.
    s.node(280,110,1040,86,'MES · GMP authority',['recipe, material use, equipment suitability, batch execution','electronic batch record · exception decision · review by exception'],title_size=15)

    # Orchestrated execution tier, accent focal.
    s.rect(280,250,1040,142,ACCENT_TINT,ACCENT,1.5,8)
    s.text(800,280,'Orchestrated manufacturing execution',15,ACCENT,600,SANS,'middle')
    s.text(800,300,'one layer · transport tasks and equipment tasks · no GMP batch decisions',10,MUTED,400,MONO,'middle')
    # three compact task-type nodes inside
    tasks=[('Transport tasks',['airlock pickup, routing','fleet coordination']),
           ('Equipment tasks',['line start, state proof','interlock checks']),
           ('Scan + evidence',['identity, location, time','exception escalation'])]
    tx=340
    for t,sub in tasks:
        s.node(tx,316,300,66,t,sub,title_size=11)
        tx+=330

    # Physical tier: material airlock + validated equipment.
    s.node(120,500,220,120,'Material airlock',['sealed tote','scan identity','interlock control'],title_size=12.5)
    s.line(138,516,138,604,INK,1.2)
    s.line(322,516,322,604,INK,1.2)
    s.rect(420,500,900,120,WHITE,INK,1,7)
    s.text(870,528,'Validated batch equipment',13,INK,600,SANS,'middle')
    chips=['Dispense','Granulate','Blend','Compress','Coat / inspect']
    cw=138; gap=20; cx=480; cy=548
    for i,c in enumerate(chips):
        x=cx+i*(cw+gap)
        s.rect(x,cy,cw,34,PAPER,INK,0.9,5)
        s.text(x+cw/2,cy+22,c,10,INK,500,SANS,'middle')
        if i<4:
            s.arrow(x+cw+2,cy+17,x+cw+gap-2,cy+17,INK,1.1)
    s.text(870,604,'scales · torque · moisture / NIR · compression force · weight · hardness · vision',9.5,MUTED,400,MONO,'middle')

    # Sample out at right edge.
    s.arrow(1320,560,1552,560,INK,1.8)
    s.alabel(1430,540,'sealed sample')
    s.alabel(1430,578,'to QC airlock')

    # Vertical authority flow.
    s.arrow(800,196,800,250)
    s.alabel(812,228,'MES mission',anchor='start')
    s.arrow(800,392,800,500,dash='4 3')
    s.alabel(812,430,'orchestrated tasks',anchor='start')

    # Material airlock into equipment.
    s.arrow(340,560,420,560,INK,1.8)
    s.alabel(380,540,'entry proof')

    # Delivery scan back into execution.
    s.parts.append(f'<polyline points="230,500 230,321 280,321" fill="none" stroke="{MUTED}" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#ah)"/>')
    s.alabel(240,290,'delivery scan',anchor='start')

    # Boundary stubs to ONE at top.
    s.arrow(560,88,560,110,dash='4 3')
    s.alabel(560,82,'production order + equipment readiness from ONE')
    s.arrow(1040,110,1040,88,dash='4 3')
    s.alabel(1052,104,'batch status + evidence to ONE',anchor='start')

    # Bottom boundary note.
    s.line(48,668,1552,668,RULE,1)
    s.text(48,692,'Boundary: MES decides recipe sequence and validated equipment use. Orchestrated execution runs logistics and task coordination. Humans handle physical exceptions.',11,MUTED)
    return s.render()

out=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
(out/'system-editorial.svg').write_text(system_map())
(out/'system-focus-editorial.svg').write_text(manufacturing_zoom())
(out/'e2e-editorial.svg').write_text(e2e_flow())
print('written', (out/'system-editorial.svg').stat().st_size, (out/'e2e-editorial.svg').stat().st_size)
