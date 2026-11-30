"""Light Table, a compact proofing terminal. Blender 4.4 / Cycles. Units are studio units."""
from pathlib import Path
from math import sin,cos,pi,radians,exp
import sys,json,bpy,bmesh
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view
D=Path(__file__).resolve().parent
proof='--draft' in sys.argv
O=D.parent/'draft' if proof else D.parent
O.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=.1
def collection(n):
    c=bpy.data.collections.new(n);sc.collection.children.link(c);return c
case=collection('01  /  Proof terminal'); tube=collection('02  /  Monitor');table=collection('03  /  Registration table');setc=collection('04  /  Studio');rig=collection('Cameras')
def material(n,col,r=.42,met=0,grain=0):
    m=bpy.data.materials.new(n);m.diffuse_color=(*col,1);m.use_nodes=True
    ns=m.node_tree.nodes;p=ns['Principled BSDF'];p.inputs['Base Color'].default_value=(*col,1)
    p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=met
    if grain:
        noise=ns.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=750
        b=ns.new('ShaderNodeBump');b.inputs['Strength'].default_value=.14;b.inputs['Distance'].default_value=grain
        m.node_tree.links.new(noise.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs[0],p.inputs['Normal'])
    return m
cream=material('Housing | parchment ABS',(.53,.451,.312),.39,grain=.0014)
face=material('Fascia | warm ivory ABS',(.73,.639,.453),.35,grain=.0012)
side=material('Base | putty',(.325,.309,.267),.44,grain=.0007)
ink=material('Dark elastomer',(.017,.021,.025),.49);beige=material('Recess inner return',(.46,.392,.275),.41)
cobalt=material('Registration enamel | ultramarine',(.016,.077,.37),.29);alloy=material('Etched aluminum',(.47,.49,.50),.31,.81)
glass=material('CRT | smoked blue glass',(.010,.020,.037),.175,.19);gs=glass.node_tree.nodes['Principled BSDF'];gs.inputs['Coat Weight'].default_value=.52;gs.inputs['Coat Roughness'].default_value=.13
silk=material('Silkscreen | warm charcoal',(.066,.063,.051),.65)
def mesh(n,v,f,m,c):
    data=bpy.data.meshes.new(n);data.from_pydata(v,[],f);data.update()
    if len(f)>2:
        bm=bmesh.new();bm.from_mesh(data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(data);bm.free()
    o=bpy.data.objects.new(n,data);c.objects.link(o);data.materials.append(m);return o
def smooth(o):
    for f in o.data.polygons:f.use_smooth=True
def bevel(o,r):
    if r:
        b=o.modifiers.new('Tooled edge','BEVEL');b.width=r;b.segments=4;b.harden_normals=True
        q=o.modifiers.new('Face normals','WEIGHTED_NORMAL');q.keep_sharp=True
    return o
def box(n,loc,size,m,c,r=.01):
    x,y,z=loc;w,d,h=[i*.5 for i in size]
    vs=[(x+a*w,y+b*d,z+k*h) for k in [-1,1] for b in [-1,1] for a in [-1,1]]
    return bevel(mesh(n,vs,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(1,3,7,5),(3,2,6,7),(2,0,4,6)],m,c),r)
def outline(w,h,r,k=10):
    out=[]
    for x,z,a in [(w*.5-r,h*.5-r,0),(-w*.5+r,h*.5-r,90),(-w*.5+r,-h*.5+r,180),(w*.5-r,-h*.5+r,270)]:
        for j in range(k+1):
            ang=radians(a+90*j/k);out.append((x+r*cos(ang),z+r*sin(ang)))
    return out
def loft(n,levels,m,c=case,cap=True):
    rings=[[(x,y,z+z0) for x,z in outline(w,h,r)] for w,h,r,y,z0 in levels]
    a=len(rings[0]);vs=sum(rings,[]);fs=[(j*a+i,j*a+(i+1)%a,(j+1)*a+(i+1)%a,(j+1)*a+i) for j in range(len(rings)-1) for i in range(a)]
    if cap:fs += [tuple(reversed(range(a))),tuple(range(len(vs)-a,len(vs)))]
    return mesh(n,vs,fs,m,c)
