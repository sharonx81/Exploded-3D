"""Home-screen picture of a printer, rendered in Blender Cycles from out/<id>.{json,bin}.
   ~/w/venv/bin/python engine/render.py <id> [samples] [height]   ->  page/thumbs/<id>.webp"""
import sys, json, os, math, time
import numpy as np, bpy
from mathutils import Vector, Matrix
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); pid=sys.argv[1]; samples=int(sys.argv[2]) if len(sys.argv)>2 else 96; H=int(sys.argv[3]) if len(sys.argv)>3 else 648; W=int(H/1.08)
d=json.load(open(f'{root}/out/{pid}.json')); raw=open(f'{root}/out/{pid}.bin','rb').read(); t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
lin=lambda h:[(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))]
mats=[]
for m in d['mats']:
    M=bpy.data.materials.new(m[0]); M.use_nodes=True; nt=M.node_tree; b=nt.nodes.get('Principled BSDF'); op=m[4] if len(m)>4 and m[4] else 1
    b.inputs['Base Color'].default_value=(*[x*(.3 if op<1 else 1) for x in lin(m[1])],1); b.inputs['Roughness'].default_value=max(.08,m[2]); b.inputs['Metallic'].default_value=m[3]; b.inputs['Alpha'].default_value=op
    if op==1:
        bv=nt.nodes.new('ShaderNodeBevel'); bv.samples=3; bv.inputs['Radius'].default_value=.0006; nt.links.new(bv.outputs['Normal'],b.inputs['Normal'])
    mats.append(M)
lo=Vector((1e9,)*3); hi=-lo
for p in d['parts']:
    g=lambda k,t:np.frombuffer(raw,dtype=t,count=p[k][1],offset=p[k][0])
    v=(g('p',np.float32).reshape(-1,3)/1000).astype(np.float32); f=g('i',np.uint32).reshape(-1,3).astype(np.int32); mi=g('m',np.uint32)
    me=bpy.data.meshes.new(p['id']); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype=np.int32)); me.polygons.foreach_set('loop_total',np.full(len(f),3,dtype=np.int32))
    used=sorted(set(mi.tolist())); [me.materials.append(mats[u]) for u in used]; lut=np.zeros(len(mats),np.int32); lut[used]=range(len(used)); me.polygons.foreach_set('material_index',lut[mi[f[:,0]]])
    me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); 
    # the vertices are already split at creases, so smooth shading keeps the hard edges
    for a in p['at']:
        o=bpy.data.objects.new(p['id'],me); m=Matrix([[a[r+4*c] for c in range(4)] for r in range(4)]); m.translation=m.translation/1000; m=Matrix.Rotation(math.pi/2,4,'X')@m; o.matrix_world=m; sc.collection.objects.link(o)
        for c in ((v.min(0),v.max(0))[i][0:1].tolist()+(v.min(0),v.max(0))[j][1:2].tolist()+(v.min(0),v.max(0))[k][2:3].tolist() for i in (0,1) for j in (0,1) for k in (0,1)):
            q=m@Vector(c); lo=Vector(map(min,lo,q)); hi=Vector(map(max,hi,q))
vw=Vector(d.get('view') or [-.62,.44,1]); vw=Vector((vw.x,-vw.z,vw.y)).normalized(); c=(lo+hi)/2; R=(hi-lo).length/2
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.rotation_euler=(-vw).to_track_quat('-Z','Y').to_euler(); co.location=c+vw*R*6; cam.clip_end=100
sc.render.resolution_x=W; sc.render.resolution_y=H; bpy.context.view_layer.update()
corners=[]  # frame it on the real vertices
for o in sc.collection.objects:
    if o.type=='MESH': corners+= [x for b in o.bound_box for x in (o.matrix_world@Vector(b))]
loc,sca=co.camera_fit_coords(bpy.context.evaluated_depsgraph_get(),corners); co.location=loc; co.location=c+(loc-c)*1.0+vw*(loc-c).length*.05
def area(pos,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.size=size*R; l.energy=e*R*R; l.color=col; o=bpy.data.objects.new('l',l); o.location=c+Vector(pos)*R; o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-1.6,-2.2,3.2),2.2,150,(1,.96,.9)); area((3.2,-1.6,1.2),2.4,60,(.9,.95,1)); area((-2.6,2.2,2.0),1.6,85,(.88,.94,1)); area((0,-3.6,.4),3,34)
if d.get('glow'): # the chamber light of an enclosed printer: x,y,z of its centre and its size, in the printer's own millimetres
    gx,gy,gz,gs=d['glow'][:4]; l=bpy.data.lights.new('g','AREA'); l.shape='SQUARE'; l.size=gs*.001; l.energy=(d['glow'][4] if len(d['glow'])>4 else 5)*(gs*.001)**2*4; l.color=(1,.97,.92); o=bpy.data.objects.new('g',l); o.location=(gx*.001,-gz*.001,gy*.001); o.visible_camera=False; o.visible_glossy=False; sc.collection.objects.link(o)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.87,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
fl=bpy.data.meshes.new('f'); s=R*8; z=lo.z-.0005; fl.from_pydata([(c.x-s,c.y-s,z),(c.x+s,c.y-s,z),(c.x+s,c.y+s,z),(c.x-s,c.y+s,z)],[],[(0,1,2,3)]); fo=bpy.data.objects.new('f',fl); fo.is_shadow_catcher=True; sc.collection.objects.link(fo)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=samples; cy.use_denoising=True; cy.max_bounces=6; cy.transparent_max_bounces=16; cy.use_adaptive_sampling=True; sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [x.identifier for x in type(sc.view_settings).bl_rna.properties['look'].enum_items] else 'None'; sc.view_settings.exposure=.35
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; png=f'{root}/out/{pid}-thumb.png'; sc.render.filepath=png; bpy.ops.render.render(write_still=True)
from PIL import Image
im=Image.open(png).convert('RGBA'); A=np.array(im).astype(np.float32); yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]]; ed=np.minimum(np.minimum(xx,A.shape[1]-1-xx),np.minimum(yy,A.shape[0]-1-yy))/(.07*A.shape[1]); A[...,3]*=np.where(A[...,:3].max(-1)<12,np.clip(ed,0,1),1); im=Image.fromarray(A.astype(np.uint8)); # the floor shadow fades out before the picture's edge
os.makedirs(f'{root}/page/thumbs',exist_ok=True); im.save(f'{root}/page/thumbs/{pid}.webp',quality=86,method=6); print('thumb',im.size,os.path.getsize(f'{root}/page/thumbs/{pid}.webp'),round(time.time()-t0,1),'s')
