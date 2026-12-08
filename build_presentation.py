from pathlib import Path
here=Path('.').resolve()
if (here/'diagrams/current').exists():
    root=here; diag='diagrams/current'
elif (here/'excalidraw').exists():
    root=here; diag='excalidraw'
else:
    root=Path('/Users/sarthiborkar/Desktop/ISPE'); diag='excalidraw'
arch=(root/f'{diag}/system-editorial.svg').read_text(errors='ignore')
e2e=(root/f'{diag}/e2e-editorial.svg').read_text(errors='ignore')
focus_file=root/f'{diag}/system-focus-editorial.svg'
focus=focus_file.read_text(errors='ignore') if focus_file.exists() else arch
html='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ONE | Connected Tablet Manufacturing</title>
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
.diagram-slide h2{font-size:clamp(38px,4.5vw,60px);margin:22px 0 12px}.diagram-slide .figure{margin-top:16px}.diagram-slide .figure svg{width:auto;max-width:100%;height:64vh;min-width:0;margin:0 auto}
.figure-note{display:flex;justify-content:space-between;gap:20px;color:var(--secondary);font-size:13px;margin-top:10px}
.pipeline-frame{border:1px solid var(--line);background:#fff;height:calc(100vh - 255px);min-height:500px;margin-top:24px;overflow:hidden}
.pipeline-frame iframe{width:100%;height:100%;border:0;display:block}
.flow-strip{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid var(--line);margin-top:30px}
.flow-cell{padding:18px;border-right:1px solid var(--line);min-height:132px}.flow-cell:last-child{border-right:0}
.flow-cell b{display:block;font-size:16px;margin-bottom:8px}.flow-cell span{font-size:14px;color:#444;line-height:1.35}
.flow-cell.accent{background:#000;color:#fff}.flow-cell.accent span{color:#d4d4d4}
.sequence-rail{display:grid;grid-template-columns:repeat(6,1fr);border:1px solid var(--line);margin-top:30px;background:#fff}.seq{position:relative;min-height:190px;padding:20px 16px 16px;border-right:1px solid var(--line)}.seq:last-child{border-right:0}.seq:not(:last-child)::after{content:"→";position:absolute;right:10px;top:16px;font-size:14px;color:#777}.seq-num{width:30px;height:30px;border:1px solid #111;border-radius:50%;display:grid;place-items:center;font-family:"Geist Mono",monospace;font-size:11px;margin-bottom:18px}.seq b{display:block;font-size:15px;line-height:1.2;margin-bottom:9px}.seq p{font-size:12.5px;line-height:1.4;color:#444;margin:0}.seq.airlock{background:#000;color:#fff}.seq.airlock p{color:#d4d4d4}.seq.airlock .seq-num{border-color:#fff;color:#fff}.seq.airlock::after{color:#fff}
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
@media(max-width:900px){.slide{padding:28px 20px 82px}.grid,.two,.three,.four{grid-template-columns:1fr}.rule-row{grid-template-columns:52px 1fr}.rule-row span{grid-column:2}.flow-strip{grid-template-columns:1fr}.flow-cell{border-right:0;border-bottom:1px solid var(--line)}.sequence-rail{grid-template-columns:1fr}.seq{border-right:0;border-bottom:1px solid var(--line);min-height:0}.seq:last-child{border-bottom:0}.figure svg{min-width:760px}.diagram-slide .figure svg{width:900px;max-width:none;height:auto;min-width:900px}.pipeline-frame{min-height:430px}.slide-meta{font-size:12px}h1{font-size:52px}h2{font-size:42px}}
@media print{.slide{display:block;page-break-after:always;min-height:auto}.footer-nav{display:none}body{background:#fff}.pipeline-frame iframe{display:none}}
.intro-grid{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);margin-top:30px}.plane-card{padding:24px;min-height:190px;border-right:1px solid var(--line)}.plane-card:last-child{border-right:0}.plane-card b{display:block;font-size:22px;margin-bottom:10px}.plane-card span{color:#444;font-size:15px;line-height:1.4}.plane-icon{width:48px;height:48px;border:1px solid #111;border-radius:10px;margin-bottom:24px;display:grid;place-items:center}.plane-icon svg{display:block}.meme{border:1px solid var(--line);background:#fafafa;margin-top:24px;padding:18px}.meme svg{width:100%;height:auto;display:block}.gov-highlight{background:#e7f5ff;font-weight:650}.ref-note{font-size:11px;color:var(--secondary);margin-top:12px}.question-list{border-top:1px solid var(--line);margin-top:28px}.question-list div{padding:18px 0;border-bottom:1px solid var(--line);font-size:22px;letter-spacing:-.02em}@media(max-width:900px){.intro-grid{grid-template-columns:1fr}.plane-card{border-right:0;border-bottom:1px solid var(--line)}}
[data-title="Workflow"] h2{font-size:54px;margin:16px 0 8px}[data-title="Workflow"] .figure svg{height:62vh}
[data-title="Title"] h1{font-size:clamp(46px,6vw,82px);margin:28px 0 16px}[data-title="Title"] .plane-card{min-height:150px;padding:18px 22px}[data-title="Title"] .black{padding:20px 24px;margin-top:20px}.meme{padding:10px}.meme svg{width:min(720px,100%);margin:0 auto}.question-list div{padding:12px 0;font-size:19px}
</style>
</head>
<body>
<main class="deck">

<section class="slide active" data-title="Title">
<div class="slide-inner">
<div class="slide-meta"><span><strong>01</strong> · Team One</span><span>Oral solid dose manufacturing</span></div>
<h1>ONE for tablet manufacturing.</h1>
<p class="lede">ONE is the Operational Network for Execution. It coordinates warehouse, manufacturing, and quality control for small-molecule oral solid dose production.</p>
<div class="intro-grid">
<div class="plane-card"><div class="plane-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.5" stroke-linejoin="round"><path d="M3 10l9-6 9 6v10H3V10z"/><path d="M8 20v-7h8v7"/><path d="M8 16.5h8"/></svg></div><b>Warehouse</b><span>Inventory, lot status, picking, staging, and warehouse handover.</span></div>
<div class="plane-card"><div class="plane-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.5" stroke-linejoin="round"><path d="M3 21h18"/><path d="M4 21V9l5 3.2V9l5 3.2V9l5 3.2V21"/><path d="M17 6h3v4"/></svg></div><b>Manufacturing</b><span>Batch execution, equipment suitability, process evidence, and material use.</span></div>
<div class="plane-card"><div class="plane-icon"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.5" stroke-linejoin="round"><path d="M9.5 3h5"/><path d="M10.5 3v5.2L5.6 17a2.3 2.3 0 0 0 2 3.4h8.8a2.3 2.3 0 0 0 2-3.4l-4.9-8.8V3"/><path d="M7.2 14.5h9.6"/></svg></div><b>Quality control</b><span>Sample receipt, testing, review, result status, and quality evidence.</span></div>
</div>
<div class="black"><strong>ONE · Operational Network for Execution</strong><p>One coordination layer. Three operating planes. One shared handover record.</p></div>
</div>
</section>

<section class="slide" data-title="Problem">
<div class="slide-inner">
<div class="slide-meta"><span><strong>02</strong> · Problem</span><span>Pain points before the solution</span></div>
<h2>Each plane works. The handovers fail.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">01</span><b>Material waits</b><span>The warehouse has stock, but manufacturing does not know exactly where the sealed container is.</span></div>
<div class="rule-row"><span class="num">02</span><b>Valid materials can fail together</b><span>Each material can be inside specification. A bad combination of valid materials can still create a bad batch.</span></div>
<div class="rule-row"><span class="num">03</span><b>Priority is unclear</b><span>MES knows batch impact. WMS knows inventory. QC knows sample urgency. No shared view explains what should move first.</span></div>
<div class="rule-row"><span class="num">04</span><b>Proof is fragmented</b><span>Scans, airlock states, robot events, sensor values, and sample custody live in different systems.</span></div>
<div class="rule-row"><span class="num">05</span><b>Exceptions bounce</b><span>A wrong container or blocked granulation line crosses several teams before someone owns the decision.</span></div>
</div>
<div class="band"><strong>Result</strong><p>Operators reconstruct events manually. Normal values are re-reviewed. The site loses time even when every local system is working.</p></div>
</div>
</section>

<section class="slide" data-title="Operating model">
<div class="slide-inner">
<div class="slide-meta"><span><strong>03</strong> · Operating model</span><span>Three planes plus ONE</span></div>
<h2>ONE coordinates. The planes keep authority.</h2>
<div class="flow-strip">
<div class="flow-cell accent"><b>ONE</b><span>Order intake, readiness checks, priority, handover record, dashboard, and exception visibility.</span></div>
<div class="flow-cell"><b>Warehouse</b><span>WMS owns stock, lot status, picking, staging, and warehouse handover proof.</span></div>
<div class="flow-cell"><b>Manufacturing</b><span>MES owns GMP batch decisions. The orchestrator executes logistics tasks below MES.</span></div>
<div class="flow-cell"><b>Quality control</b><span>LIMS owns sample receipt, testing, review, and result status.</span></div>
<div class="flow-cell"><b>Physical work</b><span>Fleet managers, robots, airlocks, equipment, sensors, and trained operators perform the work.</span></div>
</div>
<div class="band"><strong>Boundary</strong><p>ONE is the coordination and evidence layer. Its USP is one shared handover record across the planes. It does not replace WMS, MES, or LIMS.</p></div>
<p class="ref-note">Reference: ISA-95 separation of business, operations, and control responsibilities.</p>
</div>
</section>

<section class="slide diagram-slide" data-title="System view">
<div class="slide-inner">
<div class="slide-meta"><span><strong>04</strong> · System diagram</span><span>Required artifact</span></div>
<h2>ONE system view.</h2>
<div class="figure">__ARCH__</div>
<div class="figure-note"><span>Labeled arrows show the operating flow. Reference: ISA-95 and ISPE Baseline Guide Volume 8.</span><span><a href="__DIAG__/build_editorial_diagrams.py">Diagram source</a></span></div>
</div>
</section>

<section class="slide diagram-slide" data-title="Manufacturing focus">
<div class="slide-inner">
<div class="slide-meta"><span><strong>05</strong> · Scope</span><span>Manufacturing plane</span></div>
<h2>We focus on manufacturing.</h2>
<div class="figure">__FOCUS__</div>
<div class="figure-note"><span>Warehouse and QC stay connected, but the manufacturing plane is the scope of this proposal.</span><span><a href="__DIAG__/build_editorial_diagrams.py">Diagram source</a></span></div>
</div>
</section>

<section class="slide" data-title="Order to airlock">
<div class="slide-inner">
<div class="slide-meta"><span><strong>06</strong> · How work starts</span><span>Order to airlock</span></div>
<h2>First ONE checks readiness. Then physical work starts.</h2>
<div class="sequence-rail">
<div class="seq"><div class="seq-num">01</div><b>Create order</b><p>ONE receives the manufacturing order.</p></div>
<div class="seq"><div class="seq-num">02</div><b>Check materials</b><p>WMS confirms approved material, quantity, location, and release status.</p></div>
<div class="seq"><div class="seq-num">03</div><b>Check equipment</b><p>MES confirms recipe fit, suitability, clean state, and calibration.</p></div>
<div class="seq"><div class="seq-num">04</div><b>Release work</b><p>ONE releases movement. MES receives the production request.</p></div>
<div class="seq airlock"><div class="seq-num">05</div><b>Move to airlock</b><p>The warehouse fleet manager moves the sealed container.</p></div>
<div class="seq"><div class="seq-num">06</div><b>Notify manufacturing</b><p>MES and ONE receive the delivery event. The internal mission can start.</p></div>
</div>
<div class="band"><strong>Exception example</strong><p>If the wrong container reaches the airlock, the handover stops. WMS corrects the material. MES decides batch impact. QA owns deviation disposition.</p></div>
</div>
</section>

<section class="slide" data-title="Execution tasks">
<div class="slide-inner">
<div class="slide-meta"><span><strong>07</strong> · Manufacturing execution</span><span>MES plus orchestrated tasks</span></div>
<h2>MES decides. Orchestrated tasks execute.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">T1</span><b>Retrieve</b><span>Move the correct container from the airlock to the correct manufacturing zone. Scan container, location, actor, and time.</span></div>
<div class="rule-row"><span class="num">T2</span><b>Verify and dispense</b><span>Confirm identity, quantity, quality status, scale result, operator, and equipment state before use.</span></div>
<div class="rule-row"><span class="num">T3</span><b>Execute batch process</b><span>Run granulation, blending, compression, and coating or inspection inside validated equipment and ranges.</span></div>
<div class="rule-row"><span class="num">T4</span><b>Sample and close</b><span>Create the sealed QC sample, track custody, return the result, and close the mission in MES.</span></div>
</div>
<div class="band"><strong>Exception example</strong><p>If granulation line A fails, the orchestrator stops logistics and escalates. It does not select line B. MES decides whether line B is validated for this product. A trained person handles the physical fault.</p></div>
<p class="ref-note">Reference: ISPE MES guidance on electronic batch records and review by exception.</p>
</div>
</section>

<section class="slide diagram-slide" data-title="Workflow">
<div class="slide-inner">
<div class="slide-meta"><span><strong>08</strong> · End-to-end workflow</span><span>Required artifact</span></div>
<h2>One batch. One connected flow.</h2>
<div class="figure">__E2E__</div>
<div class="figure-note"><span>One connected workflow. Reference: ISPE Baseline Guide Volume 8 and Plug and Produce principles.</span><span><a href="__DIAG__/build_editorial_diagrams.py">Diagram source</a> · <a href="anatomy-pipeline.html">Interactive factory illustration</a></span></div>
<p class="ref-note">Pilot: prove one material handover and one sample return. Scale-up: repeat the same handover pattern. Industry need: a shared handover schema for scan, seal, airlock, task, and result events.</p>
</div>
</section>

<section class="slide compact-slide" data-title="Clear responsibilities">
<div class="slide-inner">
<div class="slide-meta"><span><strong>09</strong> · Clear responsibilities</span><span>People, ownership, and data governance</span></div>
<h2>Clear responsibilities.</h2>
<table class="simple-table"><thead><tr><th>Fact</th><th>System of record</th><th>Accountable role</th></tr></thead><tbody>
<tr><td>Production order, recipe, route</td><td>PAS-X MES</td><td>Production</td></tr>
<tr><td>Material lot and release status</td><td>SAP EWM</td><td>Supply chain</td></tr>
<tr><td>Vehicle state and task priority</td><td>Fleet manager</td><td>Engineering</td></tr>
<tr><td>Airlock state, pressure cascade, cleaning evidence</td><td>Facility control</td><td>Engineering and EHS</td></tr>
<tr><td>Sample, test request, result</td><td>LabWare LIMS</td><td>QC</td></tr>
<tr><td>Batch disposition</td><td>MES, signed by the QP</td><td>QA</td></tr>
<tr class="gov-highlight"><td>Handover record, chain of custody</td><td>ONE Handover Bus, append only</td><td>Site flow owner</td></tr>
</tbody></table>
<div class="band"><strong>Adoption rule</strong><p>One owner per fact, never a shared one. ONE owns exactly one row. This adds a single validation scope and does not force requalification of the six systems above it. Training uses this table. The site flow owner communicates changes and runs exception drills before go-live.</p></div>
<p class="ref-note">Reference: APQ Guide: Cultural Excellence and Pharma 4.0 Holistic Digital Enablement.</p>
</div>
</section>

<section class="slide compact-slide" data-title="Open discussion">
<div class="slide-inner">
<div class="slide-meta"><span><strong>10</strong> · Open discussion</span><span>Thank you</span></div>
<h2>The boundary is the real design question.</h2>
<div class="question-list">
<div>Where exactly should MES end and orchestration begin?</div>
<div>Should the handover record become a shared industry standard?</div>
<div>What evidence is enough for review by exception?</div>
</div>
<div class="meme"><svg viewBox="0 0 900 270" role="img" aria-label="Robot waiting at an airlock meme"><rect width="900" height="270" fill="#fafafa"/><rect x="500" y="45" width="230" height="170" rx="10" fill="#fff" stroke="#111" stroke-width="3"/><rect x="550" y="75" width="130" height="110" rx="4" fill="#eee" stroke="#111" stroke-width="2"/><circle cx="190" cy="140" r="55" fill="#fff" stroke="#111" stroke-width="3"/><rect x="145" y="130" width="90" height="55" rx="8" fill="#111"/><circle cx="168" cy="154" r="5" fill="#fff"/><circle cx="212" cy="154" r="5" fill="#fff"/><path d="M245 145 L500 145" stroke="#111" stroke-width="3" stroke-dasharray="8 8"/><text x="450" y="35" font-family="monospace" font-size="20" text-anchor="middle">AMR WAITING AT AIRLOCK</text><text x="450" y="245" font-family="monospace" font-size="22" text-anchor="middle">Scan says yes. Door says maybe.</text></svg></div>
<p class="small" style="margin-top:18px">Thank you. Team One.</p>
</div>
</section>

</main>
<nav class="footer-nav" aria-label="Slide controls">
<button id="prev" type="button">← Prev</button>
<div class="progress"><div class="bar" id="bar"></div></div>
<div class="slidecount" id="count">1 / 10</div>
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
html=html.replace('__ARCH__',arch).replace('__FOCUS__',focus).replace('__E2E__',e2e).replace('__DIAG__',diag)
if diag=='diagrams/current':
    for name in ('index.html','NEWEST-tablet-presentation.html'):
        out=root/name
        out.write_text(html)
        print('written',out,'bytes',out.stat().st_size)
    stray=root/'tablet-presentation.html'
    if stray.exists(): stray.unlink()
else:
    out=root/'tablet-presentation.html'
    out.write_text(html)
    print('written',out,'bytes',out.stat().st_size)