def difference(obj,cut):
    mod=obj.modifiers.new('Machined recess','BOOLEAN');mod.object=cut;mod.operation='DIFFERENCE';mod.solver='EXACT'
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cut,do_unlink=True)
def joined(parts):
    if len(parts)==1:return parts[0]
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();bpy.ops.object.select_all(action='DESELECT')
    return parts[0]
def label(n,value,loc,size,m,c=case,angle=(pi/2,0,0),font='/System/Library/Fonts/Supplemental/Arial Bold.ttf'):
    d=bpy.data.curves.new(n,'FONT');d.body=value;d.size=size;d.space_character=1.05
    if Path(font).exists():d.font=bpy.data.fonts.load(font,check_existing=True)
    o=bpy.data.objects.new(n,d);c.objects.link(o);o.location=loc;o.rotation_euler=angle;d.materials.append(m)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    text=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);mat=o.matrix_world.copy()
    bpy.data.objects.remove(o,do_unlink=True);o=bpy.data.objects.new(n,text);c.objects.link(o);o.matrix_world=mat;return o
def round_part(name,center,axis,profile,mat,group,divisions=64):
    """Revolve a lathe profile around the local depth axis."""
    axis=Vector(axis).normalized(); tangent=axis.cross(Vector((0,0,1)))
    if tangent.length<.01:tangent=axis.cross(Vector((0,1,0)))
    tangent.normalize();up=axis.cross(tangent)
    origin=Vector(center)
    vertices=[origin+axis*d+(tangent*cos(k*2*pi/divisions)+up*sin(k*2*pi/divisions))*radius
              for d,radius in profile for k in range(divisions)]
    polygons=[(row*divisions+k,row*divisions+(k+1)%divisions,(row+1)*divisions+(k+1)%divisions,(row+1)*divisions+k)
              for row in range(len(profile)-1) for k in range(divisions)]
    polygons.extend([tuple(reversed(range(divisions))),tuple(range(len(vertices)-divisions,len(vertices)))])
    obj=mesh(name,vertices,polygons,mat,group)
    for f in list(obj.data.polygons)[:-2]:f.use_smooth=True
    return obj

def line(name,points,radius,mat,group):
    data=bpy.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=radius
    data.resolution_u=1;data.bevel_resolution=3
    spline=data.splines.new('POLY');spline.points.add(len(points)-1)
    for pt,co in zip(spline.points,points):pt.co=(*co,1)
    obj=bpy.data.objects.new(name,data);group.objects.link(obj);data.materials.append(mat)
    return obj

def tapezoid_slot(name,center,w,h,r,depths):
    obj=loft(name,[(w,h,r,y,center[1]) for y in depths],ink)
    for v in obj.data.vertices:v.co.x+=center[0]
    return obj
# Full-depth tapered housing, front fascia, split-line seal and lower foot.
shell=loft('Rear shell / sloped molding',[(2.502,3.202,.170,-.730,1.732),(2.505,3.21,.171,-.58,1.73),(2.41,3.20,.18,.33,1.73),(2.22,3.08,.19,1.08,1.68),(2.11,3.0,.183,1.20,1.67)],cream)
# A grip is milled through the top molding; radiused lower well catches its own shadow.
difference(shell,box('Tool / carry well',(0,.30,3.32),(1.29,.49,.38),ink,case,.078))
box('Carry well / recessed saddle',(0,.305,3.143),(1.18,.395,.035),side,case,.045)
# The grip has a molded undercut at the back, with three ribs proud of the well.
box('Carry well / rear finger rest',(0,.512,3.220),(1.11,.094,.08),cream,case,.034)
for yy in (.19,.25,.31):
    box('Carry well / grip rib',(0,yy,3.162),(1.01,.019,.014),beige,case,.006)
# Upper flank: open cooling ducts. Each cutter passes into the solid side,
# and the dark backing sits inside the lips, preserving an oblique sightline.
slots=[]
for j in range(12):
    yy=-.39+j*.108
    ww=1.255 if yy<.25 else 1.255-(yy-.25)*.20
    slots.append(box('Tool / row', (ww,yy,2.78),(.31,.048,.31),ink,case,0))
