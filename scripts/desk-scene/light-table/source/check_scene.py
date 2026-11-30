from pathlib import Path
from mathutils import Vector
import bpy,json
from mathutils.geometry import convex_hull_2d,intersect_line_line_2d,intersect_point_line
root=Path(bpy.data.filepath).parent
sc=bpy.context.scene
dg=bpy.context.evaluated_depsgraph_get()
def footprint(collection):
    coords=[]
    for ob in collection.objects:
        if ob.type!='MESH':continue
        ev=ob.evaluated_get(dg)
        for v in ev.data.vertices:
            p=ev.matrix_world@v.co;coords.append(Vector((p.x,p.y)))
    return [coords[i] for i in convex_hull_2d(coords)]
circuits=[]
for name in ['01  /  Proof terminal','03  /  Registration table']:
    hull=footprint(bpy.data.collections[name]);circuits.append(list(zip(hull,hull[1:]+hull[:1])))
a,b=circuits
assert all(intersect_line_line_2d(x,y,p,q) is None for x,y in a for p,q in b)
def distance(p,l,r):
    seg=r-l
    if seg.length_squared<1e-14:return (p-l).length
    t=max(0,min(1,(p-l).dot(seg)/seg.length_squared))
    return (p-(l+seg*t)).length
sep=min([distance(p,l,r) for p,_ in a for l,r in b]+[distance(p,l,r) for p,_ in b for l,r in a])
assert sep>.03
print('PLAN CLEARANCE',round(sep,3),'STUDIO UNITS')
for img in bpy.data.images:
    if img.source=='FILE':
        print('PACKED TEXTURE',img.name,img.size[:],bool(img.packed_file));assert img.packed_file
for nm in ['wide','pocket']:
    q=json.loads((root/'projection.json').read_text())[nm]
    assert len(q)==4 and all(0<x<1 and 0<y<1 for x,y in q)
print('GEOMETRY',len(bpy.data.meshes),'CAMERAS',len(bpy.data.cameras))
print('PHYSICAL CLEARANCE',round(sep*sc.unit_settings.scale_length*1000,2),'mm')
for name in ['01  /  Proof terminal','03  /  Registration table']:
    obs=bpy.data.collections[name].objects
    low=min((o.matrix_world@v.co).z for o in obs if o.type=='MESH' for v in o.data.vertices)
    print('FLOOR',name,round(low,7));assert abs(low)<.0001
cam=sc.camera;assert cam.animation_data and cam.data.animation_data
sc.frame_set(1);a=cam.location.copy();s0=cam.data.ortho_scale
sc.frame_set(65);b=cam.location.copy();s1=cam.data.ortho_scale
print('CAMERA MOVE',cam.name,'distance',(b-a).length,'scale',s0,s1)
assert (b-a).length>0 and s1<s0
# Measure the actual portrait layout, including the browser's center crop.
from bpy_extras.object_utils import world_to_camera_view
sc.frame_set(65);sc.camera=bpy.data.objects['02  /  Portrait']
sc.render.resolution_x=864;sc.render.resolution_y=1728
board=bpy.data.objects['Light table / milled body']
photo=bpy.data.objects['Proof / ink on bound press sheet']
for ob in [board,photo]:
    corners=[world_to_camera_view(sc,sc.camera,ob.matrix_world@Vector(c)) for c in ob.bound_box]
    xx=[p.x*406-(406-375)/2 for p in corners]
    print('PORTRAIT AT 375',ob.name,'width',round(max(xx)-min(xx),1),'left',round(min(xx),1),'right',round(max(xx),1))
    assert min(xx)>4 and max(xx)<375 and max(xx)-min(xx)>82
for ob in bpy.data.collections['03  /  Registration table'].objects:
    if 'rubber foot' in ob.name:
        low=min((ob.matrix_world@v.co).z for v in ob.data.vertices)
        assert abs(low)<.0001
        print('STAND CONTACT',ob.name,round(low,7))
