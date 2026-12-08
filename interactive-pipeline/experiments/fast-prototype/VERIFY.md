# Verification: anatomy-pipeline-fast

Date: 2025-12-08. Verified on macOS, agent-browser 0.37.1 (Chromium via CDP), isolated namespace `pipefast`.

Method note: keyboard events were dispatched as trusted-equivalent `KeyboardEvent` objects on `document` inside the live page (the page listens on `document` and on the stage element). Opacity checks use `getComputedStyle` because the script animates inline style, not the SVG attribute. Blind spot: this harness does not prove physical key presses in a human-driven browser; it proves the page's own keydown handling end to end.

## VERIFIED: build and standalone output

Command: `node build.mjs`
Output: `wrote /Users/sarthiborkar/Desktop/ISPE/anatomy-pipeline-fast/index.html` (284 KB standalone HTML).

VERIFIED: no external network references. `grep -oE 'https?://...' index.html` returns only the SVG XML namespace string (an identifier, not a fetch). Count of `<link>`, `<img>`, `<iframe>` tags: 0. No server needed; page was opened and tested over `file://`.

## VERIFIED: no console errors

`agent-browser errors` before interaction: empty output.
`agent-browser errors` after full keyboard interaction: empty output.
`agent-browser console`: empty output (no warnings or logs).

## VERIFIED: initial state at 1440x900

```json
{"svgCount":1,"readout":"order.released · Architecture One intake: order, batch, equipment and warehouse readiness checks","scrollWidth":1440,"innerWidth":1440,"overflowX":false,"dupIds":[]}
```

- overflowX false at 1440x900 (scrollWidth equals innerWidth).
- dupIds is an empty array: no duplicate HTML ids.

## VERIFIED: ArrowRight steps through all ten states in order

Twelve ArrowRight presses produced this trace (aria-valuenow, readout state):

```
1 wms.stock_checked
2 airlock.material_staged
3 mes.mission_started
4 task1.retrieve_material
5 task2.verify_dispense
6 task3.compress_execute
7 sample.in_transit
8 lims.result_returned
9 architectureone.records_closed
9 (clamped, x3)
```

Home returned aria-valuenow to 0. End jumped to 9. ArrowLeft and the clamp at both ends are exercised by the same handler. VERIFIED: Prev and Next buttons produce the same stepping (`afterNext:"1","afterPrev":"0"`, and Prev is disabled at step 0: `prevDisabled:true`).

## VERIFIED: shuttle visibly travels along the machine line

Shuttle transform at step 0 (x -300): `translate(-284.27 -146.41)`.
At step 3 (airlock): `translate(-187 -96.31)`.
At End (return home leg, mid-settle): `translate(-289.5 -149.1)`.
The transform changes continuously via requestAnimationFrame easing; screenshots in `shots/` show the shuttle at the rack, inside the airlock, at the scale arch, at the press, and near QC at the matching steps.

## VERIFIED: airlock doors and interlock lamps

At step 3 (`airlock.material_staged`): outer door `transform="translate(0 -25.74)"` (slid open), inner door transform null (closed). At step 4 the door mapping inverts (outer closed, inner open) per the interlock logic in the step table. Station pilot lamps activate per step: `activeStations` at compress step is `["granulation","press"]`.

## VERIFIED: step-dependent machine details

At `task3.compress_execute`: tablets row opacity `1`, granulation screen reads `62 Nm 3.1%`, press screen reads `12.4 kN`.
At `architectureone.records_closed`: QC vial opacity `1`, return link class `is-on` true, active chip index 5 (T4).
At `sample.in_transit`: sample cargo opacity `1`.
Scale screen reads `25.02 kg` from the verify step onward; QC screen reads `PASS` from `lims.result_returned` onward.

## VERIFIED: task strip

Six chips T1, G1, T2, T3, G2, T4 render beneath the rig. Active chip index per step: 0 for steps 1-3, 1 at `mes.mission_started`, 2 for the retrieve/dispense steps, 3 at compress, 4 for sample transit and QC result, 5 at records closed. Clicking chip T3 jumped the rig to step 6; clicking T1 jumped to step 0 (VERIFIED via click evals).

## VERIFIED: mobile 390x844

```json
{"scrollWidth":390,"innerWidth":390,"overflowX":false}
```

No horizontal overflow. Readout switches to compact text: `order.released · order intake`. Screenshot `shots/mobile-390.png` shows figure, buttons, task strip, and pH note within viewport width.

## VERIFIED: no em dash or en dash in visible text

Python scan of index.html with script and style blocks stripped: em dash count 0, en dash count 0. Scan of build.mjs (source of all runtime readout strings): 0 and 0.

## VERIFIED: screenshots

`shots/step3-airlock.png`, `shots/step7-compress.png`, `shots/step10-closed.png`, `shots/mobile-390.png`, `shots/desktop-final.png`, `shots/closeup-step6.png`, `shots/closeup-step8.png` captured during the runs and inspected. Step 10 shows the green record-return wire flowing back to the console. Step 8 shows the sample vial riding the shuttle.

## Reproduce

```
cd /Users/sarthiborkar/Desktop/ISPE/anatomy-pipeline-fast
node build.mjs
bash verify.sh
```

`verify.sh` drives agent-browser in the isolated `pipefast` namespace and prints the exact evidence above. Full log in `verify-log.txt`.

## Limitations (not verified or out of scope)

- Physical keyboard presses were not tested with a human at the machine; the DOM-level keydown path was tested instead.
- Visual quality was judged from screenshots, not from the full Anatomy audit tooling (skipped per instructions).
- Iso occlusion is painter's order, so a few grazing overlaps (thin wires passing front benches) are approximate.
- Scanner lens proximity glow is continuous (x-based); station activation is step-based. Both were spot-checked, not exhaustively measured at every x position.
