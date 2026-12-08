import json, random, importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('bp','/Users/sarthiborkar/Desktop/ISPE/excalidraw/build_blueprint.py')
bp=importlib.util.module_from_spec(spec); spec.loader.exec_module(bp)
bp.elements=[]; bp.seq=0; random.seed(77)
rect=bp.rect; text=bp.text; arrow=bp.arrow; line=bp.line; label_box=bp.label_box; zone=bp.zone; flow_pill=bp.flow_pill
INK='#1e1e1e'; MUTED='#495057'; BLUE='#1971c2'; BLUE_FILL='#e7f5ff'; GREEN='#2f9e44'; GREEN_FILL='#ebfbee'; QC='#c2255c'; QC_FILL='#fff0f6'; PURPLE='#5f3dc4'; PURPLE_FILL='#f3f0ff'; ORANGE='#e8590c'; ORANGE_FILL='#fff4e6'; YELLOW_FILL='#fff9db'; YELLOW='#f08c00'; RED='#e03131'; RED_FILL='#ffe3e3'; GREY='#868e96'; GREY_FILL='#f1f3f5'

# Title
text(40,20,900,42,'End-to-end material and sample workflow',28,INK,'left','middle')
text(40,61,1050,28,'One batch context follows materials into the tablet process and follows samples back to QC release evidence.',15,MUTED,'left','middle')

# Shared control spine
zone(40,100,1700,118,'SHARED CONTROL SPINE',PURPLE_FILL,PURPLE)
label_box(70,140,230,56,'ERP','batch demand\nbusiness order', '#ffffff',PURPLE)
label_box(330,140,270,56,'MES','recipe + batch execution\neBR + review by exception', '#ffffff',PURPLE)
label_box(630,140,240,56,'ORCHESTRATION','task broker\npriority + state', '#ffffff',PURPLE)
label_box(900,140,230,56,'FLEET MANAGER','mission execution\nVDA 5050', '#ffffff',PURPLE)
label_box(1160,140,260,56,'WMS','inventory + staging\nwarehouse proof', '#ffffff',PURPLE)
label_box(1450,140,250,56,'LIMS / QC','sample receipt\nresult + disposition', '#ffffff',PURPLE)
for x in [300,600,870,1130,1420]: arrow([(x,168),(x+30,168)],PURPLE,2)
text(80,207,1320,18,'The spine does not replace MES, WMS, or LIMS. It carries shared identifiers, task state, exceptions, and proof events.',10,MUTED)

# Material lane
zone(40,240,1700,355,'MATERIAL FLOW: WAREHOUSE INPUT TO TABLET OUTPUT',BLUE_FILL,BLUE)
steps=[
 (70,'1. Batch demand','ERP releases order\nMES calculates material need','ERP / MES'),
 (280,'2. Released stock','WMS selects approved lot\nstatus + expiry check','WMS / QA'),
 (490,'3. Pick + stage','operator or automation picks\ntote sealed and labelled','WMS'),
 (700,'4. Transport task','orchestrator creates task\npriority + destination','Orchestration'),
 (910,'5. Robot mission','fleet executes mission\nrobot scans tote + door','Fleet / AMR'),
 (1120,'6. Material airlock','outer scan + interlock cycle\ninner release only after proof','MAL control'),
 (1330,'7. Dispensing','verify API + excipients\nscale capture + tolerance','MES / Operator'),
 (1540,'8. Process train','granulate / blend / compress\ncoat if required / inspect','MES / Equipment'),
]
for x,t,s,o in steps:
    label_box(x,295,180,104,t,s+'\nOwner: '+o,'#ffffff',BLUE,title_size=13,sub_size=9)
