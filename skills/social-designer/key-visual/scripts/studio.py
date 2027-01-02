# A small photo studio in Blender: phone with a real screen, app-icon tiles, floating cards, pictures, soft light, real shadows.
# blender -b -P studio.py -- scene.json out.png [--draft]        positions in "units": the phone is 7.2 wide and 15 high; x right, z up, y away from the viewer
import bpy, sys, math, json, os, bmesh
from mathutils import Vector, Euler
A=sys.argv[sys.argv.index('--')+1:]; SPEC=json.load(open(A[0],encoding='utf8')); OUT=os.path.abspath(A[1]); DRAFT='--draft' in A; BASE=os.path.dirname(os.path.abspath(A[0]))
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=bpy.context.collection
S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.08 if DRAFT else .03
cy.samples=10 if DRAFT else SPEC.get('samples',40); cy.max_bounces=5; cy.caustics_reflective=cy.caustics_refractive=False
W,H=SPEC.get('size',[1080,1350]); S.render.resolution_x=W; S.render.resolution_y=H; S.render.resolution_percentage=35 if DRAFT else 100
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
back=SPEC.get('background'); S.render.film_transparent=not back
def lin(h): c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return [v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4 for v in c]+[1]
def mat(col,rough=.35,metal=0,coat=.3,emit=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value=lin(col); b['Roughness'].default_value=rough; b['Metallic'].default_value=metal; b['Coat Weight'].default_value=coat; b['Coat Roughness'].default_value=.08
    if emit: b['Emission Color'].default_value=lin(col); b['Emission Strength'].default_value=emit
    return m
def picture(path,glow=.85,alpha=False):
    """a picture that keeps its own colours: mostly its own light, a little of the studio's"""
    m=bpy.data.materials.new('p'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF'].inputs; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.join(BASE,path)); i.extension='EXTEND'
    mix=t.nodes.new('ShaderNodeMix'); mix.data_type='RGBA'; mix.inputs[0].default_value=glow; mix.inputs[7].default_value=(0,0,0,1); t.links.new(i.outputs[0],mix.inputs[6])
    t.links.new(mix.outputs[2],b['Base Color']); t.links.new(i.outputs[0],b['Emission Color']); b['Emission Strength'].default_value=glow; b['Roughness'].default_value=.25
    if alpha: t.links.new(i.outputs[1],b['Alpha'])
    return m,i.image.size[0]/i.image.size[1]
def outline(w,h,r,n=14,e=2.5):
    p=[]
    for q in range(4):
        sx,sz=[(1,1),(-1,1),(-1,-1),(1,-1)][q]
        for i in range(n+1): t=(i/n if q%2==0 else 1-i/n)*math.pi/2; c,s=max(0,math.cos(t))**(2/e),max(0,math.sin(t))**(2/e); p.append((sx*(w/2-r+r*c),sz*(h/2-r+r*s)))
    return p
def obj(v,f,mt,parent=None,loc=(0,0,0),smooth=True,uv=None,fix=True):
    me=bpy.data.meshes.new('o'); me.from_pydata(v,[],f); me.validate(); me.update(); o=bpy.data.objects.new('o',me); C.objects.link(o); me.materials.append(mt); o.location=loc; o.parent=parent
    if fix: b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free()
    if smooth:
        for p in me.polygons: p.use_smooth=len(p.vertices)==4
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for k in p.loop_indices: c=me.vertices[me.loops[k].vertex_index].co; l.data[k].uv=(c.x/uv[0]+.5,c.z/uv[1]+.5)
    return o
def slab(w,h,r,d,bev,mt,front=True,backf=True,n=16,e=2.6,segs=7,parent=None,loc=(0,0,0)):
    rings=[]
    for i in range(segs+1): a=i/segs*math.pi/2; rings.append((bev*(1-math.sin(a)),d/2-bev*(1-math.cos(a))))
    rings+=[(x,-y) for x,y in reversed(rings)]; v=[];f=[]
    for ins,y in rings: v+=[(x,y,z) for x,z in outline(w-2*ins,h-2*ins,max(.01,r-ins),n,e)]
    k=4*(n+1)
    for a in range(len(rings)-1):
        for i in range(k): j=(i+1)%k; f.append((a*k+i,a*k+j,(a+1)*k+j,(a+1)*k+i))
    if backf: f.append(tuple(range(k)))
    if front: f.append(tuple(reversed(range((len(rings)-1)*k,len(rings)*k))))
    return obj(v,f,mt,parent,loc)
def face(w,h,r,mt,parent,y,e=2.6):
    o=outline(w,h,r,20,e); f=obj([(x,0,z) for x,z in o],[tuple(range(len(o)))],mt,parent,(0,y,0),False,(w,h),False)
    f.data.polygons[0].normal.y>0 and f.data.flip_normals(); return f
def root(s):
    o=bpy.data.objects.new('r',None); C.objects.link(o); o.location=s.get('at',[0,0,0]); p,y,r=s.get('turn',[0,0,0]); o.rotation_euler=Euler((math.radians(p),math.radians(r),math.radians(y)),'YXZ'); k=s.get('scale',1); o.scale=(k,k,k); return o
def phone(s):
    R=root(s); w,h,d,r=7.15,14.96,.84,1.2; B=.27; ti=mat(s.get('frame','#c9ced6'),.26,1,0); blk=mat('#050608',.08,0,1)
    slab(w,h,r,d,.17,ti,front=False,n=20,segs=8,parent=R); slab(w-.3,h-.3,r-.15,.06,.02,blk,n=20,parent=R,loc=(0,-d/2+.02,0))
    m,_=picture(s['screen'],s.get('glow',.9)); face(w-2*B,h-2*B,r-B,m,R,-d/2-.016)
    if s.get('island',True): face(1.95,.56,.279,blk,R,-d/2-.022,2).location.z=h/2-B-.62
    for x,z,l in [(-w/2-.02,3.9,.75),(-w/2-.02,2.35,1.25),(-w/2-.02,.85,1.25),(w/2+.02,2,2)]: slab(.16,l,.07,.3,.06,ti,n=5,parent=R,loc=(x,0,z))
def tile(s): # an app icon with thickness; "image" covers its face
    R=root(s); w,h=s.get('w',4),s.get('h',s.get('w',4)); r=s.get('radius',.3)*min(w,h); d=s.get('depth',w*.22); slab(w,h,r,d,min(d*.42,r*.5),mat(s.get('color','#ffffff'),s.get('rough',.28),0,.7),n=18,parent=R)
    if s.get('image'): i=d*.16; m,_=picture(s['image'],s.get('glow',.75),True); face(w-i,h-i,max(.05,r-i/2),m,R,-d/2-.012)
def card(s): # a piece of a screen, lifted out and standing in front
    m,a=picture(s['image'],s.get('glow',.9),True); w=s.get('w',6); h=w/a; R=root(s); r=s.get('radius',.07)*w; d=s.get('depth',.18); slab(w,h,r,d,d*.4,mat(s.get('edge','#ffffff'),.4),n=14,parent=R); face(w,h,r,m,R,-d/2-.01)
def cut(s): # a picture with a clear background (a 3D render, a person, the mascot); casts its own shadow
    m,a=picture(s['image'],s.get('glow',.9),True); w=s.get('w',5); h=w/a; R=root(s); obj([(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,R,smooth=False,uv=(w,h),fix=False)
def ball(s): bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=s.get('r',1)); o=bpy.context.object; o.data.materials.append(mat(s['color'],s.get('rough',.25),s.get('metal',0),.7)); bpy.ops.object.shade_smooth(); o.parent=root(s)
def block(s): R=root(s); w,h,d=s['box']; slab(w,h,s.get('radius',.3),d,min(.3,d*.3),mat(s['color'],s.get('rough',.5),0,.2),n=10,parent=R) # steps, shelves, plinths
def area(loc,size,power,col='#ffffff',at=(0,0,0),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=lin(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
for s in SPEC['things']: {'phone':phone,'tile':tile,'card':card,'cut':cut,'ball':ball,'block':block}[s['type']](s)
lt=SPEC.get('light',{}); k=lt.get('power',1); tint=lt.get('fill','#dfeaff'); side=-1 if lt.get('from','left')=='left' else 1
area((side*14,-16,18),lt.get('soft',7),5200*k,lt.get('key','#ffffff')); area((-side*17,-9,2),8,1500*k,tint,sy=20); area((0,9,16),12,1400*k,tint); area((-side*9,8,-6),7,900*k,lt.get('rim','#ffffff'))
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']; bg.inputs[0].default_value=lin(tint); bg.inputs[1].default_value=lt.get('ambient',.55)
if back: # a wall behind everything: a colour or a vertical gradient, and it takes the shadows
    y=back.get('distance',5); m=bpy.data.materials.new('wall'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF'].inputs; b['Roughness'].default_value=.9; b['Specular IOR Level'].default_value=.1
    g=t.nodes.new('ShaderNodeTexCoord'); x=t.nodes.new('ShaderNodeSeparateXYZ'); r=t.nodes.new('ShaderNodeValToRGB'); t.links.new(g.outputs['Window'],x.inputs[0]); t.links.new(x.outputs[1],r.inputs[0]); cols=back['colors'] if len(back['colors'])>1 else back['colors']*2
    e=r.color_ramp.elements; e[0].color=lin(cols[-1]); e[1].color=lin(cols[0])
    for i,c in enumerate(cols[1:-1],1): q=e.new(1-i/(len(cols)-1)); q.color=lin(c)
    dk=t.nodes.new('ShaderNodeMix'); dk.data_type='RGBA'; dk.inputs[0].default_value=back.get('flat',.6); dk.inputs[7].default_value=(0,0,0,1); t.links.new(r.outputs[0],dk.inputs[6]); t.links.new(dk.outputs[2],b['Base Color']); t.links.new(r.outputs[0],b['Emission Color']); b['Emission Strength'].default_value=back.get('flat',.6)
    obj([(-90,y,-90),(90,y,-90),(90,y,90),(-90,y,90)],[(0,1,2,3)],m,smooth=False,fix=False)
cam=SPEC.get('camera',{}); c=bpy.data.cameras.new('c'); c.lens=cam.get('lens',70); c.clip_end=900; o=bpy.data.objects.new('c',c); C.objects.link(o); S.camera=o; o.location=cam.get('at',[0,-38,0]); o.rotation_euler=(Vector(cam.get('look',[0,0,0]))-Vector(o.location)).to_track_quat('-Z','Y').to_euler(); c.sensor_fit='VERTICAL'; c.sensor_height=36
if cam.get('blur'): c.dof.use_dof=True; c.dof.focus_distance=(Vector(cam.get('focus',cam.get('look',[0,0,0])))-Vector(o.location)).length; c.dof.aperture_fstop=cam['blur']
S.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('saved',OUT)
