import {T,V,PI,tau,sin,cos,exp,pow,max,min,abs,group,mat,mesh,oval,box,ring,lathe,grid,gold,leather,attachHead,gauss,star,limb,signs,smooth,sweep,petal,cream,sun,thread,sole,cognac,rose,fabric,jewel,line,embroidery,ink,eyes,smile,stepLeg,hairMap,finishFabric,twinBuns} from './sculpt.js';

export function human(stage,id,style){
 const girl=id===1,wiz=id===2,boy=id===3;
 const body=group(stage),torso=group(body,0,1.21,0);
 const {tx,k,dot,glow,path,fill,stroke}=ink(),pen={k,dot,glow,path,fill,stroke};
 const skin=mat(0xffffff,.82);skin.map=tx;
 const base=style?.skin??'#ffb986',hand=mat(base);
 const head=attachHead(torso,1.735,girl?2.354:wiz?2.339:2.326,.015,.142,hand,-.031,girl?.029:0),portrait=group(head);
 const braid=new T.Color(style?.hair??0x613326);
 const highlight=style?braid.clone().lerp(new T.Color(0xffc692),.095):new T.Color(0x7a4230);
 const hair=mat(braid,.59),locks=mat(highlight,.61);
 finishFabric(locks,hairMap,1.3,1);finishFabric(hair,hairMap,1.7,1);
 const pants=fabric(boy?style.trim:0x69412c),jacket=fabric(girl?style.top:0xbd4e45),skirtMat=fabric(girl?style.trim:0xe4a266),blouse=fabric(boy?style.top:0xffe6bc),plum=fabric(0x56306d),band=fabric(0x382246);
 const cowboy=style?.cowboy;
 if(cowboy){
   const tile=document.createElement('canvas');tile.width=tile.height=64;
   const c=tile.getContext('2d');
   c.fillStyle='#ffedd9';c.fillRect(0,0,64,64);c.fillStyle='#bf1425a6';c.fillRect(0,0,32,64);c.fillRect(0,0,64,32);
   const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(13,6);
   blouse.map=tex;blouse.color.set(0xffffff)
 }
 let lastBlink=-1,lastLook=-1;
 function face(blink,look){
  if(abs(blink-lastBlink)<.005&&abs(look-lastLook)<.009)return;lastBlink=blink;lastLook=look;
  k.setTransform(380,0,0,-380,256,256);k.fillStyle=base;k.fillRect(-1,-1,2,2);
  glow(0,-.055,.61,.535,style?.glow??'#ffdbb0');
  glow(0,.39,.61,.231,'#7c341aa6');glow(0,-.126,.074,.046,'#d8572c');
  for(const s of signs){
   glow(s*.34,-.16,.19,.105,'#f463509e');
   if(!wiz)for(const [x,y,r] of [[.28,-.109,.007],[.34,-.14,.005],[.315,-.095,.006],[.255,-.137,.005],[.126,-.106,.0045],[.168,-.086,.005],[.359,-.112,.004],[.214,-.121,.004]])
    dot(s*x,y,r,r,'#a04d3c99');
   eyes(pen,.235,-.063,.116,s,blink,look,{tall:cowboy?1.235:1.04,blue:cowboy,lash:girl,brow:cowboy?'#a02e24':girl?'#894a25':'#4c2921',high:1.39})
  }
  smile(pen,0,-.219,.133,boy);tx.needsUpdate=true
 }
 face(0,0);
 portrait.position.y=girl?-.032:boy?-.022:0;portrait.scale.setScalar(girl?1.047:wiz?1.041:1.008);
 const skull=grid(portrait,skin,92,56,(u,v)=>{
  const a=(u-.5)*tau,b=PI*(v-.5),f=max(0,cos(b));
  const y=.546*sin(b),x=.572*pow(f,.762)*sin(a)*(1-.105*sin(b)),z=.535*pow(f,.834)*cos(a)+max(0,cos(a))*(.048*gauss(x,y+.13,.066,.042)-.018*gauss(abs(x)-.21,y,.11,.08)+.018*gauss(abs(x)-.305,y+.159,.177,.09));
  return [x,y,z,.5+x/1.3474,.5+y/1.3474]
 });skull.receiveShadow=false;
 for(const s of signs){
  const ear=oval(portrait,hand,s*.553,-.143,.003,.133,.145,.096);ear.rotation.z=-s*.237;
 }
 const hairIndex=portrait.children.length;
 if(style?.cut===2){
   const buns=twinBuns(portrait,braid,braid.clone().multiplyScalar(.49),highlight);
   if(style.musical){
     const ribbon=fabric(0xff9fbe),chime=mat(0xffda73);
     for(const {s,pivot} of buns){
       const bow=group(pivot,.102*s,.014,-.263);
       for(const k of signs){
         oval(bow,ribbon,k*.091,.025,0,.115,.076,.048).rotation.z=k*.39;
         oval(bow,ribbon,k*.052,-.09,.01,.038,.127,.021).rotation.z=k*.34
       }
       oval(bow,chime,0,0,-.038,.052,.054,.047);
       oval(bow,chime,.023,-.212,-.026,.061,.043,.029);
       line(bow,chime,[[-.023,-.21,-.026],[-.023,-.071,-.026],[-.096,-.103,-.026]],.017)
     }
   }
 }else{
 grid(portrait,hair,72,32,(u,v)=>{
  const a=tau*(u-.5),d=abs(a),t=(1.03+.7*smooth(d,.65,1.27)+1.052*smooth(d,1.33,2.34))*(1-v);
  const r=(.627+.009*sin(18*a+4*t)*sin(t)-.085*(1-smooth(v,0,.113)));
  return [r*sin(a)*sin(t),r*cos(t)+.032,r*cos(a)*sin(t)-.034]
 });
 const curl=(pts,rad,m=locks,d=.768)=>sweep(portrait,m,pts,rad,d,24,20,(u,v)=>1+.019*cos(18*PI*u+3*v)+.033*sin(tau*u*4+v));
 if(style?.cut===1){
  for(let i=0;i<17;i++){
   let a=1.03+(tau-2.06)*i/16,s=Math.sign(sin(a));
   const seq=[[.27,.564],[.53,.39],[.595,.15],[.547,-.072],[.69,-.277],[.675,-.406],[.571,-.465],[.451,-.442]];
   const pts=seq.map(([r,y],j)=>{
    let b=a+.095*s*cos(j*1.42+i*.73);return [r*sin(b),y+.041*cos(i*2.35)*j/7,r*cos(b)-.036]});
   curl(pts,[.077,.149,.143,.126,.14,.116,.065,.001],i%3?locks:hair);
  }
  for(const s of signs){
   curl([[.085*s,.598,.096],[.302*s,.49,.375],[.432*s,.277,.414],[.543*s,.146,.356],[.573*s,.202,.298]],[.071,.128,.116,.061,.001]);
   curl([[.369*s,.428,.21],[.517*s,.176,.278],[.509*s,-.072,.313],[.611*s,-.251,.352],[.592*s,-.396,.342],[.474*s,-.427,.333],[.399*s,-.377,.345]],[.049,.101,.08,.113,.09,.042,.001]);
   for(const [x,y,z,r] of [[.455,.351,.491,.094],[.587,.19,.36,.086],...(s<0?[[.568,.025,.391,.078]]:[])]){
    const flower=petal(portrait,x*s,y,z,r);flower.rotation.y=s*.634;flower.rotation.x=-.26
   }
  }
  for(const s of signs){
   curl([[.45*s,.275,.04],[.58*s,.009,.041],[.75*s,-.194,.164],[.789*s,-.319,.2],[.858*s,-.273,.197]],[.062,.087,.072,.054,.001]);
  }
  for(let i=-1;i<=1;i++){
   let x=i*.126;
   curl([[x*.52,.603,.137],[x*.87,.522,.339],[x+.029,.376,.509],[x+.017,.263,.536],[x-.063,.179+abs(i)*.041,.542]],[.063,.104,.104,.073,.001],locks,.722)
  }
 }else{
  for(const s of signs){
   for(let j=0;j<4;j++){
    const y=.404-j*.139,z=.159-j*.064;
    curl([[s*.361,y+.05,z],[s*.52,y,z+.03],[s*.608,y-.078,z],[s*.709,y-.042,z],[s*.732,y+.044,z]],[.06,.139,.11,.049,.001],j%2?locks:hair)
   }
   for(let i=0;i<5;i++){
    const a=1.43+.389*i;
    const pts=[[.353,.429],[.533,.184],[.575,-.101],[.49,-.29],[.474,-.387],[.536,-.36]].map(([r,y])=>[s*r*sin(a),y+.052*cos(3*i),r*cos(a)-.028]);
    curl(pts,[.071,.134,.119,.109,.051,.001],i%2?hair:locks)
   }
   curl([[.36*s,.361,.271],[.472*s,.222,.298],[.537*s,.064,.186],[.535*s,-.076,.19]],[.055,.127,.072,.001],hair);
  }
  curl([[.146,.454,.287],[.217,.511,.346],[.342,.446,.411],[.454,.26,.383],[.578,.21,.34],[.653,.276,.269]],[.034,.105,.122,.132,.071,.001]);
  curl([[.163,.389,.39],[.045,.469,.417],[-.086,.416,.495],[-.268,.302,.467],[-.463,.295,.397],[-.54,.404,.337]],[.018,.126,.139,.139,.1,.001]);
  curl([[.158,.377,.387],[.041,.413,.493],[-.026,.317,.543],[-.084,.199,.562],[-.213,.178,.536]],[.016,.087,.096,.06,.001],hair);
  curl([[.19,.386,.34],[.057,.565,.296],[-.139,.566,.337],[-.344,.451,.32],[-.546,.46,.206],[-.608,.555,.108]],[.032,.128,.145,.12,.083,.001],hair);
  if(!wiz)for(const s of signs)curl([[.055*s,.479,.178],[.091*s,.632,.133],[.193*s,.709,.084],[.28*s,.661,.049]],[.054,.064,.03,.001]);
 }
 }
 if(cowboy)for(const lock of portrait.children.slice(hairIndex)){
   lock.scale.y*=.87;lock.position.y-=.036
 }
 if(wiz)for(const obj of portrait.children.slice(hairIndex)){
  if(!(obj instanceof T.Mesh))continue;
  const g=obj.geometry,pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   let y=pos.getY(i),x=pos.getX(i),z=pos.getZ(i);
   const brim=.383+.175*x+.194*z,sh=smooth(y,.258,.635);
   pos.setXYZ(i,x*(1-.039*sh),min(y-.059*sh,brim-.018+.06*(y-.618)),z*(1+.061*sh));
  }g.computeVertexNormals()
 }

 lathe(torso,blouse,[[0,-.225],[.284,-.204],[.313,-.011],[.257,.305],[.265,.421],[.109,.551],[0,.551]],0,0,.84);
 for(const s of signs){
  const collar=oval(torso,cream,.113*s,.469,.155,.122,.041,.134);collar.rotation.x=.552;collar.rotation.z=-s*.26
 }
 for(let j=0;j<4;j++)oval(torso,cream,0,.371-j*.102,.245+j*.012,.025,.025,.013);
 let carry=group(torso),dress=group(body,0,1.196,0),hatCharm,bag;
 if(girl){
  const cloth=(u,v)=>{
   const a=tau*(u-.5),r=.322+(1-v)*.176+(.021+.012*cos(2*a))*cos(17*a)*(1-v*.9);
   return [sin(a)*r,-.521*(1-v)+.005*cos(17*a)*(1-v),cos(a)*r*.957]
  };
  grid(dress,skirtMat,136,12,cloth);
  line(dress,fabric(0xcf8a50),Array.from({length:241},(_,i)=>{let [x,y,z]=cloth(i/240,.061);return [x*1.004,y,z*1.004]}),.003);
  lathe(dress,skirtMat,[[.321,-.041],[.334,-.016],[.333,.042],[.294,.075]],0,0,.98);
  grid(torso,jacket,60,24,(u,v)=>{
   let a=(u-.5)*(tau-.572-.18*cos(v*PI)),r=.363-.08*sin(v*1.95)-.114*smooth(v,.79,1);
   return [r*sin(a),-.013+.521*v,-r*cos(a)*.924]
  });
  for(const s of signs){
   line(torso,thread,[[.139*s,.006,.298],[.107*s,.244,.269],[.081*s,.414,.252]],.005);
   const emb=embroidery(torso,.219*s,.063,.257,.214,s);emb.rotation.y=s*.709;emb.rotation.x=-.135;
  }
  for(let j=0;j<2;j++)oval(torso,gold,.136,.13+.14*j,.27-.013*j,.022,.023,.013);
  const strap=[[-.382,-.173,.243],[-.37,-.071,-.116],[-.137,.061,-.292],[.102,.297,-.241],[.198,.455,-.152],[.193,.497,.026],[.201,.451,.164],[.158,.35,.246],[.025,.18,.317],[-.241,-.102,.326],[-.385,-.17,.302]];
  line(torso,cognac,strap,.03);
  bag=group(torso,-.385,-.176,.287);bag.rotation.y=-.463;
  box(bag,cognac,0,-.054,0,.326,.266,.133,.05);box(bag,leather,0,-.007,.056,.32,.151,.061,.03);
  jewel(bag,0,-.02,.09,.037);jewel(bag,-.042,-.13,.073,.048);
 }else if(cowboy){
   const felt=mat(0x9b4924),hat=group(portrait,0,.423,-.061),scarf=mat(0xe43429);
   hat.rotation.x=-.075;hat.rotation.z=.074;
   lathe(hat,felt,[[0,0],[.624,0],[.603,.164],[.49,.494],[.421,.552],[.31,.538],[0,.48]],0,0,.95);
   const brim=(a,r)=>[r*sin(a),.04+.29*pow(abs(sin(a)),5)*r*r-.093*cos(2*a)*r*r,r*cos(a)*.836];
   grid(hat,felt,80,10,(u,v)=>brim(tau*u,.34+.64*v)).material.side=T.DoubleSide;
   line(hat,mat(0xc37738),Array.from({length:81},(_,i)=>brim(tau*i/80,.98)),.028);
   lathe(hat,mat(0x218b8f),[[.63,.092],[.587,.244]],0,0,.96);star(hat,0,.194,.589,.126);
   lathe(torso,pants,[[0,-.339],[.32,-.249],[.344,-.025],[.311,.018]],0,0,.86);
   lathe(torso,leather,[[.339,-.068],[.354,-.056],[.354,.047],[.332,.058]],0,0,.89);
   oval(torso,gold,0,-.01,.316,.106,.091,.029);star(torso,0,0,.354,.062);
   for(const s of signs){
    const vest=oval(torso,felt,s*.225,.269,.121,.133,.237,.153);
    vest.rotation.z=-s*.18;
    line(torso,thread,[[s*.113,.113,.237],[s*.21,.086,.242],[s*.319,.157,.16]],.009)
   }
   star(torso,-.202,.258,.28,.064);
   ring(torso,scarf,0,.468,0,.259,.074,.93);
   grid(torso,scarf,18,14,(u,v)=>[(u-.5)*.49*(1-v)+v*.048,.485-.263*v,.292-.093*(2*u-1)**2*(1-v)+.054*sin(PI*v)]).material.side=T.DoubleSide;
   star(torso,.04,.353,.35,.038)
 }else if(boy){
  lathe(torso,pants,[[0,-.361],[.267,-.318],[.348,-.216],[.351,-.071],[.338,.02],[0,.034]],0,0,.842);
  lathe(torso,pants,[[.345,-.062],[.361,-.045],[.361,.02],[.346,.036]],0,0,.865);
  box(torso,pants,0,.164,.25,.424,.328,.085,.043);
  box(torso,pants,0,.141,.306,.287,.192,.041,.018);
  jewel(torso,0,.151,.331,.064,8);
  for(const s of signs){
   for(const d of [-1,1])line(torso,pants,[[.114*s+d*.019,.003,-.25],[.121*s+d*.019,.158,-.25],[.171*s+d*.019,.388,-.174],[.185*s+d*.019,.484,-.062],[.186*s+d*.019,.489,.071],[.175*s+d*.019,.39,.217],[.154*s+d*.019,.255,.265]],.031);
   box(torso,gold,.175*s,.345,.258,.115,.067,.028,.011);box(torso,pants,.175*s,.348,.277,.093,.041,.024,.01);
   oval(torso,gold,.151*s,.279,.309,.026,.026,.012);
   for(let i=0;i<2;i++)oval(torso,gold,.31*s,-.025-.091*i,.15,.025,.026,.012)
  }
 }else{
  lathe(torso,cognac,[[0,-.319],[.286,-.282],[.316,.064],[.203,.401],[0,.41]],0,0,.868);
  lathe(torso,leather,[[.317,-.087],[.329,-.078],[.329,.023],[.318,.032]],0,0,.885);
  box(torso,gold,0,-.027,.294,.13,.107,.035,.017);box(torso,leather,0,-.027,.317,.103,.08,.013,.01);
  const robe=group(torso);
  const hem=(u,v)=>{
   const a=(u-.5)*(tau-.958+.663*v),r=.638-.386*v+.014*cos(12*a)*cos(v*PI*1.13);
   return [r*sin(a),-.822+v*1.307+.025*sin(4*a)*(1-v),-r*cos(a)*.96]
  };
  const robeMesh=grid(robe,plum,128,56,hem);line(robe,thread,Array.from({length:81},(_,i)=>hem(i/80,.045)),.006);
  for(const s of signs){
   line(robe,thread,Array.from({length:18},(_,i)=>hem(s<0?.009:.991,.043+i/18*.936)),.006);
   const flourish=embroidery(robe,s*.361,-.742,.475,.345,s);flourish.rotation.y=s*.649;flourish.rotation.x=-.281;
   jewel(robe,s*.275,-.315,.41,.046,7);
  }
  ring(torso,plum,0,.418,0,.312,.082,.791);ring(torso,plum,0,.476,0,.266,.062,.741);
  // Curled felt hat with a floppy brim.
  const curlsBase=oval(portrait,hair,0,.261,-.043,.605,.298,.492);
  curlsBase.rotation.z=.188;curlsBase.rotation.x=-.19;
  for(const s of signs){
   const mark=group(robe,.391*s,-.555,.406);
   mark.rotation.y=s*.735;mark.rotation.x=-.291;
   const curve=new T.Shape();curve.moveTo(.021,.071);curve.bezierCurveTo(-.109,.089,-.085,-.081,.047,-.045);curve.bezierCurveTo(-.045,-.055,-.052,.049,.021,.071);
   mesh(mark,new T.ExtrudeGeometry(curve,{depth:.006,bevelEnabled:false}),sun,0,0,0);
  }
  const hat=group(portrait,0,.427,-.037);hat.rotation.z=.188;hat.rotation.x=-.212;
  grid(hat,plum,92,14,(u,v)=>{
   const a=tau*u,r=.433+.544*v;
   return [r*sin(a),.058*sin(2*a+.61)*v+.108*v*v*cos(a)-.026*(1-v),r*cos(a)*.91]
  });
  line(hat,plum,Array.from({length:101},(_,i)=>{let a=tau*i/100;return [.977*sin(a),.058*sin(2*a+.61)+.108*cos(a),.977*cos(a)*.91]}),.018);
  const crown=sweep(hat,plum,[[0,-.055,0],[0,.16,0],[-.067,.36,0],[-.201,.566,.019],[-.356,.641,.036],[-.574,.464,.033],[-.712,.502,.029]],[.578,.525,.412,.267,.151,.083,.001],.948,46,42);
  const ribbon=lathe(hat,band,[[.602,-.018],[.601,.031],[.581,.061],[.543,.145]],0,0,.966);
  const crescent=new T.Shape();crescent.moveTo(.046,.089);crescent.bezierCurveTo(-.137,.132,-.144,-.132,.058,-.068);crescent.bezierCurveTo(-.043,-.055,-.054,.056,.046,.089);
  const moonPatch=mesh(hat,new T.ExtrudeGeometry(crescent,{depth:.012,bevelEnabled:false}),sun,.032,.24,.538);
  const vine=embroidery(hat,-.23,.106,.544,.265,-1);vine.rotation.set(-.36,-.399,0);
  const twinkle=jewel(hat,.25,.232,.48,.058,7);
  function drape(obj,onto){
   obj.updateMatrix();
   const v=new V(),inv=new T.Matrix4(),sampler=[];
   for(const target of onto){
    const g=target.geometry,idx=g.index.array,pos=g.attributes.position;
    for(let i=0;i<idx.length;i+=3){
     const a=new V().fromBufferAttribute(pos,idx[i]),b=new V().fromBufferAttribute(pos,idx[i+1]),c=new V().fromBufferAttribute(pos,idx[i+2]);
     if(max(a.z,b.z,c.z)<.1)continue;
     const minX=min(a.x,b.x,c.x),maxX=max(a.x,b.x,c.x),minY=min(a.y,b.y,c.y),maxY=max(a.y,b.y,c.y);
     b.sub(a);c.sub(a);
     const d=b.x*c.y-c.x*b.y;
     if(abs(d)>.00000001)sampler.push({minX,maxX,minY,maxY,a,b,c,d})
    }
   }
   obj.traverse(o=>{
    if(!o.geometry)return;
    const attr=o.geometry.attributes.position;
    o.updateMatrix();const frame=o===obj?o.matrix:obj.matrix.clone().multiply(o.matrix);
    inv.copy(frame).invert();
    for(let i=0;i<attr.count;i++){
     v.fromBufferAttribute(attr,i).applyMatrix4(frame);
     const z=v.z;
     let depth=0;
     for(const tri of sampler){
      if(v.x<tri.minX||v.x>tri.maxX||v.y<tri.minY||v.y>tri.maxY)continue;
      const {a,b,c,d}=tri,dx=v.x-a.x,dy=v.y-a.y,mu=(dx*c.y-dy*c.x)/d,nu=(dy*b.x-dx*b.y)/d;
      if(mu>=0&&nu>=0&&mu+nu<=1)depth=max(depth,a.z+b.z*mu+c.z*nu)
     }
     if(depth){v.z=depth+.009+(z-obj.position.z)*.043;v.applyMatrix4(inv);attr.setXYZ(i,v.x,v.y,v.z)}
    }
    o.geometry.computeVertexNormals();
   })
  }
  drape(moonPatch,[crown,ribbon]);drape(vine,[crown,ribbon]);drape(twinkle,[crown,ribbon]);
  hatCharm=group(hat,-.65,.484,.036);line(hatCharm,gold,[[0,0,0],[0,-.166,0]],.009);star(hatCharm,0,-.211,0,.075);
  for(const s of signs){
   const rim=mesh(portrait,new T.TorusGeometry(.178,.012,9,48),gold,.231*s,-.033,.538);rim.rotation.y=s*.284;
   line(portrait,gold,[[.393*s,-.023,.49],[.491*s,.015,.339],[.584*s,-.004,.008]],.011)
  }
  line(portrait,gold,[[-.067,.01,.59],[0,.032,.605],[.067,.01,.59]],.011);
  carry.scale.set(1.17,1.157,1.04);carry.position.set(0,.242,.58);carry.rotation.x=-.183;
  const book=mat(0x214944);
  for(const s of signs){
   const page=group(carry);page.rotation.y=.511*s;page.rotation.z=.116*s;
   box(page,book,.203*s,0,0,.421,.434,.062,.016);
   box(page,cream,.202*s,.034,-.049,.38,.416,.058,.015);
   for(let i=0;i<3;i++)box(page,cream,.202*s,.036,-.064-.015*i,.389,.431,.01,.004).rotation.z=s*.018*i;
   for(const h of signs){
    line(page,thread,[[.036*s,.183*h,.034],[.375*s,.183*h,.034]],.003);
    for(const x of [.046,.364])jewel(page,x*s,.174*h,.035,.027,7)
   }
   for(const side of [.033,.381])line(page,thread,[[side*s,.181,.035],[side*s,-.181,.035]],.003);
   if(s>0){
    line(page,thread,[[.207,-.12,.036],[.204,-.061,.036],[.209,.068,.036]],.006);
    for(let i=0;i<5;i++){
     const a=i/4*2.7+.224;
     const tx=.205+.112*cos(a),ty=.004+.125*sin(a);
     line(page,thread,[[.205,-.057,.036],[.205+.042*cos(a),-.004,.036],[tx,ty,.036]],.004);
     oval(page,thread,tx,ty,.037,.009,.022,.005).rotation.z=a-1.57;
     jewel(page,tx-.019,ty-.037,.04,.019,6)
    }
   }
   oval(page,hand,.385*s,-.042,.017,.082,.08,.092)
  }
 }


 const limbs=signs.map(s=>{
  const hip=1.011,ankle=.144,L=hip-ankle;
  const {thigh,shin,foot,update}=stepLeg(body,s,.181,hip,ankle,L,wiz?.187:.268);
  const pantsLeg=limb(thigh,girl?[[0,-.806],[.092,-.741],[.094,-.604],[.092,-.43],[.099,-.278],[.108,-.079],[0,.087]]:[[0,-.743],[.117,-.724],[.146,-.682],[.136,-.615],[.157,-.462],[.149,-.419],[.156,-.33],[.169,-.22],[.178,.026],[.163,.129],[0,.222]],girl?hand:pants,-L/2);
  if(girl){
   lathe(shin,blouse,[[0,-.458],[.099,-.431],[.102,-.229],[.115,-.187],[.11,-.152],[0,-.151]]);
   ring(shin,cream,0,-.182,0,.111,.008);
   box(foot,rose,0,-.061,.054,.245,.144,.386,.069);box(foot,sole,0,-.124,.059,.243,.04,.371,.019);
   oval(foot,blouse,0,.002,.058,.094,.048,.119);
   line(foot,rose,[[-.091,.002,.071],[0,.044,.069],[.091,.002,.071]],.018);
   box(foot,gold,.091*s,.014,.077,.034,.044,.055,.009)
  }else{
   lathe(shin,pants,[[.124,-.295],[.159,-.283],[.154,-.201],[.14,-.193]]);
   lathe(shin,blouse,[[0,-.448],[.103,-.425],[.114,-.196],[0,-.174]]);
   lathe(foot,cognac,[[0,-.12],[.123,-.098],[.127,.084],[.134,.136],[0,.149]]);
   box(foot,cognac,0,-.049,.058,.264,.159,.414,.075);
   box(foot,sole,0,-.119,.061,.274,.05,.427,.021);
   ring(foot,leather,0,.106,0,.131,.011);box(foot,cognac,0,.038,.113,.171,.143,.059,.022);
   if(cowboy){
    lathe(shin,cognac,[[.134,-.44],[.144,-.26],[.177,-.169]]);
    ring(shin,leather,0,-.169,0,.177,.019);star(shin,0,-.245,.164,.058)
   }else for(let j=0;j<3;j++)for(const d of signs)line(foot,skirtMat,[[-.067,.032+j*.034+.017*d,.134],[0,.032+j*.034,.149],[.067,.032+j*.034-.017*d,.134]],.007)
  }
  const arm=group(torso,.248*s,.394,0),elbow=group(arm,0,-.329,0);
  let sleeve;
  if(wiz){
   sweep(torso,plum,[[.221*s,.406,0],[.368*s,.207,.031],[.441*s,.116,.153],[.449*s,.174,.282],[.451*s,.223,.348]],[.109,.137,.163,.18,.163]);
   const cuff=group(torso,.456*s,.181,.33);cuff.rotation.x=1.15;
   ring(cuff,plum,0,0,0,.165,.025,1.18);ring(cuff,thread,0,.014,0,.177,.006,1.18);
   oval(cuff,band,0,.001,0,.168,.019,.204);oval(cuff,blouse,0,.014,-.028,.105,.032,.113)
  }else{
   sleeve=limb(arm,girl?[[0,-.598],[.084,-.596],[.117,-.551],[.126,-.47],[.116,-.328],[.109,-.132],[.114,-.01],[.074,.08],[0,.095]]:[[0,-.446],[.113,-.439],[.122,-.381],[.108,-.331],[.11,-.101],[.11,-.01],[.068,.068],[0,.083]],girl?jacket:blouse,-.329);
   if(girl){
    lathe(elbow,jacket,[[0,-.337],[.101,-.327],[.103,-.241],[0,-.236]]);
    embroidery(elbow,0,-.203,.118,.139,s);
   }else{
    lathe(elbow,hand,[[0,-.35],[.066,-.31],[.077,-.036],[0,0]]);
    ring(elbow,blouse,0,-.105,0,.099,.037)
   }
   oval(elbow,hand,0,-.394,.006,.105,.114,.106)
  }
  return (t,f,m,bob,q,greet)=>{
   pantsLeg.userData.bend(update(f,m,bob));
   if(!wiz){
    const hi=(cowboy||girl)&&s>0?greet:0;
    arm.rotation.order='ZXY';arm.rotation.z=s*(.359+(girl&&s<0?.224:0)+.022*sin(3*t)+hi*(cowboy?1.44:1.013)+(s===1&&boy&&!cowboy?.44*greet:0));
    arm.rotation.x= .066+s*.49*m*cos(q-.15)*(1-hi)*(boy&&s>0?1-greet:1);
    elbow.rotation.order='ZXY';elbow.rotation.x=-.25-m*(.211-.141*s*cos(q-.59))-hi*.156-((boy&&s>0)?.19*greet:0);elbow.rotation.z=hi*(.689+.181*sin(t*12))-(s===1&&boy&&!cowboy?1.019*greet:0);
    sleeve.userData.bend(elbow.rotation.x,elbow.rotation.z)
   }
  }
 });
 return (t,f,m,greet)=>{
  const q=f*tau,sway=sin(q)*m,b=sin(3*t),bob=m*(-.039-.008*cos(2*q-.47))-.003+.003*b;
  body.position.set(.02*sway,bob,0);
  torso.rotation.set(.009*m+.003*b,(wiz?.014:.023)*cos(q)*m,.005*sway);
  if(bag){bag.rotation.x=-.17*abs(sway)-.02;bag.rotation.z=-.131+.066*sin(q-.6)*m;dress.rotation.z=-.039*sway;dress.rotation.y=.096*m*cos(q-.91)}
  if(hatCharm){hatCharm.rotation.z=-.13+.19*sin(q-.5)*m;carry.position.y=.238+.012*b;carry.rotation.x=-.183-.031*b}
  face(exp(-((((t%3.2)-1.51)/.066)**2)),.088*sin(1.76*t+.4));
  for(const move of limbs)move(t,f,m,bob,q,greet);
 }
}
