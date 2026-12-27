"""Home-screen picture of a printer, rendered in Blender Cycles from out/<id>.{json,bin}.
   ~/w/venv/bin/python engine/render.py <id> [samples] [height]   ->  page/thumbs/<id>.webp"""
import sys, json, os, math, time
import numpy as np, bpy
from mathutils import Vector, Matrix
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); pid=sys.argv[1]; skip=set(sys.argv[4].split(',')) if len(sys.argv)>4 else set(); view=[float(x) for x in (sys.argv[5] if len(sys.argv)>5 else '-.36,.27,1').split(',')]; span=float(sys.argv[6]) if len(sys.argv)>6 else .62; tgt=[float(x) for x in (sys.argv[7] if len(sys.argv)>7 else '0,200,0').split(',')]; samples=int(sys.argv[2]) if len(sys.argv)>2 else 96; H=int(sys.argv[3]) if len(sys.argv)>3 else 648; W=H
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
PD=json.load(open(f'{root}/page/data/{pid}.json')); an=[a['id'] for a in PD['asm']]; asmid={p['id']:(an[p['a']] if isinstance(p.get('a'),int) else p.get('asm') or p.get('a')) for p in PD['parts']}
for p in d['parts']:
    if asmid.get(p['id']) in skip or p['id'] in skip: continue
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
print('bounds mm',[round(x*1000) for x in (lo.x,lo.z,-hi.y)],[round(x*1000) for x in (hi.x,hi.z,-lo.y)])
vw=Vector((view[0],-view[2],view[1])).normalized(); c=Vector((tgt[0]/1000,-tgt[2]/1000,tgt[1]/1000)); R=.33
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=span; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.rotation_euler=(-vw).to_track_quat('-Z','Y').to_euler(); co.location=c+vw*4; cam.clip_end=100
sc.render.resolution_x=W; sc.render.resolution_y=H
def area(pos,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.size=size*R; l.energy=e*R*R; l.color=col; o=bpy.data.objects.new('l',l); o.location=c+Vector(pos)*R; o.rotation_euler=(c-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-1.6,-2.2,3.2),2.2,190,(1,.96,.9)); area((3.2,-1.6,1.2),2.4,90,(.9,.95,1)); K=3.2 if pid=='mk4s' else 1.3; area((-2.6,2.2,2.0),1.6,110*K,(.88,.94,1)); area((2.8,1.9,1.6),1.6,130*K,(1,.86,.7)); area((0,-3.6,.4),3,50*(1.9 if pid=='mk4s' else 1.15))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.87,.95,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=samples; cy.use_denoising=True; cy.max_bounces=6; cy.transparent_max_bounces=16; cy.use_adaptive_sampling=True; sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=f'{root}/out/half-{pid}.png'; bpy.ops.render.render(write_still=True); print(round(time.time()-t0,1),'s')
