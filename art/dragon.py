"""Ember Peak dragon study. Run in background Blender, never inside a working scene."""
import bpy, math, sys
from pathlib import Path
from math import sin, cos, pi, tau, sqrt
from mathutils import Vector as V, Euler, Matrix
from functools import lru_cache

if not bpy.app.background:
    raise RuntimeError('Use blender --background --python art/dragon.py')
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path(__file__).resolve().parent
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.use_denoising=True
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.use_persistent_data=True
bpy.context.preferences.filepaths.save_version=0
red='da3030'; coral='f34231'; wine='8e2036'; plum='481f36'; horn='562338'
tip='ff9f19'; honey='ffba60'; ivory='ffe09a'; dark='270f22'; cream='fff6df'
sides=(-1,1)
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
@lru_cache(None)
def paint(c):
    m=bpy.data.materials.new(c)
    if not m.node_tree:m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=p.inputs['Base Color'].default_value=rgb(c)
    p.inputs['Roughness'].default_value=.31 if c in [dark,tip,ivory] else .54
    if c in (tip,'ff791e',cream):
        p.inputs['Emission Color'].default_value=rgb(c)
        p.inputs['Emission Strength'].default_value=.48 if c==cream else .26
    return m
def group(name,parent=None,loc=(0,0,0),rot=(0,0,0)):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    o.parent=parent;o.location=loc;o.rotation_euler=rot;o.empty_display_size=.14
    return o
def mesh(name,verts,faces,colors,parent,smooth=True):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.parent=parent
    if isinstance(colors,str): colors=[colors]*len(faces)
    palette=list(dict.fromkeys(colors))
    for c in palette:data.materials.append(paint(c))
    for f,c in zip(data.polygons,colors):
        f.use_smooth=smooth;f.material_index=palette.index(c)
    data.update()
    return obj
def oval(p,c,xyz,r,rot=(0,0,0),name='Scale',n=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,location=xyz)
    o=bpy.context.object;o.name=name;o.parent=p;o.scale=r;o.rotation_euler=rot
    o.data.materials.append(paint(c))
    for f in o.data.polygons:f.use_smooth=True
    return o
def sample(a,t):
    f=t*(len(a)-1);i=min(len(a)-2,int(f));u=f-i
    w,x,y,z=[V(a[max(0,min(i+j,len(a)-1))]) for j in [-1,0,1,2]]
    return x+.5*u*((y-w)+u*((2*w-5*x+4*y-z)+u*(3*x-3*y+z-w)))
def loft(p,name,rows,n,col,smooth=True):
    v=[co for row in rows for co in row]
    fs=[];cs=[]
    for i in range(len(rows)-1):
        for j in range(n):
            a=i*n+j;b=i*n+(j+1)%n
            fs.append((a,b,b+n,a+n))
            cs.append(col(i,j) if callable(col) else col)
    fs.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    cs.extend([cs[0],cs[-1]])
    return mesh(name,v,fs,cs,p,smooth)
def sweep(p,name,c,path,r,n=12,k=16,ref=(0,1,0),flat=1,faceted=False):
    rows=[];axis=V(ref)
    for i in range(k+1):
        t=i/k
        center=sample(path,t)
        direction=(sample(path,min(1,t+.002))-sample(path,max(0,t-.002))).normalized()
        u=axis.cross(direction).normalized();axis=direction.cross(u).normalized()
        rad=max(.002,sample([(x,0) for x in r],t).x)
        rows.append([center+rad*(u*cos(tau*j/n)+flat*axis*sin(tau*j/n)) for j in range(n)])
    return loft(p,name,rows,n,c,not faceted)
def shard(p,a,b,r):
    m=V(a).lerp(V(b),.47)
    sweep(p,'Sunstone',lambda i,j: tip if i>=6 or j%3==0 else 'f2660b',[a,m,b],[r*.67,r,r*.79,.01],7,8,faceted=True)
def stroke(p,c,path,r,name='Detail'):
    sweep(p,name,c,path,[r*.12,r,r,r*.12],8,12,ref=(0,0,1))
def marking(surface,n,along,around,height,width):
    # Wrap the coloured patch over the original loft, with a tiny offset to
    # keep the two surfaces apart. Coordinates are in rings and sectors.
    vertices=surface.data.vertices
    def point(v,u):
        i=math.floor(v);j=math.floor(u)
        def lerp(r):
            a,b=[vertices[r*n+k%n] for k in (j,j+1)]
            return (a.co+.003*a.normal).lerp(b.co+.003*b.normal,u-j)
        return lerp(i).lerp(lerp(i+1),v-i)
    verts=[];faces=[]
    for r in range(13):
        y=r/6-1
        w=width*(1-.83*abs(y)**1.54)
        for j in range(9):
            verts.append(point(along+y*height,around+(j/4-1)*w))
            if j and r:
                i=len(verts)-1
                faces.append((i-10,i-9,i,i-1))
    mesh('Garnet marking',verts,faces,'922138',surface)
