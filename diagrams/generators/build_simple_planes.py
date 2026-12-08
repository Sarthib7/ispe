import json, random, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('bp','/Users/sarthiborkar/Desktop/ISPE/excalidraw/build_blueprint.py')
bp=importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
bp.elements=[]; bp.seq=0; random.seed(101)
rect=bp.rect; text=bp.text; arrow=bp.arrow; line=bp.line; label_box=bp.label_box; zone=bp.zone
INK='#1e1e1e'; MUTED='#495057'; BLUE='#1971c2'; BLUE_FILL='#e7f5ff'; GREEN='#2f9e44'; GREEN_FILL='#ebfbee'; QC='#c2255c'; QC_FILL='#fff0f6'; PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'; ORANGE='#e8590c'; ORANGE_FILL='#fff4e6'; YELLOW='#f08c00'; YELLOW_FILL='#fff9db'; GREY_FILL='#f1f3f5'; RED='#e03131'; RED_FILL='#ffe3e3'

# Title
text(40,20,900,42,'Three-plane tablet manufacturing operating model',28,INK,'left','middle')
text(40,61,1040,28,'Warehouse runs WMS. Manufacturing runs MES. QC runs LIMS. SAP and orchestration coordinate the work.',15,MUTED,'left','middle')

# Central coordination band
zone(40,100,1700,178,'CENTRAL COORDINATION',PURPLE_FILL,PURPLE)
label_box(80,145,330,92,'SAP / ERP','batch order context\nproduct and business priority\nnot the batch execution system','#ffffff',PURPLE,title_size=17,sub_size=11)
label_box(500,145,390,92,'SITE ORCHESTRATION','creates transport and sample tasks\nsets priority from shared rules\ntracks state and exceptions','#ffffff',PURPLE,title_size=17,sub_size=11)
label_box(980,145,330,92,'FLEET MANAGER','assigns robot missions\nroutes AMRs and monitors state\nuses VDA 5050','#ffffff',PURPLE,title_size=17,sub_size=11)
label_box(1400,145,290,92,'PROOF EVENTS','scans, door state, task state\nprocess events, alarms, audit trail','#ffffff',PURPLE,title_size=17,sub_size=11)
arrow([(410,191),(500,191)],PURPLE,2.5)
arrow([(890,191),(980,191)],PURPLE,2.5)
arrow([(1310,191),(1400,191)],PURPLE,2.5)
text(85,252,1500,18,'SAP does not execute the batch. Orchestration does not replace WMS, MES, or LIMS. Each system keeps its own responsibility.',11,MUTED)

# Planes
zone(40,315,460,620,'WAREHOUSE PLANE',BLUE_FILL,BLUE)
zone(530,315,760,620,'MANUFACTURING PLANE',GREEN_FILL,GREEN)
zone(1320,315,420,620,'QC PLANE',QC_FILL,QC)

# Warehouse plane content
label_box(80,365,380,76,'WMS','inventory status, picking, staging\nwarehouse handover proof','#ffffff',BLUE,title_size=17,sub_size=11)
label_box(80,495,170,86,'RELEASED STOCK','approved API\nand excipients','#ffffff',BLUE,title_size=14,sub_size=10)
label_box(290,495,170,86,'PICKING','right lot\nright quantity','#ffffff',BLUE,title_size=14,sub_size=10)
label_box(185,640,170,86,'STAGING','sealed tote\nready for transport','#ffffff',BLUE,title_size=14,sub_size=10)
arrow([(250,538),(290,538)],BLUE,2.5)
arrow([(375,581),(320,640)],BLUE,2.5)
text(82,770,360,60,'Warehouse output:\na verified material tote.\n\nWarehouse system of record:\nWMS.',13,MUTED)