for x in [250,460,670,880,1090,1300,1510]: arrow([(x,347),(x+30,347)],BLUE,3)
# output and return loop
label_box(1540,440,180,82,'9. Finished output','bulk tablets or batch output\nreturn to packaging / warehouse','#ffffff',BLUE,title_size=13,sub_size=9)
arrow([(1630,398),(1630,440)],BLUE,3)
arrow([(1540,481),(700,481),(700,398)],ORANGE,2,'dashed')
text(850,485,560,18,'physical output return or rework path: scanned, status-controlled, and reconciled',10,MUTED,'center','middle')
# proof row
proofs=[(80,'order ID'),(290,'approved lot'),(500,'pick scan'),(710,'task ID'),(920,'mission ID'),(1130,'airlock cycle'),(1340,'weight + lot'),(1550,'process values')]
for x,label in proofs:
    rect(x,545,160,28,YELLOW_FILL,YELLOW,1,'solid')
    text(x+5,549,150,19,'proof: '+label,10,'#7f4f00','center','middle')
    line([(x+80,523),(x+80,545)],YELLOW,1,'dotted')
text(70,575,1500,18,'Data extraction points: identity, quantity, status, location, time, equipment state, actor or system, result, and reason code.',10,MUTED)

# Sample lane
zone(40,615,1700,330,'SAMPLE FLOW: PROCESS SAMPLE TO QC RESULT AND BATCH DECISION',QC_FILL,QC)
ssteps=[
 (70,'1. Sampling trigger','batch step or IPC plan\ncreates sample demand','MES'),
 (280,'2. Sample creation','unique ID + batch link\nsealed container','MES / Operator'),
 (490,'3. Collection request','urgency + test type\norchestration task','Orchestration'),
 (700,'4. Robot or courier','chain-of-custody scans\nseal check + location','Fleet / Human'),
 (910,'5. Sample airlock','door interlock cycle\ncontamination control proof','SAL control'),
 (1120,'6. QC receipt','scan + condition check\naccept or reject','LIMS / QC'),
 (1330,'7. Test execution','instrument data + review\nOOS or deviation if needed','QC / LIMS'),
 (1540,'8. Result feedback','approved result + status\nbatch decision support','LIMS / MES / QA'),
]
for x,t,s,o in ssteps:
    label_box(x,665,180,104,t,s+'\nOwner: '+o,'#ffffff',QC,title_size=13,sub_size=9)
for x in [250,460,670,880,1090,1300,1510]: arrow([(x,717),(x+30,717)],QC,3,'dashed')
# feedback loop
arrow([(1630,769),(1630,825),(440,825),(440,769)],QC,2,'dashed')
text(720,832,590,18,'result returns to MES batch review, IPC adjustment, deviation handling, or release decision',10,MUTED,'center','middle')
# custody proof row
custody=[(80,'sample plan'),(290,'seal scan'),(500,'priority'),(710,'custody scan'),(920,'airlock cycle'),(1130,'receipt scan'),(1340,'test result'),(1550,'disposition')]
for x,label in custody:
    rect(x,865,160,28,YELLOW_FILL,YELLOW,1,'solid')
    text(x+5,869,150,19,'proof: '+label,10,'#7f4f00','center','middle')
    line([(x+80,845),(x+80,865)],YELLOW,1,'dotted')
text(70,905,1510,18,'Chain of custody is an operational evidence chain. It is not a separate blockchain platform.',10,MUTED)

# Exception tags
label_box(80,395,160,50,'Exception A','wrong lot or failed scan\nreject before use',RED_FILL,RED,title_size=12,sub_size=9)
arrow([(160,398),(160,365)],RED,1.8,'dashed')
label_box(1000,770,170,52,'Exception B','robot, door, or airlock fail\nreplan or human courier',RED_FILL,RED,title_size=12,sub_size=9)
arrow([(1085,769),(1085,739)],RED,1.8,'dashed')

# Footer
rect(40,955,1700,44,GREY_FILL,'#adb5bd',1,'solid')
text(58,965,1650,25,'Standards used as references: ISA-95 vocabulary, OPC UA process events, alarms and audit trails, MTP / Plug & Produce principles, VDA 5050 robot missions, and standard MES / WMS / LIMS APIs.',12,MUTED,'left','middle')

OUT=Path('/Users/sarthiborkar/Desktop/ISPE/excalidraw')
scene={'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':bp.elements,'appState':{'gridSize':None,'viewBackgroundColor':'#ffffff'},'files':{}}
p=OUT/'tablet-e2e-workflow.excalidraw'; p.write_text(json.dumps(scene,indent=2))
print('elements',len(bp.elements),'bytes',p.stat().st_size)
