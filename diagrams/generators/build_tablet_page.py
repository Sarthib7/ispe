from pathlib import Path

ROOT = Path('/Users/sarthiborkar/Desktop/ISPE')
source = (ROOT / 'manufacturing-explainer.html').read_text()
css = source.split('<style>', 1)[1].split('</style>', 1)[0]
svg = (ROOT / 'excalidraw/tablet-manufacturing-blueprint.svg').read_text()

custom_css = '''
    .blueprint-shell {
      padding: 14px;
      overflow: hidden;
    }

    .blueprint-canvas {
      overflow-x: auto;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: #ffffff;
    }

    .blueprint-canvas svg {
      display: block;
      width: 100%;
      min-width: 980px;
      height: auto;
    }

    .artifact-links {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 12px 0 14px;
    }

    .artifact-links a {
      display: inline-flex;
      align-items: center;
      min-height: 36px;
      padding: 7px 12px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: #ffffff;
      color: var(--ink);
      font-size: 0.86rem;
      font-weight: 760;
      text-decoration: none;
    }

    .mini-note {
      margin-top: 10px;
      color: var(--soft);
      font-size: 0.84rem;
    }

    .zone-list {
      display: grid;
      gap: 10px;
      margin: 14px 0 0;
      padding: 0;
      list-style: none;
    }

    .zone-list li {
      padding: 12px 14px;
      border-radius: 12px;
      background: #f8fafc;
      color: var(--muted);
    }

    .zone-list strong {
      color: var(--ink);
    }

    .sequence-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }

    .sequence-card {
      padding: 18px;
      border: 1px solid var(--line);
      border-radius: 15px;
      background: #ffffff;
    }

    .sequence-card h3 {
      margin-bottom: 8px;
    }

    .sequence-card ol {
      margin: 10px 0 0;
      padding-left: 20px;
      color: var(--muted);
    }

    .sequence-card li + li {
      margin-top: 6px;
    }

    .payload {
      margin: 0;
      padding: 18px;
      overflow-x: auto;
      border-radius: 14px;
      background: #111827;
      color: #e5e7eb;
      font-size: 0.84rem;
      line-height: 1.55;
    }

    .two-col {
      display: grid;
      grid-template-columns: minmax(0, 0.95fr) minmax(320px, 1.05fr);
      gap: 18px;
      align-items: start;
    }

    .check-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 10px;
    }

    .check-list li {
      position: relative;
      padding-left: 28px;
      color: var(--muted);
    }

    .check-list li::before {
      content: "";
      position: absolute;
      left: 0;
      top: 0.48em;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--green);
    }

    .figure-note {
      padding: 10px 12px;
      color: var(--soft);
      font-size: 0.84rem;
    }

    @media (max-width: 900px) {
      .sequence-grid,
      .two-col {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 640px) {
      .blueprint-shell {
        padding: 8px;
      }

      .blueprint-canvas svg {
        min-width: 860px;
      }
    }
'''

