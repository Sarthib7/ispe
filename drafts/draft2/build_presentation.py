from pathlib import Path
root=Path('/Users/sarthiborkar/Desktop/ISPE')
arch=(root/'excalidraw/architecture-one-system.svg').read_text(errors='ignore')
e2e=(root/'excalidraw/tablet-simple-e2e.svg').read_text(errors='ignore')
html='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Architecture One | Connected Tablet Manufacturing</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap');
:root{
  --bg:#ffffff; --surface:#fafafa; --text:#000000; --secondary:#666666; --line:#e5e5e5;
  --inverse:#000000; --inverse-text:#ffffff; --blue:#0070f3; --green:#16803c; --red:#d92d20; --amber:#946200;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#111;color:var(--text);font-family:Geist,Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button{font:inherit}
.slide{display:none;min-height:100vh;background:var(--bg);padding:44px 48px 86px}
.slide.active{display:block}
.slide-inner{max-width:1240px;margin:0 auto}
.slide-meta{display:flex;justify-content:space-between;gap:24px;padding-bottom:18px;border-bottom:1px solid var(--line);color:var(--secondary);font-size:14px;line-height:1.3}
.slide-meta strong{font-weight:600;color:var(--text)}
.compact-slide .slide-meta{padding-bottom:10px}
.compact-slide h2{font-size:clamp(32px,3.8vw,46px);margin:10px 0 8px}
.compact-slide .small{margin-bottom:6px;font-size:13px}
.compact-slide .pipeline-frame{margin-top:12px}
.compact-slide .simple-table th,.compact-slide .simple-table td{padding:9px 10px;font-size:12px}
.compact-slide .band{margin-top:14px;padding:14px 18px}
.compact-slide .band p{font-size:14px}
.mini-row b{margin-right:8px}
h1,h2,h3,p{margin-top:0}
h1{font-size:clamp(56px,7.4vw,104px);line-height:.94;letter-spacing:-.072em;font-weight:700;margin:42px 0 24px;max-width:1050px}
h2{font-size:clamp(42px,5.2vw,72px);line-height:.98;letter-spacing:-.062em;font-weight:700;margin:30px 0 18px;max-width:1080px}
h3{font-size:20px;line-height:1.2;letter-spacing:-.02em;font-weight:650;margin-bottom:8px}
p{font-size:18px;line-height:1.5;color:#242424;margin-bottom:14px;max-width:820px}
.lede{font-size:clamp(22px,2.4vw,30px);line-height:1.3;letter-spacing:-.022em;color:#333;max-width:940px}
.small{font-size:14px;color:var(--secondary);line-height:1.45}.tiny{font-size:12px;color:var(--secondary)}
.mono{font-family:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
.grid{display:grid;gap:28px}.two{grid-template-columns:repeat(2,minmax(0,1fr))}.three{grid-template-columns:repeat(3,minmax(0,1fr))}.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.rule-list{border-top:1px solid var(--line);margin-top:28px}
.rule-row{display:grid;grid-template-columns:88px 1fr 1.4fr;gap:22px;padding:13px 0;border-bottom:1px solid var(--line);align-items:start}
.rule-row .num{font-family:"Geist Mono",monospace;color:var(--secondary);font-size:14px;padding-top:3px}
.rule-row b{font-size:17px;letter-spacing:-.015em}.rule-row span{color:#333;line-height:1.4;font-size:15px}
.band{border:1px solid var(--line);background:var(--surface);padding:16px 20px;margin-top:22px}
.band strong{font-size:19px;letter-spacing:-.02em}.band p{margin:6px 0 0;color:#333;font-size:16px}
.black{background:#000;color:#fff;padding:28px;margin-top:34px}.black p{color:#d6d6d6;margin:0;max-width:none}.black strong{display:block;font-size:24px;letter-spacing:-.03em;margin-bottom:10px}
.simple-table{width:100%;border-collapse:collapse;margin-top:28px;font-size:16px;table-layout:fixed}
.simple-table th{text-align:left;color:var(--secondary);font-weight:500;font-size:13px;padding:0 14px 12px 0;border-bottom:1px solid #bdbdbd}
.simple-table td{padding:12px 14px 12px 0;overflow-wrap:anywhere;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.42}
.simple-table td:first-child{font-weight:650}
.figure{border:1px solid var(--line);background:#fff;margin-top:26px;overflow:auto}
.figure svg{display:block;width:100%;height:auto;min-width:920px}
.diagram-slide .figure svg{width:auto;max-width:100%;height:64vh;min-width:0;margin:0 auto}
.figure-note{display:flex;justify-content:space-between;gap:20px;color:var(--secondary);font-size:13px;margin-top:10px}
.pipeline-frame{border:1px solid var(--line);background:#fff;height:calc(100vh - 255px);min-height:500px;margin-top:24px;overflow:hidden}
.pipeline-frame iframe{width:100%;height:100%;border:0;display:block}
.flow-strip{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid var(--line);margin-top:30px}
.flow-cell{padding:18px;border-right:1px solid var(--line);min-height:132px}.flow-cell:last-child{border-right:0}
.flow-cell b{display:block;font-size:16px;margin-bottom:8px}.flow-cell span{font-size:14px;color:#444;line-height:1.35}
.flow-cell.accent{background:#000;color:#fff}.flow-cell.accent span{color:#d4d4d4}
.checklist{margin:24px 0 0;padding:0;list-style:none;border-top:1px solid var(--line)}
.checklist li{display:grid;grid-template-columns:28px 1fr;gap:12px;padding:15px 0;border-bottom:1px solid var(--line);font-size:17px;line-height:1.4}
.checklist li:before{content:"✓";font-weight:700;color:var(--green)}
.crosslist{margin:24px 0 0;padding:0;list-style:none;border-top:1px solid var(--line)}
.crosslist li{display:grid;grid-template-columns:28px 1fr;gap:12px;padding:15px 0;border-bottom:1px solid var(--line);font-size:17px;line-height:1.4}
.crosslist li:before{content:"×";font-weight:700;color:var(--red)}
.quote{font-size:clamp(28px,3.5vw,46px);line-height:1.13;letter-spacing:-.045em;font-weight:650;max-width:1050px;margin-top:52px}
.footer-nav{position:fixed;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 14px;background:rgba(0,0,0,.92);backdrop-filter:blur(12px);z-index:20;border-top:1px solid #222}
.footer-nav button{border:1px solid #333;background:#000;color:#fff;border-radius:999px;padding:8px 13px;cursor:pointer;font-size:13px}
.footer-nav button:hover{background:#222}.progress{width:min(360px,32vw);height:4px;background:#333;overflow:hidden}.bar{height:100%;background:#fff;width:0%}
.slidecount{color:#bbb;font-size:12px;min-width:64px;text-align:center;font-family:"Geist Mono",monospace}
a{color:#000;text-decoration-thickness:1px;text-underline-offset:3px}
@media(max-width:900px){.slide{padding:28px 20px 82px}.grid,.two,.three,.four{grid-template-columns:1fr}.rule-row{grid-template-columns:52px 1fr}.rule-row span{grid-column:2}.flow-strip{grid-template-columns:1fr}.flow-cell{border-right:0;border-bottom:1px solid var(--line)}.figure svg{min-width:760px}.diagram-slide .figure svg{width:900px;max-width:none;height:auto;min-width:900px}.pipeline-frame{min-height:430px}.slide-meta{font-size:12px}h1{font-size:52px}h2{font-size:42px}}
@media print{.slide{display:block;page-break-after:always;min-height:auto}.footer-nav{display:none}body{background:#fff}.pipeline-frame iframe{display:none}}
</style>
</head>
<body>
<main class="deck">

<section class="slide active" data-title="Title">
<div class="slide-inner">
<div class="slide-meta"><span><strong>01</strong> · Architecture One</span><span>ISPE hackathon · tablet manufacturing</span></div>
<h1>Connected tablet manufacturing.</h1>
<p class="lede">Architecture One coordinates warehouse, manufacturing, and quality control. MES stays in charge of batch execution. The manufacturing orchestrator turns the batch mission into verified tasks.</p>
<div class="black"><strong>Core idea</strong><p>One control plane. Three operating planes. Verified physical work.</p></div>
</div>
</section>

<section class="slide" data-title="Problem">
<div class="slide-inner">
<div class="slide-meta"><span><strong>02</strong> · Problem</span><span>Why this is needed</span></div>
<h2>Each plane works. The handovers fail.</h2>
<p class="lede">Warehouse, manufacturing, and QC each have their own systems and priorities. Batch work crosses all three. The gaps appear at the boundaries.</p>
<div class="rule-list">
<div class="rule-row"><span class="num">01</span><b>Warehouse</b><span>WMS knows inventory and picking. It does not know the live manufacturing mission.</span></div>
<div class="rule-row"><span class="num">02</span><b>Manufacturing</b><span>MES knows the batch and equipment. It does not control warehouse movement or QC capacity.</span></div>
<div class="rule-row"><span class="num">03</span><b>Quality control</b><span>LIMS knows samples and results. It does not know the batch urgency until someone communicates it.</span></div>
</div>
<div class="band"><strong>Result</strong><p>Material waits at airlocks. Samples lose priority. Operators reconstruct events manually. Exceptions have unclear owners.</p></div>
</div>
</section>

<section class="slide" data-title="Operating model">
<div class="slide-inner">
<div class="slide-meta"><span><strong>03</strong> · Operating model</span><span>Three planes plus one control plane</span></div>
<h2>Architecture One coordinates. The planes keep authority.</h2>
<div class="flow-strip">
<div class="flow-cell accent"><b>Architecture One</b><span>Order intake, readiness checks, dashboard, priority, exception visibility, operational event view.</span></div>
<div class="flow-cell"><b>Warehouse plane</b><span>WMS owns stock, lot status, picking, staging, and warehouse handover proof.</span></div>
<div class="flow-cell"><b>Manufacturing plane</b><span>MES owns GMP batch decisions, recipe, material use, and equipment suitability. The orchestrator below MES executes logistics tasks.</span></div>
<div class="flow-cell"><b>QC plane</b><span>LIMS owns sample receipt, testing, review, and quality result status.</span></div>
<div class="flow-cell"><b>Physical execution</b><span>Fleet managers, robots, airlocks, equipment, sensors, and trained operators perform the work.</span></div>
</div>
<div class="band"><strong>Important boundary</strong><p>Architecture One is the coordination and visibility layer. MES remains the GMP system of record. LIMS remains the quality result record. WMS remains the inventory record.</p></div>
</div>
</section>

<section class="slide diagram-slide" data-title="System diagram">
<div class="slide-inner">
<div class="slide-meta"><span><strong>04</strong> · System diagram</span><span>Required artifact</span></div>
<h2>Architecture One system view.</h2>
<div class="figure">__ARCH__</div>
<div class="figure-note"><span>Numbered arrows show order intake, readiness checks, material movement, manufacturing execution, sample transfer, and record return.</span><span><a href="excalidraw/architecture-one-system.excalidraw">Editable source</a></span></div>
</div>
</section>

<section class="slide" data-title="Order to airlock">
<div class="slide-inner">
<div class="slide-meta"><span><strong>05</strong> · How work starts</span><span>Order to airlock</span></div>
<h2>First Architecture One checks readiness. Then physical work starts.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">01</span><b>Create order</b><span>Architecture One receives or creates the manufacturing order and shows it on the dashboard.</span></div>
<div class="rule-row"><span class="num">02</span><b>Check materials</b><span>Architecture One asks WMS whether approved raw materials are available in the required quantity and status.</span></div>
<div class="rule-row"><span class="num">03</span><b>Check equipment</b><span>Architecture One asks MES whether the required equipment is suitable, available, clean, calibrated, and ready for this batch. The MES answer is authoritative.</span></div>
<div class="rule-row"><span class="num">04</span><b>Release work</b><span>When both checks pass, MES receives the production request and WMS receives the material movement instruction.</span></div>
<div class="rule-row"><span class="num">05</span><b>Move to airlock</b><span>The warehouse fleet manager moves the sealed tote from staging into the material airlock buffer.</span></div>
<div class="rule-row"><span class="num">06</span><b>Notify manufacturing</b><span>The delivery event returns to Architecture One and MES. Manufacturing can now start the internal mission.</span></div>
</div>
</div>
</section>

<section class="slide" data-title="MES orchestrator tasks">
<div class="slide-inner">
<div class="slide-meta"><span><strong>06</strong> · Manufacturing execution</span><span>MES to orchestrator to tasks</span></div>
<h2>MES starts the mission. The orchestrator executes it as tasks.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">T1</span><b>Retrieve material</b><span>Move the tote from the airlock buffer to the correct manufacturing zone. Scan tote, location, robot or operator, and time.</span></div>
<div class="rule-row"><span class="num">G1</span><b>Gate: verify input</b><span>Confirm material identity, quantity, quality status, equipment state, and zone readiness before use.</span></div>
<div class="rule-row"><span class="num">T2</span><b>Dispense and stage</b><span>Capture scale weight, operator, lot, container, and tolerance result in the batch context.</span></div>
<div class="rule-row"><span class="num">T3</span><b>Execute process steps</b><span>Run granulation, blending, compression, and coating or inspection when required. Qualified equipment controls the batch inside validated ranges.</span></div>
<div class="rule-row"><span class="num">G2</span><b>Gate: verify process</b><span>Review exceptions and IPC disposition. Normal operation follows review by exception. If acceptable, create the QC sample transfer task.</span></div>
<div class="rule-row"><span class="num">T4</span><b>Close mission</b><span>Send mission completion to MES. MES completes batch-critical records. Architecture One receives operational status and evidence.</span></div>
</div>
<div class="band"><strong>MES boundary rule</strong><p>Use MES where GMP authority, batch context, and equipment suitability are required. Use the orchestrator for logistics. Do not duplicate MES functions in Architecture One.</p></div>
</div>
</section>

<section class="slide diagram-slide" data-title="Workflow">
<div class="slide-inner">
<div class="slide-meta"><span><strong>07</strong> · End-to-end workflow</span><span>Required artifact</span></div>
<h2>Material enters. Evidence returns.</h2>
<div class="figure">__E2E__</div>
<div class="figure-note"><span>The top flow moves input material. The bottom flow moves the batch sample and returns the quality result.</span><span><a href="excalidraw/tablet-simple-e2e.excalidraw">Editable source</a></span></div>
</div>
</section>

<section class="slide compact-slide" data-title="Interactive pipeline">
<div class="slide-inner">
<div class="slide-meta"><span><strong>08</strong> · Interactive pipeline</span><span>A to B to C operating sequence</span></div>
<h2>Watch the batch move through the pipeline.</h2>
<div class="pipeline-frame"><iframe src="anatomy-pipeline/embed.html" title="Interactive Architecture One tablet manufacturing pipeline"></iframe></div>
<div class="figure-note"><span>Interactive Anatomy-style pipeline. Twelve numbered points show data extraction. The side panel gives physical proof, decision owner, and exception path for each step.</span><span><a href="anatomy-pipeline/embed.html">Open full size</a></span></div>
</div>
</section>

<section class="slide compact-slide" data-title="Sensors">
<div class="slide-inner">
<div class="slide-meta"><span><strong>09</strong> · Sensors and proof</span><span>Tablet OSD specifics</span></div>
<h2>Measure the parameters that control tablet quality.</h2>
<table class="simple-table"><thead><tr><th>Zone</th><th>Sensor or event</th><th>Decision supported</th></tr></thead><tbody>
<tr><td>Airlock</td><td>Door state, interlock, cycle ID, differential pressure, temperature, humidity.</td><td>Can material or samples enter the controlled area?</td></tr>
<tr><td>Dispensing</td><td>Barcode or RFID, scale weight, operator, equipment status, tolerance result.</td><td>Is the correct lot and quantity ready for batch use?</td></tr>
<tr><td>Granulation</td><td>Impeller speed, torque or power, spray rate, inlet and outlet temperature, moisture or NIR.</td><td>Is granule formation inside the approved operating range?</td></tr>
<tr><td>Blending</td><td>Blender speed, time, rotation count, optional NIR uniformity measurement.</td><td>Is the blend sufficiently uniform for compression?</td></tr>
<tr><td>Compression</td><td>Press speed, compaction force, reject count, tablet weight, hardness, thickness.</td><td>Can compression continue, adjust, or stop?</td></tr>
<tr><td>Coating and inspection</td><td>Pan speed, airflow, spray rate, temperature, metal detection, vision inspection.</td><td>Is the tablet appearance and coating process acceptable?</td></tr>
<tr><td>Liquid preparation</td><td>pH, conductivity, temperature, mixing time.</td><td>Use only when a binder, coating, or cleaning liquid requires it. pH is not a universal tablet-core sensor.</td></tr>
</tbody></table>
<div class="band"><strong>Batch operation and material variability</strong><p>OSD production is batch production. Qualified equipment runs inside validated ranges. Use review by exception. Approved materials can still combine badly, so keep material attributes and process response in the control strategy.</p></div>
</div>
</section>

<section class="slide" data-title="Exceptions">
<div class="slide-inner">
<div class="slide-meta"><span><strong>10</strong> · Exceptions</span><span>Two required examples</span></div>
<h2>Failures stop at authority boundaries.</h2>
<div class="grid two" style="margin-top:30px">
<div>
<p class="kicker">Exception one</p>
<h3>Wrong material reaches the line</h3>
<div class="mini-row"><b>Detect</b><span>Container, lot, location, or quality status does not match the batch context.</span></div>
<div class="mini-row"><b>Contain</b><span>Stop the handover. Keep the container sealed and unused. Mark the task blocked.</span></div>
<div class="mini-row"><b>Decide</b><span>MES owns batch impact. WMS owns material correction. QA owns deviation disposition.</span></div>
<div class="mini-row"><b>Recover</b><span>Issue a corrected movement task. Record every scan, reason code, and approval.</span></div>
</div>
<div>
<p class="kicker">Exception two</p>
<h3>Granulation line A becomes unavailable</h3>
<div class="mini-row"><b>Detect</b><span>The qualified equipment reports a serious fault or blocked state.</span></div>
<div class="mini-row"><b>Contain</b><span>The orchestrator stops affected logistics and escalates. It does not select alternate equipment.</span></div>
<div class="mini-row"><b>Decide</b><span>MES checks recipe, batch state, and whether granulation line B is validated for this product.</span></div>
<div class="mini-row"><b>Recover</b><span>A trained person analyzes the physical fault. Automation resumes only after the authorized decision.</span></div>
</div>
</div>
<div class="band"><strong>Design rule</strong><p>Use human analysis for physical exceptions. Return to automation after the decision path is defined and recorded.</p></div>
</div>
</section>


<section class="slide" data-title="Pilot and scale">
<div class="slide-inner">
<div class="slide-meta"><span><strong>11</strong> · Pilot and scale</span><span>Realistic path</span></div>
<h2>Prove one controlled slice. Then repeat it.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">Pilot</span><b>One compression line</b><span>One warehouse staging point, one material airlock, one AMR or controlled courier, one dispensing step, one IPC sample path to QC.</span></div>
<div class="rule-row"><span class="num">Gate 1</span><b>Evidence works</b><span>Every tote and sample transfer has identity, status, time, location, actor, result, and reason code.</span></div>
<div class="rule-row"><span class="num">Gate 2</span><b>Tasks work</b><span>MES mission, orchestrator logistics tasks, exception escalation, fleet execution, and review by exception run without manual reconstruction.</span></div>
<div class="rule-row"><span class="num">Gate 3</span><b>People accept it</b><span>Operators, warehouse staff, QC, automation, and QA can explain the state model and their decision rights.</span></div>
<div class="rule-row"><span class="num">Scale</span><b>Repeat by configuration</b><span>Add another line, material type, robot, or airlock without creating another point-to-point integration.</span></div>
</div>
</div>
</section>

<section class="slide" data-title="People and ownership">
<div class="slide-inner">
<div class="slide-meta"><span><strong>12</strong> · People and change</span><span>Adoption plan</span></div>
<h2>Adoption is part of the control strategy.</h2>
<table class="simple-table"><thead><tr><th>Group</th><th>Owns</th><th>Needs to trust</th></tr></thead><tbody>
<tr><td>Manufacturing</td><td>Batch impact, line readiness, task execution, material use.</td><td>The system will not release wrong material or hide a failed gate.</td></tr>
<tr><td>Warehouse</td><td>Stock truth, picking, staging, warehouse handover.</td><td>Transport priority and correction work are visible and justified.</td></tr>
<tr><td>QC</td><td>Sample receipt, test validity, result review.</td><td>Custody and transport time are reliable evidence.</td></tr>
<tr><td>Automation and IT/OT</td><td>Interfaces, event quality, recovery, cybersecurity, support.</td><td>Failures are diagnosable through states, reason codes, and logs.</td></tr>
<tr><td>QA</td><td>Deviation ownership, procedure control, acceptance.</td><td>Architecture One improves visibility without bypassing regulated records.</td></tr>
</tbody></table>
<div class="band"><strong>Training</strong><p>Train by role and by exception. Practice wrong-material rejection, airlock failure, equipment escalation, human fallback, and record review.</p></div>
</div>
</section>

<section class="slide" data-title="Recommendations">
<div class="slide-inner">
<div class="slide-meta"><span><strong>13</strong> · Standards and close</span><span>Supplier and industry recommendations</span></div>
<h2>The missing standard is the operational handover contract.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">01</span><b>Shared task states</b><span>Define common transport and manufacturing task states, reason codes, idempotent events, and replay behavior.</span></div>
<div class="rule-row"><span class="num">02</span><b>Handover semantics</b><span>Define material and sample custody transfer across WMS, MES, LIMS, orchestration, fleet managers, and airlocks.</span></div>
<div class="rule-row"><span class="num">03</span><b>Airlock event profile</b><span>Standardize door state, interlock state, cycle ID, pressure context, scan result, and release decision.</span></div>
<div class="rule-row"><span class="num">04</span><b>Reference tests</b><span>Publish test cases that suppliers can use to prove multi-vendor interoperability before site implementation.</span></div>
<div class="rule-row"><span class="num">05</span><b>MES orchestrator boundary</b><span>Define which decisions are GMP batch decisions and which are logistics. This remains an open industry question.</span></div>
</div>
<p class="quote">The robot is visible. The operational control model is the innovation.</p>
</div>
</section>

<section class="slide" data-title="References">
<div class="slide-inner">
<div class="slide-meta"><span><strong>14</strong> · Appendix</span><span>Reference basis</span></div>
<h2>Reference basis.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">MES</span><b>Manufacturing Execution Systems</b><span>Electronic batch records, manufacturing execution boundaries, review by exception.</span></div>
<div class="rule-row"><span class="num">PCS</span><b>GxP Process Control Systems</b><span>Control-system impact on patient safety, product quality, and data integrity.</span></div>
<div class="rule-row"><span class="num">P+P</span><b>Plug and Produce</b><span>Vendor-agnostic interfaces, simplified configuration, legacy integration, OPC UA process events, alarms, and audit trails.</span></div>
<div class="rule-row"><span class="num">P4.0</span><b>Pharma 4.0 guides</b><span>Interoperability, contextualization, end-to-end transparency, workforce, governance, culture, and quality beyond compliance.</span></div>
</div>
<p class="small">Detailed source PDFs and extracted reference text are stored locally in the ISPE folder for team review.</p>
</div>
</section>

</main>
<nav class="footer-nav" aria-label="Slide controls">
<button id="prev" type="button">← Prev</button>
<div class="progress"><div class="bar" id="bar"></div></div>
<div class="slidecount" id="count">1 / 14</div>
<button id="next" type="button">Next →</button>
<button id="menu" type="button">Slides</button>
</nav>
<script>
const slides=[...document.querySelectorAll('.slide')];
let index=0;
const count=document.getElementById('count'),bar=document.getElementById('bar');
function show(i){index=(i+slides.length)%slides.length;slides.forEach((s,n)=>s.classList.toggle('active',n===index));count.textContent=(index+1)+' / '+slides.length;bar.style.width=((index+1)/slides.length*100)+'%';history.replaceState(null,'','#s'+(index+1));window.scrollTo(0,0)}
function next(){show(index+1)} function prev(){show(index-1)}
document.getElementById('next').onclick=next;document.getElementById('prev').onclick=prev;
document.addEventListener('keydown',e=>{if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();next()}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();prev()}if(e.key==='Home')show(0);if(e.key==='End')show(slides.length-1)});
document.getElementById('menu').onclick=()=>{const choice=prompt('Slide number or title:\\n'+slides.map((s,i)=>(i+1)+'. '+s.dataset.title).join('\\n'));if(!choice)return;const n=parseInt(choice,10);if(n)show(n-1);else{const f=slides.findIndex(s=>s.dataset.title.toLowerCase().includes(choice.toLowerCase()));if(f>=0)show(f)}};
const h=parseInt((location.hash||'').replace(/^#s?/,''),10);if(h)show(h-1);else show(0);
</script>
</body>
</html>
'''
html=html.replace('__ARCH__',arch).replace('__E2E__',e2e)
out=root/'tablet-presentation.html'
out.write_text(html)
print('written',out,'bytes',out.stat().st_size)
