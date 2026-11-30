"""Render the free corner of the parked proof from the original two cameras.

blender -b ../masters/light-table.blend -P source/paper_motion.py -- /tmp/paper-motion
python3 source/paper_motion.py /tmp/paper-motion ../../../public/desk-scene/light-table
"""
import json
from math import ceil, cos, floor, sin
from pathlib import Path
import sys

# Start with the developable curl authored in scene.py. A small change of bend
# radius lets the curl travel inward along the loose margin. UVs, paper length
# and the registration of the flat print under the clip are preserved.
STATES = 10
CAMERAS = [
    ('wide', '01  /  Editorial wide', 1920, 1200, 24),
    ('pocket', '02  /  Portrait', 864, 1728, 14),
]


def surface(u, v, amount):
    x, y = (u - .5) * 1.62, (v - .5) * 1.10
    tangent = .495 - .055 * amount
    radius = .196 + .018 * amount
    arc = max(0, x * .71 - y * .7042 - tangent)
    angle = arc / radius
    setback = arc - radius * sin(angle)
    return (x - .71 * setback, y + .7042 * setback, radius * (1 - cos(angle)))


def render(folder):
    import bpy
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector

    folder.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    sheet = bpy.data.objects['Proof / ink on bound press sheet']
    uv = sheet.data.uv_layers['Printed separations']
    coords = {loop.vertex_index: uv.data[loop.index].uv.copy() for loop in sheet.data.loops}
    points = []
    for vertex in sheet.data.vertices:
        u, v = coords[vertex.index]
        poses = [Vector(surface(u, v, i/(STATES-1))) for i in range(STATES)]
        assert (poses[0] - vertex.co).length < .00001
        if (poses[-1] - poses[0]).length > .00001:
            points.append((vertex.index, poses))
    assert points and len(points) < len(sheet.data.vertices) / 5
    scene.frame_set(1)
    scene.cycles.samples = 38
    scene.cycles.use_animated_seed = False
    scene.cycles.use_denoising = True
    scene.render.use_persistent_data = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.resolution_percentage = 100
    scene.render.use_border = True
    scene.render.use_crop_to_border = True
    layout = {}
    for name, camera_name, w, h, pad in CAMERAS:
        camera = bpy.data.objects[camera_name]
        scene.camera = camera
        scene.render.resolution_x, scene.render.resolution_y = w, h
        bpy.context.view_layer.update()
        # Include the lifted edge at both ends of its travel plus the contact
        # shadow immediately beneath. All images share this pixel-aligned box.
        projected = [
            world_to_camera_view(scene, camera, sheet.matrix_world @ point)
            for _, positions in points for point in (positions[0], positions[-1])
        ]
        left = floor(min(p.x for p in projected) * w) - pad
        right = ceil(max(p.x for p in projected) * w) + pad
        top = floor((1-max(p.y for p in projected)) * h) - pad
        bottom = ceil((1-min(p.y for p in projected)) * h) + pad
        layout[name] = [left, top, right, bottom, w, h]
        # A tenth of a pixel guards against float truncation in Blender.
        scene.render.border_min_x = (left + .1) / w
        scene.render.border_max_x = (right + .1) / w
        scene.render.border_min_y = (h - bottom + .1) / h
        scene.render.border_max_y = (h - top + .1) / h
        for i in range(STATES):
            for idx, positions in points:
                sheet.data.vertices[idx].co = positions[i]
            sheet.data.update()
            scene.render.filepath = str(folder / f'{name}-{i}.png')
            bpy.ops.render.render(write_still=True)
    (folder / 'geometry.json').write_text(json.dumps(layout))


def encode(folder, destination):
    import numpy as np
    from PIL import Image, ImageFilter

    layout = json.loads((folder / 'geometry.json').read_text())
    geometry = {}
    for name, rect in layout.items():
        left, top, right, bottom, w, h = rect
        size = (right - left, bottom - top)
        frames = [Image.open(folder / f'{name}-{i}.png').convert('RGB') for i in range(STATES)]
        assert all(f.size == size for f in frames), (size, frames[0].size)
        rest = np.asarray(frames[0], dtype=np.int16)
        differences = [np.asarray(frame, dtype=np.int16) - rest for frame in frames]
        # Compare equal-seed renders to isolate the moving edge and its shadow.
        # The transparent rest cell leaves the original standby plate untouched.
        extent = np.maximum.reduce([np.abs(d).max(axis=2) for d in differences])
        mask = Image.fromarray(np.uint8(extent > 9)*255).filter(ImageFilter.MedianFilter(3))
        mask = mask.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
        mask = mask.point(lambda value: round(value / 17) * 17)
        sprite = Image.new('RGBA', (size[0]*STATES, size[1]))
        for i in range(1, STATES):
            tile = frames[i].copy()
            tile.putalpha(mask)
            sprite.paste(tile, (size[0]*i,0))
        sprite.save(destination / f'paper-{name}.webp', quality=86, method=6, alpha_quality=80)
        geometry[name] = dict(left=left/w, top=top/h, width=size[0]/w, height=size[1]/h)
    (destination / 'paper-motion.json').write_text(json.dumps(geometry, indent=2)+'\n')


if __name__ == '__main__':
    if '--' in sys.argv:
        render(Path(sys.argv[sys.argv.index('--')+1]).resolve())
    else:
        encode(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