body=group('Ember Peak | Dragon study')
body.location.z=-.035
# Soft pear silhouette, with a continuous chevron-shaped bib.
sections=[(.85,.08,.08,.14),(1.05,.48,.51,.08),(1.52,.72,.72,.01),(2.05,.76,.72,0),(2.51,.67,.63,0),(2.99,.53,.49,.01),(3.48,.39,.39,-.06),(3.94,.37,.38,-.16),(4.36,.41,.42,-.22)]
def torso(t,a,raise_by=0):
    z,w,d,y=sample(sections,t)
    return ((w+raise_by)*sin(a),y-(d+raise_by)*cos(a),z+.113*abs(sin(a))*min(1,t*5)+.086*max(0,1-t*6))
hide=loft(body,'Ruby hide and buttercup breast',[[torso(i/40,tau*j/48) for j in range(48)] for i in range(41)],48,lambda i,j:honey if min(j,47-j)<6 else red)
for side in sides:
    for i in range(8):
        marking(hide,48,8.5+3.6*i,side*(11.7+1.4*(i%2)),1.54,2.1)
for t in [.176,.267,.357,.45,.54,.634,.718,.804,.879]:
    stroke(body,'e18a43',[torso(t,j*pi/32,.004) for j in range(-8,9)],.012,'Belly seam')
tail=group('Curling tail',body)
path=[(0,.27,1.52),(-.32,.93,1.27),(-1.04,1.36,.87),(-1.86,1.23,.61),(-2.44,.93,.84),(-2.72,.72,1.24)]
curl=sweep(tail,'Tail',lambda i,j:honey if 19<=j<29 else red,path,[.48,.45,.35,.245,.14,.012],32,40,ref=(0,0,1))
for j in range(6):
    for sign in sides: marking(curl,32,10+4.4*j,8+sign*4,2,2)
for i in range(6):
    t=.28+i*.115;c=sample(path,t);c.z+=.33*(1-t)
    shard(tail,c,c+V((-.22,0,.36-.04*i)),.162-.018*i)
for s in sides:
    leg=group('Hind leg',body,(s*.51,.01,1.61),(0,0,s*.14))
    # Horizontal sections avoid pinching the back of the knee.
    rings=[]
    for i in range(33):
        x,y,z,r=sample([(.04,-.01,.285,.047),(.115,-.064,.084,.307),(.16,-.14,-.217,.421),
            (.19,-.18,-.483,.398),(.194,-.145,-.682,.328),(.213,-.04,-.89,.243),
            (.266,-.006,-1.113,.223),(.307,-.099,-1.368,.278)],i/32)
        rings.append([(s*x-r*cos(tau*j/32),y+r*sin(tau*j/32),z) for j in range(32)])
    thigh=loft(leg,'Haunch',rings,32,red)
    oval(leg,red,(s*.31,-.21,-1.352),(.36,.491,.261),name='Foot',n=32)
    for j in [-1,0,1]:
        x=s*.31+j*.21
        oval(leg,plum,(x,-.55+.05*abs(j),-1.42),(.136,.205,.157),name='Toe')
        sweep(leg,'Claw',ivory,[(x,-.67+.05*abs(j),-1.414),(x+.019*j,-.803+.06*abs(j),-1.46),(x+.052*j,-.91+.06*abs(j),-1.55)],[.086,.092,.008],10,9,ref=(0,0,1))
    for j in range(3):
        marking(thigh,32,7+j*5,24-s*(5-j%2*2),2.25,2.68)
    arm=group('Foreleg',body,(s*.415,-.025,2.95),(0,0,s*.05))
    end=V((s*.37,-.81,-.58))
    fore=sweep(arm,'Arm',red,[(0,0,0),(s*.24,-.145,-.225),(s*.412,-.40,-.42),end],[.15,.215,.194,.217],20,18)
    marking(fore,20,6.8,15-s*2,2.2,1.94)
    oval(arm,red,end,(.224,.204,.2),name='Paw')
    for j in [-1,0,1]:
        q=end+V((j*.126,-.117,-.061+.028*j*s))
        oval(arm,plum,q,(.103,.122,.124),name='Fingertip')
        sweep(arm,'Little claw',ivory,[q+V((0,-.074,0)),q+V((.009*j,-.15,-.035)),q+V((.025*j,-.18,-.129))],[.053,.066,.005],10,8,ref=(1,0,0))
    wing=group('Left wing' if s<0 else 'Right wing',body,(s*.36,.3,2.88))
    def pt(x,y,z):return (s*x,y,z)
    leading=[pt(0,0,0),pt(.43,.2,.13),pt(.76,.39,.61),pt(.95,.43,1.04),pt(1.47,.53,.73),pt(1.99,.53,.17),pt(2.27,.39,-.41),pt(2.34,.26,-.98)]
    hem=[pt(.02,0,-.55),pt(.42,.07,-.35),pt(.88,.09,-.41),pt(1.22,.13,-.77),pt(1.46,.21,-.48),pt(1.78,.28,-.38),pt(2.09,.29,-.5),leading[-1]]
    def sail(u,v):
        top=sample(leading,u)
        q=top.lerp(sample(hem,u),v)
        q.y+=.21*sin(pi*v)*abs(sin(pi*u*2))
        return q
    vs=[sail(i/42,j/12) for i in range(43) for j in range(13)]
    fs=[];cs=[]
    for i in range(42):
        for j in range(12):
            q=i*13+j
            face=(q,q+1,q+14,q+13)
            fs.append(face if s>0 else face[::-1])
            cs.append(['b52e26','ca3425','d83b25','e64324','ed5022','f35b20','f86821','fa7424','fc7e24','fe8929','ff942c','ffa838'][j])
    skin=mesh('Sunset membrane',vs,fs,'f86821',wing)
    attr=skin.data.color_attributes.new(name='Firelight',type='FLOAT_COLOR',domain='POINT')
    for i,val in enumerate(attr.data):
        val.color=rgb(cs[min(i%13,11)])
    shader=paint('f86821').node_tree
    if s<0:
        col=shader.nodes.new('ShaderNodeVertexColor');col.layer_name='Firelight'
        shader.links.new(col.outputs['Color'],shader.nodes.get('Principled BSDF').inputs['Base Color'])
    skin.modifiers.new('Wing thickness','SOLIDIFY').thickness=.017
    sweep(wing,'Wing spar',horn,leading,[.154,.159,.116,.127,.106,.08,.063,.016],14,49)
    sweep(wing,'Wing rib',wine,[sail(3/7,j/8) for j in range(9)],[.073,.052,.04,.026,.008],10,20)
    sweep(wing,'Gilt trailing edge',tip,hem,[.013,.018,.012],8,42)
