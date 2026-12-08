import json, random, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('bp','/Users/sarthiborkar/Desktop/ISPE/excalidraw/build_blueprint.py')
bp=importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
bp.elements=[]; bp.seq=0; random.seed(431)
rect=bp.rect; text=bp.text; arrow=bp.arrow; line=bp.line; label_box=bp.label_box; zone=bp.zone; ellipse=bp.ellipse
INK='#1e1e1e'; MUTED='#495057'; BLUE='#1971c2'; BLUE_FILL='#e7f5ff'; GREEN='#2f9e44'; GREEN_FILL='#ebfbee'; QC='#c2255c'; QC_FILL='#fff0f6'; PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'; ORANGE='#e8590c'; ORANGE_FILL='#fff4e6'; GREY_FILL='#f1f3f5'; GREY='#868e96'; YELLOW_FILL='#fff9db'; YELLOW='#f08c00'

def num(n,x,y,color=PURPLE):
    ellipse(x-13,y-13,26,26,'#ffffff',color,1.5,'solid',1)
    text(x-12,y-10,24,20,str(n),12,color,'center','middle')

# Compact canvas: about 1600 x 800. Less vertical compression makes text readable in the slide.
text(40,18,850,38,'ONE · system authority map',27,INK,'left','middle')
text(40,57,1050,24,'One coordination layer. Three operating planes. MES remains the GMP authority.',15,MUTED,'left','middle')

# Architecture One coordination strip
zone(40,95,1560,130,'ONE · OPERATIONAL NETWORK FOR EXECUTION',PURPLE_FILL,PURPLE)
label_box(80,135,330,62,'ONE','order intake and dashboard\nworkflow state and priority','#ffffff',PURPLE,title_size=16,sub_size=10)
label_box(450,135,330,62,'READINESS CHECKS','material, equipment\nand quality status','#ffffff',PURPLE,title_size=15,sub_size=9.5)
label_box(820,135,350,62,'EVENT + EVIDENCE','task state, scans, alarms\naudit-trail context','#ffffff',PURPLE,title_size=15,sub_size=10)
label_box(1210,135,350,62,'EXCEPTION VISIBILITY','owner, reason code, status\nescalation and recovery','#ffffff',PURPLE,title_size=15,sub_size=10)
text(82,205,1450,17,'ONE coordinates visibility. It does not replace WMS, MES, or LIMS as the system of record.',10.5,MUTED)
num(1,60,126,PURPLE)

# Planes
zone(40,260,380,430,'WAREHOUSE PLANE',BLUE_FILL,BLUE)
zone(450,260,760,430,'MANUFACTURING PLANE',GREEN_FILL,GREEN)
zone(1310,260,290,430,'QC PLANE',QC_FILL,QC)

# Warehouse plane: system, execution edge, physical work.
label_box(80,315,300,68,'WMS','inventory, lot status\npicking and warehouse record','#ffffff',BLUE,title_size=17,sub_size=10)
label_box(80,430,300,68,'WAREHOUSE FLEET MANAGER','warehouse movement mission\nrobot traffic and docking','#ffffff',BLUE,title_size=14,sub_size=9.5)
label_box(80,545,300,82,'WAREHOUSE EXECUTION','released stock → pick + stage\nsealed tote handover','#ffffff',BLUE,title_size=14,sub_size=10)
arrow([(230,383),(230,430)],BLUE,2.4)
arrow([(230,498),(230,545)],BLUE,2.4)
text(82,650,300,34,'System of record: WMS\nProof: lot scan, seal, location, handover',11,MUTED)