difference(shell,joined(slots));bevel(shell,.013)
for j in range(12):
    yy=-.39+j*.108; ww=1.255 if yy<.25 else 1.255-(yy-.25)*.20
    box('Flank / dark intake well',(ww-.146,yy,2.78),(.010,.046,.299),ink,case,.003)
# A service plate follows the draft angle of the lower right cheek.
plaque=material('Service plate | hot-stamped graphite',(.239,.222,.181),.45,.48)
def side_plate(name,y,z,dy,dz,mat,offset=.006):
    def skin(t):
        return 1.255-(t+.58)*.052 if t<.33 else 1.208-(t-.33)*.131
    coords=[(skin(t)+offset,t,k) for t,k in
            [(y-dy/2,z-dz/2),(y+dy/2,z-dz/2),(y+dy/2,z+dz/2),(y-dy/2,z+dz/2)]]
    return mesh(name,coords,[(0,1,2,3)],mat,case)
side_plate('Cabinet / side inspection plate',.26,.865,.470,.232,plaque)
for j,length in enumerate([.279,.194,.251,.126]):
    side_plate('Service plate / etched line',.26-.140+length/2,.926-.034*j,length,.007,face,.008)
for yy in (.065,.45):
    shx=1.255-(yy+.58)*.052 if yy<.33 else 1.208-(yy-.33)*.131
    round_part('Service plate / rivet',(shx+.011,yy,.864),(1,.05,0),[(0,.014),(.005,.012)],alloy,case,24)
seal=loft('Seam / shell joint',[(2.488,3.185,.158,-.775,1.732),(2.486,3.183,.158,-.715,1.732)],side)
front=loft('Front fascia / deep-drawn opening',[(2.45,3.167,.146,-.939,1.733),(2.50,3.207,.165,-.896,1.733),(2.505,3.208,.168,-.761,1.733)],face)
# A real opening keeps the glass behind the plane of the faceplate.
ap=loft('Tool / monitor opening',[(2.145,1.66,.17,-1.2,2.171),(2.145,1.66,.17,-.65,2.171)],ink)
difference(front,ap)
cut=loft('Tool / disk aperture',[(1.055,.105,.036,-1.20,.768),(1.055,.105,.036,-.72,.768)],ink)
for v in cut.data.vertices:v.co.x+=.493
difference(front,cut)
# Recesses for the spring eject and a soft-touch power key.
difference(front,tapezoid_slot('Tool / eject',(.895,.619),.233,.082,.024,(-1.12,-.82)))
powerX=-.998; powerZ=1.014
powerHole=round_part('Tool / recessed switch',(powerX,-1.07,powerZ),(0,1,0),[(0,.084),(.25,.084)],ink,case)
difference(front,powerHole)
# The lower louver comb is cut into the fascia. Its slats continue the fine
# strokes of the registration mark, while dark backers define real depth.
comb=[]
for i in range(25):
    x=-.977+i*.082
    comb.append(box('Tool / lower comb',(x,-.885,.391),(.029,.177,.205),ink,case,0))
difference(front,joined(comb));bevel(front,.008)
box('Lower intake / shadow lining',(0,-.801,.391),(2.09,.012,.219),ink,case,.008)

# Real annular return ending in a smaller lip and gasket in front of the glass.
ring=loft('Monitor / drawn interior bevel',[(2.150,1.665,.170,-.938,2.171),(2.135,1.65,.166,-.927,2.171),(2.010,1.541,.15,-.821,2.16),(1.985,1.518,.149,-.807,2.158)],beige,tube,False)
ring=loft('Monitor / compliant gasket',[(1.992,1.526,.149,-.81,2.158),(1.961,1.488,.147,-.811,2.158),(1.943,1.474,.151,-.791,2.158)],ink,tube,False)
screenZ=2.158
levels=[]
for j in range(29):
    t=1-j/28*.988
    levels.append((1.953*t,1.481*t,.152*t,-.792-.078*(1-t*t),screenZ))
