"""Moonweaver miniature workshop. Run with blender -b -t 4 -P art/atelier.py."""
import bpy, math, random
from pathlib import Path
from math import sin, cos, pi, tau, sqrt
from contextlib import contextmanager
from mathutils import Vector as V, Matrix, Euler
from mathutils.bvhtree import BVHTree
from functools import lru_cache

if not bpy.app.background:
    raise RuntimeError("Run as a separate background job")
bpy.ops.wm.read_factory_settings(use_empty=True)
root=Path(__file__).resolve().parents[1]
rng=random.Random(822)
R=rng.random
both=(-1,1)
milk='fff4d8'; snow='fffcf2'; gold='ffb54d'; sun='ffe48b'; ink='322641'; blue='35496b'
teal='328f91'; mint='72dfc4'; pink='fc867c'; berry='d74251'; plum='78518a'; bark='704041'
wood='b5623d'; oak='ec995b'; cocoa='4a2d37'; grass='489755'; lime='97ca54'; sky='84dafa'
verts=[]; faces=[]; colors=[]; tex=[]
transform=Matrix.Identity(4)
@contextmanager
def at(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1):
    global transform
    old=transform
    transform=old @ Matrix.Translation((x,y,z)) @ Euler((rx,ry,rz),'ZXY').to_matrix().to_4x4() @ Matrix.Scale(s,4)
    yield
    transform=old

@lru_cache(None)
def rgb(code):
    return tuple((int(code[i:i+2],16)/255)**2.2 for i in (0,2,4))

def surface(n,m,fn,col,wrap=True):
    # Profiles run bottom to top, starting at +Z. Unwrap the closing seam per corner.
    start=len(verts)
    w=n if wrap else n+1
    for j in range(m+1):
        for i in range(w):
            p=transform @ V(fn(i/n,j/m,i,j))
            verts.append((p.x,-p.z,p.y))
            c=col(i/n,j/m,i,j) if callable(col) else col
            colors.append(rgb(c) if isinstance(c,str) else c)
            if not j or i==n:continue
            a=start+(j-1)*w+i
            b=start+(j-1)*w+(i+1)%w
            faces.append((a,b,b+w,a+w))
            tex.extend((i/n,(j-1)/m,(i+1)/n,(j-1)/m,(i+1)/n,j/m,i/n,j/m))

def spin(c,profile,n=20,d=1,warp=None):
    def point(u,v,i,j):
        a=u*tau; r,y,*off=profile[j]
        p=(sin(a)*max(.0001,r)+(off[0] if off else 0),y,cos(a)*max(.0001,r)*d+(off[1] if len(off)>1 else 0))
        return warp(a,j,*p) if warp else p
    surface(n,len(profile)-1,point,c)

def egg(c,x,y,z,w,h=None,d=None,n=12,m=8,rz=0,rx=0,ry=0,taper=0):
    with at(x,y,z,rx,ry,rz):
        h=h or w; d=d or w
        spin(c,[(w*max(.0002,cos(t))*(1-taper*sin(t)),h*sin(t)) for t in (pi*(j/m-.5) for j in range(m+1))],n,d/w)

