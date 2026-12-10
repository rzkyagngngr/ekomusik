# Blender headless: bangun model low-poly instrumen EKO MUSIK, export GLB per model.
# Jalankan: blender --background --python make_models.py -- <outdir>
import bpy, sys, math, os
from mathutils import Vector
from math import radians, sin, cos, pi

outdir = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else os.getcwd()
os.makedirs(outdir, exist_ok=True)

def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, rough=0.5, metallic=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metallic
    return m

WOOD   = lambda: mat('wood_mahogany', (0.16, 0.045, 0.02), 0.32)
WOOD2  = lambda: mat('wood_light', (0.35, 0.16, 0.06), 0.5)
SKIN   = lambda: mat('membrane', (0.93, 0.87, 0.72), 0.75)
BRASS  = lambda: mat('brass', (0.72, 0.55, 0.20), 0.25, 0.9)
GREEN  = lambda: mat('ring_green', (0.015, 0.20, 0.11), 0.34, 0.35)
STEEL  = lambda: mat('steel', (0.55, 0.57, 0.60), 0.22, 0.95)
DARK   = lambda: mat('dark_lacquer', (0.05, 0.03, 0.02), 0.2)
BAMBOO = lambda: mat('bamboo', (0.72, 0.58, 0.32), 0.6)

def cyl(r, d, loc=(0,0,0), rot=(0,0,0), verts=48, material=None, name='part'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=d, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if material: o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth = True
    return o

def torus(R, r, loc=(0,0,0), rot=(0,0,0), material=None, name='ring', maj=48, mino=12):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mino, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name
    if material: o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth = True
    return o

def sphere(r, loc, material=None, name='ball', seg=20, rings=12, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    for p in o.data.polygons: p.use_smooth = True
    return o

def lathe(profile, material=None, name='lathe', verts=64):
    # profile: list of (radius, z), spin mengelilingi sumbu Z
    vs=[]; fs=[]
    n=len(profile)
    for i in range(verts):
        a=2*pi*i/verts
        for (r,z) in profile:
            vs.append((r*cos(a), r*sin(a), z))
    for i in range(verts):
        ni=(i+1)%verts
        for j in range(n-1):
            a=i*n+j; b=ni*n+j; c=ni*n+j+1; d=i*n+j+1
            fs.append((a,b,c,d))
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if material: me.materials.append(material)
    for p in me.polygons: p.use_smooth=True
    return o

def bevel_cube(loc, scale, material=None, name='block', bev=0.03):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(scale=True)
    if material: o.data.materials.append(material)
    m=o.modifiers.new('bev','BEVEL'); m.width=bev; m.segments=2
    return o

def export(obj_root_names, fname):
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.context.scene.objects:
        if o.type=='MESH': o.select_set(True)
    path=os.path.join(outdir,fname)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB',
        export_yup=True, export_apply=True, export_animations=False,
        export_lights=False, export_cameras=False)
    print('EXPORTED', fname, round(os.path.getsize(path)/1024), 'KB')

# ---------- REBANA (frame drum ala foto: shell mahoni, ring hijau, baut kuningan) ----------
clean()
shell = cyl(1.0, 0.28, material=WOOD(), name='shell')
# membran atas
mem = cyl(0.97, 0.02, loc=(0,0,0.15), material=SKIN(), name='membrane')
# ring hijau atas & bawah (ala ring biru di foto tapi hijau EKO)
torus(1.0, 0.035, loc=(0,0,0.14), material=GREEN(), name='ring_top')
torus(1.0, 0.03, loc=(0,0,-0.14), material=GREEN(), name='ring_bottom')
# 10 baut kuningan radial
for i in range(10):
    a=2*pi*i/10
    x,y=1.06*cos(a), 1.06*sin(a)
    b=cyl(0.028, 0.22, loc=(x,y,0.05), rot=(0,radians(90),a), verts=16, material=BRASS(), name='bolt')
    sphere(0.05,(1.16*cos(a),1.16*sin(a),0.05),material=BRASS(),name='bolt_head',scale=(1,1,0.7))
export(None,'rebana.glb')

# ---------- DARBUKA (goblet drum, lathe) ----------
clean()
prof=[(0.001,0),(0.22,0.0),(0.28,0.03),(0.24,0.07),(0.14,0.13),(0.115,0.30),(0.115,0.48),(0.15,0.58),(0.28,0.68),(0.40,0.78),(0.46,0.88),(0.465,0.95),(0.44,1.0),(0.41,1.0),(0.42,0.92),(0.36,0.83),(0.24,0.72),(0.13,0.6),(0.10,0.48),(0.10,0.16),(0.001,0.03)]
body=lathe(prof, material=STEEL(), name='body')
mem=cyl(0.395,0.015,loc=(0,0,1.004),material=SKIN(),name='membrane')
torus(0.44,0.025,loc=(0,0,0.98),material=BRASS(),name='rim')
# ornamen ring hijau di leher
torus(0.135,0.02,loc=(0,0,0.52),material=GREEN(),name='neck_ring')
export(None,'darbuka.glb')

# ---------- BEDUG (horizontal di cradle, membran menghadap samping) ----------
clean()
prof=[(0.001,0),(0.36,0),(0.5,0.3),(0.56,0.6),(0.5,0.9),(0.36,1.2),(0.001,1.2)]
body=lathe(prof, material=WOOD2(), name='body', verts=48)
mem=cyl(0.34,0.02,loc=(0,0,1.2),material=SKIN(),name='membrane')
for z,r in [(0.08,0.4),(0.32,0.51),(0.6,0.57),(0.88,0.51),(1.12,0.4)]:
    torus(r,0.022,loc=(0,0,z),material=DARK(),name='rope',maj=40,mino=8)
# kumpulkan drum+membran+tali ke satu kumpulan, rebahkan: sumbu z -> x (membran menghadap +x)
drum_parts=[o for o in bpy.context.scene.objects if o.type=='MESH']
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=drum_parts[0]
bpy.ops.object.join()
drum=bpy.context.object
drum.rotation_euler[1]=radians(90)   # Z axis -> X axis
bpy.ops.object.transform_apply(rotation=True)
drum.location=(0,0,0)
export(None,'bedug.glb')

print('DONE')