# Manufacturing plane content
label_box(570,365,680,76,'MES','recipe, batch execution, material use\nprocess exceptions, electronic batch record, review by exception','#ffffff',GREEN,title_size=17,sub_size=11)
label_box(570,495,160,86,'AIRLOCK','scan, interlock\ncontrolled entry','#ffffff',ORANGE,title_size=14,sub_size=10)
label_box(770,495,160,86,'DISPENSING','verify lot\ncapture weight','#ffffff',GREEN,title_size=14,sub_size=10)
label_box(970,495,145,86,'GRANULATE / BLEND','process values\nand equipment state','#ffffff',GREEN,title_size=13,sub_size=10)
label_box(1135,495,115,86,'COMPRESS','press data\nIPC rejects','#ffffff',GREEN,title_size=14,sub_size=10)
label_box(770,655,160,86,'COAT / INSPECT','coating, vision\nmetal detection','#ffffff',GREEN,title_size=13,sub_size=10)
label_box(970,655,160,86,'IPC SAMPLE','sample ID\nseal and custody','#ffffff',QC,title_size=14,sub_size=10)
label_box(1145,760,105,72,'OUTPUT','bulk tablets\nor batch output','#ffffff',GREEN,title_size=13,sub_size=9)
arrow([(730,538),(770,538)],GREEN,2.5)
arrow([(930,538),(970,538)],GREEN,2.5)
arrow([(1115,538),(1135,538)],GREEN,2.5)
arrow([(1200,581),(1050,655)],GREEN,2.5)
arrow([(1200,581),(1195,760)],GREEN,2.5)
arrow([(930,698),(970,698)],QC,2.5,'dashed')
text(570,805,550,52,'Manufacturing output:\na controlled batch record plus physical product.\n\nManufacturing system of record:\nMES.',13,MUTED)

# QC plane content
label_box(1360,365,340,76,'LIMS','sample receipt, tests, results\nlaboratory review and status','#ffffff',QC,title_size=17,sub_size=11)
label_box(1360,495,150,86,'RECEIPT','scan, seal check\naccept or reject','#ffffff',QC,title_size=14,sub_size=10)
label_box(1550,495,150,86,'TESTING','assay, dissolution\nphysical tests','#ffffff',QC,title_size=14,sub_size=10)
label_box(1455,655,150,86,'REVIEW','approved result\nOOS or deviation link','#ffffff',QC,title_size=14,sub_size=10)
arrow([(1510,538),(1550,538)],QC,2.5)
arrow([(1625,581),(1535,655)],QC,2.5)
text(1362,790,330,55,'QC output:\na reviewed quality result.\n\nQC system of record:\nLIMS.',13,MUTED)

# Cross-plane flows
# Material flow from staging to airlock
arrow([(355,683),(650,581)],BLUE,4)
text(425,610,220,20,'4 · robot or courier delivery',12,BLUE,'left','middle')
# SAP / orchestration control arrows
arrow([(245,237),(245,365)],PURPLE,2,'dashed')
text(252,285,170,20,'1 · order and inventory context',11,PURPLE)
arrow([(700,237),(700,294),(850,294),(850,365)],PURPLE,2,'dashed')
text(714,278,230,18,'2 · batch context and material need',11,PURPLE)
arrow([(640,237),(640,307),(350,307),(350,365)],PURPLE,2,'dashed')
text(410,289,150,18,'3 · transport task',11,PURPLE)
# MES feedback to central

# Sample flow
arrow([(1130,698),(1435,581)],QC,4,'dashed')
text(1195,613,190,20,'6 · sample transfer',12,QC,'left','middle')
# QC result feedback to MES
arrow([(1530,365),(1530,237)],QC,2.5,'dashed')
text(1395,286,230,18,'7 · result status returns',11,QC)
# Fleet execution arrows


# Simple legend/footer
rect(40,955,1700,44,GREY_FILL,'#adb5bd',1,'solid')
text(58,965,1630,25,'Read it this way: WMS owns warehouse truth. MES owns manufacturing truth. LIMS owns QC truth. SAP and orchestration coordinate work between them.',12,MUTED,'left','middle')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':bp.elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'tablet-three-plane-system.excalidraw'; p.write_text(json.dumps(scene,indent=2))
print('elements',len(bp.elements),'bytes',p.stat().st_size)