screen=loft('Picture tube / curved glass',levels,glass,tube,False)
# Cap the center of the domed face.
bm=bmesh.new();bm.from_mesh(screen.data);bm.verts.ensure_lookup_table()
a=len(outline(1,1,.1));bm.faces.new([bm.verts[i] for i in range(len(bm.verts)-a,len(bm.verts))]);bm.to_mesh(screen.data);bm.free();smooth(screen)
tex=glass.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'phosphor.png'));tex.extension='EXTEND'
uv=screen.data.uv_layers.new(name='Calibrated picture')
for loop in screen.data.loops:
    pt=screen.data.vertices[loop.vertex_index].co
    uv.data[loop.index].uv=(.5+pt.x/1.953,.5+(pt.z-screenZ)/1.481)
glass.node_tree.links.new(tex.outputs['Color'],gs.inputs['Emission Color'])
# The overlapping flanges and dark slot have distinct physical depths.
back=loft('Drive / dark insertion channel',[(1.04,.095,.033,-.82,.768),(1.05,.096,.033,-.78,.768)],ink)
for v in back.data.vertices:v.co.x+=.493
# Two spring leaves disappear into the dark drive. The upper lip catches a highlight.
box('Drive / upper spring shutter',(.495,-.859,.790),(1.012,.020,.027),side,case,.006)
box('Drive / insertion guide',(.495,-.86,.750),(.978,.037,.019),beige,case,.004)
eject=tapezoid_slot('Drive / spring key socket',(.895,.619),.228,.077,.020,(-.931,-.919))
ejectkey=box('Drive / eject key',(.895,-.938,.619),(.198,.039,.051),face,case,.014)
for xx in (.933,.953):
    box('Drive / finger ridge',(xx,-.958,.619),(.007,.006,.036),beige,case,.003)
tri=[(.825,-.958,.619),(.845,-.958,.619),(.835,-.958,.631)]
mesh('Drive / eject symbol',tri,[(0,1,2)],silk,case)
box('Drive / eject bar',(.835,-.958,.612),(.020,.002,.003),silk,case,0)
keymat=material('Power | blue gray ABS',(.133,.215,.239),.36,grain=.001)
round_part('Power / rolling gasket',(powerX,-.923,powerZ),(0,-1,0),[(0,.082),(.012,.081)],ink,case)
round_part('Power / tactile cap',(powerX,-.933,powerZ),(0,-1,0),[(0,.069),(.010,.068),(.015,.063)],keymat,case)
a0=radians(45)
glyph=[(powerX+.025*sin(a),-.950,powerZ+.025*cos(a)) for a in [(a0+(2*pi-2*a0)*j/33) for j in range(34)]]
line('Power / pad-printed ring',glyph,.0026,face,case)
line('Power / pad-printed stem',[(powerX,-.950,powerZ+.005),(powerX,-.950,powerZ+.030)],.0026,face,case)
lens=material('Ready | frosted amber',(.54,.197,.036),.2)
em=lens.node_tree.nodes['Principled BSDF'];em.inputs['Emission Color'].default_value=(.97,.394,.073,1);em.inputs['Emission Strength'].default_value=.58
for xx,mm,rr in [(-.833,ink,.025),(-.833,lens,.016)]:
    round_part('Power / standby light guide',(xx,-.946,powerZ),(0,-1,0),[(0,rr),(.004 if mm==ink else .006,rr*.95)],mm,case,28)
# A one-piece tray face and its short horizontal joint distinguish the drive bay.
label('Drive / stamped capacity','HD   1.44',(.016,-.941,.614),.030,silk)
foot=loft('Undercut / weighted plinth',[(2.23,.158,.055,-.885,.089),(2.313,.16,.055,-.79,.089),(2.09,.16,.055,1.05,.089)],side)
for x in (-.91,.91):
    for y in (-.66,.84):
        box('Plinth / rubber contact foot',(x,y,.01),(.19,.16,.02),ink,case,.005)