# Manufacturing plane: authority first, logistics below, physical batch equipment last.
label_box(490,310,680,72,'MES · GMP AUTHORITY','recipe, material use, equipment suitability\nbatch execution, electronic batch record, exception decision','#ffffff',GREEN,title_size=18,sub_size=10)
label_box(490,430,300,86,'REAL-TIME ORCHESTRATOR','logistics and task execution\nescalates exceptions to MES\nno GMP batch decisions','#ffffff',GREEN,title_size=14,sub_size=9.5)
label_box(840,430,330,86,'MANUFACTURING EXECUTION','fleet tasks, equipment tasks\nscans, interlocks, state proof','#ffffff',GREEN,title_size=14,sub_size=9.5)
arrow([(830,382),(830,430)],GREEN,2.4)
arrow([(790,473),(840,473)],GREEN,2.4)
label_box(490,565,170,78,'MATERIAL AIRLOCK','sealed tote\ninterlock control','#ffffff',ORANGE,title_size=13,sub_size=9.5)
label_box(700,565,470,78,'VALIDATED BATCH EQUIPMENT','dispense → granulate → blend → compress → coat / inspect\nscales, torque, moisture or NIR, force, weight, hardness, vision','#ffffff',GREEN,title_size=14,sub_size=9.2)
arrow([(660,604),(700,604)],ORANGE,2.8)
arrow([(1005,516),(1005,565)],GREEN,2,'dashed')
text(492,660,675,24,'Boundary: MES decides recipe sequence and validated equipment use. The orchestrator runs logistics.',10.5,MUTED)

# Sample airlock between planes.
label_box(1218,565,82,78,'AIRLOCK','sealed sample','#ffffff',QC,title_size=9.5,sub_size=8.2)
arrow([(1170,604),(1218,604)],QC,2.8,'dashed')

# QC plane.
label_box(1340,315,220,68,'LIMS','sample receipt, testing\nresult review and status','#ffffff',QC,title_size=17,sub_size=10)
label_box(1340,430,220,88,'QC WORKFLOW','receipt scan → test\nreview → result','#ffffff',QC,title_size=14,sub_size=10)
label_box(1340,565,220,78,'QUALITY RESULT','result status\nOOS link if needed','#ffffff',QC,title_size=14,sub_size=10)
arrow([(1450,383),(1450,430)],QC,2.4)
arrow([(1450,518),(1450,565)],QC,2.4)
text(1342,650,220,34,'System of record: LIMS\nQC owns sample validity and result review',10.5,MUTED)

# Numbered cross-plane operating sequence.
# 2 material readiness and instruction
arrow([(230,225),(230,315)],PURPLE,2,'dashed')
num(2,230,260,PURPLE)
text(246,248,170,18,'check + instruct WMS',10.5,PURPLE)
# 3 equipment readiness and production request
arrow([(830,225),(830,310)],PURPLE,2,'dashed')
num(3,830,260,PURPLE)
text(846,248,250,18,'check equipment + release order',10.5,PURPLE)
# 4 warehouse movement to airlock
arrow([(380,586),(490,586)],BLUE,3.2)
num(4,428,548,BLUE)
# 5 delivery notification back to MES
arrow([(545,565),(470,565),(470,382)],PURPLE,2,'dashed')
num(5,470,505,PURPLE)
text(455,532,110,18,'delivery notice',9.5,PURPLE)
# 6 mission and task execution
arrow([(640,473),(640,540),(1005,540),(1005,565)],GREEN,2,'dashed')
num(6,640,535,GREEN)
text(655,520,220,18,'MES mission → orchestrator tasks',10.5,GREEN)
# 8 QC receipt and result
arrow([(1300,604),(1340,490)],QC,3,'dashed')
num(7,1260,548,QC)
arrow([(1500,315),(1500,225)],QC,2,'dashed')
num(8,1500,260,QC)
text(1375,244,105,18,'quality result',10.5,QC)
# 10 batch close status
arrow([(1080,310),(1080,225)],GREEN,2,'dashed')
num(9,1080,260,GREEN)
text(1096,244,170,18,'batch status + evidence',10.5,GREEN)

# Bottom rule strip
rect(40,715,1560,52,GREY_FILL,'#adb5bd',1,'solid')
text(60,727,1500,28,'Boundary rule: MES owns GMP decisions and batch-critical records. ONE owns visibility. The orchestrator owns logistics. Humans analyze physical exceptions before automation resumes.',12,MUTED,'left','middle')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':bp.elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'architecture-one-system.excalidraw'; p.write_text(json.dumps(scene,indent=2))
print('elements',len(bp.elements),'bytes',p.stat().st_size)
