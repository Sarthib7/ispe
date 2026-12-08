import json, random
from pathlib import Path

random.seed(202)
elements=[]
seq=0


def nid(prefix):
    global seq
    seq += 1
    return f'{prefix}-{seq}'


def base(t,x,y,w,h,stroke='#1e1e1e',fill='transparent',sw=1,ss='solid',rough=1,opacity=100):
    return {
        'id':nid(t),'type':t,'x':x,'y':y,'width':w,'height':h,'angle':0,
        'strokeColor':stroke,'backgroundColor':fill,'fillStyle':'hachure' if fill != 'transparent' else 'solid',
        'strokeWidth':sw,'strokeStyle':ss,'roughness':rough,'opacity':opacity,
        'groupIds':[],'frameId':None,'roundness':{'type':3} if t in ('rectangle','diamond') else None,
        'seed':random.randint(1,2**31-1),'version':1,'versionNonce':random.randint(1,2**31-1),
        'isDeleted':False,'boundElements':None,'updated':1,'link':None,'locked':False,
    }


def rect(x,y,w,h,fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',rough=1,opacity=100):
    e=base('rectangle',x,y,w,h,stroke,fill,sw,ss,rough,opacity)
    elements.append(e)
    return e


def ellipse(x,y,w,h,fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',rough=1,opacity=100):
    e=base('ellipse',x,y,w,h,stroke,fill,sw,ss,rough,opacity)
    e['roundness']=None
    elements.append(e)
    return e


def text(x,y,w,h,value,size=14,color='#1e1e1e',align='left',valign='top',font=2):
    e=base('text',x,y,w,h,color,'transparent',1,'solid',0)
    e.update({
        'text':value,'fontSize':size,'fontFamily':font,'textAlign':align,
        'verticalAlign':valign,'containerId':None,'originalText':value,
        'autoResize':False,'lineHeight':1.25,'baseFontSize':None,
    })
    elements.append(e)
    return e


def linear(points,t='line',color='#1e1e1e',sw=1.5,ss='solid',end=None,start=None,rough=1,opacity=100):
    xs=[p[0] for p in points]; ys=[p[1] for p in points]
    x0=min(xs); y0=min(ys)
    local=[[round(x-x0,2),round(y-y0,2)] for x,y in points]
    e=base(t,x0,y0,max(xs)-x0,max(ys)-y0,color,'transparent',sw,ss,rough,opacity)
    e.update({'points':local,'startBinding':None,'endBinding':None,'startArrowhead':start,'endArrowhead':end})
    if t == 'arrow': e['elbowed']=False
    else: e['polygon']=False
    elements.append(e)
    return e


def arrow(points,color='#1e1e1e',sw=2,ss='solid',rough=1,opacity=100):
    return linear(points,'arrow',color,sw,ss,'arrow',None,rough,opacity)


def line(points,color='#1e1e1e',sw=1.2,ss='solid',rough=1,opacity=100):
    return linear(points,'line',color,sw,ss,None,None,rough,opacity)

INK='#1e1e1e'; MUTED='#495057'
BLUE='#1971c2'; BLUE_FILL='#e7f5ff'
GREEN='#2f9e44'; GREEN_FILL='#ebfbee'
QC='#c2255c'; QC_FILL='#fff0f6'
PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'
ORANGE='#e8590c'; ORANGE_FILL='#fff4e6'
YELLOW='#f08c00'; YELLOW_FILL='#fff9db'
GREY_FILL='#f1f3f5'; GREY='#868e96'


def solid_rect(x,y,w,h,fill,stroke,sw=1.5,ss='solid',rough=0.7,opacity=100):
    e=rect(x,y,w,h,fill,stroke,sw,ss,rough,opacity)
    e['fillStyle']='solid'
    return e


def number_badge(n,x,y):
    e=ellipse(x-15,y-15,30,30,INK,INK,1,'solid',0)
    e['fillStyle']='solid'
    text(x-10,y-8,20,18,str(n),12,'#ffffff','center','middle')


def stage(n,x,y,w,h,title,body,stroke,fill,title_size=15,body_size=11,sw=1.8):
    solid_rect(x,y,w,h,fill,stroke,sw,'solid',0.7)
    number_badge(n,x+4,y+4)
    title_lines=title.count('\n')+1
    title_h=30 if title_lines==1 else 46
    text(x+12,y+13,w-24,title_h,title,title_size,stroke,'center','middle')
    text(x+12,y+22+title_h,w-24,h-title_h-34,body,body_size,MUTED,'center','top')


def arrow_note(x,y,w,label,color=MUTED):
    text(x,y,w,32,label,10.5,color,'center','top')


def card(x,y,w,h,title,body,stroke,fill):
    solid_rect(x,y,w,h,fill,stroke,1.7,'solid',0.7)
    text(x+18,y+14,w-36,24,title,14.5,stroke,'left','middle')
    text(x+18,y+47,w-36,h-58,body,12,INK,'left','top')


# Title and legend
text(40,18,850,38,'One connected end-to-end batch flow',27,INK,'left','middle')
text(40,57,980,24,'Warehouse to manufacturing, sample to QC, and result back to release. One batch identifier connects every step.',14.5,MUTED,'left','middle')
line([(1190,43),(1230,43)],BLUE,3)
text(1238,34,130,18,'physical handover',11,MUTED,'left','middle')
line([(1390,43),(1430,43)],PURPLE,3,'dashed')
text(1438,34,125,18,'result or decision',11,MUTED,'left','middle')

# Main numbered flow, top row left to right
stage(1,50,190,210,160,'WAREHOUSE','released lot\nquantity checked\nWMS pick confirmed',BLUE,'#ffffff',16,12.4)
stage(2,330,190,220,160,'MATERIAL AIRLOCK','scan identity\ninterlock controlled\nsealed tote',ORANGE,YELLOW_FILL,14.5,12.4)
line([(348,218),(348,332)],ORANGE,2)
line([(532,218),(532,332)],ORANGE,2)

# Manufacturing batch process
solid_rect(620,150,530,240,GREEN_FILL,GREEN,2,'solid',0.7)
number_badge(3,624,154)
text(645,164,480,30,'MANUFACTURING BATCH PROCESS',17.5,GREEN,'center','middle')
text(650,200,470,22,'MES recipe + electronic batch record',12.5,MUTED,'center','middle')

chip_y=238
chip_w=95
chip_gap=14
chip_x=680
chips=['Dispense','Granulate','Compress','Pack']
for i,label in enumerate(chips):
    x=chip_x+i*(chip_w+chip_gap)
    solid_rect(x,chip_y,chip_w,40,'#ffffff',GREEN,1.1,'solid',0.5)
    text(x+5,chip_y+8,chip_w-10,24,label,10.5,GREEN,'center','middle')
    if i < len(chips)-1:
        arrow([(x+chip_w+2,chip_y+20),(x+chip_w+chip_gap-2,chip_y+20)],GREEN,1.5)

text(660,296,450,24,'IPC sample created, sealed, and linked to the batch ID',12,QC,'center','middle')
text(660,342,450,22,'process evidence stays in the batch record',11,MUTED,'center','middle')

# Top row arrows and proof labels
arrow([(260,270),(330,270)],BLUE,3)
arrow_note(258,282,74,'scan lot\n+ quantity',BLUE)
arrow([(550,270),(620,270)],BLUE,3)
arrow_note(548,282,74,'entry proof\nsealed tote',BLUE)

# Vertical transition from manufacturing into the sample airlock
arrow([(1095,390),(1095,520)],BLUE,3)
text(1112,438,100,36,'sealed sample\nscan + seal',10.5,BLUE,'left','top')

# Main numbered flow, bottom row right to left
stage(4,1010,520,170,180,'SAMPLE\nAIRLOCK','scan ID + seal\ninterlock controlled',ORANGE,YELLOW_FILL,14,11.4)
line([(1024,555),(1024,680)],ORANGE,2)
line([(1164,555),(1164,680)],ORANGE,2)
stage(5,690,520,250,180,'SAMPLE / QC','sealed sample receipt\naccept or reject\nLIMS test + review',QC,QC_FILL,16,12.4)
stage(6,390,520,230,180,'RESULT RETURN','reviewed QC status\nreturns to MES\nevidence linked to batch',PURPLE,PURPLE_FILL,15.5,12.4)
stage(7,50,520,270,180,'BATCH / PRODUCT\nREADY','MES review complete\nQA disposition\nproduct ready for next step',GREEN,'#e6fcf5',16,12.4,2.2)

# Bottom row arrows and proof labels
arrow([(1010,610),(940,610)],BLUE,3)
arrow_note(942,622,66,'custody\nproof',BLUE)
arrow([(690,610),(620,610)],PURPLE,3,'dashed')
arrow_note(622,622,66,'signed\nresult',PURPLE)
arrow([(390,610),(320,610)],PURPLE,3,'dashed')
arrow_note(322,622,66,'release\ndecision',PURPLE)

# Authority and logistics cards
card(1200,150,360,135,'MES IS THE GMP AUTHORITY','recipe and batch record\nmaterial use and process evidence\nQC result use and batch decision',PURPLE,PURPLE_FILL)
card(1200,305,360,130,'ORCHESTRATOR HANDLES LOGISTICS','transport tasks, priority, routing\nscan events and handover proof\nno GMP batch decisions',BLUE,BLUE_FILL)

# Light exception note
solid_rect(1200,455,360,50,ORANGE_FILL,ORANGE,1.3,'solid',0.7)
text(1216,462,328,34,'Exception: scan, seal, or status mismatch\nstop handover -> escalate to MES / QA',11.2,INK,'left','middle')

# Proof summary strip
solid_rect(50,760,1470,88,GREY_FILL,'#adb5bd',1.2,'solid',0.7)
text(72,774,250,22,'PROOF AT EACH HANDOVER',13.5,INK,'left','middle')
text(350,772,1135,58,'Each handover records identity, seal state, time, location, and owner. The batch ID links material use, process evidence, sample custody, QC result, and release.',13,MUTED,'left','middle')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'tablet-simple-e2e.excalidraw'
p.write_text(json.dumps(scene,indent=2))
scene_js=OUT/'scene-simple-e2e.js'
scene_js.write_text('window.SCENE = '+json.dumps(scene,indent=2)+';\n')
print('elements',len(elements),'bytes',p.stat().st_size)
print('scene_js',scene_js.stat().st_size)
