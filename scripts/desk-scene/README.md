# Portfolio studio scenes

Open one of the packed Blender 4.4 files in [masters](masters) to edit the mesh, materials, lights, screen artwork or camera animation. The portrait and landscape cameras in each file correspond to the web plates.

| Scene | Portfolio preview | Editable file |
| --- | --- | --- |
| Road Case | `/#road-case` | [road-case.blend](masters/road-case.blend) |
| Light Table | `/#light-table` | [light-table.blend](masters/light-table.blend) |
| Darkroom | `/#darkroom` | [darkroom.blend](masters/darkroom.blend) |

Run the portfolio locally and open a preview path to start with that scene powered down. Turn On enters the desktop. Start → Turn Off returns to the same studio. Light Table is the default for a fresh visit. Its round physical power key also starts the portfolio. [Light Table authoring source](light-table/README.md)

The browser loads a standby WebP for the viewport and draws the boot screen over it. `public/desk-scene/projections.json` records each camera’s four screen corners in clockwise order from the top left, as fractions of image width and height. If you move a camera or the glass, re-export that camera’s plate and screen coordinates together.

To regenerate the desktop wallpaper, run `python3 scripts/desk-scene/prints.py` from the repository root with Pillow installed.
