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
YELLOW_FILL='#fff9db'
GREY_FILL='#f1f3f5'


def solid_rect(x,y,w,h,fill,stroke,sw=1.5,ss='solid',rough=0.7,opacity=100):
    e=rect(x,y,w,h,fill,stroke,sw,ss,rough,opacity)
    e['fillStyle']='solid'
    return e


def stage(x,y,w,h,title,body,stroke,fill,title_size=15,body_size=11.5,sw=1.8):
    solid_rect(x,y,w,h,fill,stroke,sw,'solid',0.7)
    text(x+12,y+16,w-24,30,title,title_size,stroke,'center','middle')
    text(x+12,y+56,w-24,h-66,body,body_size,MUTED,'center','top')


def arrow_label(x,y,w,label,color=MUTED):
    text(x,y,w,30,label,10.5,color,'center','top')


# Title and legend
text(40,18,900,38,'One connected end-to-end batch flow',27,INK,'left','middle')
text(40,57,1000,24,'Material moves left to right. The reviewed result returns underneath. One batch identifier connects every step.',14.5,MUTED,'left','middle')
line([(1210,43),(1250,43)],BLUE,3)
text(1258,34,130,18,'material or sample',11,MUTED,'left','middle')
line([(1410,43),(1450,43)],PURPLE,3,'dashed')
text(1458,34,120,18,'result or decision',11,MUTED,'left','middle')

# Main row: warehouse to QC, left to right. No numbering. Direction is the arrow direction.
ROW=180; RH=210
stage(40,ROW,200,RH,'WAREHOUSE','released lot\nquantity checked\nWMS pick confirmed\nsealed tote staged',BLUE,'#ffffff',15.5,12)
stage(290,ROW,160,RH,'MATERIAL\nAIRLOCK','scan identity\ninterlock controlled\nsealed entry',ORANGE,YELLOW_FILL,14,11.5)
line([(306,ROW+24),(306,ROW+RH-24)],ORANGE,2)
line([(434,ROW+24),(434,ROW+RH-24)],ORANGE,2)

# Manufacturing execution: MES authority and orchestrated tasks in one box.
MX=500; MW=560; MH=250
solid_rect(MX,ROW-20,MW,MH,GREEN_FILL,GREEN,2,'solid',0.7)
text(MX+20,ROW-4,MW-40,30,'MANUFACTURING EXECUTION',17.5,GREEN,'center','middle')
text(MX+20,ROW+30,MW-40,20,'MES decides · orchestrated tasks execute · one layer',12,MUTED,'center','middle')

chip_y=ROW+66
chip_w=104
chip_gap=16
chip_x=MX+46
chips=['Dispense','Granulate','Blend','Compress']
for i,label in enumerate(chips):
    x=chip_x+i*(chip_w+chip_gap)
    solid_rect(x,chip_y,chip_w,38,'#ffffff',GREEN,1.1,'solid',0.5)
    text(x+5,chip_y+8,chip_w-10,22,label,10.5,GREEN,'center','middle')
    if i < len(chips)-1:
        arrow([(x+chip_w+2,chip_y+19),(x+chip_w+chip_gap-2,chip_y+19)],GREEN,1.5)

text(MX+30,chip_y+54,MW-60,22,'coat / inspect where the recipe requires it',11,MUTED,'center','middle')
text(MX+30,chip_y+88,MW-60,22,'IPC sample created, sealed, and linked to the batch ID',12,QC,'center','middle')
text(MX+30,chip_y+120,MW-60,40,'equipment suitability, material use, and process evidence\nstay in the MES electronic batch record',11,MUTED,'center','top')

stage(1110,ROW,150,RH,'SAMPLE\nAIRLOCK','scan ID + seal\ninterlock controlled',ORANGE,YELLOW_FILL,14,11.5)
line([(1126,ROW+24),(1126,ROW+RH-24)],ORANGE,2)
line([(1244,ROW+24),(1244,ROW+RH-24)],ORANGE,2)
stage(1310,ROW,250,RH,'QC / LIMS','sealed sample receipt\naccept or reject\ntest and review\nresult status',QC,QC_FILL,15.5,12)

# Forward arrows with proof labels.
arrow([(240,ROW+105),(290,ROW+105)],BLUE,3)
arrow_label(238,ROW+118,54,'sealed\ntote',BLUE)
arrow([(450,ROW+105),(500,ROW+105)],BLUE,3)
arrow_label(448,ROW+118,54,'entry\nproof',BLUE)
arrow([(1060,ROW+105),(1110,ROW+105)],BLUE,3)
arrow_label(1058,ROW+118,54,'sealed\nsample',BLUE)
arrow([(1260,ROW+105),(1310,ROW+105)],BLUE,3)
arrow_label(1258,ROW+118,54,'custody\nproof',BLUE)

# Result return: one continuous dashed path from QC back into manufacturing.
RET=540
arrow([(1435,ROW+RH),(1435,RET),(900,RET),(900,ROW+MH-20+8)],PURPLE,2.6,'dashed')
text(960,RET+12,460,20,'reviewed result returns to MES · evidence linked to the batch',11.5,PURPLE,'left','top')

# Release end state below manufacturing.
solid_rect(480,RET-42,280,74,'#111111','#111111',1.5,'solid',0.7)
text(492,RET-28,256,24,'BATCH / PRODUCT READY',13.5,'#ffffff','center','middle')
text(492,RET-2,256,18,'MES review · QA disposition',10.5,'#d4d4d4','center','middle')
arrow([(620,ROW+MH-20+2),(620,RET-42)],PURPLE,2,'dashed')
text(640,460,190,18,'batch disposition',10.5,PURPLE,'left','top')

# Proof summary strip
solid_rect(40,660,1520,110,GREY_FILL,'#adb5bd',1.2,'solid',0.7)
text(62,676,250,22,'PROOF AT EACH HANDOVER',13.5,INK,'left','middle')
text(340,674,1190,40,'Each handover records identity, seal state, time, location, and owner. One batch ID links material use, process evidence, sample custody, QC result, and release.',12.5,MUTED,'left','top')
text(340,724,1190,22,'Exception: a scan, seal, or status mismatch stops the handover and escalates to MES and QA.',12,INK,'left','top')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'tablet-simple-e2e.excalidraw'
p.write_text(json.dumps(scene,indent=2))
scene_js=OUT/'scene-simple-e2e.js'
scene_js.write_text('window.SCENE = '+json.dumps(scene,indent=2)+';\n')
print('elements',len(elements),'bytes',p.stat().st_size)
