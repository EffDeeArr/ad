# look at a built person in Cycles
import bpy,numpy as np,math
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,img=None,nrm=None,alpha=False,col=(1,1,1),rough=.7,tint=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Base Color'].default_value=(*col,1)
    if img:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(img,check_existing=True)
        if tint:
            x=t.nodes.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[2].default_value=(*tint,1);t.links.new(i.outputs[0],x.inputs[1]);t.links.new(x.outputs[0],b.inputs['Base Color'])
        else:t.links.new(i.outputs[0],b.inputs['Base Color'])
        if alpha:t.links.new(i.outputs[1],b.inputs['Alpha'])
    if nrm:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(nrm,check_existing=True);i.image.colorspace_settings.name='Non-Color';n=t.nodes.new('ShaderNodeNormalMap');t.links.new(i.outputs[0],n.inputs[1]);t.links.new(n.outputs[0],b.inputs['Normal'])
    return m
def mesh(name,V,F,UV,FT,m,sub=0):# V in metres*10, y up -> z up
    V=np.asarray(V);me=bpy.data.meshes.new(name);me.from_pydata([(p[0]*.1,-p[2]*.1,p[1]*.1) for p in V],[],F)
    if UV is not None:
        u=me.uv_layers.new();fl=[i for f in FT for i in f];u.data.foreach_set('uv',np.asarray(UV)[fl].astype('f4').ravel())
    me.polygons.foreach_set('use_smooth',[True]*len(F));me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    if m:me.materials.append(m)
    if sub:s=o.modifiers.new('s','SUBSURF');s.render_levels=sub
    return o
def shot(fn,W=500,H=900,c=(0,0,.88),span=2.0,yaw=30,spp=24,pitch=4,bg=.35):
    S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=spp;S.cycles.use_denoising=True;S.cycles.max_bounces=3;S.render.resolution_x=W;S.render.resolution_y=H;S.render.film_transparent=False;S.view_settings.view_transform='Standard'
    if not S.world:S.world=bpy.data.worlds.new('w')
    S.world.use_nodes=True;S.world.node_tree.nodes['Background'].inputs[0].default_value=(bg*.9,bg*.9,bg,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=1
    if 'sun' not in bpy.data.objects:
        for n,e,r in(('sun',3.2,(.9,0,-.6)),('rim',2.2,(1.1,0,2.6))):
            l=bpy.data.lights.new(n,'SUN');l.energy=e;l.angle=.15;o=bpy.data.objects.new(n,l);o.rotation_euler=r;S.collection.objects.link(o)
    cam=bpy.data.objects.get('cam')
    if not cam:cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));S.collection.objects.link(cam)
    cam.data.type='ORTHO';cam.data.ortho_scale=span;y=math.radians(yaw);p=math.radians(pitch);cam.location=(c[0]+math.sin(y)*5*math.cos(p),c[1]-math.cos(y)*5*math.cos(p),c[2]+5*math.sin(p));cam.rotation_euler=(math.pi/2-p,0,y);S.camera=cam;S.render.filepath=fn;S.render.image_settings.file_format='JPEG' if fn.endswith('jpg') else 'PNG';bpy.ops.render.render(write_still=True)
