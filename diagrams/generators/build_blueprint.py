import json
import random
from pathlib import Path

random.seed(42)
OUT = Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
elements = []
seq = 0

def nid(prefix):
    global seq
    seq += 1
    return f"{prefix}-{seq}"

def base(t, x, y, w, h, stroke='#1e1e1e', fill='transparent', sw=1, ss='solid', rough=1, opacity=100):
    return {
        'id': nid(t), 'type': t, 'x': x, 'y': y, 'width': w, 'height': h, 'angle': 0,
        'strokeColor': stroke, 'backgroundColor': fill, 'fillStyle': 'hachure' if fill != 'transparent' else 'solid',
        'strokeWidth': sw, 'strokeStyle': ss, 'roughness': rough, 'opacity': opacity,
        'groupIds': [], 'frameId': None, 'roundness': {'type': 3} if t in ('rectangle','diamond') else None,
        'seed': random.randint(1, 2**31-1), 'version': 1, 'versionNonce': random.randint(1, 2**31-1),
        'isDeleted': False, 'boundElements': None, 'updated': 1, 'link': None, 'locked': False,
    }

def rect(x,y,w,h,fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',rough=1,opacity=100):
    e=base('rectangle',x,y,w,h,stroke,fill,sw,ss,rough,opacity); elements.append(e); return e

def ellipse(x,y,w,h,fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',rough=1,opacity=100):
    e=base('ellipse',x,y,w,h,stroke,fill,sw,ss,rough,opacity); e['roundness']=None; elements.append(e); return e

def diamond(x,y,w,h,fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',rough=1):
    e=base('diamond',x,y,w,h,stroke,fill,sw,ss,rough); elements.append(e); return e

def text(x,y,w,h,value,size=14,color='#1e1e1e',align='left',valign='top',font=2,bold=False,auto=False):
    e=base('text',x,y,w,h,color,'transparent',1,'solid',0)
    e.update({
        'text': value, 'fontSize': size, 'fontFamily': font, 'textAlign': align,
        'verticalAlign': valign, 'containerId': None, 'originalText': value,
        'autoResize': auto, 'lineHeight': 1.25, 'baseFontSize': None,
    })
    elements.append(e)
    return e

def linear(points,t='line',color='#1e1e1e',sw=1.5,ss='solid',end=None,start=None,rough=1,opacity=100):
    xs=[p[0] for p in points]; ys=[p[1] for p in points]
    x0=min(xs); y0=min(ys)
    local=[[round(x-x0,2),round(y-y0,2)] for x,y in points]
    e=base(t,x0,y0,max(xs)-x0,max(ys)-y0,color,'transparent',sw,ss,rough,opacity)
    e.update({
        'points': local, 'startBinding': None, 'endBinding': None,
        'startArrowhead': start, 'endArrowhead': end,
    })
    if t == 'arrow': e['elbowed']=False
    else: e['polygon']=False
    elements.append(e)
    return e

def arrow(points,color='#1e1e1e',sw=2,ss='solid',rough=1,opacity=100):
    return linear(points,'arrow',color,sw,ss,'arrow',None,rough,opacity)

def line(points,color='#1e1e1e',sw=1.2,ss='solid',rough=1,opacity=100):
    return linear(points,'line',color,sw,ss,None,None,rough,opacity)

def label_box(x,y,w,h,title,subtitle='',fill='#ffffff',stroke='#1e1e1e',sw=1,ss='solid',title_size=15,sub_size=11):
    rect(x,y,w,h,fill,stroke,sw,ss)
    if subtitle:
        text(x+8,y+9,w-16,22,title,title_size,stroke,'center','middle')
        text(x+9,y+35,w-18,h-42,subtitle,sub_size,'#495057','center','top')
    else:
        text(x+8,y+8,w-16,h-16,title,title_size,stroke,'center','middle')

def zone(x,y,w,h,title,fill,stroke):
    rect(x,y,w,h,fill,stroke,1.5,'solid',1)
    text(x+14,y+10,w-28,24,title,16,stroke,'left','middle')

def door(x,y,h=70,color='#e8590c'):
    rect(x-2,y,4,h,color,color,1,'solid',0)

def sensor_marker(n,x,y):
    ellipse(x-13,y-13,26,26,'#ffd43b','#e67700',1.5,'solid',1)
    text(x-12,y-10,24,20,str(n),12,'#1e1e1e','center','middle')

def flow_pill(x,y,w,label,fill,stroke):
    rect(x,y,w,44,fill,stroke,1.2,'solid')
    text(x+5,y+6,w-10,32,label,12,stroke,'center','middle')

# Palette
INK='#1e1e1e'; MUTED='#495057'
BLUE='#1971c2'; BLUE_FILL='#e7f5ff'
GREEN='#2f9e44'; GREEN_FILL='#ebfbee'
QC='#c2255c'; QC_FILL='#fff0f6'
PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'
ORANGE='#e8590c'; ORANGE_FILL='#fff4e6'
YELLOW='#f08c00'; YELLOW_FILL='#fff9db'
GREY_FILL='#f1f3f5'; GREY='#868e96'
RED='#e03131'; RED_FILL='#ffe3e3'

# Title
text(40,20,880,42,'Small-molecule tablet manufacturing blueprint',28,INK,'left','middle')
text(40,61,1000,28,'Warehouse, controlled production, airlocks, robot tasks, sensors, QC, and system ownership',15,MUTED,'left','middle')

# Legend
rect(1080,14,680,74,'#ffffff','#adb5bd',1,'solid')
text(1094,22,110,18,'Route legend',12,INK,'left','middle')
line([(1098,52),(1138,52)],BLUE,3)
text(1146,44,82,18,'material',10,MUTED)
line([(1238,52),(1278,52)],GREEN,3,'dashed')
text(1286,44,76,18,'sample',10,MUTED)
line([(1372,52),(1412,52)],ORANGE,3,'dashed')
text(1420,44,94,18,'returns/output',10,MUTED)
line([(1525,52),(1565,52)],PURPLE,2,'dotted')
text(1573,44,92,18,'system control',10,MUTED)
ellipse(1100,70,14,14,'#ffd43b','#e67700',1,'solid')
text(1122,64,180,18,'numbered data extraction point',10,MUTED)
text(1320,64,270,18,'dashed zone boundary = controlled area',10,MUTED)

# Digital control layer
rect(40,100,1720,190,PURPLE_FILL,PURPLE,1.5,'solid')
text(58,110,350,22,'DIGITAL CONTROL AND PROOF LAYER',15,PURPLE,'left','middle')
text(450,110,980,20,'ISA-95 is the reference model. The operating design below is the blueprint.',11,MUTED,'left','middle')

sysboxes=[
    (70,'ERP','production plan\nbatch order\nsupply demand',175),
    (265,'WMS','inventory and lot status\nstorage location\npick and stage confirmation',190),
    (475,'MES','recipe and batch execution\nelectronic batch record\nreview by exception',205),
    (700,'ORCHESTRATOR','cross-domain work request\npriority and routing policy\nhandover state and exception owner',270),
    (990,'FLEET MANAGER','traffic control\nmission dispatch\nbattery, docking, doors, lifts',200),
    (1210,'LIMS / QMS','sample registration\ntest status and result\ndeviation and quality decision',210),
    (1440,'GxP SENSOR + EVENT LAYER','OPC UA process events\nalarms and audit trails\nscales, vision, environment, history',300),
]
for x,title,sub,w in sysboxes:
    label_box(x,142,w,96,title,sub,'#ffffff',PURPLE,1.2,'solid',14,10.5)
text(75,248,1620,22,'MES and WMS publish demand and availability → the orchestrator creates prioritized transport work → the fleet manager executes movement → sensors prove physical events.',11.5,PURPLE,'center','middle')
text(75,270,1620,20,'QC results return to MES batch review and QA disposition. MES, WMS, and LIMS remain the systems of record.',10.5,PURPLE,'center','middle')

# Physical zones
zone(70,335,430,520,'WAREHOUSE / CNC SIDE',BLUE_FILL,BLUE)
zone(520,335,790,520,'CONTROLLED TABLET MANUFACTURING AREA',GREEN_FILL,GREEN)
zone(1330,335,430,520,'QC LABORATORY / CONTROLLED AREA',QC_FILL,QC)

# Warehouse rooms
label_box(95,405,170,95,'QUARANTINE','hold lots\nstatus controlled by QA', '#ffffff', BLUE)
label_box(285,405,190,95,'RELEASED STORAGE','API and excipients\nlocation and batch status', '#ffffff', BLUE)
label_box(95,535,170,95,'PICKING','pick list\nlot and quantity scan', '#ffffff', BLUE)
label_box(285,535,190,95,'STAGING','sealed containers\nready for transport', '#ffffff', BLUE)
label_box(95,685,170,82,'FINISHED GOODS','packed tablets\nawait release or shipment', '#ffffff', BLUE)
label_box(285,685,190,82,'RETURNS / WASTE','rejected material\nempty containers\ncontrolled waste', '#ffffff', BLUE)
# simple racks
for xx in [110,145,180,215]:
    line([(xx,488),(xx,497)],BLUE,1)
for xx in [305,340,375,410,445]:
    line([(xx,488),(xx,497)],BLUE,1)

# Manufacturing rooms
label_box(550,405,120,105,'HVAC / UTILITIES','air handling\npressure cascade\ndust extraction', '#ffffff', GREEN)
label_box(690,405,145,105,'DISPENSING','weigh API + excipients\nscale, barcode, operator', '#ffffff', GREEN)
label_box(855,405,145,105,'GRANULATION','wet or dry granulation\nPLC and process sensors', '#ffffff', GREEN)
label_box(1020,405,135,105,'BLENDING','bin or blender\nuniformity controls', '#ffffff', GREEN)
label_box(1175,405,115,105,'COMPRESSION','tablet press\nIPC reject data', '#ffffff', GREEN)
label_box(1175,720,115,105,'COATING','coating drum\ntemperature and spray', '#ffffff', GREEN)
label_box(1000,720,150,105,'PACKAGING','blister or bottle\nvision and serialization', '#ffffff', GREEN)
label_box(760,720,140,105,'IPC STATION','weight, hardness\nthickness, sample seal', '#ffffff', GREEN)
label_box(550,720,130,105,'PAL / GOWNING','people entry\nbadge and interlock', YELLOW_FILL, YELLOW)
# corridor
rect(550,565,720,100,GREY_FILL,'#868e96',1,'solid')
text(825,637,280,22,'CONTROLLED CORRIDOR / AMR LANE',13,'#495057','center','middle')

# MAL and sample pass-through crossing boundaries
label_box(510,565,140,100,'MAL-1','inbound/outbound\nmaterial airlock',YELLOW_FILL,YELLOW,1.4,'solid',13,10.5)
door(515,575,78); door(642,575,78)
ellipse(575,600,18,18,'#ffffff',ORANGE,1.2)
text(575,622,70,18,'interlock',9,MUTED,'center','middle')
label_box(1290,565,140,100,'SAMPLE AIRLOCK','pass-through\ndouble-door control',YELLOW_FILL,YELLOW,1.4,'solid',12,10.5)
door(1295,575,78); door(1422,575,78)
ellipse(1355,600,18,18,'#ffffff',ORANGE,1.2)
text(1322,622,84,18,'interlock',9,MUTED,'center','middle')

# QC rooms
label_box(1450,405,250,90,'SAMPLE RECEIVING','scan, seal check, registration\nchain-of-custody confirmation', '#ffffff', QC)
label_box(1450,525,250,90,'ASSAY / HPLC','chemical test\ninstrument and result data', '#ffffff', QC)
label_box(1450,645,250,80,'DISSOLUTION','release-rate testing\ntime-critical method', '#ffffff', QC)
label_box(1450,750,250,75,'PHYSICAL TESTS','weight, hardness, thickness\nfriability, appearance', '#ffffff', QC)

# Material process flow between rooms
arrow([(475,585),(510,610),(650,620),(720,620),(720,510)],BLUE,3)
text(520,535,170,20,'released material enters control',10,BLUE,'center','middle')
arrow([(835,458),(855,458)],BLUE,2.5)
arrow([(1000,458),(1020,458)],BLUE,2.5)
arrow([(1155,458),(1175,458)],BLUE,2.5)
text(885,385,270,18,'dispense → granulate → blend → compress',10,BLUE,'center','middle')
arrow([(1232,510),(1232,720)],BLUE,2.5)
arrow([(1175,772),(1150,772)],BLUE,2.5)
text(1160,690,130,18,'compressed tablets',10,BLUE,'center','middle')
# finished goods return/output
arrow([(1000,800),(930,800),(930,650),(650,640),(510,640),(450,725),(265,725)],ORANGE,2.5,'dashed')
text(770,675,230,18,'finished goods, returns, and controlled waste',10,ORANGE,'center','middle')

# Sample flow
arrow([(1215,510),(1215,545),(830,545),(830,720)],GREEN,2.5,'dashed')
text(980,520,190,18,'IPC sample collection',10,GREEN,'center','middle')
arrow([(900,775),(980,690),(1290,625),(1440,625),(1440,450),(1450,450)],GREEN,3,'dashed')
text(1120,610,180,18,'sealed sample to QC',10,GREEN,'center','middle')

# People flow
arrow([(610,720),(610,665)],PURPLE,2,'dotted')
text(622,690,110,18,'trained operators only',9,PURPLE,'left','middle')

# System control arrows down into physical areas
arrow([(360,238),(360,405)],PURPLE,1.8,'dotted')
text(370,300,130,18,'inventory + pick task',9,PURPLE)
arrow([(575,238),(760,405)],PURPLE,1.8,'dotted')
text(605,300,150,18,'recipe + batch order',9,PURPLE)
arrow([(835,238),(620,565)],PURPLE,1.8,'dotted')
text(675,330,160,18,'transport demand + priority',9,PURPLE)
arrow([(1090,238),(1000,565)],PURPLE,1.8,'dotted')
text(1050,330,150,18,'mission dispatch',9,PURPLE)
arrow([(1315,238),(1575,405)],PURPLE,1.8,'dotted')
text(1390,300,150,18,'sample + result status',9,PURPLE)

# Data extraction markers
sensor_marker(1,190,620)   # warehouse scan
sensor_marker(2,580,548)   # MAL
sensor_marker(3,765,500)   # dispensing
sensor_marker(4,925,500)   # granulation
sensor_marker(5,1230,500)  # compression
sensor_marker(6,1085,715)  # packaging
sensor_marker(7,825,715)   # IPC
sensor_marker(8,1360,548)  # sample airlock
sensor_marker(9,1575,500)  # QC receipt
sensor_marker(10,1040,650) # AMR/fleet
sensor_marker(11,610,500)  # HVAC pressure/environment

# AMR icon in corridor
rect(975,615,72,28,'#ffffff',BLUE,1.5)
rect(990,605,42,12,'#ffffff',BLUE,1.2)
ellipse(988,644,14,14,'#dee2e6',INK,1)
ellipse(1022,644,14,14,'#dee2e6',INK,1)
text(981,620,60,16,'AMR',11,BLUE,'center','middle')

# Task lifecycle panel
rect(40,890,810,300,'#ffffff','#adb5bd',1.5,'solid')
text(60,905,360,26,'TRANSPORT TASK LIFECYCLE',16,INK,'left','middle')
text(430,910,380,20,'The orchestrator owns the task state. The fleet manager owns robot execution.',10.5,MUTED)
steps=[('requested',95),('scheduled',210),('picked up',325),('in transit',440),('delivered',555),('confirmed',670)]
for label,x in steps:
    flow_pill(x,960,100,label,BLUE_FILL,BLUE)
for x in [197,312,427,542,657]:
    arrow([(x,982),(x+13,982)],BLUE,1.8)
# exceptions
text(70,1030,260,20,'Exception branch',13,RED,'left','middle')
flow_pill(95,1060,190,'mismatch / timeout / door fault',RED_FILL,RED)
arrow([(285,1082),(325,1082)],RED,1.8)
flow_pill(325,1060,145,'owner assigned',ORANGE_FILL,ORANGE)
arrow([(470,1082),(510,1082)],RED,1.8)
flow_pill(510,1060,165,'correct / replan / reject',ORANGE_FILL,ORANGE)
arrow([(675,1082),(715,1082)],RED,1.8)
flow_pill(715,1060,105,'deviation decision',RED_FILL,RED)
text(70,1125,730,48,'Examples: wrong lot reaches dispensing. MAL door does not release.\nSample transport time is about to be exceeded. AMR battery or traffic blocks the route.\nEach event already has an owner, a timestamp, and the affected batch or sample.',11,MUTED,'left','top')

# Airlock detail panel
rect(870,890,890,300,'#ffffff','#adb5bd',1.5,'solid')
text(890,905,360,26,'AIRLOCK OPERATING DETAIL',16,INK,'left','middle')
text(1220,910,480,20,'Do not treat the airlock as a door. Treat it as a controlled transfer process.',10.5,MUTED)
# mini airlock drawing
rect(910,965,170,135,GREY_FILL,'#868e96',1)
text(920,975,145,18,'outer corridor / AMR',10,MUTED,'center','middle')
rect(1080,965,210,135,YELLOW_FILL,YELLOW,1.5)
text(1092,975,185,18,'MAL chamber',11,YELLOW,'center','middle')
rect(1290,965,170,135,GREEN_FILL,GREEN,1)
text(1300,975,145,18,'controlled corridor',10,GREEN,'center','middle')
door(1080,970,120); door(1288,970,120)
# robot/cart inside approach
rect(980,1025,66,28,'#ffffff',BLUE,1.5)
ellipse(992,1055,13,13,'#dee2e6',INK,1)
ellipse(1022,1055,13,13,'#dee2e6',INK,1)
text(981,1029,62,16,'cart',10,BLUE,'center','middle')
arrow([(1050,1038),(1080,1038)],BLUE,2)
# chamber symbols
ellipse(1150,1010,28,28,'#ffffff',ORANGE,1.2)
text(1136,1042,58,16,'scan',9,MUTED,'center','middle')
ellipse(1212,1010,28,28,'#ffffff',ORANGE,1.2)
text(1193,1042,68,16,'dwell timer',9,MUTED,'center','middle')
# airlock steps
text(1490,960,240,170,'1. Scan identity and task.\n2. Open only the outer door.\n3. Close and lock the outer door.\n4. Transfer, wipe, disinfect, or dwell as required.\n5. Open only the inner door.\n6. Confirm the receiving cart or operator.\n7. Write the custody event.',11,INK,'left','top')
text(900,1125,820,48,'Sensor events: outer door contact, inner door contact, interlock state, pressure difference,\nRFID or barcode scan, AMR position, cart presence, dwell start, dwell completion, and alarm.\nManual override always needs a reason and an owner.',11,MUTED,'left','top')

# Data point key panel
rect(40,1210,1720,190,'#ffffff','#adb5bd',1.5,'solid')
text(60,1225,300,24,'DATA EXTRACTION POINT KEY',15,INK,'left','middle')
key_items=[
'1 warehouse pick: material, lot, quantity, location, picker',
'2 MAL-1: identity, door cycle, transfer time, custody state',
'3 dispensing: scale weight, container, operator, recipe target',
'4 granulation: batch state, time, temperature, torque, alarms',
'5 compression: press speed, weight, hardness, rejects, sample trigger',
'6 packaging: vision result, serialization, count, reject, line state',
'7 IPC: sample ID, seal, test type, creation time, priority',
'8 sample airlock: custody transfer, dwell, door and seal status',
'9 QC receiving: sample receipt, condition, test start, result status',
'10 fleet: AMR ID, pose, battery, mission state, blocked reason',
'11 HVAC: room pressure, temperature, humidity, filter and alarm state',
]
for i,item in enumerate(key_items):
    col=i%2; row=i//2
    text(70+col*840,1258+row*23,810,20,item,10.5,MUTED,'left','middle')

scene={
    'type':'excalidraw','version':2,'source':'https://excalidraw.com',
    'elements':elements,
    'appState':{'viewBackgroundColor':'#ffffff','gridSize':None},
    'files':{},
}
json_text=json.dumps(scene,indent=2)
(OUT/'tablet-manufacturing-blueprint.excalidraw').write_text(json_text)
(OUT/'scene-blueprint.js').write_text('window.SCENE = '+json.dumps(scene)+';')
print('elements',len(elements),'bytes',len(json_text))
