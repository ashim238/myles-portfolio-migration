"""Export the center of the physical power key in each registered camera."""
from pathlib import Path
import json
import sys

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

scene = bpy.context.scene
cap = bpy.data.objects['Power / tactile cap']
points = [cap.matrix_world @ vertex.co for vertex in cap.data.vertices]
front = min(p.y for p in points)
face = [p for p in points if abs(p.y - front) < .00001]
center = sum(face, Vector()) / len(face)
targets = {}
for name, view, width, height in [
    ('wide', '01  /  Editorial wide', 1920, 1200),
    ('pocket', '02  /  Portrait', 864, 1728),
]:
    camera = bpy.data.objects[view]
    scene.camera = camera
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    bpy.context.view_layer.update()
    fwd = camera.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    hit, location, _, _, obj, _ = scene.ray_cast(bpy.context.evaluated_depsgraph_get(), center-10*fwd, fwd)
    assert hit and obj.name.startswith('Power /'), (name,obj)
    point = world_to_camera_view(scene,camera,center)
    targets[name] = [round(point.x,7), round(1-point.y,7)]
out = Path(sys.argv[sys.argv.index('--')+1])
out.write_text(json.dumps(targets,indent=2)+'\n')
print('POWER CAP',targets)