for j in range(4):
    z=2.84+j*.29;y=.46-.108*j
    shard(body,(0,y-.12,z),(0,y+.34,z+.23),.19)
def make_eye(head,s):
    # One curved surface from pupil to lid. Adjacent rings share their
    # boundaries, so no layers can cut through one another as the head turns.
    eye=group('Eye.L' if s<0 else 'Eye.R',head)
    a=s*.527
    gaze=.074
    def surface(u,v,rim=False):
        x=u/1.032
        z=(.117+v)/.935
        depth=sqrt(1-x*x-z*z)
        lift=-.008 if rim else .012+.084*max(0,1-(u/.341)**2-(v/.37)**2)
        return V((1.032*(sin(a)*depth+cos(a)*x)+lift*sin(a),
                  .91*(-cos(a)*depth+sin(a)*x)-lift*cos(a),.117+v))
    n=64
    verts=[surface(-s*gaze,.016)]
    faces=[];colors=[]
    pupil='220f20'
    paint(pupil).node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.14
    rings=[(.083,.112,-gaze,.016,pupil),(.159,.212,-gaze,.016,pupil),
           (.188,.245,-.071,.002,'b34b19'),(.222,.288,-.061,-.009,'b34b19'),
           (.232,.298,-.061,-.009,'6b231e'),(.271,.311,-.028,-.011,cream),
           (.304,.332,0,-.012,cream),(.334,.364,0,0,dark),(.336,.366,0,0,dark)]
    for r,(w,h,x,y,c) in enumerate(rings):
        start=len(verts)
        for i in range(n):
            t=tau*i/n
            verts.append(surface(s*x+w*cos(t),y+h*sin(t),r==len(rings)-1))
            j=start+i;k=start+(i+1)%n
            faces.append((0,j,k) if r==0 else (j-n,j,k,k-n))
            colors.append(c)
    shell=mesh('Amber eye',verts,faces,colors,eye)
    iris=paint('b34b19')
    attr=shell.data.color_attributes.new(name='Amber gradient',type='FLOAT_COLOR',domain='POINT')
    for v,val in zip(verts,attr.data):
        f=max(0,min(1,(.27-v.z)*2.65))
        val.color=tuple(lo+(hi-lo)*f for lo,hi in zip(rgb('68202a'),rgb('ff9619')))
    if s<0:
        col=iris.node_tree.nodes.new('ShaderNodeVertexColor');col.layer_name=attr.name
        iris.node_tree.links.new(col.outputs['Color'],iris.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    for u,v,r in [(-.058,.113,.047),(.062,.061,.018)]:
        oval(eye,cream,surface(u-s*gaze,v),(r,.014,r),(0,0,a),'Catchlight',24)

head=group('Head | tilt here',body,(0,-.18,4.52),(.012,-.115,.043))
oval(head,red,(0,0,0),(1.032,.91,.935),name='Head',n=56)
oval(head,honey,(0,-.576,-.433),(.709,.607,.362),name='Chin',n=48)
oval(head,coral,(0,-.816,-.212),(.635,.492,.354),name='Muzzle',n=48)
for s in sides:
    hornpath=[(s*.563,.08,.607),(s*.768,.19,.93),(s*.91,.42,1.19),(s*1.075,.704,1.302),(s*1.235,.89,1.333)]
    sweep(head,'Banded horn',lambda i,j: '803749' if i in (10,11,21,22,32,33,42,43) else horn,hornpath,[.266,.237,.169,.093,.003],18,52)
    shard(head,(s*.77,.13,.159),(s*1.364,.44,.47),.198)
    shard(head,(s*.76,.166,-.297),(s*1.27,.4,-.314),.155)
    sweep(head,'Cheek fin',plum,[(s*.878,-.066,-.12),(s*1.076,.038,-.135),(s*1.247,.15,-.081)],[.152,.113,.002])
    sweep(head,'Cheek fin',wine,[(s*.78,-.127,-.38),(s*.92,-.081,-.434),(s*1.045,.073,-.495)],[.097,.087,.003])
    make_eye(head,s)
    brow=[]
    for i in range(9):
        x=s*(.306+.037*i);z=.548+.054*sin(i*pi/8)
        brow.append((x,-.91*sqrt(1-(x/1.032)**2-(z/.935)**2),z))
    stroke(head,wine,brow,.031,'Brow')
    oval(head,wine,(s*.213,-1.249,-.117),(.049,.021,.083),(-.29,s*.59,s*.29),'Nostril')
    for j in range(3):
        x=s*(.686+.062*j);y=-.91*sqrt(1-(x/1.032)**2-.31**2)
        oval(head,'ff9151',(x,y,-.273+.028*(j%2)),(.025,.025,.025),name='Freckle',n=12)
smile=[]
for i in range(-20,21):
    x=.0303*i;z=-.438+.156*(x/.606)**2
    y=-.816-.492*sqrt(1-(x/.635)**2-((z+.212)/.354)**2)
    smile.append((x,y-.002,z))
sweep(head,'Smile','731325',smile,[.003,.016,.013,.012,.013,.016,.003],10,56,ref=(0,0,1))
for j,(y,z,h) in enumerate([(-.478,.717,.365),(-.132,.868,.47),(.237,.811,.372),(.528,.62,.31),(.712,.356,.24)]):
    shard(head,(0,y,z),(0,y+.271,z+h),.167 if j<3 else .137)
# Portrait studio stays separate from the character hierarchy.
studio=group('Studio')
def light(name,xyz,energy,color,size):
    data=bpy.data.lights.new(name,'AREA');data.energy=energy;data.color=rgb(color)[:3];data.shape='DISK';data.size=size
    o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.parent=studio;o.location=xyz
    o.rotation_euler=(V((0,0,3.1))-o.location).to_track_quat('-Z','Y').to_euler()
light('Honey key',(-4,-6,9),880,'ffdfbb',5)
light('Peach fill',(5,-4,4),540,'ffc4ab',4)
light('Volcanic rim',(2,3.4,7),1110,'ff993a',3)
light('Sky',(-4,3,6),570,'ffa4c3',4)
scene.world=bpy.data.worlds.new('Plum dusk')
scene.world.color=(.31,.154,.228)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0))
ground=bpy.context.object;ground.parent=studio
floor=paint('54243f')
floor.node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=rgb('471c3b')
floor.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.56
ground.data.materials.append(floor)
bpy.ops.object.camera_add()
cam=bpy.context.object;cam.parent=studio;scene.camera=cam
cam.data.type='ORTHO'
def view(angle,scale):
    cam.location=(sin(angle)*16,-cos(angle)*16,5.46)
    cam.rotation_euler=(V((0,0,2.94))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=scale
view(-.335,6.83)
scene.render.resolution_x=960;scene.render.resolution_y=1040
scene.render.filepath='//Dragon.png'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.object.select_all(action='DESELECT')
body.select_set(True);bpy.context.view_layer.objects.active=body
if '--draft' in sys.argv:
    scene.render.resolution_percentage=52
    scene.cycles.samples=3
    scene.render.filepath=str(out/'Dragon-study.png')
else:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Dragon.blend'))
bpy.ops.render.render(write_still=True)
if '--angles' in sys.argv:
    for angle,suffix in [(0,'front'),(2.64,'back')]:
        view(angle,6.83)
        scene.render.filepath=str(out/('Dragon-'+suffix+'.png'))
        bpy.ops.render.render(write_still=True)

