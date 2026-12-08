# Diagrams

## Current files

Use these files for the newest presentation:

| Diagram | Editable source | Rendered SVG |
|---|---|---|
| System authority map | `current/architecture-one-system.excalidraw` | `current/architecture-one-system.svg` |
| Manufacturing focus view | `current/architecture-one-manufacturing-focus.excalidraw` | `current/architecture-one-manufacturing-focus.svg` |
| Connected batch workflow | `current/tablet-simple-e2e.excalidraw` | `current/tablet-simple-e2e.svg` |

## Edit workflow

1. Open the `.excalidraw` file in Excalidraw.
2. Edit the diagram.
3. Export the SVG.
4. Replace the matching `.svg` file in `current/`.
5. Run `python3 build_presentation.py` from the repository root.

## Other folders

- `archive/` contains earlier blueprint and workflow versions.
- `generators/` contains the Python and JavaScript scripts used during development.

The generator scripts are provenance material. Teammates can edit the `.excalidraw` files directly without using those scripts.
