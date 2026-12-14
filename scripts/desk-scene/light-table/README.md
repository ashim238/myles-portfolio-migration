# Light Table

The [packed Blender file](../masters/light-table.blend) opens on the powered terminal. Play frames 1–84 for the 3.5-second camera move. The wide and portrait cameras stay fixed so the HTML boot screen and the physical power key line up with their renders.

## Rebuild from source

These commands run in this directory on macOS with Blender 4.4 and Python 3 with Pillow. Use the Blender binary in the application bundle if `blender` is not on your path.

```sh
python3 source/plates.py
blender -b --python-exit-code 1 -P source/scene.py
blender -b light-table.blend --python-exit-code 1 -P source/power_target.py -- power.json
blender -b light-table.blend --python-exit-code 1 -P source/check_scene.py
```

The print and screen textures come from the [striped MDT master](source/striped-mdt.png), captured from the portfolio boot wordmark. The paper uses offset cyan and vermilion ink. The CRT and browser use the same letter shapes in phosphor.

The scene builder saves a packed master, powered and standby renders in both aspect ratios, and screen coordinates. The power-target export measures the front of the physical key from both cameras.

Copy `wide.webp`, `pocket.webp`, `signal.webp`, `registration.webp`, and `power.json` to `public/desk-scene/light-table` after rebuilding. Run `node source/crt.mjs` here to project the signal and mask onto the curved screen. The browser loads the resulting `crt-signal.webp` and `crt-registration.webp` and animates the command, beam, and progress bar. Update that directory’s `projection.json` and its matching `light-table` entry in `public/desk-scene/projections.json` together if the cameras or glass moved.

## Parked paper motion

The free corner has ten poses derived from the printed sheet’s UV mesh. The camera, clip, flat paper and other surfaces stay fixed. Render the two camera crops with Blender, then use Python with Pillow and NumPy to export their transparent WebP strips and placement coordinates.

```sh
blender -b ../masters/light-table.blend --python-exit-code 1 -P source/paper_motion.py -- /tmp/light-table-paper
python3 source/paper_motion.py /tmp/light-table-paper ../../../public/desk-scene/light-table
```

## Review film and detail

Use a new frame directory for a revised camera move. The encoder needs FFmpeg on the path.

```sh
blender -b light-table.blend --python-exit-code 1 -P source/proof_detail.py -- proof-detail.webp
blender -b light-table.blend --python-exit-code 1 -P source/render_move.py -- /tmp/light-table-frames
python3 source/render_move.py /tmp/light-table-frames light-table.mp4
```