# A thin portable lightbox holds the ink proof just to the left of the terminal.
base=material('Table | anodized aluminum',(.291,.319,.335),.255,.72)
opal=material('Table | pearl white diffuser',(.86,.92,1),.29)
edge=material('Table | glass edge',(.34,.58,.54),.17,.13)
op=opal.node_tree.nodes['Principled BSDF']
op.inputs['Emission Color'].default_value=(.79,.94,1,1)
op.inputs['Emission Strength'].default_value=.55
edgeLit=edge.node_tree.nodes['Principled BSDF']
edgeLit.inputs['Coat Weight'].default_value=.48
edgeLit.inputs['Emission Color'].default_value=(.25,.62,.58,1)
edgeLit.inputs['Emission Strength'].default_value=.17
paper=material('Paper | cotton rag',(.8,.81,.77),.88,grain=.0003)
# Warm uncoated stock over a cooler backing sheet. The two leaves share a
# clamped point, but their rotated free edges separate on the light glass.
back_paper=material('Paper | celadon makeready',(.405,.578,.516),.88,grain=.00042)
cut_edge=material('Paper | unprinted edge',(.73,.645,.473),.89)
spring_steel=material('Press clip | blackened spring steel',(.042,.049,.052),.28,.79)
polished_steel=material('Press clip | polished nickel',(.72,.74,.72),.19,.95)

# Thin edge-lit copying surface. The rear rule and sprung clamp are its only
# raised fittings; at the near edge the loose stock can overhang the glass.
box('Light table / milled body',(0,0,.066),(1.72,1.30,.058),base,table,.015)
box('Light table / visible glass edge',(0,0,.104),(1.71,1.29,.021),edge,table,.005)
box('Light table / luminous panel',(0,0,.117),(1.704,1.284,.006),opal,table,.002)
box('Rail / anodized rule',(0,.604,.130),(1.70,.071,.018),alloy,table,.003)
for j in range(31):
    x=-.747+j*.05
    box('Scale / 5mm division',(x,.594+(.006 if j%5==0 else 0),.14),(.0035,.018+(.012 if j%5==0 else 0),.0016),silk,table,0)

def stock(name,width,height,mat,origin,angle,printed):
    # A ruled curl: curving the lifted corner around a diagonal line keeps
    # the page length and the printed area continuous up to its free edge.
    nx,ny=56,40
    vertices=[];uvs=[];faces=[]
    for j in range(ny+1):
        v=j/ny
        for i in range(nx+1):
            u=i/nx
            x,y=(u-.5)*width,(v-.5)*height
            if printed:
                # The lifted near-right corner turns far enough to reveal
                # unprinted stock below the sheet and a soft contact shadow.
                normal_x,normal_y=.71,-.7042
                past=max(0,x*normal_x+y*normal_y-.495)
                angle_of_bend=past/.196
                inset=past-.196*sin(angle_of_bend)
                x-=normal_x*inset;y-=normal_y*inset
                lift=.196*(1-cos(angle_of_bend))
            else:
                # The makeready is flat under the clamp and hangs slightly
                # at the forward edge where it clears the light-box housing.
                table_y=origin[1]+sin(radians(angle))*x+cos(radians(angle))*y
                overhang=max(0,-.65-table_y)
                lift=-1.25*overhang**2
            vertices.append((x,y,lift));uvs.append((u,v))
    for j in range(ny):
        for i in range(nx):
            k=j*(nx+1)+i
            faces.append((k,k+1,k+nx+2,k+nx+1))
    leaf=mesh(name,vertices,faces,mat,table)
    # mesh() also serves closed solids; for an open, curled sheet its
    # recalculation can turn the ink side inward. Use the flat lower-left
    # face to orient this open surface before assigning the reverse stock.
    if leaf.data.polygons[0].normal.z<0:
        leaf.data.flip_normals()
    smooth(leaf)
    if printed:
        uv=leaf.data.uv_layers.new(name='Printed separations')
        for loop in leaf.data.loops:uv.data[loop.index].uv=uvs[loop.vertex_index]
        leaf.data.materials.append(cut_edge)
    solid=leaf.modifiers.new('Uncoated stock / thickness','SOLIDIFY')
    solid.thickness=.0028;solid.offset=-1
    if printed:solid.material_offset=1;solid.material_offset_rim=1
    leaf.location=origin;leaf.rotation_euler.z=radians(angle)
    return leaf

