"""Render the camera and power cues from the packed Light Table master.

blender -b light-table.blend -P source/render_move.py -- /tmp/light-table-frames
python3 source/render_move.py /tmp/light-table-frames light-table.mp4
"""
from pathlib import Path
import sys


def render_frames(folder):
    import bpy

    scene = bpy.context.scene
    folder.mkdir(parents=True, exist_ok=True)
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 800
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.compression = 12
    scene.render.use_persistent_data = True
    scene.cycles.use_denoising = True
    scene.cycles.samples = 16
    scene.cycles.use_animated_seed = False
    preferences = bpy.context.preferences.addons['cycles'].preferences
    try:
        preferences.compute_device_type = 'METAL'
        preferences.refresh_devices()
        active = False
        for device in preferences.devices:
            device.use = device.type == 'METAL'
            active |= device.use
        if active:
            scene.cycles.device = 'GPU'
    except TypeError:
        pass

    # The editor's timeline markers bound the two authored holds. Reuse those
    # frame files so the denoiser's texture also stays still during the holds.
    first_motion = scene.timeline_markers['Sweep'].frame
    settled = scene.timeline_markers['Registered'].frame
    for frame in range(scene.frame_start, scene.frame_end + 1):
        path = folder / f'{frame:03}.png'
        if path.is_file():
            continue
        held_frame = scene.frame_start if frame < first_motion else min(frame, settled)
        if held_frame != frame:
            path.symlink_to(f'{held_frame:03}.png')
            continue
        scene.frame_set(frame)
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)
    (folder / 'fps.txt').write_text(str(scene.render.fps / scene.render.fps_base))


def encode(folder, destination):
    import subprocess

    rate = (folder / 'fps.txt').read_text().strip()
    subprocess.run([
        'ffmpeg', '-nostdin', '-hide_banner', '-loglevel', 'error', '-y',
        '-framerate', rate, '-start_number', '1', '-i', str(folder / '%03d.png'),
        '-an', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
        '-vf', 'scale=out_color_matrix=bt709', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-movflags', '+faststart', str(destination),
    ], check=True)


if __name__ == '__main__':
    if '--' in sys.argv:
        render_frames(Path(sys.argv[sys.argv.index('--') + 1]).resolve())
    else:
        encode(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())