strength=bpy.data.materials['CRT | smoked blue glass'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
for frame,expect in [(1,0),(7,0),(19,2.45),(65,2.14),(84,2.14)]:
    sc.frame_set(frame);assert abs(strength.default_value-expect)<.0001
print('POWER',[(marker.frame,marker.name) for marker in sc.timeline_markers])
for typ,camName,dim in [('wide','01  /  Editorial wide',(1920,1200)),('pocket','02  /  Portrait',(864,1728))]:
    sc.camera=cam=bpy.data.objects[camName];sc.render.resolution_x,sc.render.resolution_y=dim
    ray=cam.matrix_world.to_quaternion()@Vector((0,0,-1))
    portal=json.loads((root/'projection.json').read_text())[typ]
    for j,(x,dz) in enumerate([(-.867,.630),(.867,.630),(.867,-.630),(-.867,-.630),(0,0)]):
        corner=Vector((x,-.810,2.158+dz))
        hit,_,_,_,obj,_=sc.ray_cast(dg,corner-10*ray,ray)
        assert hit and obj.name=='Picture tube / curved glass'
        p=world_to_camera_view(sc,cam,corner)
        if j<4:
            assert abs(p.x-portal[j][0])*dim[0]<.01 and abs(1-p.y-portal[j][1])*dim[1]<.01
    print('CRT SIGHTLINES',cam.name,'5/5, registration within 0.01 px')

# Test the paper, glass and clamp in the station's local coordinate system.
from mathutils.bvhtree import BVHTree
board=bpy.data.objects['Light table / milled body']
printed=bpy.data.objects['Proof / ink on bound press sheet']
backing=bpy.data.objects['Makeready / loose backing leaf']
opal=bpy.data.objects['Light table / luminous panel']
rule=bpy.data.objects['Rail / anodized rule']
sc.frame_set(65)
bpy.context.view_layer.update()
station_inverse=board.matrix_world.inverted()
def evaluated_surface(ob):
    ev=ob.evaluated_get(dg)
    transform=station_inverse@ev.matrix_world
    points=[transform@v.co for v in ev.data.vertices]
    polygons=[tuple(p.vertices) for p in ev.data.polygons]
    return points,BVHTree.FromPolygons(points,polygons)
surfaces={ob.name:evaluated_surface(ob) for ob in (printed,backing,opal,rule)}
for top,bottom in [(printed,backing),(printed,opal),(backing,opal),(printed,rule),(backing,rule)]:
    assert not surfaces[top.name][1].overlap(surfaces[bottom.name][1]),(top.name,bottom.name)
paper_points,paper_tree=surfaces[printed.name]
ink_face,_,_,_=paper_tree.ray_cast(Vector((-.32,.360,.4)),Vector((0,0,-1)))
assert ink_face and abs(ink_face.z-.129)<.002
assert printed.data.polygons[0].normal.z>.99
assert printed.data.uv_layers.active is not None
corner_rise=max(p.z for p in paper_points)-ink_face.z
assert corner_rise>.1
mm_per_local_z=(board.matrix_world.to_3x3()@Vector((0,0,1))).length*sc.unit_settings.scale_length*1000
print('PAPER STACK sheets, opal and rule clear; jaw clearance',round((.129-ink_face.z)*mm_per_local_z,2),
      'mm; lifted corner',round(corner_rise*mm_per_local_z,1),'mm')

def crop_bounds(scene_camera,plate,viewport,group):
    sc.camera=scene_camera;sc.render.resolution_x,sc.render.resolution_y=plate
    scale=max(viewport[0]/plate[0],viewport[1]/plate[1])
    x_offset=(plate[0]*scale-viewport[0])/2
    y_offset=(plate[1]*scale-viewport[1])/2
    coords=[]
    for ob in bpy.data.collections[group].objects:
        if ob.type!='MESH':continue
        ev=ob.evaluated_get(dg)
        for vertex in ev.data.vertices:
            p=world_to_camera_view(sc,scene_camera,ev.matrix_world@vertex.co)
            coords.append((p.x*plate[0]*scale-x_offset,(1-p.y)*plate[1]*scale-y_offset))
    return min(x for x,y in coords),max(x for x,y in coords),min(y for x,y in coords),max(y for x,y in coords)
wide_camera=('01  /  Editorial wide',(1920,1200))
portrait_camera=('02  /  Portrait',(864,1728))
for view,(cam,plate) in [((1440,900),wide_camera),((1201,960),wide_camera),
                         ((1200,960),portrait_camera),((994,961),portrait_camera),((375,812),portrait_camera)]:
    for group in ('03  /  Registration table','01  /  Proof terminal'):
        bounds=crop_bounds(bpy.data.objects[cam],plate,view,group)
        print('CROP',view,group,tuple(round(i,1) for i in bounds))
        assert bounds[0]>4 and bounds[1]<view[0]-4 and bounds[2]>4 and bounds[3]<view[1]-4