stock('Makeready / loose backing leaf',1.62,1.10,back_paper,(-.063,-.120,.1242),6,False)
card=stock('Proof / ink on bound press sheet',1.62,1.10,paper,(.037,-.143,.1278),-9,True)
ptx=paper.node_tree.nodes.new('ShaderNodeTexImage');ptx.image=bpy.data.images.load(str(D/'paper.png'))
paper.node_tree.links.new(ptx.outputs['Color'],paper.node_tree.nodes['Principled BSDF'].inputs['Base Color'])

# A physical clipboard clamp. The broad front jaw touches the paper. Its
# formed-wire thumb lever and rolled hinge catch different reflections.
clip_x=-.32
box('Press clip / rear mounting foot',(clip_x,.561,.154),(.363,.101,.027),spring_steel,table,.008)
for cx in (clip_x-.15,clip_x+.15):
    round_part('Press clip / rivet',(cx,.574,.168),(0,0,1),[(0,.013),(.004,.013),(.007,.010)],polished_steel,table,24)
round_part('Press clip / axle',(clip_x-.203,.516,.187),(1,0,0),[(0,.020),(.406,.020)],polished_steel,table,36)
for cx in (clip_x-.179,clip_x+.070):
    round_part('Press clip / rolled hinge',(cx,.516,.187),(1,0,0),[(0,.033),(.107,.033)],spring_steel,table,40)

def stamped_strip(name,shape,thickness,mat):
    verts=[(x,y,z+dz) for dz in (0,thickness) for x,y,z in shape]
    n=len(shape)
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    return mesh(name,verts,faces,mat,table)

jaw=[(clip_x+dx,y,z) for dx,y,z in [(-.207,.360,.129),(.207,.360,.129),
     (.209,.395,.134),(.154,.495,.193),(.130,.535,.192),(-.130,.535,.192),
     (-.154,.495,.193),(-.209,.395,.134)]]
bevel(stamped_strip('Press clip / flared spring jaw',jaw,.012,spring_steel),.006)
round_part('Press clip / contact lip',(clip_x-.209,.363,.140),(1,0,0),[(0,.010),(.418,.010)],polished_steel,table,36)
from mathutils.geometry import interpolate_bezier

def formed_wire(name,knots,direction,origin,radius,mat):
    """Bend spring wire along a cubic centreline in the lever's plane."""
    points=[]
    for a,c1,c2,b in knots:
        controls=[origin+Vector((x,0,0))+direction*y for x,y in (a,c1,c2,b)]
        segment=interpolate_bezier(*controls,10)
        points.extend(segment if not points else segment[1:])
    wire=line(name,points,radius,mat,table)
    bpy.context.view_layer.update()
    dep=bpy.context.evaluated_depsgraph_get()
    body=bpy.data.meshes.new_from_object(wire.evaluated_get(dep),depsgraph=dep)
    bpy.data.objects.remove(wire,do_unlink=True)
    wire=bpy.data.objects.new(name,body);table.objects.link(wire)
    for face in body.polygons:face.use_smooth=True
    return wire

# One spring bail folds down against the proof and lifts to release the jaw.
# Its two trunnions enter the rolled ends at the hinge axis. The narrowed
# waist and straight grip remain recognizable when the scene is phone-sized.
half=[
    ((-.167,0),(-.167,.010),(-.104,.006),(-.098,.044)),
    ((-.098,.044),(-.096,.076),(-.069,.110),(-.074,.138)),
    ((-.074,.138),(-.082,.171),(-.111,.210),(-.112,.242)),
    ((-.112,.242),(-.112,.273),(-.088,.279),(-.067,.279)),
    ((-.067,.279),(-.045,.279),(-.024,.279),(0,.279)),
]
opposite=[tuple((-x,y) for x,y in reversed(segment)) for segment in reversed(half)]
formed_wire('Press clip / folded nickel bail',half+opposite,Vector((0,.48,.877)),
            Vector((clip_x,.516,.199)),.0105,polished_steel)
for x in (clip_x-.166,clip_x+.166):
    round_part('Press clip / lever socket',(x-.014,.516,.199),(1,0,0),
               [(0,.022),(.028,.022)],spring_steel,table,28)

# A low drafting incline gives the curl room to cast its shadow.
tilt=radians(9);hinge=-.62
mount=Matrix.Translation((0,hinge,.016)) @ Matrix.Rotation(tilt,4,'X') @ Matrix.Translation((0,-hinge,0))
bpy.context.view_layer.update()
for part in list(table.objects):
    part.matrix_world=mount @ part.matrix_world

