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
simple_arch='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 680" role="img" aria-label="Simple architecture: MES, ONE, and execution components">
<defs><marker id="simple-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 9 5 L 0 9" fill="none" stroke="#4f5d75" stroke-width="1.4"/></marker></defs>
<rect width="1600" height="680" fill="#f5f5f5"/>
<text x="48" y="42" font-family="'Geist Mono',ui-monospace,monospace" font-size="8" fill="#6b7280" font-weight="500" letter-spacing="0.18em">SIMPLE ARCHITECTURE</text>
<text x="48" y="68" font-family="Geist,system-ui,sans-serif" font-size="13" fill="#4f5d75">MES keeps batch authority. ONE orchestrates execution tasks.</text>

<rect x="650" y="96" width="300" height="72" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1.2"/>
<text x="800" y="140" font-family="Geist,system-ui,sans-serif" font-size="17" fill="#1a1a1a" font-weight="600" text-anchor="middle">MES</text>

<rect x="248" y="238" width="1104" height="82" rx="8" fill="rgba(0,100,157,0.08)" stroke="#00649d" stroke-width="1.6"/>
<text x="800" y="289" font-family="Geist,system-ui,sans-serif" font-size="20" fill="#00649d" font-weight="650" text-anchor="middle">ONE</text>

<line x1="800" y1="168" x2="800" y2="238" stroke="#4f5d75" stroke-width="1.6" marker-end="url(#simple-arrow)"/>
<line x1="800" y1="320" x2="800" y2="398" stroke="#4f5d75" stroke-width="1.6"/>
<line x1="155" y1="398" x2="1445" y2="398" stroke="#4f5d75" stroke-width="1.4"/>

<line x1="155" y1="398" x2="155" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="413" y1="398" x2="413" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="671" y1="398" x2="671" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="929" y1="398" x2="929" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="1187" y1="398" x2="1187" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="1445" y1="398" x2="1445" y2="492" stroke="#4f5d75" stroke-width="1.4" marker-end="url(#simple-arrow)"/>

<rect x="48" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="155" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">WMS</text>
<rect x="306" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="413" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">Fleet manager</text>
<rect x="564" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="671" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">Material airlock</text>
<rect x="822" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="929" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">Batch equipment</text>
<rect x="1080" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="1187" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">Sample airlock</text>
<rect x="1338" y="492" width="214" height="76" rx="7" fill="#ffffff" stroke="#1a1a1a" stroke-width="1"/>
<text x="1445" y="539" font-family="Geist,system-ui,sans-serif" font-size="14" fill="#1a1a1a" font-weight="600" text-anchor="middle">LIMS</text>

