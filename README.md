# ISPE Hackathon: ONE connected tablet manufacturing

This repository contains Team One's presentation and supporting artifacts for the connected oral solid dose manufacturing challenge.

## Use these first

| Need | Open | Use |
|---|---|---|
| Newest 8-slide presentation | `index.html` | Present this file. Use the arrow keys. |
| Same newest presentation, explicit name | `NEWEST-tablet-presentation.html` | Share or download this copy. It is identical to `index.html`. |
| PowerPoint version | `ONE-tablet-presentation.pptx` | Present in PowerPoint, Keynote, or Google Slides. Slides are fixed images of the newest deck. |
| Diagram generator | `diagrams/current/build_editorial_diagrams.py` | Edit this Python file, run it, then run `build_presentation.py`. It writes the editorial system, focus, and workflow SVGs. |
| Earlier Excalidraw sketches | `diagrams/archive/` | Earlier hand-drawn diagram iterations. Not used in the newest deck. |
| Draft history | `drafts/` | Compare Draft 1 and Draft 2. |

## Supporting material

| Need | Open |
|---|---|
| Manufacturing explainer | `supporting/manufacturing-explainer.html` |
| Tablet blueprint guide | `supporting/tablet-blueprint.html` |
| Narrative planning notes | `supporting/narrative-plan.txt` |
| Interactive factory illustration | `anatomy-pipeline.html` | Standalone animated isometric factory. Linked from slide 8. |
| Interactive pipeline prototype | `interactive-pipeline/index.html` |
| Verification screenshots | `assets/verification/` |
| Original challenge photo | `assets/context/hackathon-challenge.jpg` |

## Newest presentation status

`index.html` and `NEWEST-tablet-presentation.html` are byte-identical. Both contain the newest 8-slide deck.

The deck uses the product name **ONE · Operational Network for Execution**. It covers:

1. Simple title with the challenge statement.
2. What is ONE: handover pain points and the coordination answer.
3. System architecture (required artifact).
4. Manufacturing zoom, the assigned scope.
5. End-to-end workflow (required artifact), linked to the interactive factory.
6. Scope and requirements: exceptions, pilot, roadmap, people, supplier recommendations, super brief.
7. Clear responsibilities and data governance.
8. Open discussion.
10. Open discussion and thank-you close.

The interactive pipeline is not part of the newest deck. It remains in `interactive-pipeline/` as a backup and future demonstration artifact.

## Edit the newest deck

1. Open the required `.excalidraw` file in `diagrams/current/`.
2. Edit it in Excalidraw.
3. Export the SVG with the same filename in `diagrams/current/`.
4. Edit `build_presentation.py` for text or slide-structure changes.
5. Run this command from the repository root:

```bash
python3 build_presentation.py
```

The script writes both `index.html` and `NEWEST-tablet-presentation.html`.

## Verification of the newest deck

The newest deck was checked in Brave before packaging:

- 10 slides loaded.
- No slide exceeded the 900 px desktop viewport at 1440×900.
- Mobile width 390 px had no horizontal page overflow.
- Keyboard navigation and hash links `#4` and `#s8` worked.
- The browser showed 0 console messages and 0 page errors.

## What is not included

- `reference-pdfs/` and `reference-text/` are not published. They contain third-party ISPE reference material and are not required to open the deck.
- `node_modules/` is not published. It is a generated dependency directory.
- `renderer.bundle.js` is not published. It is a generated renderer artifact.
- `draft2-pre-restructure` is not a separate folder. Its presentation file was byte-identical to Draft 2.

## Repository map

| Path | Purpose |
|---|---|
| `index.html` | Newest presentation for browser use. |
| `NEWEST-tablet-presentation.html` | Explicitly named copy of the newest presentation. |
| `ONE-tablet-presentation.pptx` | PowerPoint export of the newest deck. Regenerate it after slide edits. |
| `build_presentation.py` | Builds the newest presentation from the current SVG files. |
| `slides/` | Older presentation versions. |
| `drafts/` | Frozen draft snapshots. |
| `diagrams/` | Current and archived editable diagrams. |
| `supporting/` | Explainers, blueprint guide, and planning notes. |
| `interactive-pipeline/` | Detailed interactive prototype and experiments. |
| `assets/` | Verification screenshots and challenge context. |

## Interactive factory source

`anatomy-pipeline-src/build.mjs` is the generator for `anatomy-pipeline.html`. Edit it, run `node build.mjs` inside a copy of the anatomy-pipeline folder with `iso-kit.mjs`, then copy the output over `anatomy-pipeline.html`. The full build folder with verification evidence stays in the local ISPE workspace. The generated HTML supports query parameters: `?autoplay=1` starts the process on load, `?bare=1` hides all controls and text (used for the deck background), `?step=N` jumps to a step.