def underside(y):
    return .016 + .037/cos(tilt) + (y-hinge)*sin(tilt)/cos(tilt)
for x in (-.745,.745):
    y0,y1=-.552,.52
    outer=[(y0,.022),(y1,.022),(y1,underside(y1)),(y0,underside(y0))]
    inner=[(-.369,.054),(.470,.054),(.470,underside(.47)-.036),(-.369,underside(-.369)-.030)]
    vertices=[(xx,y,z) for xx in (x-.014,x+.014) for loop in (outer,inner) for y,z in loop]
    fs=[]
    for j in range(4):
        k=(j+1)%4
        fs.extend([(j,k,4+k,4+j),(8+k,8+j,12+j,12+k),(j,8+j,8+k,k),(4+k,12+k,12+j,4+j)])
    rail=mesh('Tilting stand / folded triangular leg',vertices,fs,base,table)
    bevel(rail,.005)
    for yy in (-.487,.446):
        box('Tilting stand / rubber foot',(x,yy,.011),(.101,.117,.022),ink,table,.009)
for y,z in ((-.50,.052),(.489,underside(.489)-.030)):
    box('Tilting stand / transverse stay',(0,y,z),(1.51,.025,.045),base,table,.005)
bpy.context.view_layer.update()
placement=Matrix.Translation((-2.25,-1.67,0)) @ Matrix.Rotation(radians(10),4,'Z') @ Matrix.Scale(1.18,4)
for o in list(table.objects):o.matrix_world=placement @ o.matrix_world
# Continuous matte ground. The light falloff gives it a soft near-to-far gradient.
ground=material('Studio / warm fog',(.565,.593,.583),.88)
box('Infinite sweep',(0,0,-.100),(200,200,.20),ground,setc,0)
def aim(o,focus):o.rotation_euler=(Vector(focus)-o.location).to_track_quat('-Z','Y').to_euler()
def softbox(n,loc,power,size,col,focus, size_y=None):
    d=bpy.data.lights.new(n,'AREA');d.energy=power;d.shape='RECTANGLE';d.size=size;d.size_y=size_y or size;d.color=col
    o=bpy.data.objects.new(n,d);setc.objects.link(o);o.location=loc;aim(o,focus)
softbox('North window',(-4.4,-3.4,6.7),805,3.35,(1,.925,.81),(0,0,1.3),4.8)
softbox('Book light',(4.8,-3.6,4.1),78,3.2,(.79,.88,1),(0,0,1.2),4.5)
softbox('Shoulder reflection',(2.9,4.4,5.4),575,2.5,(1,.96,.90),(0,.5,1.8))
world=bpy.data.worlds.new('Light Table / atelier');sc.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.78,.87,1,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.185
# A reflection card sits out of shot. Its sloping edge bends across the tube
# exactly as a stripbox would on convex glass in a product photograph.
reflection=material('Studio / window diffusion',(.67,.77,.86),.72)
p=reflection.node_tree.nodes['Principled BSDF'];p.inputs['Emission Color'].default_value=(.62,.77,.93,1);p.inputs['Emission Strength'].default_value=2.25
cardCenter=Vector((-2.92,-3.68,.98))
ref=mesh('Stripbox reflection / outer feather',[(-.145,-.87,0),(.105,-.87,0),(.19,.87,0),(-.29,.87,0)],[(0,1,2,3)],reflection,setc)
ref.location=cardCenter;ref.rotation_euler=(Vector((-.92,-.78,2.46))-cardCenter).to_track_quat('Z','Y').to_euler()
ref.visible_camera=False;ref.visible_diffuse=False;ref.visible_transmission=False;ref.visible_shadow=False
def camera(n,target,offset,scale):
    d=bpy.data.cameras.new(n);d.type='ORTHO';d.ortho_scale=scale
    o=bpy.data.objects.new(n,d);rig.objects.link(o);o.location=Vector(target)+Vector(offset);aim(o,target);return o
