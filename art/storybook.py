"""Blender background build. Share the existing UV, paint, AO and export tools."""
from pathlib import Path
src=Path(__file__).with_name('atelier.py').read_text(encoding='utf-8-sig')
exec(src[:src.index('def blade(')].replace("atelier.glb","storybook.glb").replace("Atelier.blend","storybook.blend"))
chest='914532';beam='623448';inlay='ffca70';violet='584197';petal='f691b2'
def save(name,group,ao=.22):
    finish(name,ao)
    ob=objects[-1]
    coll=bpy.data.collections.get(group)
    if coll is None:
        coll=bpy.data.collections.new(group)
        bpy.context.scene.collection.children.link(coll)
    bpy.context.collection.objects.unlink(ob)
    coll.objects.link(ob)
# Arched gallery bay. Geometry in local game units, facing +Z.
for k in both:
    x=k*2.235
    disk(beam,x,2.77,0,.224,5.56,12)
    for y,r,h,c in [(.21,.38,.42,chest),(.5,.31,.16,inlay),(4.31,.27,.12,oak),(5.45,.36,.33,chest),(5.71,.41,.13,gold)]:
        disk(c,x,y,0,r,h,12)
    stroke(wood,[(x,3.8,0),(x*.95,4.36,0),(x*.79,4.95,0),(x*.4,5.46,0),(0,5.64,0)],[.18,.16,.13,.1,.07])
    for j in range(3):
        egg(lime,x*.9-k*j*.21,4.41+j*.19,.14,.08,.28,.05,rz=k*.64)
arc(chest,0,3.72,0,2.18,1.98,0,pi,.168,24)
arc(inlay,0,3.72,0,2,1.87,0,pi,.049,24)
star(gold,0,5.16,.11,.266)
save('Archivolt','Architecture')
# Leaded rose window
disk('62649f',0,0,-.08,1.76,.16,48,pi/2)
for r,c,w in [(1.89,chest,.16),(1.73,inlay,.069),(.78,gold,.061),(.51,inlay,.039)]:ring(c,0,0,0,r,w,48)
for j in range(12):
    a=j*tau/12
    with at(rz=a):
        egg([sky,petal,'9661c8'][j%3],0,1.21,.018,.254,.458,.048)
        box(inlay,.19,1.18,.099,.042,.998,.066,rz=-.15)
        star(milk,0,1.257,.082,.135)
star(sun,0,0,.09,.459)
save('Rosette','Windows')
# At shelf density the books need clean square edges, not bevel rings.
def binding(c,x,y,z,w,h,d):
    with at(x,y,z):
        surface(4,1,lambda u,v,i,j: ((-1,1,1,-1)[i]*w/2,(v-.5)*h,(1,1,-1,-1)[i]*d/2),c)
        a=len(verts)-8
        for indices in [(3,2,1,0),(4,5,6,7)]:
            faces.append(tuple(a+i for i in indices))
            tex.extend((0,0,1,0,1,1,0,1))
for i in range(3):
    box(beam,0,2.68,-.425,4.32,5.4,.16)
    for k in both:box(chest,k*2.12,2.7,0,.196,5.41,.89)
    for j in range(7):
        y=.13+j*.85
        box(wood,0,y,0,4.33,.133,.97)
        box(inlay,0,y+.024,.491,4.28,.025,.02)
        if j==6:break
        x=-2.004
        while x<1.835:
            w=min(2.01-x,.172+.225*R());h=.416+R()*.27
            c=rng.choice([pink,sky,plum,mint,oak,berry,teal,'6762b6','e8b866','aa6481','4b538c'])
            with at(x+w/2,y+.065,.062+R()*.044):
                binding(c,0,h/2,0,w-.008,h,.598)
                for q in [.19,.76]:binding(inlay,0,q*h,.301,w*.83,.025,.014)
                if R()<.18:star(sun,0,.47*h,.311,.071)
            x+=w
    save('Stacks'+str(i),'Bookshelves',.13)