template = '''<!doctype>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tablet Manufacturing Blueprint | Connected OSD Operations</title>
  <style>%%STYLE%%</style>
</head>
<body>
<div class="page">
  <header class="hero">
    <div class="container hero-grid">
      <div>
        <p class="eyebrow">Small-molecule manufacturing blueprint</p>
        <h1>Tablet operations from warehouse to QC, explained as one system</h1>
        <p class="lede">A practical blueprint for oral solid dose manufacturing. It shows material movement, process rooms, airlocks, robot tasks, sensors, system ownership, and quality feedback.</p>
        <div class="hero-actions">
          <a class="button primary" href="#blueprint">Open the blueprint</a>
          <a class="button" href="excalidraw/tablet-manufacturing-blueprint.excalidraw" download>Download editable Excalidraw</a>
          <a class="button" href="#pilot">Use the pilot scope</a>
        </div>
      </div>
      <aside class="big-idea">
        <span class="label">The one-sentence idea</span>
        <p>MES owns batch execution. WMS owns inventory. LIMS and QMS own quality records. A thin orchestrator coordinates movement. A fleet manager only executes robot missions.</p>
      </aside>
    </div>
  </header>

  <div class="nav-wrap">
    <nav class="container nav" aria-label="Blueprint sections">
      <a href="#blueprint">Blueprint</a>
      <a href="#read">Read it</a>
      <a href="#material-flow">Material flow</a>
      <a href="#airlocks">Airlocks</a>
      <a href="#systems">Systems</a>
      <a href="#tasks">Tasks</a>
      <a href="#sensors">Sensors</a>
      <a href="#exceptions">Exceptions</a>
      <a href="#pilot">Pilot</a>
      <a href="#pitch">Pitch</a>
    </nav>
  </div>

  <main class="container">
    <section id="blueprint" aria-labelledby="blueprint-title">
      <div class="section-head">
        <div>
          <span class="kicker">Blueprint</span>
          <h2 id="blueprint-title">The full operating picture</h2>
        </div>
        <p>Scroll sideways on a small screen. Open the editable file if you want to move blocks or adapt the layout to your site.</p>
      </div>
      <div class="artifact-links">
        <a href="excalidraw/tablet-manufacturing-blueprint.excalidraw" download>Editable .excalidraw file</a>
        <a href="excalidraw/tablet-manufacturing-blueprint.svg" target="_blank" rel="noopener">Open full SVG</a>
        <a href="excalidraw/tablet-manufacturing-blueprint.svg" download>Download SVG</a>
        <a href="manufacturing-explainer.html">Open the general explainer</a>
      </div>
      <div class="card blueprint-shell">
        <div class="blueprint-canvas" role="img" aria-label="Small molecule tablet manufacturing blueprint showing warehouse, controlled manufacturing, airlocks, QC laboratory, digital systems, robot routes, sensors, tasks, and data extraction points">
%%SVG%%
        </div>
        <p class="figure-note">This is a conceptual reference architecture, not a qualified facility design. Room grades, pressure values, cleaning steps, and equipment sequence must follow the product and site procedure.</p>
      </div>
    </section>

    <section id="read" aria-labelledby="read-title">
      <div class="section-head">
        <div>
          <span class="kicker">Read it</span>
          <h2 id="read-title">How to read the blueprint in one minute</h2>
        </div>
        <p>Start with the physical areas. Then follow the colored routes. Finally read the digital control layer.</p>
      </div>
      <div class="grid-4">
        <article class="card card-pad principle" data-number="1">
          <h3>Start with the three physical zones</h3>
          <p>The warehouse is on the left. Controlled tablet manufacturing is in the middle. The QC laboratory is on the right.</p>
        </article>
        <article class="card card-pad principle" data-number="2">
          <h3>Follow the colored movement routes</h3>
          <p>Blue is material. Green is sample. Orange is finished goods, returns, or controlled waste. Purple is system control.</p>
        </article>
        <article class="card card-pad principle" data-number="3">
          <h3>Read the top layer as ownership</h3>
          <p>ERP, WMS, MES, LIMS, and QMS remain systems of record. The orchestrator does not replace them. It coordinates work between them.</p>
        </article>
        <article class="card card-pad principle" data-number="4">
          <h3>Use the yellow numbered points</h3>
          <p>Each yellow point is a place where the process creates useful digital proof. The key sits below the drawing.</p>
        </article>
      </div>
      <div class="callout amber" style="margin-top:16px">
        <strong>Important model.</strong>
        A robot does not need to cross every controlled boundary. A robot can hand a cart or container to another robot, a transfer cart, or a trained operator. The system still needs one continuous custody record.
      </div>
    </section>

    <section id="material-flow" aria-labelledby="material-flow-title">
      <div class="section-head">
        <div>
          <span class="kicker">Material flow</span>
          <h2 id="material-flow-title">How tablets move through the site</h2>
        </div>
        <p>The drawing shows a complete reference flow. A real product may skip steps. Direct compression can skip granulation and coating.</p>
      </div>
      <ol class="steps">
        <li><div><h3>ERP creates supply demand</h3><p>ERP sends the production plan and batch order. MES receives the approved recipe, batch size, equipment train, material list, and sampling plan.</p></div></li>
        <li><div><h3>WMS prepares released materials</h3><p>WMS selects released API and excipients by lot, status, location, expiry, and quantity. Quarantined or rejected lots stay blocked.</p></div></li>
        <li><div><h3>Warehouse picking creates the first proof point</h3><p>The operator or automation scans the container, lot, quantity, storage location, and task. This is data point 1.</p></div></li>
        <li><div><h3>MES or the operator creates transport demand</h3><p>The demand includes source, destination, required time, material identity, batch, quantity, container type, priority, and any cleaning or environmental constraint.</p></div></li>
        <li><div><h3>The orchestrator creates a transport task</h3><p>The orchestrator checks warehouse availability, line readiness, airlock state, robot availability, and priority. It then sends executable work to the fleet manager.</p></div></li>
        <li><div><h3>The fleet manager executes movement</h3><p>The fleet manager selects the AMR, manages traffic, battery state, docking, doors, lifts, and route execution. It does not decide batch quality or material acceptance.</p></div></li>
        <li><div><h3>MAL-1 controls the boundary crossing</h3><p>The robot or transfer cart enters the material airlock. The system scans identity, checks the task, controls door interlocks, and records the transfer. This is data point 2.</p></div></li>
        <li><div><h3>Dispensing verifies the material before use</h3><p>The operator scans the container and weighs the required amount. The scale, barcode, operator, recipe target, actual weight, and tolerance result enter the batch record.</p></div></li>
        <li><div><h3>Manufacturing executes the tablet process</h3><p>Typical steps are dispensing, granulation, blending, compression, coating, and packaging. Each step writes process state, alarms, critical parameters, consumption, yield, and reject data.</p></div></li>
        <li><div><h3>Finished goods return to the warehouse</h3><p>Packaging confirms quantity and serialization data where required. Finished goods move back through controlled transfer into warehouse status control.</p></div></li>
      </ol>
    </section>

    <section id="airlocks" aria-labelledby="airlocks-title">
      <div class="section-head">
        <div>
          <span class="kicker">Airlocks</span>
          <h2 id="airlocks-title">Treat every airlock as a controlled process</h2>
        </div>
        <p>An airlock is not just a door. It is a controlled state machine with identity, time, pressure, cleaning, and proof.</p>
      </div>
      <div class="sequence-grid">
        <article class="sequence-card">
          <h3>MAL-1: material airlock</h3>
          <p>Used for API, excipients, packaging components, empty containers, finished goods, and controlled waste.</p>
          <ol>
            <li>Scan the task and container.</li>
            <li>Open only the outer door.</li>
            <li>Move the robot or cart inside.</li>
            <li>Close and lock the outer door.</li>
            <li>Run transfer, wiping, disinfection, unpacking, or dwell time if required.</li>
            <li>Open only the inner door.</li>
            <li>Confirm the receiving cart or operator.</li>
          </ol>
        </article>
        <article class="sequence-card">
          <h3>PAL: personnel airlock</h3>
          <p>Used for operators and technicians. It normally connects to gowning and hygiene procedures.</p>
          <ol>
            <li>Read badge or training status.</li>
            <li>Control entry occupancy.</li>
            <li>Control gowning sequence where required.</li>
            <li>Record manual override as an exception.</li>
          </ol>
        </article>
        <article class="sequence-card">
          <h3>Sample airlock or pass-through</h3>
          <p>Used for sealed IPC and QC samples moving from production toward the laboratory.</p>
          <ol>
            <li>Scan sample ID and seal.</li>
            <li>Check destination and test priority.</li>
            <li>Record time in and time out.</li>
            <li>Confirm receipt on the QC side.</li>
          </ol>
        </article>
      </div>
      <div class="table-wrap" style="margin-top:16px">
        <table>
          <thead>
            <tr>
              <th>Control</th>
              <th>Rule</th>
              <th>Data to keep</th>
              <th>Primary owner</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Door interlock</strong></td>
              <td>Do not allow both doors open together unless the approved design requires it.</td>
              <td>Outer door state, inner door state, interlock state, alarm, timestamp.</td>
              <td>Automation or facilities</td>
            </tr>
            <tr>
              <td><strong>Identity check</strong></td>
              <td>Scan before release into the cleaner or controlled side.</td>
              <td>Task ID, container or sample ID, lot, destination, scan result.</td>
              <td>Orchestrator</td>
            </tr>
            <tr>
              <td><strong>Cleaning or dwell</strong></td>
              <td>Follow the site procedure. Do not invent a universal disinfection rule.</td>
              <td>Cycle start, cycle end, recipe or method, dwell time, completion status.</td>
              <td>Manufacturing operations</td>
            </tr>
            <tr>
              <td><strong>Pressure cascade</strong></td>
              <td>Design values are site and product specific. OSD containment needs may differ from sterile operations.</td>
              <td>Pressure difference, temperature, humidity, filter or HVAC alarm.</td>
              <td>Facilities and automation</td>
            </tr>
            <tr>
              <td><strong>Manual override</strong></td>
              <td>Always alarm it. Require a reason and a responsible person.</td>
              <td>User, reason, time, duration, affected task, affected batch or sample.</td>
              <td>Manufacturing supervisor</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="systems" aria-labelledby="systems-title">
      <div class="section-head">
        <div>
          <span class="kicker">Systems</span>
          <h2 id="systems-title">Who owns which decision</h2>
        </div>
        <p>Use ISA-95 as a shared reference. Do not turn it into the pitch itself. The judges need clear responsibilities.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>System or layer</th>
              <th>Owns</th>
              <th>Does not own</th>
              <th>Main connections</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>ERP</strong></td>
              <td>Enterprise plan, purchasing, production order, high-level material demand.</td>
              <td>Robot routing, equipment control, sample custody.</td>
              <td>MES, WMS.</td>
            </tr>
            <tr>
              <td><strong>WMS</strong></td>
              <td>Inventory, lot status, storage location, picking, staging, warehouse confirmation.</td>
              <td>Batch execution, process parameters, QC result.</td>
              <td>ERP, MES, orchestrator.</td>
            </tr>
            <tr>
              <td><strong>MES</strong></td>
              <td>Recipe, batch execution, electronic batch record, material consumption, line use, manufacturing confirmation.</td>
              <td>Robot traffic control, warehouse inventory truth, laboratory test execution.</td>
              <td>ERP, WMS, equipment, historian, LIMS, orchestrator.</td>
            </tr>
            <tr>
              <td><strong>Orchestrator</strong></td>
              <td>Cross-area work request, priority calculation, transport task state, handover contract, exception routing.</td>
              <td>Batch release, inventory truth, robot traffic, test approval.</td>
              <td>MES, WMS, LIMS, fleet manager, door and airlock services.</td>
            </tr>
            <tr>
              <td><strong>Fleet manager</strong></td>
              <td>Robot assignment, traffic, navigation, docking, battery, parking, mission execution.</td>
              <td>Business priority, batch acceptance, quality disposition.</td>
              <td>AMR or AGV fleet, orchestrator, doors, lifts.</td>
            </tr>
            <tr>
              <td><strong>Sensor and event layer</strong></td>
              <td>Physical truth: scans, weights, positions, door states, pressure, machine state, alarms.</td>
              <td>Business meaning by itself.</td>
              <td>PLC, OPC UA, historian, MES, orchestrator.</td>
            </tr>
            <tr>
              <td><strong>LIMS</strong></td>
              <td>Sample registration, test execution, result entry, laboratory status.</td>
              <td>Batch execution and material movement.</td>
              <td>QC instruments, MES, QMS, orchestrator.</td>
            </tr>
            <tr>
              <td><strong>QMS</strong></td>
              <td>Deviation, CAPA, change control, quality disposition, release decision.</td>
              <td>Robot movement and warehouse inventory.</td>
              <td>MES, LIMS, quality team.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <article class="card card-pad">
          <h3>ISA-95 reference mapping</h3>
          <ul class="zone-list">
            <li><strong>Level 4:</strong> ERP and enterprise planning.</li>
            <li><strong>Level 3:</strong> MES, WMS, LIMS, QMS, and operations orchestration.</li>
            <li><strong>Level 2:</strong> SCADA, equipment control, fleet manager, historians.</li>
            <li><strong>Level 1:</strong> PLC, sensors, barcode readers, scales, door contacts.</li>
            <li><strong>Level 0:</strong> physical material, tablet process, robot, room, and sample.</li>
          </ul>
        </article>
        <article class="card card-pad">
          <h3>Integration contracts that matter</h3>
          <ul class="zone-list">
            <li><strong>MES to orchestrator:</strong> material demand, sample demand, priority context, line destination.</li>
            <li><strong>WMS to orchestrator:</strong> availability, pick status, container identity, staging location.</li>
            <li><strong>Orchestrator to fleet:</strong> executable transport mission, pickup, drop-off, deadline, constraints.</li>
            <li><strong>Fleet to orchestrator:</strong> mission accepted, started, blocked, completed, failed, robot state.</li>
            <li><strong>LIMS to MES and QMS:</strong> sample status, result, out-of-specification state, review status.</li>
          </ul>
        </article>
      </div>
    </section>

    <section id="tasks" aria-labelledby="tasks-title">
      <div class="section-head">
        <div>
          <span class="kicker">Tasks</span>
          <h2 id="tasks-title">The task model makes the system executable</h2>
        </div>
        <p>Keep business meaning in the orchestrator. Keep movement execution in the fleet manager.</p>
      </div>
      <div class="two-col">
        <div class="card card-pad">
          <h3>Transport task state machine</h3>
          <p class="small-copy">Use this for material, finished goods, waste, and samples. Add business-specific states where needed.</p>
          <ul class="zone-list">
            <li><strong>requested:</strong> a system or user asked for movement.</li>
            <li><strong>scheduled:</strong> priority, route, time window, and constraints are known.</li>
            <li><strong>picked_up:</strong> the object entered robot or courier custody.</li>
            <li><strong>in_transit:</strong> the object is moving or waiting in a controlled transfer.</li>
            <li><strong>delivered:</strong> physical delivery happened, but business confirmation is still open.</li>
            <li><strong>confirmed:</strong> the receiving system or person accepted the object.</li>
            <li><strong>exception:</strong> mismatch, timeout, blockage, rejection, door fault, or manual override.</li>
          </ul>
        </div>
        <div>
          <pre class="payload">{
  "task_id": "TT-2026-000184",
  "type": "material_transfer",
  "batch_id": "TAB-1042",
  "material": "microcrystalline cellulose",
  "lot": "MCC-88A",
  "quantity": {"value": 24.5, "unit": "kg"},
  "container_id": "BIN-034",
  "source": "warehouse.staging_a.bin_034",
  "destination": "dispensing.room_01.scale_01",
  "route_constraints": ["MAL-1", "controlled_corridor"],
  "priority": {
    "line_stoppage_risk": "high",
    "quality_risk": "normal",
    "time_criticality": "normal"
  },
  "handover_required": true,
  "receiver_confirmation": "operator_scan",
  "state": "scheduled"
}</pre>
          <p class="mini-note">The fleet manager does not need the full batch context. It needs the executable mission, constraints, and feedback channel. The orchestrator keeps the business context.</p>
        </div>
      </div>
    </section>

    <section id="sensors" aria-labelledby="sensors-title">
      <div class="section-head">
        <div>
          <span class="kicker">Sensors</span>
          <h2 id="sensors-title">What to measure and why</h2>
        </div>
        <p>Sensors provide physical truth. MES, WMS, LIMS, and the orchestrator turn that truth into controlled decisions.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Point</th>
              <th>Sensor or source</th>
              <th>Data extracted</th>
              <th>Decision supported</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>1. Warehouse pick</strong></td><td>Barcode or RFID, scale, WMS scan</td><td>Material, lot, quantity, location, picker, time</td><td>Correct release and inventory deduction</td></tr>
            <tr><td><strong>2. MAL-1</strong></td><td>RFID, door contacts, interlock, cart presence, pressure</td><td>Identity, door cycle, transfer time, override, custody state</td><td>Controlled area entry and chain of custody</td></tr>
            <tr><td><strong>3. Dispensing</strong></td><td>Scale, barcode, terminal, badge</td><td>Target weight, actual weight, tolerance, operator, container</td><td>Batch correctness and eBR evidence</td></tr>
            <tr><td><strong>4. Granulation</strong></td><td>PLC and process sensors</td><td>Time, temperature, torque, spray or energy state, alarms</td><td>Process control and batch review</td></tr>
            <tr><td><strong>5. Compression</strong></td><td>Tablet press sensors and IPC controls</td><td>Speed, force, weight, hardness, rejects, sample trigger</td><td>Process control, IPC sampling, deviation detection</td></tr>
            <tr><td><strong>6. Packaging</strong></td><td>Vision, count, serialization, checkweigher</td><td>Pack result, count, reject, serial status, line state</td><td>Release evidence and finished goods accuracy</td></tr>
            <tr><td><strong>7. IPC station</strong></td><td>Barcode, balance, hardness tester, seal check</td><td>Sample ID, seal, test type, creation time, priority</td><td>Sample validity and transport urgency</td></tr>
            <tr><td><strong>8. Sample airlock</strong></td><td>Scanner, door contacts, timer, seal check</td><td>Custody transfer, dwell time, door state, seal state</td><td>Sample chain of custody</td></tr>
            <tr><td><strong>9. QC receiving</strong></td><td>LIMS scan, instrument interface</td><td>Receipt, condition, test start, result status</td><td>QC turnaround and batch review</td></tr>
            <tr><td><strong>10. Fleet</strong></td><td>AMR telemetry and fleet manager</td><td>Robot ID, pose, battery, mission state, blocked reason</td><td>Replanning, escalation, service prediction</td></tr>
            <tr><td><strong>11. HVAC and rooms</strong></td><td>Pressure, temperature, humidity, filter alarms</td><td>Room state, pressure cascade, environmental excursion</td><td>Controlled area suitability and deviation detection</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="exceptions" aria-labelledby="exceptions-title">
      <div class="section-head">
        <div>
          <span class="kicker">Exceptions</span>
          <h2 id="exceptions-title">Three failures worth showing</h2>
        </div>
        <p>Each exception needs a first owner, an escalation path, and a record. Do not say only “the system handles it”.</p>
      </div>
      <div class="grid-3">
        <article class="card card-pad">
          <span class="tag red">Exception 1</span>
          <h3 style="margin-top:10px">Wrong lot reaches dispensing</h3>
          <p class="small-copy">The scan does not match the batch order. The operator rejects the handover. The material remains unused and controlled. WMS receives a correction task. MES and the event log record the rejection. QA decides whether a deviation is needed.</p>
        </article>
        <article class="card card-pad">
          <span class="tag amber">Exception 2</span>
          <h3 style="margin-top:10px">MAL door does not release</h3>
          <p class="small-copy">The interlock or pressure state blocks transfer. The fleet manager marks the mission blocked. The orchestrator replans or queues the task. Automation owns the door fault. Manufacturing decides whether line impact exists.</p>
        </article>
        <article class="card card-pad">
          <span class="tag blue">Exception 3</span>
          <h3 style="margin-top:10px">Time-critical QC sample is delayed</h3>
          <p class="small-copy">The orchestrator compares elapsed time with the sample stability or method window. It tries another robot or route. If no valid robot route exists, it escalates to a trained human courier. QC and manufacturing receive status updates.</p>
        </article>
      </div>
    </section>

    <section id="pilot" aria-labelledby="pilot-title">
      <div class="section-head">
        <div>
          <span class="kicker">Pilot</span>
          <h2 id="pilot-title">A realistic pilot that does not boil the ocean</h2>
        </div>
        <p>Use one material flow and one sample flow. Prove the interface and ownership model before scaling the equipment train.</p>
      </div>
      <div class="grid-2">
        <article class="card card-pad">
          <h3>Pilot scope</h3>
          <ul class="check-list">
            <li>One warehouse staging location.</li>
            <li>One controlled material airlock, or a simulated airlock interface.</li>
            <li>One dispensing or weighing position.</li>
            <li>One direct-compression line or one tablet press.</li>
            <li>One IPC station and one sample pass-through.</li>
            <li>One QC receiving bench.</li>
            <li>One AMR and one fleet manager.</li>
            <li>One thin orchestration service or prototype workflow engine.</li>
          </ul>
        </article>
        <article class="card card-pad">
          <h3>What the pilot must prove</h3>
          <ul class="check-list">
            <li>WMS can publish pick and staging status.</li>
            <li>MES can publish batch demand and receiving rules.</li>
            <li>The orchestrator can create and track a transport task.</li>
            <li>The fleet manager can execute and report mission state.</li>
            <li>The airlock can expose door, interlock, scan, and dwell events.</li>
            <li>Dispensing can accept or reject the material handover.</li>
            <li>QC can confirm sample receipt and return test status.</li>
            <li>Every exception has an owner and a timestamped record.</li>
          </ul>
        </article>
      </div>
      <div class="callout green" style="margin-top:16px">
        <strong>Recommended pilot product type.</strong>
        Use a direct-compression tablet process if possible. It keeps the pilot small because it avoids granulation and coating. The architecture still scales to those steps later.
      </div>
    </section>

    <section id="pitch" aria-labelledby="pitch-title">
      <div class="section-head">
        <div>
          <span class="kicker">Pitch</span>
          <h2 id="pitch-title">How to explain it in ten minutes</h2>
        </div>
        <p>Use the blueprint as the single system diagram. Then zoom into the three most important ideas.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Say this</th>
              <th>Show this</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>0:00 to 1:00</strong></td>
              <td>Tablet manufacturing already has systems. The problem is controlled coordination across physical and digital boundaries.</td>
              <td>Whole blueprint.</td>
            </tr>
            <tr>
              <td><strong>1:00 to 3:00</strong></td>
              <td>Materials move from warehouse control into dispensing and production. Finished goods return to warehouse control.</td>
              <td>Blue and orange routes.</td>
            </tr>
            <tr>
              <td><strong>3:00 to 4:30</strong></td>
              <td>Samples move in the opposite direction toward IPC and QC. The result returns to batch review and quality disposition.</td>
              <td>Green route and QC rooms.</td>
            </tr>
            <tr>
              <td><strong>4:30 to 6:00</strong></td>
              <td>Airlocks are controlled transfer processes. They create door, scan, dwell, pressure, and custody events.</td>
              <td>Airlock detail panel.</td>
            </tr>
            <tr>
              <td><strong>6:00 to 7:30</strong></td>
              <td>MES, WMS, LIMS, and QMS stay systems of record. The orchestrator coordinates. The fleet manager executes movement.</td>
              <td>Digital control layer.</td>
            </tr>
            <tr>
              <td><strong>7:30 to 9:00</strong></td>
              <td>The pilot proves one inbound material flow and one outbound sample flow with real exception ownership.</td>
              <td>Task lifecycle and exception branch.</td>
            </tr>
            <tr>
              <td><strong>9:00 to 10:00</strong></td>
              <td>The scale-up path adds more rooms, equipment, robot types, and controlled boundaries without changing the ownership model.</td>
              <td>Roadmap or final summary.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="callout" style="margin-top:16px">
        <strong>Strong closing sentence.</strong>
        This design does not add another monolithic platform. It keeps each system in its role and adds a thin, auditable coordination layer for cross-boundary work.
      </div>
    </section>
  </main>
</div>
</body>
</html>
'''

html = template.replace('%%STYLE%%', css + custom_css).replace('%%SVG%%', svg)
out = ROOT / 'tablet-blueprint.html'
out.write_text(html)
print('wrote', out, 'bytes', len(html))