<line x1="262" y1="530" x2="306" y2="530" stroke="#1a1a1a" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="520" y1="530" x2="564" y2="530" stroke="#1a1a1a" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="778" y1="530" x2="822" y2="530" stroke="#1a1a1a" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="1036" y1="530" x2="1080" y2="530" stroke="#1a1a1a" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
<line x1="1294" y1="530" x2="1338" y2="530" stroke="#1a1a1a" stroke-width="1.4" marker-end="url(#simple-arrow)"/>
</svg>'''
html='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>ONE | Connected Tablet Manufacturing</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap');
:root{
  --bg:#fefefe; --surface:#f2f2f3; --surface-blue:#e5f7fb; --text:#0a0a0a; --secondary:#58595b; --line:#d2d2d2;
  --inverse:#0a0a0a; --inverse-text:#ffffff; --primary:#00649d; --primary-container:#0456a1; --cyan:#00aad4; --blue:#00649d; --green:#00649d; --red:#ba1a1a; --amber:#946200;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#111;color:var(--text);font-family:"proxima-nova","Proxima Nova",Geist,Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
button{font:inherit}
.slide{display:none;min-height:100vh;background:var(--bg);padding:44px 48px 86px;position:relative;overflow:hidden}
.bg-factory{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none;opacity:.22}
.bg-factory iframe{width:1600px;height:1000px;border:0;position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(1.15);pointer-events:none}
.slide-inner{position:relative;z-index:1}
.slide.active{display:flex;flex-direction:column}
.slide-inner{max-width:1240px;margin:auto;width:100%}
.slide-meta{display:flex;justify-content:space-between;gap:24px;padding-bottom:18px;border-bottom:1px solid var(--line);color:var(--secondary);font-size:14px;line-height:1.3}
.slide-meta strong{font-weight:600;color:var(--text)}
.compact-slide .slide-meta{padding-bottom:10px}
.compact-slide h2{font-size:clamp(32px,3.8vw,46px);margin:10px 0 8px}
.compact-slide .small{margin-bottom:6px;font-size:13px}
.compact-slide .pipeline-frame{margin-top:12px}
.compact-slide .simple-table th,.compact-slide .simple-table td{padding:11px 12px;font-size:13.5px}
.compact-slide .band{margin-top:14px;padding:14px 18px}
.compact-slide .band p{font-size:14px}
.mini-row b{margin-right:8px}
h1,h2,h3,p{margin-top:0}
h1{font-size:clamp(50px,6.2vw,88px);line-height:1.02;letter-spacing:-.02em;font-weight:600;color:var(--primary);margin:42px 0 24px;max-width:1050px}
h2{font-size:clamp(38px,4.4vw,60px);line-height:1.05;letter-spacing:-.015em;font-weight:600;color:var(--primary);margin:30px 0 18px;max-width:1080px}
h3{font-size:20px;line-height:1.2;letter-spacing:-.01em;font-weight:600;color:var(--primary);margin-bottom:8px}
p{font-size:18px;line-height:1.5;color:#242424;margin-bottom:14px;max-width:820px}
.lede{font-size:clamp(22px,2.4vw,30px);line-height:1.3;letter-spacing:-.022em;color:#333;max-width:940px}
.small{font-size:14px;color:var(--secondary);line-height:1.45}.tiny{font-size:12px;color:var(--secondary)}
.mono{font-family:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace}
.grid{display:grid;gap:28px}.two{grid-template-columns:repeat(2,minmax(0,1fr))}.three{grid-template-columns:repeat(3,minmax(0,1fr))}.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.rule-list{border-top:1px solid var(--line);margin-top:28px}
.rule-row{display:grid;grid-template-columns:88px 1fr 1.4fr;gap:22px;padding:20px 0;border-bottom:1px solid var(--line);align-items:start}
.rule-row .num{font-family:"Geist Mono",monospace;color:var(--secondary);font-size:14px;padding-top:3px}
.rule-row b{font-size:19px;letter-spacing:-.015em}.rule-row span{color:#333;line-height:1.45;font-size:16.5px}
.band{border:1px solid var(--line);background:var(--surface-blue);padding:20px 24px;margin-top:26px;border-radius:4px}
.band strong{font-size:19px;letter-spacing:-.02em}.band p{margin:6px 0 0;color:#333;font-size:16px}
.black{background:var(--primary-container);color:#fff;padding:34px 32px;margin-top:34px;border-radius:4px}.black p{color:#e5f7fb;margin:0;max-width:none}.black strong{display:block;font-size:26px;letter-spacing:-.01em;margin-bottom:12px;color:#fff}
.simple-table{width:100%;border-collapse:collapse;margin-top:28px;font-size:17px;table-layout:fixed}
.simple-table th{text-align:left;color:var(--secondary);font-weight:500;font-size:13px;padding:0 14px 12px 0;border-bottom:1px solid #bdbdbd}
.simple-table td{padding:15px 14px 15px 0;overflow-wrap:anywhere;border-bottom:1px solid var(--line);vertical-align:top;line-height:1.45}
.simple-table td:first-child{font-weight:650}
.figure{border:1px solid var(--line);background:#fff;margin-top:26px;overflow:auto;border-radius:4px}
.figure svg{display:block;width:100%;height:auto;min-width:920px}
.diagram-slide h2{font-size:clamp(38px,4.5vw,60px);margin:22px 0 12px}.diagram-slide .figure{margin-top:16px}.diagram-slide .figure svg{width:auto;max-width:100%;height:64vh;min-width:0;margin:0 auto}
.figure-note{display:flex;justify-content:space-between;gap:20px;color:var(--secondary);font-size:13px;margin-top:10px}
.pipeline-frame{border:1px solid var(--line);background:#fff;height:calc(100vh - 255px);min-height:500px;margin-top:24px;overflow:hidden}
.pipeline-frame iframe{width:100%;height:100%;border:0;display:block}
.flow-strip{display:grid;grid-template-columns:repeat(5,1fr);border:1px solid var(--line);margin-top:30px}
.flow-cell{padding:18px;border-right:1px solid var(--line);min-height:132px}.flow-cell:last-child{border-right:0}
.flow-cell b{display:block;font-size:16px;margin-bottom:8px}.flow-cell span{font-size:14px;color:#444;line-height:1.35}
.flow-cell.accent{background:var(--primary-container);color:#fff}.flow-cell.accent span{color:#e5f7fb}
.sequence-rail{display:grid;grid-template-columns:repeat(6,1fr);border:1px solid var(--line);margin-top:30px;background:#fff}.seq{position:relative;min-height:190px;padding:20px 16px 16px;border-right:1px solid var(--line)}.seq:last-child{border-right:0}.seq:not(:last-child)::after{content:"→";position:absolute;right:10px;top:16px;font-size:14px;color:#777}.seq-num{width:30px;height:30px;border:1px solid #111;border-radius:50%;display:grid;place-items:center;font-family:"Geist Mono",monospace;font-size:11px;margin-bottom:18px}.seq b{display:block;font-size:15px;line-height:1.2;margin-bottom:9px}.seq p{font-size:12.5px;line-height:1.4;color:#444;margin:0}.seq.airlock{background:var(--primary-container);color:#fff}.seq.airlock p{color:#e5f7fb}.seq.airlock .seq-num{border-color:#fff;color:#fff}.seq.airlock::after{color:#fff}
.checklist{margin:24px 0 0;padding:0;list-style:none;border-top:1px solid var(--line)}
.checklist li{display:grid;grid-template-columns:28px 1fr;gap:12px;padding:15px 0;border-bottom:1px solid var(--line);font-size:17px;line-height:1.4}
.checklist li:before{content:"✓";font-weight:700;color:var(--green)}
.crosslist{margin:24px 0 0;padding:0;list-style:none;border-top:1px solid var(--line)}
.crosslist li{display:grid;grid-template-columns:28px 1fr;gap:12px;padding:15px 0;border-bottom:1px solid var(--line);font-size:17px;line-height:1.4}
.crosslist li:before{content:"×";font-weight:700;color:var(--red)}
.quote{font-size:clamp(28px,3.5vw,46px);line-height:1.2;letter-spacing:-.015em;font-weight:600;color:var(--primary);max-width:1050px;margin-top:52px}
.footer-nav{position:fixed;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:10px;padding:10px 14px;background:rgba(4,86,161,.96);backdrop-filter:blur(12px);z-index:20;border-top:1px solid #0456a1}
.footer-nav button{border:1px solid rgba(255,255,255,.35);background:#0456a1;color:#fff;border-radius:3px;padding:8px 13px;cursor:pointer;font-size:13px}
.footer-nav button:hover{background:#00649d}.progress{width:min(360px,32vw);height:4px;background:rgba(255,255,255,.25);overflow:hidden}.bar{height:100%;background:#00aad4;width:0%}
.slidecount{color:#e5f7fb;font-size:12px;min-width:64px;text-align:center;font-family:"Geist Mono",monospace}
a{color:var(--primary);text-decoration-thickness:1px;text-underline-offset:3px}
@media(max-width:900px){.slide{padding:28px 20px 82px}.grid,.two,.three,.four{grid-template-columns:1fr}.rule-row{grid-template-columns:52px 1fr}.rule-row span{grid-column:2}.flow-strip{grid-template-columns:1fr}.flow-cell{border-right:0;border-bottom:1px solid var(--line)}.sequence-rail{grid-template-columns:1fr}.seq{border-right:0;border-bottom:1px solid var(--line);min-height:0}.seq:last-child{border-bottom:0}.figure svg{min-width:760px}.diagram-slide .figure svg{width:900px;max-width:none;height:auto;min-width:900px}.pipeline-frame{min-height:430px}.slide-meta{font-size:12px}h1{font-size:52px}h2{font-size:42px}}
@media print{.slide{display:block;page-break-after:always;min-height:auto}.footer-nav{display:none}body{background:#fff}.pipeline-frame iframe{display:none}.bg-factory{display:none}}
.intro-grid{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);margin-top:30px}.plane-card{padding:24px;min-height:190px;border-right:1px solid var(--line)}.plane-card:last-child{border-right:0}.plane-card b{display:block;font-size:22px;margin-bottom:10px}.plane-card span{color:#444;font-size:15px;line-height:1.4}.plane-icon{width:48px;height:48px;border:1px solid #00649d;border-radius:4px;margin-bottom:24px;display:grid;place-items:center}.plane-icon svg{display:block}.meme{border:1px solid var(--line);background:#f2f2f3;margin-top:24px;padding:18px;border-radius:4px}.meme svg{width:100%;height:auto;display:block}.gov-highlight{background:#e5f7fb;font-weight:650}.ref-note{font-size:11px;color:var(--secondary);margin-top:12px}.question-list{border-top:1px solid var(--line);margin-top:28px}.question-list div{padding:18px 0;border-bottom:1px solid var(--line);font-size:22px;letter-spacing:-.02em}@media(max-width:900px){.intro-grid{grid-template-columns:1fr}.plane-card{border-right:0;border-bottom:1px solid var(--line)}}
.slide.active.centered{justify-content:center}
[data-title="Workflow"] h2{font-size:54px;margin:16px 0 8px}[data-title="Workflow"] .figure svg{height:62vh}
[data-title="Title"] h1{font-size:clamp(46px,6vw,82px);margin:28px 0 16px}[data-title="Title"] .plane-card{min-height:150px;padding:18px 22px}[data-title="Title"] .black{padding:20px 24px;margin-top:20px}.meme{padding:10px}.meme svg{width:min(720px,100%);margin:0 auto}.question-list div{padding:12px 0;font-size:19px}
.photo-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:24px}
.photo-card{margin:0;border:1px solid var(--line);border-radius:4px;overflow:hidden;background:#fff}
.photo-card img{width:100%;height:170px;object-fit:cover;display:block}
.photo-card figcaption{padding:14px 16px;display:grid;gap:5px}
.photo-card .kicker{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--cyan);font-weight:700}
.photo-card b{font-size:17px}
.photo-card .says{font-size:13.5px;color:#333;line-height:1.35}
.photo-card .sor{font-size:12px;color:var(--secondary)}
.chain-rail{display:grid;grid-template-columns:repeat(8,1fr);border:1px solid var(--line);border-radius:4px;margin-top:18px;background:#fff}
.chain-cell{position:relative;padding:16px 10px;border-right:1px solid var(--line);font-size:13.5px;font-weight:600;text-align:center;color:var(--primary)}
.chain-cell:last-child{border-right:0}
.chain-cell:not(:last-child)::after{content:"→";position:absolute;right:-7px;top:14px;z-index:2;font-size:13px;color:var(--cyan);background:#fff;padding:0 1px}
.keyaspects{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid var(--line);border-radius:4px;margin-top:22px;background:var(--surface-blue)}
.keyaspects div{padding:16px 20px;font-size:15px;font-weight:600;border-right:1px solid var(--line)}
.keyaspects div:last-child{border-right:0}
@media(max-width:900px){.photo-grid{grid-template-columns:1fr 1fr}.chain-rail{grid-template-columns:repeat(4,1fr)}}
.photo-plane{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:22px}
.photo-plane figure{margin:0;border:1px solid var(--line);border-radius:4px;overflow:hidden;background:#fff}
.photo-plane img{display:block;width:100%;height:132px;object-fit:cover;filter:saturate(.9) contrast(1.02)}
.photo-plane figcaption{padding:12px 16px 14px;display:grid;gap:4px}
.photo-plane .kicker{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--cyan);font-weight:700}
.photo-plane b{font-size:16.5px;letter-spacing:-.01em}
.photo-plane span.says{font-size:12.5px;color:#333;line-height:1.35}
.image-slide{padding:0 0 56px;background:#fff}
.image-slide .slide-inner{max-width:none;margin:0;width:100%;height:calc(100vh - 56px);display:grid;place-items:center}
.image-slide img{width:100%;height:100%;object-fit:contain;display:block;background:#fff}
.simple-figure svg{width:100% !important;height:auto !important;min-width:0 !important;margin:0}
@media(max-width:900px){.photo-plane{grid-template-columns:1fr}.photo-plane img{height:150px}.image-slide .slide-inner{height:calc(100vh - 56px)}}
@media print{.image-slide{padding:0}.image-slide .slide-inner{height:auto}.image-slide img{width:100%;height:auto}}
[data-title="Backup: QC release testing"] .slide-meta{padding-bottom:8px}
[data-title="Backup: QC release testing"] h2{margin:8px 0 4px !important;font-size:clamp(28px,3vw,38px) !important}
[data-title="Backup: QC release testing"] .slide-inner>p.small{margin-bottom:2px;font-size:12.5px}
[data-title="Backup: QC release testing"] .grid.two{margin-top:10px !important;gap:16px !important}
[data-title="Backup: QC release testing"] .simple-table th{padding-bottom:5px;font-size:10.5px;line-height:1.2}
[data-title="Backup: QC release testing"] .simple-table td{padding:7px 10px 7px 0;font-size:12px;line-height:1.3}
[data-title="Backup: QC release testing"] .tiny{margin-top:4px;font-size:10.3px;line-height:1.25}
[data-title="Backup: QC release testing"] .band,[data-title="Backup: QC release testing"] .black{padding:11px 14px !important}
[data-title="Backup: QC release testing"] .band strong,[data-title="Backup: QC release testing"] .black strong{font-size:13px !important;margin-bottom:4px}
[data-title="Backup: QC release testing"] .band p,[data-title="Backup: QC release testing"] .black p{font-size:11.5px !important;line-height:1.32;margin-top:4px !important}
</style>
</head>
<body>
<main class="deck">

<section class="slide active" data-title="Title">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>01</strong> · Team One</span><span>ISPE International Emerging Leader Hackathon</span></div>
<h1>ONE.</h1>
<p class="lede">Operational Network for Execution.<br>One connected pharma site for tablet manufacturing.</p>

<div class="photo-plane">
<figure><img src="photos/asrs.jpg" alt="Automated storage and retrieval shuttle carrying a pallet in a rack aisle"><figcaption><span class="kicker">01 · Warehouse</span><b>Stock and staging</b><span class="says">Pick and stage materials. The WMS owns stock.</span></figcaption></figure>
<figure><img src="photos/press-tuebingen.jpg" alt="Tablets leaving the turret of a rotary tablet press"><figcaption><span class="kicker">02 · Manufacturing</span><b>Compression</b><span class="says">Supply the line and send a sample. The MES owns the batch.</span></figcaption></figure>
<figure><img src="photos/hplc.jpg" alt="Sample vials in an HPLC autosampler"><figcaption><span class="kicker">03 · Quality lab</span><b>Test and release</b><span class="says">Test the sample and share the result. The LIMS owns the result.</span></figcaption></figure>
</div>
<p class="ref-note">Photos: QmcBeQ3G7DZCmY84uPgT (CC BY 4.0) · Robin Müller (CC BY-SA 3.0) · Martin Schaier (CC BY 4.0) · Wikimedia Commons</p>
</div>
</section>

<section class="slide" data-title="What is ONE">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>02</strong> · What is ONE</span><span>Problem and answer</span></div>
<h2>Each plane works. The handovers fail.</h2>
<div class="rule-list">
<div class="rule-row"><span class="num">01</span><b>Material waits</b><span>The warehouse has stock, but manufacturing does not know exactly where the sealed container is.</span></div>
<div class="rule-row"><span class="num">02</span><b>Valid materials can fail together</b><span>Each material can be inside specification. A bad combination of valid materials can still create a bad batch.</span></div>
<div class="rule-row"><span class="num">03</span><b>Proof is fragmented</b><span>Scans, airlock states, robot events, sensor values, and sample custody live in different systems.</span></div>
<div class="rule-row"><span class="num">04</span><b>Exceptions bounce</b><span>A wrong container or blocked granulation line crosses several teams before someone owns the decision.</span></div>
</div>
<div class="black"><strong>ONE is the coordination and evidence layer</strong><p>One shared handover record across warehouse, manufacturing, and quality control. The planes keep authority: WMS owns stock, MES owns the batch, LIMS owns the result. ONE does not replace them.</p></div>
</div>
</section>

<section class="slide image-slide" data-title="Case study">
<div class="slide-inner">
<img src="photos/case-study-osd.jpg" alt="Case study slide: GMP manufacturing of an oral solid dosage form, showing the process from dispensing through packaging">
</div>
</section>

<section class="slide compact-slide centered" data-title="Real equipment">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>04</strong> · Real equipment</span><span>Reference photos, not our pilot site</span></div>
<h2>The machines work. The record between them does not.</h2>
<div class="photo-grid">
<figure class="photo-card"><img src="photos/agv.jpg" alt="Automated guided vehicles carrying a trolley in a warehouse"><figcaption><span class="kicker">Warehouse</span><b>AGV fleet</b><span class="says">A numbered vehicle moves a sealed tote to the airlock.</span><span class="sor">Task state: fleet manager</span></figcaption></figure>
<figure class="photo-card"><img src="photos/airlock-crop.jpg" alt="Closed airlock door with interlock indicator light"><figcaption><span class="kicker">Transfer</span><b>Material airlock</b><span class="says">Door, interlock, and cycle count are logged by the room.</span><span class="sor">Door state: facility control</span></figcaption></figure>
<figure class="photo-card"><img src="photos/press-tuebingen.jpg" alt="Rotary tablet press turret ejecting tablets"><figcaption><span class="kicker">Manufacturing</span><b>Rotary press</b><span class="says">Force, weight, and speed become batch evidence.</span><span class="sor">Batch record: MES</span></figcaption></figure>
<figure class="photo-card"><img src="photos/hplc.jpg" alt="Sample vials in an HPLC autosampler"><figcaption><span class="kicker">Quality</span><b>Sample test</b><span class="says">The sealed sample is tested and the result is reviewed.</span><span class="sor">Result: LIMS</span></figcaption></figure>
</div>
<div class="black" style="padding:22px 26px;margin-top:22px"><strong style="font-size:21px">Four systems. Four proofs. No shared handover.</strong><p style="font-size:16px;margin-top:8px">Each asset proves its own step. The gap is the transfer between them: who held the tote, when the door opened, and which sample it became.</p></div>
<p class="ref-note">Photos: Wikimedia Commons · ek robotics GmbH (CC BY-SA 4.0) · Eliran t (CC BY-SA 4.0) · Robin Müller (CC BY-SA 3.0) · Martin Schaier (CC BY 4.0) · reference equipment, not our pilot site.</p>
</div>
</section>

<section class="slide diagram-slide" data-title="Simple architecture">
<div class="slide-inner">
<div class="slide-meta"><span><strong>05</strong> · Simple architecture</span><span>Main architecture diagram</span></div>
<h2>Simple architecture.</h2>
<div class="figure simple-figure">__SIMPLE_ARCH__</div>
<div class="figure-note"><span>MES keeps batch authority. ONE orchestrates execution tasks around it.</span><span>Backup slide 12 shows the detailed view.</span></div>
</div>
</section>

<section class="slide diagram-slide" data-title="End-to-end workflow">
<div class="slide-inner">
<div class="slide-meta"><span><strong>06</strong> · End-to-end workflow</span><span>Required artifact 2 of 7</span></div>
<h2>One end-to-end workflow.</h2>
<div class="figure">__E2E__</div>
<div class="figure-note"><span>Trigger: a manufacturing order released in ONE starts the chain. Reference: ISPE Baseline Guide Volume 8 and Plug and Produce principles.</span><span><a href="__DIAG__/build_editorial_diagrams.py">Diagram source</a> · <a href="anatomy-pipeline.html">Interactive factory illustration</a></span></div>
</div>
</section>



<section class="slide compact-slide" data-title="Clear responsibilities">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>07</strong> · Clear responsibilities</span><span>Success criterion, named exactly</span></div>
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
<div class="band"><strong>Adoption rule</strong><p>One owner per fact, never a shared one. ONE owns exactly one row. This adds a single validation scope and does not force requalification of the six systems above it.</p></div>
<p class="ref-note">Reference: APQ Guide: Cultural Excellence and Pharma 4.0 Holistic Digital Enablement.</p>
</div>
</section>

<section class="slide compact-slide centered" data-title="People and change">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>08</strong> · People and change</span><span>Brief deliverable: people and change</span></div>
<h2>People and change.</h2>
<p class="lede" style="font-size:clamp(21px,2.2vw,27px)">A people and change plan covering ownership, training, communication and acceptance.</p>
<h3 style="margin-top:34px;font-size:24px">Good communication</h3>
<div class="grid two" style="margin-top:18px;gap:24px">
<div class="band" style="margin-top:0;padding:28px 30px"><strong style="font-size:22px">Participative change management</strong><p style="font-size:18px;margin-top:10px">Involve employees actively. Employees test the robots and help shape the workflows.</p></div>
<div class="band" style="margin-top:0;padding:28px 30px"><strong style="font-size:22px">Reskilling and upskilling</strong><p style="font-size:18px;margin-top:10px">Maintain employability. Qualify employees for new tasks.</p></div>
</div>
<div class="black" style="padding:34px 36px;margin-top:30px"><strong style="font-size:28px">Ownership: the lead operator</strong><p style="font-size:18px;margin-top:10px">One lead operator can control several robots, so positions can be reduced over the long term. Training uses the responsibility table. The site flow owner communicates changes and runs exception drills before go-live.</p></div>
</div>
</section>

<section class="slide compact-slide centered" data-title="Recommendations">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>09</strong> · Recommendations</span><span>Open development and the ask</span></div>
<h2>Build the missing standard.</h2>
<div class="band" style="margin-top:24px;padding:30px 34px"><strong style="font-size:24px">Still to be developed</strong><p style="font-size:15px;margin-top:6px;color:var(--secondary)">Not covered today</p><ul style="margin:20px 0 0;padding-left:22px;font-size:18px;line-height:1.55;color:#242424"><li style="margin-bottom:10px"><strong>Handover event schema.</strong> Scan, seal, airlock, task, and result events.</li><li style="margin-bottom:10px"><strong>Mapping guide.</strong> Reuse ISA-95, OPC UA, SiLA 2, and VDA 5050.</li><li style="margin-bottom:10px"><strong>Validation guidance.</strong> Cover the append-only record.</li><li><strong>Evidence guidance.</strong> Support review by exception.</li></ul></div>
<div class="black" style="padding:28px 32px;margin-top:24px"><strong style="font-size:24px">The ask</strong><p style="font-size:20px;margin-top:8px">Publish one open handover schema. Prove it in one pilot.</p></div>
</div>
</section>

<section class="slide compact-slide centered" data-title="Thank you / open discussion">
<div class="bg-factory" aria-hidden="true"><iframe src="anatomy-pipeline.html?autoplay=1&amp;bare=1" tabindex="-1" scrolling="no" title=""></iframe></div>
<div class="slide-inner">
<div class="slide-meta"><span><strong>10</strong> · Open discussion</span><span>Thank you</span></div>
<h2>Thank you.</h2>

<p class="lede" style="margin-top:22px;font-size:clamp(20px,2.2vw,26px)">Questions and discussion. Team One.</p>
</div>
</section>

<section class="slide diagram-slide" data-title="Backup: detailed architecture">
<div class="slide-inner">
<div class="slide-meta"><span><strong>11</strong> · Backup</span><span>Detailed system architecture</span></div>
<h2>Backup: detailed system architecture.</h2>
<div class="figure">__ARCH__</div>
<div class="figure-note"><span>Detailed authority and orchestration view. Use for questions.</span><span><a href="__DIAG__/build_editorial_diagrams.py">Diagram source</a></span></div>
</div>
</section>

<section class="slide compact-slide" data-title="Backup: QC release testing">
<div class="slide-inner">
<div class="slide-meta"><span><strong>12</strong> · Backup</span><span>QC release testing</span></div>
<h2 style="font-size:clamp(30px,3.4vw,44px)">Backup: QC release testing.</h2>
<p class="small" style="margin-bottom:4px">Specification per ICH Q6A, methods per Ph. Eur. The tests QC must run, and the standards behind them.</p>
<div class="grid two" style="margin-top:14px;gap:22px">
<div>
<p class="small" style="font-weight:700;color:var(--primary);margin-bottom:6px">Required for release of an immediate-release tablet</p>
<table class="simple-table" style="margin-top:0;font-size:12.5px"><thead><tr><th>Test</th><th>Ph. Eur.</th><th>Why it stays in the laboratory</th></tr></thead><tbody>
<tr><td>Description</td><td>visual</td><td>Appearance of the finished tablet</td></tr>
<tr><td>Identification</td><td>2.2.29 or 2.2.24</td><td>Confirms the active in the unit</td></tr>
<tr><td>Assay</td><td>2.2.29</td><td>Content against the label claim</td></tr>
<tr><td>Related substances</td><td>2.2.29, ICH Q3B</td><td>Degradation products at trace level</td></tr>
<tr><td>Uniformity of dosage units</td><td>2.9.40</td><td>Content uniformity below 25 mg or 25 %</td></tr>
<tr><td>Dissolution</td><td>2.9.3</td><td>Disintegration 2.9.1 only where justified</td></tr>
<tr><td>Water content</td><td>2.5.12</td><td>Where the form or the stability needs it</td></tr>
<tr><td>Microbial limits</td><td>2.6.12, 2.6.13, 5.1.4</td><td>Unless justified and omitted</td></tr>
</tbody></table>
<p class="tiny" style="margin-top:6px">Hardness 2.9.8, friability 2.9.7 and individual tablet weight are in-process controls, not part of the specification.</p>
</div>
<div>
<p class="small" style="font-weight:700;color:var(--primary);margin-bottom:6px">Measured in line instead</p>
<table class="simple-table" style="margin-top:0;font-size:12.5px"><thead><tr><th>Step</th><th>In-line measurement</th></tr></thead><tbody>
<tr><td>Dispensing</td><td>Net weight, identity</td></tr>
<tr><td>Granulation</td><td>Impeller torque</td></tr>
<tr><td>Drying</td><td>Moisture by NIR</td></tr>
<tr><td>Milling</td><td>Particle size</td></tr>
<tr><td>Blending</td><td>Blend uniformity</td></tr>
<tr><td>Compression</td><td>Compression force</td></tr>
<tr><td>Coating</td><td>Coating thickness</td></tr>
<tr><td>Packaging</td><td>Seal and code check</td></tr>
</tbody></table>
<p class="tiny" style="margin-top:6px">Time sensitivity decides where a measurement belongs. The process must react within minutes, so these sit on the equipment. Release tests can afford hours.</p>
</div>
</div>
<div class="grid two" style="margin-top:16px;gap:22px">
<div class="band" style="margin-top:0;padding:14px 18px"><strong style="font-size:15px">Standards that carry this</strong><p style="font-size:12.5px;margin-top:6px">ISA-95 / IEC 62264 places every box on a level. OPC UA carries equipment and PAT data. OPC UA LADS covers the analytical devices in QC. SiLA 2 covers instrument services where LADS is absent. VDA 5050 covers the fleet. SAP interfaces bring order and batch down from L4.</p></div>
<div class="black" style="margin-top:0;padding:14px 18px"><strong style="font-size:15px">The connection that is still missing</strong><p style="font-size:12.5px;margin-top:6px">VDA 5050 ends at the vehicle, OPC UA at the equipment, LADS and SiLA 2 at the instrument, ISA-95 at the MES. None transfers custody of a batch between warehouse, manufacturing and the laboratory. That is the handover record.</p></div>
</div>
</div>
</section>

</main>
<nav class="footer-nav" aria-label="Slide controls">
<button id="prev" type="button">← Prev</button>
<div class="progress"><div class="bar" id="bar"></div></div>
<div class="slidecount" id="count">1 / 13</div>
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
html=html.replace('__ARCH__',arch).replace('__SIMPLE_ARCH__',simple_arch).replace('__E2E__',e2e).replace('__DIAG__',diag)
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
