import json, random, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('bp','/Users/sarthiborkar/Desktop/ISPE/excalidraw/build_blueprint.py')
bp=importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
bp.elements=[]; bp.seq=0; random.seed(431)
rect=bp.rect; text=bp.text; arrow=bp.arrow; label_box=bp.label_box; zone=bp.zone
INK='#1e1e1e'; MUTED='#495057'; BLUE='#1971c2'; BLUE_FILL='#e7f5ff'; GREEN='#2f9e44'; GREEN_FILL='#ebfbee'; QC='#c2255c'; QC_FILL='#fff0f6'; PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'; ORANGE='#e8590c'; GREY_FILL='#f1f3f5'

# Compact canvas: about 1600 x 800.
text(40,18,850,38,'ONE · system authority map',27,INK,'left','middle')
text(40,57,1050,24,'One coordination layer. Three operating planes. MES remains the GMP authority.',15,MUTED,'left','middle')

# ONE coordination strip.
zone(40,95,1560,130,'ONE · OPERATIONAL NETWORK FOR EXECUTION',PURPLE_FILL,PURPLE)
label_box(80,135,330,62,'ONE','order intake and dashboard\nworkflow state and priority','#ffffff',PURPLE,title_size=16,sub_size=10)
label_box(450,135,330,62,'READINESS CHECKS','material, equipment\nand quality status','#ffffff',PURPLE,title_size=15,sub_size=9.5)
label_box(820,135,350,62,'EVENT + EVIDENCE','task state, scans, alarms\naudit-trail context','#ffffff',PURPLE,title_size=15,sub_size=10)
label_box(1210,135,350,62,'EXCEPTION VISIBILITY','owner, reason code, status\nescalation and recovery','#ffffff',PURPLE,title_size=15,sub_size=10)
text(82,205,1450,17,'ONE coordinates visibility. It does not replace WMS, MES, or LIMS as the system of record.',10.5,MUTED)

# Three operating planes.
zone(40,260,380,430,'WAREHOUSE PLANE',BLUE_FILL,BLUE)
zone(450,260,760,430,'MANUFACTURING PLANE',GREEN_FILL,GREEN)
zone(1310,260,290,430,'QC PLANE',QC_FILL,QC)

# Warehouse plane.
label_box(80,315,300,68,'WMS','inventory, lot status\npicking and warehouse record','#ffffff',BLUE,title_size=17,sub_size=10)
label_box(80,430,300,68,'WAREHOUSE FLEET MANAGER','warehouse movement mission\nrobot traffic and docking','#ffffff',BLUE,title_size=14,sub_size=9.5)
label_box(80,545,300,82,'WAREHOUSE EXECUTION','released stock → pick + stage\nsealed tote handover','#ffffff',BLUE,title_size=14,sub_size=10)
arrow([(230,383),(230,430)],BLUE,2.4)
arrow([(230,498),(230,545)],BLUE,2.4)
text(82,650,300,34,'System of record: WMS\nProof: lot scan, seal, location, handover',11,MUTED)

# Manufacturing plane. Orchestration and manufacturing tasks are one execution layer.
label_box(490,305,680,72,'MES · GMP AUTHORITY','recipe, material use, equipment suitability\nbatch execution, electronic batch record, exception decision','#ffffff',GREEN,title_size=18,sub_size=10)
label_box(490,425,680,96,'ORCHESTRATED MANUFACTURING EXECUTION','transport tasks and equipment tasks\nscans, interlocks, routing, state proof\nexceptions escalate to MES · no GMP batch decisions','#ffffff',GREEN,title_size=15,sub_size=10)
label_box(490,565,170,78,'MATERIAL AIRLOCK','sealed tote\ninterlock control','#ffffff',ORANGE,title_size=13,sub_size=9.5)
label_box(700,565,470,78,'VALIDATED BATCH EQUIPMENT','dispense → granulate → blend → compress → coat / inspect\nscales, torque, moisture or NIR, force, weight, hardness, vision','#ffffff',GREEN,title_size=14,sub_size=9.2)
arrow([(830,377),(830,425)],GREEN,2.4)
text(846,388,180,20,'MES mission',10.5,GREEN)
arrow([(830,521),(830,565)],GREEN,2,'dashed')
text(846,532,170,20,'orchestrated tasks',10.5,GREEN)
arrow([(660,604),(700,604)],ORANGE,2.8)
text(492,660,675,24,'Boundary: MES decides recipe sequence and validated equipment use. Orchestrated execution runs the work.',10.5,MUTED)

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

# Cross-plane flow. Arrows are labeled directly, without numbered sequence badges.
arrow([(230,225),(230,315)],PURPLE,2,'dashed')
text(244,252,155,20,'readiness + instruction',10,PURPLE)
arrow([(830,225),(830,305)],PURPLE,2,'dashed')
text(846,252,185,20,'equipment readiness + order',10,PURPLE)
arrow([(380,586),(490,586)],BLUE,3.2)
text(390,556,100,20,'sealed material',10,BLUE)
arrow([(545,575),(472,575),(472,340),(490,340)],PURPLE,2,'dashed')
text(452,520,100,20,'delivery notice',9.5,PURPLE)
arrow([(1300,604),(1340,490)],QC,3,'dashed')
text(1250,640,110,20,'sample custody',10,QC)
arrow([(1560,565),(1560,225)],QC,2,'dashed')
text(1420,238,120,20,'quality result',10,QC)
arrow([(1080,305),(1080,225)],GREEN,2,'dashed')
text(1096,252,155,20,'batch status + evidence',10,GREEN)

# Bottom rule strip.
rect(40,715,1560,52,GREY_FILL,'#adb5bd',1,'solid')
text(60,727,1500,28,'Boundary rule: MES owns GMP decisions and batch-critical records. ONE owns visibility. Orchestrated execution owns logistics and task coordination. Humans analyze physical exceptions before automation resumes.',11.5,MUTED,'left','middle')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':bp.elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'architecture-one-system.excalidraw'; p.write_text(json.dumps(scene,indent=2))
print('elements',len(bp.elements),'bytes',p.stat().st_size)