def disk(c,x,y,z,r,h,n=24,rx=0,d=1):
    with at(x,y,z,rx):
        b=min(r*.19,h*.23)
        spin(c,[(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],n,d)
def box(c,x,y,z,w,h,d,b=.038,rz=0,ry=0,rx=0):
    b=min(b,min(w,h,d)*.44)
    with at(x,y,z,rx,ry,rz):
        def point(u,v,i,j):
            a=(i//3+i%3*.5)*pi/2
            sx=1 if i<6 else -1
            sz=1 if i<3 or i>8 else -1
            r=(.01,.71,1,1,.71,.01)[j]*b
            return (sx*(w*.5-b)+r*sin(a),(-1 if j<3 else 1)*(h*.5-b+b*(1,.71,0,0,.71,1)[j]),sz*(d*.5-b)+r*cos(a))
        surface(12,5,point,c)
        a=len(verts)-72
        for indices in [range(a+11,a-1,-1),range(a+60,a+72)]:
            faces.append(tuple(indices))
            for i in indices:tex.extend((.5+.49*sin(i*tau/12),.5+.49*cos(i*tau/12)))

def ring(c,x,y,z,r,b=.034,n=28,flat=False):
    with at(x,y,z,0 if flat else pi/2):
        spin(c,[(r+b*cos(t),b*sin(t)) for t in (i*tau/8 for i in range(9))],n)
def stroke(c,pts,r,n=7):
    points=list(map(V,pts))
    frames=[]
    for j,p in enumerate(points):
        tangent=(points[min(j+1,len(pts)-1)]-points[max(0,j-1)]).normalized()
        a=tangent.orthogonal().normalized() if not j else tangent.cross(b).normalized()
        b=a.cross(tangent).normalized()
        rad=r[j] if isinstance(r,list) else r
        frames.append((a*rad,b*rad))
    surface(n,len(pts)-1,lambda u,v,i,j: points[j]+sin(u*tau)*frames[j][0]+cos(u*tau)*frames[j][1],c)
def arc(c,x,y,z,w,h,a,b,r=.022,n=14):
    stroke(c,[(x+w*cos(t),y+h*sin(t),z) for t in (a+(b-a)*i/n for i in range(n+1))],r)
def star(c,x,y,z,r,points=5):
    with at(x,y,z,-pi/2):
        spin(c,[(0,-.17*r),(r,-.08*r),(r,.08*r),(.72*r,.15*r),(0,.22*r)],points*2,
             warp=lambda a,j,x,y,z:(x*(.76+.24*cos(a*points)),y,z*(.76+.24*cos(a*points))))
def pos(i,n,r):
    return (r*sin(tau*i/n),r*cos(tau*i/n))

objects=[]
def finish(name,reach=.38):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
    uv=mesh.uv_layers.new(name='Surface')
    uv.data.foreach_set('uv',tex)
    paint=mesh.color_attributes.new(name='Glaze',type='BYTE_COLOR',domain='POINT')
    data=[]
    tree=BVHTree.FromPolygons(verts,faces) if reach else None
    directions=[V((sin(i*2.4)*sqrt(1-h*h),cos(i*2.4)*sqrt(1-h*h),h)) for i in range(18) for h in [(i+.5)/9-1]]
    for v,color in zip(mesh.vertices,colors):
        a=1
        if tree:
            normal=v.normal
            p=v.co+normal*.003
            for ray in directions:
                t=ray.dot(normal)
                if t<=0:continue
                dist=tree.ray_cast(p,ray,reach)[3]
                if dist is not None:a-=.112*t*(1-dist/reach)
        data.extend((*[k*max(.46,a) for k in color],1))
    paint.data.foreach_set('color',data)
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    objects.append(ob)
    verts.clear(); faces.clear(); colors.clear();tex.clear()

def export():
    out=str(root/'public'/'atelier.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_materials='NONE',export_vertex_color='ACTIVE',
        export_active_vertex_color_when_no_material=True,export_animations=False,
        export_meshopt_compression_enable=True)
    # The catalog has a vertex-paint preview material and separated local origins.
    glaze=bpy.data.materials.new('Fired glaze')
    glaze.use_nodes=True
    nodes=glaze.node_tree.nodes
    color=nodes.new('ShaderNodeVertexColor')
    color.layer_name='Glaze'
    color.location=(-420,160)
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.69
    glaze.node_tree.links.new(color.outputs['Color'],shader.inputs['Base Color'])
    for i,ob in enumerate(objects):
        ob.location=((i%9-4)*9,(i//9-6)*9,0)
        ob.data.materials.append(glaze)
        ob.asset_mark()
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='VERTEX'
            space.shading.show_cavity=True
            space.region_3d.view_distance=72
    bpy.context.scene.display.shading.color_type='VERTEX'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/'Atelier.blend'),compress=True)
    print(len(objects),'assets written')



# Botany. A folded blade with a raised midrib and a drooping point.
def blade(c,x,y,z,a,w,h,lean=.7):
    with at(x,y,z,lean,a):
        def point(u,v,i,j):
            return (w*(2*u-1)*(.028,.85,.82,.014)[j],h*v,h*(.12*sin(v*pi)-.09*v*v-.08*abs(2*u-1)*sin(v*pi)))
        surface(2,3,point,lambda u,v,i,j:tuple(t*(.66+.36*v+.12*(i==1)) for t in rgb(c)),False)

def blossom(c,x,y,z,r,tilt=0,petals=7):
    with at(x,y,z,tilt,s=r):
        for i in range(petals):
            with at(rz=tau*i/petals):
                egg(c,0,.59,0,.31,.52,.17,7,4,rx=.19,taper=-.22)
        egg(gold,0,0,.12,.43,.43,.29,9,5)

def bush(cols):
    egg(cols[0],0,.28,0,.64,.48,.61,10,6)
    for j in range(4):
        for i in range(16-j*3):
            a=tau*i/(16-j*3)+j*2.4
            r=[.62,.52,.314,.11][j]
            blade(rng.choice(cols[1:]),r*sin(a),[.426,.609,.743,.788][j],r*cos(a),a,.167,.379-j*.025,3.04-j*.515)

for idx,cols in enumerate([['35774c','5d9c49','82b946','6ca739'],['2b7774','53a995','66c99d','6eb58f'],['784981','c779a2','ef94b7','cc89bf']]):
    bush(cols)
    for i in range(5):
        a=i*2.4
        egg([pink,sun,milk][idx],.604*sin(a),.56,.604*cos(a),.071,n=7,m=5)
    finish('Shrub'+str(idx),.19)

for i,c in enumerate([milk,'ff6684','ffc044','b49af8','64beee']):
    for j in range(3):
        x,z=pos(j,3,.18)
        h=.31+R()*.22
        stroke(grass,[(x,-.06,z),(x,h*.6,z+.03),(x,h,z)],.017,5)
        for k in both:blade(lime if k>0 else grass,x,h*.23,z,k*1.35+j,.081,h*.63,.97)
        with at(x,h,z,ry=j*2.4):
            blossom(c,0,0,0,.126 if j else .155,-.94,5)
    finish('Bells'+str(i),.1)
for j in range(3):
    for i in range(8):
        x,z=pos(i,8,R()*.16)
        blade(rng.choice([['71b749','a6ce48','d4e559'],['69c6ac','509d9c','bbdd9d'],['bda4e2','ecaba6','ffdf92']][j]),x,-.055,z,i*2.4,.035+R()*.04,.17+.18*R(),.25+.95*R())
    finish('Grass'+str(j),0)
for i in range(3):
    with at((i-1)*.25,0,.19*sin(i*3.8),rz=(1-i)*.21,s=[.71,1,.56][i]):
        spin(milk,[(0,-.08),(.106,-.08),(.119,.04),(.082,.27),(.089,.34),(0,.35)],10)
        spin(berry if i!=2 else oak,[(0,.27),(.21,.26),(.25,.3),(.22,.41),(.135,.5),(.05,.535),(0,.54)],14)
        for j in range(6):
            with at(ry=j*tau/6):egg(milk,0,.409,.215,.044,.052,.016,7,4,rx=-.53)
        egg(milk,0,.53,0,.058,.022,.051,8,4)
finish('Toadstools')
for i,c in enumerate(['96878e','d99889','8390ad','9ac8de','7eb052']):
    def rockwarp(a,j,x,y,z):
        f=1+.088*sin(a*3+j*.33)+.052*cos(a*5)
        return x*f+.12*y,y+.043*cos(3*a)*sin(j*.51),z*f
    spin(c,[(0,-.2),(.42,-.19),(.57,.059),(.51,.23),(.36,.34),(.21,.377),(0,.39)],10,.8,rockwarp)
    finish('Stone'+str(i),0)
for i in range(5):
    with at((i%3-1)*.21,0,(i//3-.5)*.24,rz=(1-i%3)*.33,s=R()*.76+.51):
        spin(lambda u,v,i,j:rgb(['6b5298','835eb0','af86ef','94c7ff','fff6e2'][j]),[(0,-.12),(.13,-.1),(.141,.42),(.106,.56),(0,.66)],7)
finish('Amethyst')
stroke(wood,[(-.63,0,0),(-.28,.08,0),(.23,.044,.17),(.57,.041,.09)],[.085,.077,.068,.04])
stroke(bark,[(-.21,.06,.02),(.04,.087,-.21),(.31,.09,-.24)],[.049,.037,.027])
for k in both:blade(grass,.28,.05,-.24,k,.067,.22,1.3)
finish('Twig')
# Curved branch collars and layered canopies. Lower branches leave room for the first-person camera.
def trunk():
    spin(lambda u,v,i,j:tuple(t*(.76+.18*sin(39*u)+.12*sin(12*u+v)+.2*v) for t in rgb('a45a39')),
        [(0,-.33),(.79,-.26),(.73,.05),(.55,.38),(.425,1.2,.045),(.382,1.86,.11),(.26,2.79,-.13),(.23,3.8),(0,4.2)],20,
        warp=lambda a,j,x,y,z:(x*(1+.11*sin(5*a)),y,z*(1+.11*sin(5*a))))
    for i in range(5):
        with at(ry=i*2.4):
            stroke('975239',[(0,1.4+.22*i,0),(0,2.46+.15*i,.61),(0,3.05+i*.13,1.27)],[.29,.21,.091],9)
            egg('8c4936',0,.08,.54,.174,.47,.32,9,5,rx=-.59)
    for i in range(7):
        with at(ry=i*2.4):
            arc(bark,0,.58+.18*i,.512-.016*i,.095,.044,pi,2*pi,.019,6)
def crown(cols,fruit,detail):
    for j in range(6):
        x,z=pos(j,5,1.03 if j<5 else 0)
        with at(x,3.63+.26*sin(4*j)+(1.26 if j==5 else 0),z,s=1.37 if j==5 else 1):
            egg(lambda u,v,i,j:rgb(cols[min(3,int(v*3.9))]),0,0,0,1.29,1.12,1.27,12,8)
            if detail:
                for k in range(4):
                    count=14-k*2
                    for i in range(count):
                        a=tau*i/count+k*.28
                        r=[1.29,1.16,.83,.353][k]
                        blade(cols[min(k+1,3)],sin(a)*r,[.112,.627,.922,1.128][k],cos(a)*r,a,.344,.9-.07*k,3.23-.43*k+R()*.2)
        if not detail:
            for i in range(9):
                a=tau*i/9
                blade(cols[2],x+sin(a)*1.162,4.32+.25*sin(4*j),z+cos(a)*1.162,a,.505,1.4,2.96)
        if fruit and j<5:
            with at(ry=j*tau/5):
                egg(fruit,0,3.52,2.32,.293,.311,.282,13,9,taper=-.13)
                stroke(bark,[(0,3.78,2.32),(.045,3.97,2.31)],.031)
                blade('42794c',0,3.85,2.33,-1.23,.118,.41,1.29)
                egg('ffe7bf',.114,3.63,2.56,.04,.063,.029,7,4)
for i,(cols,fruit) in enumerate([(['326c47','509843','80bb3e','afd94c'],'f64838'),(['217565','349a6b','66bc57','95d754'],'ffad4b'),(['8a5489','cb719e','f893ad','ffbdba'],None),(['28666a','448d94','66bba3','a0e2b9'],'ffe199')]):
    trunk();crown(cols,fruit,True);finish('Orchard'+str(i),.84)
    trunk()
    crown(cols,None,False);finish('Horizon'+str(i),0)
for ice in [False,True]:
    trunk()
    for j in range(4):
        with at(0,2.06+j*.96,0,ry=j*.6,s=1-.135*j):
            def fringe(a,k,x,y,z):
                return x,y+.106*cos(a*12)*(1-k/6),z
            spin(['1a6057','277b62','359370','63af70'][j],[(0,.24),(1.72,.1),(1.86,.21),(1.69,.55),(1.21,1.23),(.53,2),(0,2.91)],48,warp=fringe)
            if ice:spin('ebfbff',[(0,.39),(1.82,.33),(1.78,.56),(1.54,.9),(1.12,1.43),(.51,2.28),(0,3.01)],48,warp=fringe)
            else:
                for i in range(18):
                    x,z=pos(i,18,1.03)
                    blade(['287360','337e65','459567','6ab06b'][j],x,1.52,z,i*tau/18,.335,1.69,2.56)
    finish('FirSnow' if ice else 'Fir',.59)

# Residents. Eyes are individual parts, the origin sits at the blink line.
for i,iris in enumerate(['4b98ae','7ca275','b5754a','3c8385','57e3da']):
    egg(ink,0,0,0,.108,.146,.052,18,12)
    egg(milk,0,-.005,.008,.102,.136,.054,18,12)
    egg(iris,0,.003,.035,.092,.13,.048,18,12)
    egg(ink,0,.015,.062,.073,.098,.03,16,10)
    egg(snow,-.028,.07,.092,.032,n=10,m=7)
    egg(snow,.038,-.039,.091,.012,n=8,m=5)
    finish('Eye'+str(i),.035)
def smile(y,z,r=.1,c=ink):
    arc(c,0,y,z,r,.061,pi+.1,tau-.1,.012)
    for k in both:egg(c,k*r,y-.006,z,.012,n=6,m=4)
def scarf(c,r,y):
    with at(0,y):
        spin(c,[(0,-.085),(r,-.085),(r+.031,-.04),(r+.032,.068),(r,.1),(0,.1)],28,.88)
        ring(gold,0,-.04,r*.88,.073,.016,16)
        star(sun,0,-.04,r*.88+.015,.061)
        box(c,.25,-.189,.346,.134,.37,.075,.034,rz=.43)
        box(milk,.297,-.28,.35,.148,.046,.09,.014,rz=.43)
for i,name in enumerate(['Lotje','Foxy','Walter','Pippa']):
    fur=[milk,'ed7029','283552','be602e'][i]
    lining=[teal,'ffe5b1',snow,'ffd59a'][i]
    accent=[mint,'249686',berry,'50a67f'][i]
    egg(fur,0,.805,0,.47 if i!=2 else .575,.56,.451,24,16,taper=.14)
    if i==0:
        box(blue,0,.82,-.43,.68,.77,.39,.14)
        box(teal,0,.8,.44,.49,.32,.098,.048)
        box(blue,0,.8,.48,.434,.265,.042)
        for j,c in enumerate([pink,gold,mint]):egg(c,.127*(j-1),.807,.516,.046)
        egg(milk,0,1.81,0,.771,.739,.7,36,22)
        egg(teal,0,1.79,.205,.761,.616,.609,36,22)
        egg('202846',0,1.79,.243,.731,.58,.606,36,22)
        for k in both:
            egg(teal,k*.722,1.76,0,.147,.271,.259,16,10)
            egg(gold,k*.824,1.76,0,.073,.177,.167,16,10)
            egg(pink,k*.39,1.633,.753,.068,.024,.021,12,7,ry=k*.53)
        arc('a4d5f7',-.264,1.95,.711,.189,.135,1.34,2.52,.026)
        smile(1.64,.838,.091,mint)
        stroke(blue,[(.42,2.33,0),(.533,2.68,0)],.034)
        star(gold,.548,2.716,0,.138)
    else:
        egg(lining,0,.753,.133,.402 if i!=2 else .516,.482,.371,24,16,taper=.19)
        spin(fur,[(0,1.17),(.378,1.19),(.581,1.27),(.702,1.41),(.746,1.55),(.713,1.736),(.665,1.96),(.603,2.119),(.474,2.26),(.27,2.35),(0,2.38)],36,.858)
        for k in both:
            if i==2:
                egg(snow,k*.245,1.714,.395,.395,.511,.241,24,16,rz=-k*.19,ry=k*.4)
                for j in range(3):egg(fur,(j-1)*.086,2.33,-.011,.086,.164,.085,rz=.51+j*.18)
            else:
                with at(k*.442,2.033,0,rz=-k*(.4 if i==1 else .27),s=1 if i==1 else .84):
                    spin(fur,[(0,-.162),(.266,-.102),(.25,.213),(.137,.533),(.065,.642),(0,.664)],18,.72)
                    egg('ffb384',0,.245,.112,.14,.302,.061,15,10,taper=.34)
                egg(lining,k*.265,1.44,.375,.395,.196,.241,22,12,rz=k*.26,ry=k*.46)
                egg(fur,k*.61,1.549,.022,.268,.124,.23,rz=-k*.435,taper=.18)
                egg(bark,k*.271,1.998,.533,.085,.029,.035,rz=-k*.22,ry=k*.5)
            egg('ff997f',k*.445,1.587,.527,.09,.041,.039,ry=k*.65)
        if i==2:
            egg(snow,0,1.462,.513,.349,.251,.161,24,14)
            egg('ff922e',0,1.556,.682,.192,.086,.17,18,9)
            egg(gold,0,1.592,.682,.201,.081,.19,18,9)
        else:
            egg(lining,0,1.484,.527,.282,.206,.179,22,14)
            egg(cocoa,0,1.589,.699,.106,.066,.059,16,10,taper=-.24)
            egg(snow,-.035,1.61,.746,.019,.012,.014)
            for k in both:arc(cocoa,k*.07,1.51,.704,.072,.054,pi,tau,.012)
        if i==3:
            for k in both:
                egg(lining,k*.158,2.126,.434,.05,.143,.05,rz=k*.19,rx=-.68)
                egg(milk,k*.041,1.396,.704,.039,.079,.023,12,8)
            for j in range(5):
                with at((j-2)*.13,.97,.635+(j%2)*.06,rz=(2-j)*.32):
                    stroke(grass,[(0,-.46,0),(0,.13,0)],.018)
                    blossom([berry,sun,milk,pink,'ca8bf5'][j],0,.08-.046*abs(j-2),0,.157,-.43)
            box(pink,0,.67,.709,.269,.093,.075)
            blossom(sun,.577,2.178,.226,.139,-.18)
    scarf(accent,.458 if i!=2 else .5,1.207)
    finish(name,.21)
    for k in both:
        if i==2:
            egg(fur,0,-.29,0,.134,.45,.205,16,10,taper=-.2)

        elif i==3:
            stroke(fur,[(0,0,0),(k*.096,-.168,.181),(-k*.112,-.253,.389)],[.138,.134,.088],13)
            egg(fur,-k*.126,-.25,.408,.132,.122,.11)
        else:
            egg(fur,0,-.208,0,.147,.334,.174,16,11)
            egg(blue if i==0 else bark,0,-.492,.03,.152,.176,.162,16,10)
            if i==0:
                disk(mint,0,-.341,0,.166,.094,16)
                egg(blue,-k*.107,-.43,.119,.071,.092,.076)
        finish(name+('Left' if k<0 else 'Right'),.16)
    if i==2:
        for j in range(3):egg('ff9927',(j-1)*.117,-.325,.124,.094,.102,.207,ry=(j-1)*.18)
    egg(fur,0,-.138,0,.16,.253,.168,16,10)
    if i==0:disk(teal,0,-.237,0,.182,.128)
    egg([milk,bark,'ff982e',bark][i],0,-.324,.062,.185,.138,.26,16,10)
    if i==0:egg(blue,0,-.409,.065,.187,.052,.261,16,8)
    finish(name+'Foot',.15)
    if i in (1,3):
        curve=[(0,0,0),(.29,.057,-.312),(.596,.327,-.527),(.766,.792,-.55),(.972,1.149,-.52),(1.142,1.27,-.49)]
        radii=[.137,.265,.348,.341,.201,.004]
        if i==3:
            curve=[(0,0,0),(.329,.1,-.38),(.694,.318,-.65),(.893,.77,-.74),(.891,1.256,-.71),(.744,1.57,-.62),(.486,1.687,-.574),(.318,1.64,-.51),(.223,1.49,-.45)]
            radii=[.169,.232,.31,.414,.448,.391,.281,.189,.004]
        stroke(lambda u,v,a,j:rgb(lining if (v>.61 if i==1 else .29<u<.46) else fur),curve,radii,22)
        finish(name+'Tail',.26)
# Customizable felt explorer separates, tinted by save palette.
white='ffffff'
spin(white,[(0,-.568),(.26,-.545),(.428,-.48),(.539,-.368),(.601,-.21),(.612,-.058),(.61,.089),(.563,.259),(.433,.402),(.253,.501),(0,.532)],40,.943)
finish('Face')
for mode in range(3):
    egg(white,0,.053,-.122,.657,.618,.576,32,20)
    if mode==0:
        egg(white,0,.341,-.014,.596,.334,.574,26,12,taper=.289)
    if mode==1:
        spin(white,[(0,-.59),(.46,-.588),(.6,-.564),(.697,-.48),(.736,-.312),(.704,.096),(.634,.3),(.503,.47),(.273,.612),(0,.64)],36,.91,
          lambda a,j,x,y,z:(x,y+.065*cos(a),z-.06-max(0,cos(a))*.63*max(0,1-j/6)))
    for k in both:
        egg(white,k*.535,-.101 if mode==1 else .101,-.008,.183,.47 if mode==1 else .33,.36,20,14,rz=k*.12)
        if mode==2:egg(white,k*.536,.423,-.164,.266,n=20,m=14)
    for j in range(-2,3):
        with at(ry=j*.381):
            def bangs(u,v,i,k):
                a=(u-.5)*.406+.18*v
                t=.108+(1-v)*(1.23-.04*abs(j)-.064*(2*u-1)**4+(.102*j if mode==0 else 0))
                r=.652+.019*sin(u*pi)
                return (r*sin(t)*sin(a),.019+.67*cos(t),r*sin(t)*cos(a)-.013)
            # parameter runs upward, normal faces out
            surface(10,12,bangs,white,False)
    finish('Hair'+str(mode),.125)
spin(white,[(0,.421),(.401,.42),(.459,.441),(.451,.512),(.426,.582),(.341,.779),(.243,.923),(0,.927)],40,.844,lambda a,j,x,y,z:(x*(1+.018*cos(12*a)),y,z*(1+.018*cos(12*a))))
finish('Skirt')
spin(white,[(0,.73),(.296,.729),(.369,.757),(.353,.792),(.313,.93),(.278,1.093),(.221,1.189),(.158,1.245),(0,1.245)],32,.867)
finish('Jacket')
# Embroidered cuff, thumb and curved fingers, local +Y points to fingertips.
spin(white,[(0,-.35),(.079,-.34),(.099,-.13),(.092,-.041),(.08,.02),(0,.021)],24)
finish('Sleeve')
disk(milk,0,.009,0,.093,.056)
ring(gold,0,-.019,0,.091,.006,24,True)
star(gold,0,-.079,.098,.036)
finish('Cuff')
egg(white,0,.09,.007,.072,.088,.071,20,13)
egg(white,-.056,.097,.024,.038,.06,.04,rz=.38)
finish('Hand')


# Architecture. A common brass rosette, lit portholes, bent shingles and ceramic lamp housings.
def lantern(x,y,z,s=1):
    with at(x,y,z,s=s):
        spin(blue,[(0,-.43),(.12,-.32),(.223,-.278),(.239,-.207),(.19,-.177),(.224,.211),(.285,.247),(.242,.324),(.06,.436),(0,.44)],8)
        spin('ffdf81',[(.193,-.19),(.204,-.16),(.237,.205)],8)
        for i in range(4):
            a,b=pos(i,4,.196)
            stroke(wood,[(a,-.207,b),(a*1.23,.219,b)],.02)
        ring(gold,0,.444,0,.073,.02,12)
        ring(gold,0,-.22,0,.22,.022,16,True)
def window(x,y,z,s,frame=oak):
    with at(x,y,z,s=s):
        disk(bark,0,0,0,.75,.22,32,pi/2)
        disk('ffcf72',0,0,.088,.64,.119,32,pi/2)
        ring(frame,0,0,.136,.657,.081,32)
        ring(milk,0,0,.168,.573,.036)
        for k in (0,1):
            box(frame,0,0,.17,.085,1.16,.093,rz=k*pi/2)
        box(frame,0,-.659,.12,1.57,.14,.43,.055)
def pot(x,y,z,s,c):
    with at(x,y,z,s=s):
        spin('bf6040',[(0,0),(.29,0),(.34,.08),(.394,.48),(.445,.498),(.445,.599),(.38,.624),(0,.587)],16)
        ring(oak,0,.44,0,.394,.021,16,True)
        for i in range(7):
            blade(grass,0,.57,0,i*tau/7,.171,.61,1.14)
        for j in range(3):blossom(c,(j-1)*.243,.92+.16*(j%2),.128,.221,-.547)
def shingle(y,r,h,t,cols,count,offset):
    spin(cols[0],[(0,y-.095),(r-.046,y-.095),(r,y),(t,y+h),(0,y+h)],48)
    for i in range(count):
        def tile(u,v,k,j):
            a=tau*(u*.993+i+offset)/count
            l=(.024,.0,.037,.46,1)[j]
            size=r+(t-r)*l+(.0,.038,.074,.058,.02)[j]
            return (size*sin(a),y+h*l+.089*(2*u-1)**2*(1-l)+(.0,.043,.061,.071,.04)[j],size*cos(a))
        surface(5,4,tile,rng.choice(cols[1:]),False)
def arch(x,y,z,width,frame):
    with at(x,y,z):
        arc(bark,0,1.59,0,width,width,0,pi,.203,26)
        arc(frame,0,1.59,.094,width,width,0,pi,.146,26)
        arc(milk,0,1.59,.187,width,width,0,pi,.048,26)
        for k in both:
            box(bark,k*width,.797,0,.41,1.68,.37,.09)
            box(frame,k*width,.797,.099,.289,1.69,.294,.07)
            box(milk,k*width,.81,.213,.086,1.61,.086)
            box(oak,k*width,.184,.128,.39,.395,.414)
        star(gold,0,1.59+width,.264,.217)
def doorway(i,trim):
    # Separate hinge and a dark recessed reveal.
    box(cocoa,0,.857,-.128,1.68,1.72,.22)
    disk(cocoa,0,1.595,-.13,.834,.196,30,pi/2)
    arch(0,.08,0,.897,trim)
    for j in range(2):box(['ad6855','ed9e64'][j],0,.053+j*.103,.334-j*.174,2.38-j*.16,.114,.97-j*.18,.052)
def door(c,i):
    for j in range(9):
        x=(j-4)*.183
        h=1.565+sqrt(.828**2-x*x)
        box(c,.826+x,h*.5+.089,0,.181,h,.134,.029)
    for h in (.336,1.187):box(bark,.826,h,.068,1.65,.105,.067)
    for h in (.36,1.218):
        box(blue,.282,h,.117,.53,.098,.053)
        egg(gold,.468,h,.157,.042)
    with at(.826,1.74,.073):
        disk(blue,0,0,0,.331,.13,24,pi/2)
        ring(gold,0,0,.058,.319,.053)
        star(sun,0,0,.08,.23,4+i%2)
    box(blue,1.42,.873,.098,.179,.313,.088)
    egg(gold,1.421,.913,.212,.118)
    finish('Door'+str(i))
def chimney(x,y,z):
    box(bark,x,y,z,.621,1.81,.59)
    for j in range(5):box(wood,x,y+.287*j-.54,z,.649,.259,.618)
    box(milk,x,y+.792,z,.809,.193,.814)
    box(blue,x,y+.937,z,.67,.133,.694)
for i in range(4):
    door([teal,berry,'4880a9','54945d'][i],i)
    snowy=i==2
    radius=[2.09,2.19,2.77,2.24][i]
    trim=[oak,'c57745','7ca6d4','cc7749'][i]
    if snowy:
        egg('a0c9ee',0,.01,0,2.87,3.257,2.87,40,22)
        for j in range(7):
            y=.247+j*.41
            r=2.93*sqrt(1-(y/3.3)**2)
            count=round(tau*r/.947)
            for k in range(count):
                a=tau*(k+.5*(j%2))/count
                if j<6 and cos(a)>.879:continue
                with at(ry=a):
                    box(rng.choice(['bdddf4','bee9fa','cfeefc']),0,y,r,tau*r/count-.005,.428/sqrt(1-(y/3.3)**2),.309,.065,rx=-math.asin(y/3.3))
        egg(snow,0,2.68,0,1.94,.769,1.94,28,12)
        for j in range(19):
            x,z=pos(j,19,1.803)
            egg(snow,x,2.617,z,.331,.37+R()*.38,.345)
        box('abdafa',0,1,2.675,2.29,1.91,1.35,.174)
        for j in range(3):arc(snow,0,1.641,2.472+j*.377,1.016,1.043,0,pi,.243)
        disk('90cfe8',0,.016,0,4,.27,48)
        disk(snow,0,.129,0,3.89,.131,48)
        disk(oak,0,4.192,0,.046,1.7)
        star(gold,0,5.044,0,.183)
        surface(10,4,lambda u,v,i,j:(u*1.37,4.143+.69*v+.089*sin(6*u)+.31*u*abs(v-.5),.132*sin(u*8)),berry,False)
        for k in both:
            with at(ry=k*.774):window(0,1.399,2.64,.72,'74a3be')
    else:
        wall=['ffce99','ffdd98','ffffff','fff0c1'][i]
        spin(wall,[(0,-.07),(radius,-.07),(radius,.32),(radius,2.88),(radius-.08,3.26),(0,3.35)],48)
        for j in range(19):
            with at(ry=j*tau/19):
                box(rng.choice(['a8624a','bb7454','c78057']),0,.188,radius,.713,.45,.273,.062)
        for j in range(8):
            with at(ry=(j+.5)*tau/8):
                box(trim,0,1.683,radius,.157,2.81,.156)
        for k in both:
            for a in [.807,2.37]:
                with at(ry=k*a):
                    window(0,1.673,radius,.91,trim)
                    box(wood,0,.996,radius+.273,1.22,.294,.398)
                    for j in range(5):
                        egg(grass,(j-2)*.222,1.147,radius+.397,.167,.112,.164,8,5)
                        blossom([berry,sun,milk][j%3],(j-2)*.23,1.226,radius+.514,.112,-.43,5)
        for y,r,c in [(2.97,radius+.113,bark),(3.086,radius+.312,oak),(3.198,radius+.547,bark)]:
            disk(c,0,y,0,r,.176,48)
        if i==3:
            spin('de394b',[(0,3.14),(2.723,3.147),(2.994,3.247),(3.014,3.43),(2.89,3.69),(2.54,4.156),(2.09,4.668),(1.54,5.132),(.847,5.458),(0,5.601)],48)
            for j in range(24):
                with at(ry=tau*(j//3)/8+(j%3)*.338):
                    y,r,angle=[(3.683,2.879,-.53),(4.36,2.351,-.739),(5.07,1.613,-1.05)][j%3]
                    egg(milk,0,y,r,.281,.319,.045,14,7,rx=angle)
            for i2 in range(5):blade(grass,0,5.49,0,i2*tau/5,.243,1,1.83)
            stroke(grass,[(0,5.51,0),(0,5.9,0),(.17,6.158,0)],.084)
            blossom(sun,.178,6.21,0,.415)
        else:
            cols=['1d5266','298289','308882','3e9890'] if not i else ['773846','bd4641','d74f42','e36149']
            for j in range(5):
                shingle(3.232+j*.359,2.794-.302*j,.441,2.32-.302*j,cols,26-j*2,j*.5)
            chimney(-1.39,4.881,-.54)
            if i==0:
                disk(wall,0,5.767,0,1.18,1.985,36)
                for j in range(6):
                    with at(ry=j*tau/6):window(0,5.829,1.138,.524)
                for j in range(4):shingle(6.52+.374*j,1.537-.355*j,.433,1.071-.335*j,cols,17-j*3,j*.5)
                disk(blue,0,8.107,0,.056,.787)
                star(gold,0,8.544,0,.379)
            else:
                egg(cols[2],0,4.92,0,1.441,.719,1.441,26,10)
                window(0,4,2.199,.743)
                ring(bark,0,4,2.198,.61,.109)
    z=[2.139,2.25,3.39,2.281][i]
    with at(0,0,z):
        doorway(i,trim)
        for k in both:
            lantern(k*1.173,2.072,-.176,.576)
            box(bark,1.18*k,2.379,-.384,.104,.09,.624)
            if not snowy:pot(1.386*k,0,-.191,1.043,[pink,sun,sky,'f487ac'][i])
        if i==0:
            with at(-1.84,0,-.266,ry=-.264):
                disk(wood,0,.663,0,.08,1.326)
                box(teal,0,1.31,0,.59,.429,.73,.106)
                box(milk,0,1.303,.363,.481,.296,.073)
                box(bark,0,1.358,.401,.32,.052,.04)
                box(berry,.287,1.561,.03,.067,.37,.081)
                box(berry,.287,1.71,.13,.07,.131,.236)
    finish('House'+str(i),.69)



# Brasswork, glazed porcelain and the Moonweaver parts.
def base(r,h,c):
    with at(s=r):
        H=h/r
        spin(c,[(0,-.071),(.966,-.071),(1,.015),(.981,H*.36),(.898,H*.51),(.906,H*.86),(.866,H),(0,H)],32)
        ring(gold,0,H*.44,0,.938,.023,32,True)
        ring(milk,0,H,0,.851,.024,32,True)
def badge(x,y,z,c,r):
    disk(blue,x,y,z,r,.067,16,pi/2)
    ring(gold,x,y,z+.035,r,.021,18)
    star(c,x,y,z+.045,r*.77,4)
base(.649,.224,teal)
disk(milk,0,.218,0,.515,.045)
disk(mint,0,.239,0,.437,.028)
for i in range(8):
    with at(ry=i*.7854):star(sun,0,.135,.591,.069,4)
finish('Plinth')
star(sun,0,0,0,.114,4)
finish('Glimmer')
box(blue,0,-.257,0,.87,.185,.592,.073)
box(teal,0,-.016,0,.578,.429,.435,.073)
box(mint,0,.225,0,.818,.163,.538,.053)
for k in both:disk(gold,k*.289,.318,0,.071,.085,8)
badge(0,.01,.217,mint,.133)
finish('Footing')
for i,c in enumerate([pink,'95c0d0']):
    disk(blue,0,0,0,.207-i*.09,.792)
    for k in both:disk(gold if i==0 else sky,0,k*.387,0,.298-i*.14,.089)
    stroke(c,[((.301-i*.13)*sin(t),.67*t/tau/5-.336,(.301-i*.13)*cos(t)) for t in (tau*j/14 for j in range(71))],.059,8)
    if i==1:
        disk('63658b',0,.402,0,.353,.197,8)
        box(ink,0,.501,0,.472,.018,.082)
    finish('Screw' if i else 'Coil')
box('9762bf',0,0,0,.626,.727,.497,.103)
for k in both:
    box(blue,0,k*.321,0,.664,.116,.523,.048)
    disk(gold,k*.141,.399,0,.086,.146,12)
badge(0,0,.253,sun,.182)
finish('Cell')
ring('349dac',0,0,0,.379,.078)
for i in range(10):
    with at(rz=i*tau/10):
        box(mint,0,.451,0,.121,.149,.153,.022)
        if i%2:box(teal,0,.179,0,.062,.374,.088)
disk(gold,0,0,0,.154,.222,12,pi/2)
badge(0,0,.11,mint,.115)
finish('Gear')
egg('6fe7eb',0,0,0,.423,.423,.233,24,14)
ring(gold,0,0,0,.433,.064)
for i in range(8):
    x,y=pos(i,8,.433)
    egg(milk,x,y,.059,.034,n=7,m=4)
egg(snow,-.144,.171,.194,.074,.041,.019,rz=.858)
star(milk,.119,-.107,.23,.069,4)
finish('Lens')
stroke(grass,[(0,-.481,0),(.059,-.142,0),(0,.169,0)],.029)
for k in both:egg(lime,k*.127,-.281,0,.202,.078,.065,rz=k*.64)
blossom(milk,0,.162,0,.438,-.12,9)
finish('Daisy')
for i in (-1,0,1):
    with at(y=.192*i,ry=.229*i):
        box(wood if i!=0 else oak,0,0,0,.942,.184,.396)
        for k in both:
            box(milk,k*.273,0,0,.074,.198,.421)
            arc(bark,.031,-.018,.199,.116,.035,0,tau,.007)
            box(oak,k*.47,0,0,.016,.119,.306)
finish('Timber')
spin('38b6ed',[(0,-.507),(.219,-.46),(.372,-.339),(.442,-.171),(.41,.035),(.351,.181),(.171,.408),(.088,.552),(0,.764)],24)
egg('cbfeff',-.169,.052,.377,.078,.145,.041,rz=-.452)
egg(snow,-.259,-.13,.345,.051)
star(milk,.128,-.181,.421,.123,4)
finish('Dew')
for i,c in enumerate(['a2dbff','77e7c8']):
    box('4a899e',0,0,0,1.016,1.103,.312,.126)
    for k in both:
        with at(0,0,k*.157,ry=pi if k<0 else 0):
            box(c,0,0,0,.93,1.012,.133,.067)
            for x in both:star(milk,x*.327,.367*x,.077,.068,4)
            if i:
                box(blue,.163,0,.08,.113,.694,.047)
                box(blue,-.183,.156,.08,.11,.398,.047)
                box(blue,0,-.029,.08,.566,.11,.047)
            else:
                for y in [-.301,0,.301]:box(blue,0,y,.08,.471,.106,.045)
                for j in both:box(blue,.185*j,.15*j,.08,.101,.368,.045)
    finish('Tile'+str(i))
box(white,0,0,0,.385,.385,.38,.081)
for k in both:box('e8e1de',0,0,k*.184,.289,.289,.027,.013)
finish('Block')
box(gold,0,0,0,.929,1.056,.174,.059)
for k in both:
    box(wood,k*.429,0,0,.057,.923,.185)
    for j in both:star(sun,k*.441,j*.46,.087,.088,4)
finish('Letter')
# Modular station trims. Upper components remain driven by the installed parts.
for idx,c in enumerate([blue,bark,'5b96b1','79a05b','783c55']):
    base([1.98,1.968,2.079,2.04,2.022][idx],[.258,.269,.216,.121,.248][idx],c)
    for i in range(14):
        with at(ry=i*tau/14):
            if idx!=3:star(sun,0,.135,1.921,.091,4)
    finish('Dais'+str(idx))
for k in both:
    with at(k*1.169,0,0):
        spin(blue,[(0,.926),(.311,.926),(.293,1.24),(.161,1.54),(.139,2.98),(.226,3.126),(.181,3.237),(0,3.263)])
        for y,r in [(1.029,.304),(1.403,.225),(3.094,.224)]:ring(gold,0,y,0,r,.032,20,True)
        stroke(gold,[(0,1.241,0),(.408*k,1.066,0),(.46*k,.819,0),(.416*k,.471,0),(0,.197,0)],.051)
        badge(0,1.209,.271,sky,.126)
ring(teal,0,2.48,0,1.159,.127,44)
ring(gold,0,2.48,.105,1.147,.048,44)
for i in range(18):
    x,y=pos(i,18,1.15)
    egg(milk,x,2.48+y,.15,.043,n=8,m=5)
star(gold,0,3.669,0,.268)
finish('Clockwork')
box(blue,0,0,0,.613,.503,.163,.073)
arc(gold,0,.197,0,.196,.234,0,pi,.056)
egg(gold,0,.047,.09,.079)
box(gold,0,-.038,.09,.069,.174,.059)
finish('Latch')
for i in range(2):
    for k in both:
        with at(1.47*k,0,0):
            spin(teal if i else plum,[(0,.164),(.338,.164),(.293,.498),(.192,.646),(.16,1.25),(.233,1.479),(0,1.63)])
            for y,r in [(.441,.329),(1.39,.229)]:ring(gold,0,y,0,r,.038,16,True)
            if i:blade(grass,0,.487,0,1.295*k,.179,.817,.691)
    for j in range(12):
        with at(0,1.901,0,rz=j*tau/12):
            box(teal if i else blue,0,1.603,0,.279,.415,.353,.088)
            for k in both:star(gold,0,1.638,.187*k,.127,4)
    star(gold,0,3.652,0,.276)
    finish('Frame'+str(i))
# Lanterns, loom bobbins, reading bay details and garden furniture.
lantern(0,0,0)
finish('Lamp')
spin(blue,[(0,-.08),(.221,-.08),(.226,.167),(.13,.351),(.089,.512),(.059,1.89),(.146,2.061),(0,2.08)])
for y,r in [(.221,.174),(1.819,.081),(2,.122)]:ring(gold,0,y,0,r,.018,16,True)
lantern(0,2.363,0,1.03)
finish('Post')
for j,c in enumerate([pink,mint,gold]):
    with at(x=j*.371):
        disk(c,0,.226,0,.151,.343,12)
        for k in both:disk(oak,0,.229+.179*k,0,.184,.062,12)
        for k in range(5):ring(milk,0,.124+k*.049,0,.148,.009,14,True)
finish('Cotton')
for i in range(4):
    with at(0,.087+i*.158,0,ry=i*.4-.289):
        box([teal,berry,plum,wood][i],0,0,0,.652,.153,.548)
        box(milk,0,0,.045,.597,.092,.524)
        for k in both:box(gold,.171*k,0,0,.043,.161,.562)
finish('Folios')
for k in both:
    with at(k*.726,0,0):
        box(blue,0,.43,0,.13,.81,.716)
        box(blue,0,.816,-.347,.113,.994,.12,rz=.11)
        arc(blue,0,.701,.025,.045,.183,0,pi,.04)
for j in range(4):box(oak,0,.679,.092+j*.162,2.087,.093,.149)
for j in range(3):box(wood,0,.87+j*.194,-.319,2.112,.172,.084)
finish('Bench')
pot(0,0,0,1,berry)
finish('Planter')
# Observatory and rocket at the horizon
base(3.43,1.318,blue)
egg('509cb0',0,1.124,0,3.334,3.452,3.334,36,18)
for j in range(8):
    with at(ry=j*tau/8):
        arc(milk,0,1.161,0,3.35,3.469,0,pi/2,.081)
        window(0,.818,3.09,.77)
for y,r in [(1.36,3.354),(2.81,2.933),(4.2,1.58)]:ring(gold,0,y,0,r,.067,36,True)
disk(blue,0,4.624,0,.733,.272)
star(sun,0,5.057,0,.482)
finish('Dome')
spin(milk,[(0,.49),(1.14,.49),(1.543,2.412),(1.661,4.133),(1.383,6.1),(0,6.1)],32)
spin('ec6350',[(0,5.983),(1.424,5.983),(1.226,6.71),(.861,7.503),(.383,8.107),(0,8.345)],32)
for y,r in [(1.52,1.441),(1.817,1.487),(5.93,1.438)]:ring(teal,0,y,0,r,.084,32,True)
for j in range(4):
    with at(ry=j*pi/2):
        disk(teal,0,4.31,1.627,.717,.177,32,pi/2)
        ring(gold,0,4.31,1.724,.71,.097)
        star(sun,0,4.31,1.739,.467)
    with at(ry=j*pi/2+pi/4):
        egg(berry,0,1.621,1.717,.339,1.749,.762,taper=.389)
finish('Rocket')
# The reading-room end panels have raised beading, inset veneer and a compass rose.
box('9b5550',0,2.088,0,1.881,4.104,.126,.041)
box(bark,0,2.078,.073,1.527,3.713,.089)
for k in both:
    box(oak,k*.811,2.087,.097,.077,3.903,.066)
    box(gold,k*.742,2.087,.109,.046,3.821,.056)
    box(oak,0,2.087+1.91*k,.098,1.678,.073,.072)
    star(gold,0,2.087+1.298*k,.143,.163,4)
for r in [.553,.59]:
    ring(gold,0,2.087,.139,r,.016)
star(oak,0,2.087,.142,.532,8)
star(sun,0,2.087,.249,.293,4)
finish('Marquetry')
# Enamel sapling emblem on the Whisperwood gate
stroke(oak,[(0,-.806,0),(.049,-.224,0),(-.132,.394,0)],[.149,.119,.071],12)
for k in both:
    stroke(wood,[(0,-.323,0),(.338*k,-.108,0),(.487*k,.219,0)],[.081,.065,.044])
    egg(grass,k*.377,.157,0,.487,.403,.309,18,11)
    for i in range(5):blade(lime,k*.299,.433,.15,k*(i*.5+.19),.116,.41,2.33)
    egg(berry,k*.47,.103,.313,.093)
egg('81c954',0,.509,0,.545,.555,.437,18,11)
for i in range(7):
    x,z=pos(i,7,.412)
    blade(lime,x,.797,z,i*tau/7,.171,.458,2.557)
star(sun,0,.504,.457,.183,4)
finish('Sapling')
for i in range(2):
    for k in both:
        with at(k*1.173,1.209,0):
            for j in range(3):ring(gold,0,.067*j,0,.175,.029,16,True)
            with at(y=1.987):
                lantern(0,.381,0,.71)
            if not i:
                for j in range(4):
                    angle=k*j*1.523
                    blade(lime,0,.398+j*.319,0,angle,.132,.467,.893)
                    if j%2==0:blossom(pink,k*.167,.362+j*.32,.128,.108)
    finish('Sconces'+str(i))
for j in range(14):
    with at(ry=tau*j/14):
        box('438f9e',0,.732,1.043,.427,.84,.119,.051)
        star(gold,0,.734,1.124,.141,4)
ring(gold,0,.354,0,1.112,.046,32,True)
ring(milk,0,1.103,0,1.112,.028,32,True)
finish('Inlay')
# Small garden furniture occupies the non-walkable strip along the skyline.
for i in range(3):
    with at(i*.76,0,0):
        box(wood,0,.516,0,.143,.981,.156)
        egg(oak,0,1.015,0,.096,.141,.096)
        ring(gold,0,.953,0,.1,.016,12,True)
for y in (.402,.778):box(oak,.76,y,-.079,1.607,.158,.138)
finish('Fence')
# Dungarees follow the palette, leaving the sleeve and hair colors independent.
spin(white,[(0,.508),(.243,.499),(.319,.54),(.368,.687),(.367,.782),(.348,.863),(.313,.878),(0,.878)],30,.903)
box(white,0,.919,.265,.309,.231,.081,.039)
for k in both:
    stroke(white,[(k*.136,.846,.267),(k*.162,1.052,.219),(k*.17,1.168,.126),(k*.169,1.189,-.062),(k*.15,.853,-.253)],.049,12)
finish('Overalls')
spin(white,[(0,.192),(.113,.195),(.143,.226),(.154,.424),(.148,.525),(.103,.619),(0,.619)],20,1.09)
finish('Trouser')
for k in both:
    disk(milk,k*.155,.222,0,.146,.069,20,d=1.094)
    egg(gold,k*.129,.972,.306,.033)
box(oak,0,.692,.326,.208,.129,.034,.016)
arc(milk,0,.713,.348,.079,.047,pi,2*pi,.009,9)
finish('Buttons')
# Curled lily-pad edge and a three-ring lotus.
def padpoint(u,v,i,j):
    a=.289+(tau-.578)*(1-u)
    return (.398*v*sin(a),.037*v**2+.009*cos(a*6)*v,.355*v*cos(a))
surface(26,3,padpoint,'58a95d',False)
for j in range(2):
    for i in range(7):
        a=tau*i/7+j*.39
        with at(ry=a):
            egg('ff94ad' if not j else 'ffe0d2',0,.106,.112-j*.054,.063,.133-j*.03,.049,8,5,rx=.883-.566*j,taper=.257)
egg(sun,0,.167,0,.064)
finish('Lotus',.11)
# Right wing, mirrored in the runtime at the butterfly's thorax.
for j in range(2):
    egg(ink,.104,0,.063-j*.134,.113,.012,.077,12,6,ry=j*.94-.46)
    egg('ffd65e',.097,.002,.058-j*.129,.096,.014,.059,10,5,ry=j*.94-.46)
    egg(milk,.149,.015,.089-j*.174,.021,.005,.014,7,4)
egg(bark,0,0,0,.016,.018,.087,9,5)
finish('Wing',0)
export()