# Shingled spire with narrow lancets
disk('f7bd83',0,1.97,0,1.46,3.96)
for j in range(8):
    with at(ry=j*tau/8):
        box(beam,0,2,1.436,.87,2.37,.11)
        egg(beam,0,3.13,1.451,.431,.56,.082)
        for k in both:
            box(sun,.178*k,2.1,1.52,.27,2.183,.084)
            egg(sun,.178*k,3.123,1.515,.145,.29,.05)
        for y in [1.32,2.6]:box(chest,0,y,1.59,.762,.113,.09)
for j in range(10):
    r=2.16*(1-j/10)**1.39+.135
    with at(y=3.82+j*.447):
        spin(['65479b','573f8b','7959b9'][j%3],[(0,0),(r,.02),(r,.137),(r*.773,.446),(r*.69,.567),(0,.57)],24)
        if j in [0,5,9]:ring(inlay,0,.145,0,r,.059,flat=True)
egg(gold,0,8.52,0,.245)
star(sun,0,9,0,.48)
save('Finial','Roof')
# Open folio with gilded corners, embossed star, ink rules and ribbon.
for k in both:
    with at(rz=k*.122):
        box(chest,k*1.04,0,0,2.133,2.87,.275,.08)
        box(violet,k*1.04,0,.1,2.091,2.832,.14)
        for j in range(5):box(milk if j%2==0 else 'dfae75',k*(1-.013*j),.02,.224+.048*j,1.981-.031*j,2.585,.067)
        for j in range(11):
            w=.884+.524*R()
            box('95584d',k*(.285+w/2),.651-j*.168,.47,w,.032,.011,.003)
        for j in both:star(gold,k*1.932,1.237*j,.402,.138)
        star('dd8142',k*.919,.972,.48,.234)
disk(gold,0,0,.24,.093,2.788)
box(berry,.211,-1.276,.49,.136,.86,.032)
star(gold,.211,-1.75,.52,.153)
save('Folio','CentralBook')
# Curved upholstered chair
for k in both:
    for m in both:disk(chest,k*.658,.294,m*.41,.095,.588,10)
    egg(violet,.778*k,.898,0,.182,.34,.7)
    egg(petal,.547*k,1.01,.126,.284,.272,.229,rz=k*.19)
egg('865aaa',0,1.21,-.474,.965,.777,.246)
egg('c680ce',0,.635,.041,.866,.225,.645)
for j in [-1,0,1]:egg(gold,j*.33,1.39,-.235,.06)
save('ReadingChair','Interior')
# Keeper with moon-and-star robes and a swept, pointed hat.
spin(violet,[(0,.2),(.56,.2),(.61,.26),(.46,.51),(.32,1.14),(.184,1.29),(0,1.29)],20)
for y,r in [(.296,.566),(.397,.51),(1.133,.352)]:ring(gold,0,y,0,r,.035,flat=True)
for j in [-1,0,1]:
    with at(ry=.84*j):star(sun,0,.566,.47,.093)
egg('845141',0,1.701,-.082,.649,.617,.591)
egg('ffcca0',0,1.654,.108,.54,.51,.5,20,12)
for k in both:
    egg(ink,.211*k,1.69,.564,.052,.086,.036)
    egg(snow,.211*k-.013,1.722,.603,.016)
    egg(pink,.318*k,1.56,.511,.085,.041,.031)
    ring(gold,.209*k,1.69,.619,.168,.019)
    egg('8c5136',k*.446,1.42,.206,.16,.321,.156)
box(gold,0,1.71,.623,.109,.029,.03)
arc(chest,0,1.55,.61,.112,.091,pi,tau,.018)
disk(violet,0,2.083,0,.891,.123)
ring(gold,0,2.066,0,.886,.044,flat=True)
spin('543993',[(.668,2.09),(.586,2.33),(.349,2.66),(.161,2.883,.247),(.053,2.841,.534),(0,2.611,.711)])
ring('df8251',0,2.247,0,.62,.086,flat=True)
star(sun,0,2.27,.693,.178)
star(gold,.71,2.521,0,.14)
save('Keeper','NPC')
egg(violet,0,-.21,0,.145,.36,.163)
disk(gold,0,-.411,0,.175,.064)
egg('ffcca0',0,-.5,0,.134)
save('KeeperSleeve','NPC')
egg(chest,0,-.181,.065,.155,.137,.261)
save('Slipper','NPC')
export()
