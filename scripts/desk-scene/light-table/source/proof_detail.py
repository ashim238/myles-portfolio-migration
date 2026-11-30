"""Photograph the curled fore-edge, ink separations and spring clip on the finished master.

blender -b light-table.blend -P source/proof_detail.py -- proof-detail.webp
"""
import sys
from pathlib import Path

import bpy
from mathutils import Vector

scene = bpy.context.scene
station = bpy.data.collections['03  /  Registration table']
sheet = next(obj for obj in station.objects if obj.name.startswith('Proof /') and obj.data.uv_layers)
corners = [sheet.matrix_world @ Vector(corner) for corner in sheet.bound_box]
center = sum(corners, Vector()) / len(corners)
axis_x = (sheet.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
axis_y = (sheet.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
width = max(point.dot(axis_x) for point in corners) - min(point.dot(axis_x) for point in corners)

data = bpy.data.cameras.new('Paper / registration detail')
camera = bpy.data.objects.new(data.name, data)
scene.collection.objects.link(camera)
data.type = 'ORTHO'
target = center + axis_x * (width * -.045) + axis_y * (width * .006)
offset = axis_x * .9 - axis_y * 5.5 + Vector((0, 0, 5.3))
camera.location = target + offset
camera.rotation_euler = (-offset).to_track_quat('-Z', 'Y').to_euler()
data.ortho_scale = width * 1.58
scene.camera = camera
scene.render.resolution_percentage = 100
scene.render.resolution_x = 1440
scene.render.resolution_y = 830
scene.cycles.samples = 56
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 96
scene.render.filepath = str(Path(sys.argv[sys.argv.index('--') + 1]).resolve())
bpy.ops.render.render(write_still=True)