target=Vector((-.82,-.23,1.59))
offset=Vector((4.20,-11.35,5.52))
wide=camera('01  /  Editorial wide',target,offset,7.97)
pocket=camera('02  /  Portrait',(-1.00,-.26,1.51),(3.18,-11.3,5.68),12.50)
motion=camera('03  /  Proofing move',target,offset,7.97)
for frame_num,angle,scale in [(1,-4.0,8.29),(7,-4.0,8.29),(65,0,7.97),(84,0,7.97)]:
    motion.location=target+Matrix.Rotation(radians(angle),3,'Z') @ offset
    aim(motion,target);motion.data.ortho_scale=scale
    motion.keyframe_insert(data_path='location',frame=frame_num)
    motion.keyframe_insert(data_path='rotation_euler',frame=frame_num)
    motion.data.keyframe_insert(data_path='ortho_scale',frame=frame_num)
for mark,j in [('Standby',1),('Sweep',8),('Phosphor',22),('Registered',65)]:
    sc.timeline_markers.new(mark,frame=j)
sc.frame_start=1;sc.frame_end=84;sc.render.fps=24;sc.frame_set(65)
sc.render.engine='CYCLES';sc.cycles.samples=12 if proof else 38;sc.cycles.use_denoising=True
sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=3;sc.cycles.glossy_bounces=3
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='METAL';prefs.get_devices()
    ready=False
    for dev in prefs.devices:
        dev.use=dev.type=='METAL';ready |= dev.use
    if ready:sc.cycles.device='GPU'
except TypeError:pass
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.image_settings.file_format='WEBP';sc.render.image_settings.quality=94
sc.render.image_settings.color_mode='RGB';sc.render.film_transparent=False
bpy.context.preferences.filepaths.save_version=0
def frame(cam,w,h):
    sc.camera=cam;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100
    bpy.context.view_layer.update()
def project(cam):
    corners=[(-.867,screenZ+.630),(.867,screenZ+.630),(.867,screenZ-.630),(-.867,screenZ-.630)]
    out=[];dg=bpy.context.evaluated_depsgraph_get();fwd=cam.matrix_world.to_quaternion()@Vector((0,0,-1))
    for x,z in corners+[(0,screenZ)]:
        p=Vector((x,-.810,z));hit,_,_,_,obj,_=sc.ray_cast(dg,p-10*fwd,fwd)
        if not hit or obj!=screen:raise RuntimeError('Projection obstructed at '+str((x,z,obj)))
        pos=world_to_camera_view(sc,cam,p);out.append([round(pos.x,7),round(1-pos.y,7)])
    return out[:4]
res={'wide':(1920,1200),'pocket':(864,1728)}
proj={}
for k,cam in [('wide',wide),('pocket',pocket)]:
    frame(cam,*res[k]);proj[k]=project(cam)
(O/'projection.json').write_text(json.dumps(proj,indent=2)+'\n')
print('Screen rays clear in wide and pocket cameras.',flush=True)
power=gs.inputs['Emission Strength']
frame(wide,*res['wide'])
if not proof:
    for fr,val in [(1,0),(7,0),(11,.09),(19,2.45),(25,2.14),(84,2.14)]:
        power.default_value=val;power.keyframe_insert(data_path='default_value',frame=fr)
    for data in (motion,motion.data,glass.node_tree):
        for curve in data.animation_data.action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation='BEZIER';key.handle_left_type='AUTO_CLAMPED';key.handle_right_type='AUTO_CLAMPED'
    sc.frame_set(65);sc.camera=motion
    bpy.ops.file.pack_all();bpy.ops.outliner.orphans_purge(do_recursive=True)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':area.spaces.active.region_3d.view_perspective='CAMERA'
    bpy.ops.wm.save_as_mainfile(filepath=str(O/'light-table.blend'),compress=True)
for name,cam,dim,watts in [('hero',wide,'wide',2.14),('hero-phone',pocket,'pocket',2.14),('wide',wide,'wide',0),('pocket',pocket,'pocket',0)]:
    w,h=res[dim]
    frame(cam,w//2 if proof else w,h//2 if proof else h)
    if not proof:sc.frame_set(65 if watts else 1)
    power.default_value=watts
    sc.render.filepath=str(O/(name+'.webp'));bpy.ops.render.render(write_still=True)
