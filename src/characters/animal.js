import {T,PI,tau,sin,cos,exp,pow,max,abs,sqrt,group,mat,oval,ring,grid,honey,attachHead,gauss,star,limb,tint,signs,smooth,blend,sweep,petal,cream,sun,rose,leaves,clothTex,fabric,jewel,line,ink,eyes,stepLeg,woolMap,furMap,finishFabric,fluff} from './sculpt.js';

export function animal(stage,id){
 const fox=id===4,pip=id===5,wal=id===6;
 const body=group(stage),torso=group(body);
 const fur=fox?0xe47830:pip?0xb96b37:0x26314f,patch=0xffeccb,paw=fox?0x583327:pip?0x984620:0xf59925;
 const base=mat(fur,.98),mask=mat(patch,.96),toes=mat(paw,.88),nose=mat(fox?0x342024:0x733125,.48),mouth=mat(0x653021);
 const scarf=finishFabric(fabric(fox?0x247f80:pip?0x85995e:0xbc3450),woolMap,2,.61,1.52);
 finishFabric(base,furMap,3,1);finishFabric(toes,furMap,1,.65);
 const head=attachHead(torso,wal?1.384:1.357,(fox?1.971:pip?1.945:1.902)-.018,.016,wal?.334:.254,base,0,pip?.064:wal?.052:.012);
 const pen=ink(),{tx,k,dot,glow,path,fill,stroke}=pen;
 const skin=mat(0xffffff,.965);skin.map=tx;skin.bumpMap=clothTex;skin.bumpScale=.00064;
 let lastBlink=-1,lastLook=-1;
 function paint(blink,look){
  if(abs(blink-lastBlink)<.005&&abs(look-lastLook)<.01)return;
  lastBlink=blink;lastLook=look;
  k.setTransform(264,0,0,-264,256,256);k.fillStyle=fox?'#e77b32':pip?'#b86937':'#253050';k.fillRect(-1,-1,2,2);
  if(!wal)glow(0,.204,.65,.56,fox?'#ffa650':'#e29454');
  if(wal){
   dot(0,-.197,.534,.326,'#fff0d9');
   for(const s of signs)dot(.259*s,.026,.267,.369,'#fff0d9',.185*s);
  }else{
   path(-1,-.169,[-.69,-.036,-.606,-.069,-.468,-.088],[-.293,-.128,-.209,-.163,0,-.078],[.209,-.163,.293,-.128,.468,-.088],[.606,-.069,.69,-.036,1,-.169],[1,-.9,-1,-.9,-1,-.169]);
   fill(fox?'#ffebc9':'#ffdba5');
   glow(0,-.124,.197,.173,'#ffdea4');
   if(pip)for(const s of signs){
    glow(.297*s,.052,.223,.23,'#ffeac9');glow(.305*s,.031,.186,.188,'#ffe1b3');
    k.save();k.scale(s,1);
    path(.04,.147,[.059,.352,.091,.5,.136,.565],[.22,.557,.139,.451,.04,.147]);fill('#ffe3b5');k.restore()
   }
  }
  if(pip){
   const fade=k.createLinearGradient(0,.468,0,.561);
   fade.addColorStop(0,'#c5733500');fade.addColorStop(1,'#c57335');k.fillStyle=fade;k.fillRect(-.72,.462,1.44,.2)
  }
  if(!wal)for(const s of signs){
   glow(.57*s,-.056,.203,.109,fox?'#e9843a82':'#d48d4680')
  }
  k.save();k.setTransform(.5,0,0,.5,0,0);k.globalAlpha=.275;k.globalCompositeOperation='multiply';
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)k.drawImage(furMap.image,512*i,512*j);
  k.restore();
  const edge=k.createLinearGradient(-.907,0,.907,0),fillCol=wal?'#253050':fox?'#e77b32':'#bc6232';
  edge.addColorStop(0,fillCol);edge.addColorStop(.15,fillCol+'00');edge.addColorStop(.85,fillCol+'00');edge.addColorStop(1,fillCol);k.fillStyle=edge;k.fillRect(-1,-1,2,2);
  for(const s of signs){
   glow(.4*s,-.133,.178,.073,'#fa776490');if(pip)glow(.294*s,-.173,.21,.128,'#ffdfb6');
   eyes(pen,wal? .264:pip?.28:.289,wal?.043:.034,wal?.127:pip?.131:.146,s,blink,look,{tall:wal?.828:pip?.854:1.04,lash:!wal,brow:fox?'#fff0d0':pip?'#743619':null,high:1.266})
  }
  if(!wal){
   for(const s of signs){
    k.save();k.scale(s,1);path(0,-.23,[.047,-.291,.145,-.299,.212,-.221]);stroke('#5b2b21',.011);dot(.211,-.219,.012,.009,'#6a3427');k.restore()
   }
   path(0,-.23,[0,-.202,0,-.17,0,-.16]);stroke('#5b2b21',.009);
  }
  tx.needsUpdate=true
 }
 paint(0,0);
 const face=grid(head,skin,112,86,(u,v)=>{
  const a=(u-.5)*tau,b=PI*(v-.5),r=max(0,cos(b));
  const y=(wal?.55:.562)*sin(b);
  const tuft=fox?(.114*gauss(y+.122,0,.074,1)+.079*gauss(y+.231,0,.044,1)+.035*gauss(y+.024,0,.025,1))*pow(abs(sin(a)),8):0;
  const w=(wal?.661:fox?.657:.626)*pow(r,pip?.806:.91)*(1-.218*sin(b))+(wal?0:.044*gauss(y+.158,0,.148,1));
  const x=(w+tuft)*sin(a);
  const z=(wal?.571:.539)*pow(r,.88)*cos(a)+max(0,cos(a))*((wal?0:.142*gauss(x,y+.164,.244,.151)+.046*gauss(abs(x)-.098,y+.214,.079,.084))+.055*gauss(abs(x)-.307,y+.149,.2,.125)-.024*gauss(abs(x)-.294,y-.063,.151,.117));
  return [x,y,z,blend(.5+x*.515625,a<0?.021:.979,smooth(abs(a),1.38,1.99)),.5+y*.515625]
 });
 face.receiveShadow=false;
 const jaw=group(head,0,-.096,.526),ears=[];
 if(wal){
  for(let i=0;i<4;i++)sweep(head,base,[[.09,.49,-.025],[-.04,.55,.013],[-.121-i*.037,.671-.031*i,.006],[-.196-.06*i,.713-.051*i,-.063]],[.036,.063,.043,.001],.783);
  const beak=mat(0xffa11d,.56);
  const opening=(a,h)=>[.172*a,-.029-.084*(1-a*a)*h+.021*a*a,.021+.121*(1-a*a)];
  const inner=mat(0x671f19);inner.side=T.DoubleSide;
  grid(jaw,inner,42,10,(u,v)=>{const [x,y,z]=opening(2*u-1,v);return [x,y,z-.013]});
  oval(jaw,rose,0,-.091,.131,.057,.021,.009);
  for(const h of [0,1]){
   const top=h===0;
   const lip=grid(jaw,beak,52,24,(u,v)=>{
    const a=2*u-1,[x,y,z]=opening(a,h);
    return [x*(1-.241*v),y+(top?1:-1)*sqrt(1-a*a)*((top?.071:.041)*sin(PI*v)+.033*v),z*(1-v)+.033*sin(tau*v)-.034*v];
   });beak.side=T.DoubleSide;
   line(jaw,beak,Array.from({length:31},(_,i)=>opening(i/15-1,h)),.012);
  }
 }else{
  const snout=oval(head,nose,0,-.138,.667,fox?.092:.079,.061,.055);
  const pos=snout.geometry.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)*(1+.318*pos.getY(i)));
  snout.geometry.computeVertexNormals();
  for(const s of signs){
   const ear=group(head,s*(pip?.351:.417),.31,-.064);
   ears.push({ear,s});
   const size=pip?.64:1;
   ear.scale.set(size,size,size);
   ear.rotation.z=-s*(fox?.323:.236);
   const patch=mat(0xffffff,.886);patch.vertexColors=true;patch.side=T.DoubleSide;
   const surf=grid(ear,patch,54,38,(u,v)=>{
    const a=(u-.5)*tau,x=sin(a),z=cos(a),bottom=smooth(v,0,.2),top=pow(1-v,.672),r=(.233+.091*sin(PI*v))*top;
    const inset=softstep(v)*max(0,z)*exp(-((x/.55)**4));
    return [x*r,(v-.198)*.827,z*r*.711-.076*inset-.024*v*v]
   });
   function softstep(v){return smooth(v,.095,.361)*(1-smooth(v,.661,.965))}
   tint(surf,(u,v)=>{
    const a=(u-.5)*tau,d=abs(sin(a)),front=cos(a)>0;
    let color=new T.Color(fur).lerp(new T.Color(fox?0x512d25:0x994b26),smooth(v,.418,.797));
    if(front){
     const heat=smooth(v,.15,.341)*(1-smooth(v,.831,.96))*(1-smooth(d,.634,.81));
     color.lerp(new T.Color(fox?0xffdda8:0xe98e59),heat);
     color.lerp(new T.Color(fox?0xbf6d54:0x903d23),heat*(1-smooth(d,.323,.643)))
    }
    return color
   });
   if(fox)for(let j=0;j<3;j++)sweep(ear,mask,[[-s*.119,.057,.168],[-s*.111,.172+j*.053,.145],[s*(.022-j*.023),.217+j*.076,.137]],[.021,.045,.001],.632,20,12)
  }
  if(pip){
   const f=petal(head,-.481,.274,.261,.162,sun);f.rotation.y=-.576;f.rotation.x=-.205;
   oval(f,mat(0xe4891d),0,0,.039,.045,.045,.028)
  }
 }
 // A seamless two-tone coat.
 const coat=mat(0xffffff,.96);coat.vertexColors=true;coat.bumpMap=clothTex;coat.bumpScale=.001;
 finishFabric(coat,furMap,3.8,1.64);
 const belly=grid(torso,coat,76,50,(u,v)=>{
  const a=(u-.5)*tau,b=PI*(v-.5),r=pow(max(0,cos(b)),.849)*(1-.22*sin(b));
  return [(wal?.731:pip?.513:.429)*r*sin(a),(wal?.852:pip?.884:.945)+(wal?.724:pip?.641:.629)*sin(b),(wal?.608:.408)*r*cos(a)]
 });
 tint(belly,(u,v,x,y,z)=>{
  const f=pow((x/(wal?.605:pip?.319:.257)),2)+pow((y-(wal?.773:pip?.925:.979))/(wal?.74:.557),2);
  return new T.Color(fur).lerp(new T.Color(patch),z>0?1-smooth(f,.789,1.21):0)
 });
 fluff(belly,.017,4300);
 const tie=group(torso,0,wal?1.384:1.357,.004);
 const radius=wal?.59:.398;
 for(const s of signs){
  const loop=ring(tie,scarf,0,.055*s,0,radius,.105,wal?.889:1.014);loop.rotation.y=s*.071;loop.rotation.z=.074*s;loop.rotation.x=PI/2-.022*s;
 }
 const flap=group(tie,pip?-.336:wal?.204:.16,0,pip?.15:radius-(wal?.062:.018));
 flap.rotation.z=pip?-.793:.214;flap.rotation.y=pip?-.65:.15;
 for(let j=0;j<(wal?2:1);j++){
  const end=group(flap,j*-.152,0,-.012*j);end.rotation.z=j*-.379;
  sweep(end,scarf,[[0,.013,0],[.018,-.22,.026],[.036,-.402,.045],[.051,-.523+j*.096,.041]],[.093,.105,.119,.122],.495);
  for(let i=-2;i<=2;i++)sweep(end,scarf,[[.052+i*.046,-.481+j*.096,.035],[.052+i*.052,-.589+j*.096,.034],[.057+i*.057,-.639+j*.096,.026]],[.018,.019,.011],.889,12,10)
 }
 if(!pip){star(flap,0,.003,.053,.134);jewel(flap,0,.003,.097,.146,5,honey)}
 let tail;
 if(!wal){
  tail=group(torso,0,.541,-.245);
  const tailM=mat(0xffffff,.961);tailM.vertexColors=true;tailM.bumpMap=clothTex;tailM.bumpScale=.0011;
  finishFabric(tailM,furMap,2.4,3.1);
  const brush=sweep(tail,tailM,pip?[[0,0,0],[.38,.026,-.289],[.729,.391,-.432],[.727,.941,-.463],[.693,1.441,-.375],[.906,1.715,-.34],[1.194,1.654,-.278],[1.248,1.325,-.286],[1.08,1.19,-.299],[.962,1.411,-.322]]:[[0,0,0],[-.35,.028,-.314],[-.745,.167,-.476],[-.886,.493,-.47],[-.824,.827,-.476],[-.9,.997,-.471],[-1.056,1.113,-.439]],pip?[.115,.21,.309,.389,.378,.359,.339,.291,.195,.024]:[.105,.194,.285,.289,.218,.153,.001],.922,68,36,(u,v)=>1+.017*cos(16*PI*u+3*v));
  tint(brush,(u,v)=>new T.Color(fur).lerp(new T.Color(pip?0xffb965:0xfff0d7),pip?.163+.068*sin(tau*u*6)-.111*cos(2*tau*u):smooth(v+.045*sin(8*tau*u)+.014*cos(13*tau*u),.625,.678)))
  fluff(brush,pip?.046:.028,9100)
 }
 const bouquet=group(torso,0,1.045,.553);
 if(pip){
  /** @type {Array<[number,number,T.MeshStandardMaterial]>} */
  const flowers=[[-.186,.184,cream],[.031,.252,sun],[.212,.158,mat(0xb590e4)],[.105,.085,mat(0xff859b)],[-.062,.07,sun]];
  for(const [x,y,col] of flowers){
   line(bouquet,leaves,[[-.36*x,-.285,-.011],[0,-.044,-.018],[x,y,-.021]],.012);
   const f=petal(bouquet,x,y,y<.151?.071:.011,y<.151?.097:.12,col);f.rotation.y=x*1.6;f.rotation.x=-.335;
   oval(f,mat(0xd78619),0,0,.021,.036,.035,.021)
  }
  for(const s of signs){
   sweep(torso,base,[[.287*s,1.223,.012],[.391*s,.929,.155],[.296*s,.896,.361],[.112*s,1.022,.484]],[.113,.127,.121,.092]);
   oval(bouquet,toes,.099*s,-.04,-.034,.118,.089,.092).rotation.z=s*.283;
  }
 }
 const limbs=signs.map(s=>{
  const hip=wal?.342:pip?.518:.537,ankle=wal?.093:.091,L=hip-ankle;
  const {thigh,shin,foot,update}=stepLeg(body,s,wal?.297:pip?.239:.188,hip,ankle,L,wal?.112:pip?.148:.176);
  const legMat=mat(0xffffff,.923);legMat.vertexColors=true;
  if(pip)finishFabric(legMat,furMap,1.7,.904);
  const leg=limb(thigh,[[0,-L-.063],[pip?.118:.089,-L],[pip?.168:.109,-L*.715],[pip?.222:.137,-L*.237],[pip?.238:.146,.051],[.119,.217],[0,.263]],legMat,-L/2);
  tint(leg,(u,v,x,y)=>new T.Color(paw).lerp(new T.Color(fur),smooth(y/L+.042*cos(22*u),-.666,-.424)));
  if(wal){leg.scale.set(.94,.978,.89);oval(foot,toes,0,.063,.008,.142,.094,.132)}
  oval(foot,toes,0,0,.052,wal?.206:.131,ankle,.193);
  for(let i=-1;i<=1;i++)oval(foot,toes,i*(wal?.108:.062),-.013,.147-.023*abs(i),wal?.084:.057,ankle-.017,wal?.161:.088).rotation.y=i*.267;
  const arm=group(torso,(wal?.572:.329)*s,wal?1.225:1.222,.007);
  let sleeve,pads;
  if(wal){
   oval(arm,base,0,-.323,0,.145,.49,.188)
  }else if(fox){
   const armMat=mat(0xffffff,.949);armMat.vertexColors=true;
   finishFabric(armMat,furMap,1.27,1.09);
   sleeve=limb(arm,[[0,-.752],[.082,-.72],[.107,-.594],[.101,-.36],[.12,-.16],[.127,-.048],[.068,.072],[0,.092]],armMat,-.356);
   tint(sleeve,(u,v,x,y)=>new T.Color(paw).lerp(new T.Color(fur),smooth(y+.024*sin(38*u),-.477,-.381)));
   pads=group(arm,0,-.356,0);
   const beans=mat(0xb47356);
   if(s>0){
    oval(pads,beans,0,-.236,.103,.049,.043,.012);
    for(let i=-1;i<=1;i++)oval(pads,beans,i*.047,-.322+.013*abs(i),.081,.0195,.022,.010)
   }
  }
  return (t,f,m,bob,q,greet)=>{
   leg.userData.bend(update(f,m,bob));
   if(!pip){
    const waving=s===1?greet:0;
    arm.rotation.order='ZXY';arm.rotation.z=s*((wal?.653:.419)+.066*sin(2*t)+waving*((wal?1.736:1.021)+.104*sin(12*t)));
    arm.rotation.x=.037+(wal?.263:.482)*m*s*cos(q-.227)*(1-waving);
    if(sleeve){pads.rotation.order='ZXY';pads.rotation.x=-.22-.097*sin(q)*m+.141*waving;pads.rotation.z=.998*waving;sleeve.userData.bend(pads.rotation.x,pads.rotation.z)}
   }
  }
 });
 
 return (t,f,m,greet)=>{
  const q=f*tau,sway=sin(q)*m,b=sin(3*t),bob=m*(-.029-.007*cos(2*q-.47))-.002+.002*b;
  body.position.set((wal?.041:.022)*sway,bob,0);
  torso.rotation.set(.007*m+.002*b,.019*cos(q)*m,sway*(wal?.008:.004));
  if(tail){tail.scale.setScalar(pip?.976:.903);tail.rotation.y=.176*sin(2.15*t)+.112*m*cos(q-.8);tail.rotation.z=.062*sin(3*t+.47)+.037*m*cos(2*q-.86)}
  for(const {ear,s} of ears)ear.rotation.z=-s*((fox?.323:.236)+.028*sin(2*q-.3)*m+.121*exp(-(((t%3.2)-1.78-.176*s)**2)/.008));
  flap.rotation.x=-.046*m*cos(q-.77)-(wal?.154:.053);
  bouquet.rotation.z=.071*sin(t*2.7);bouquet.position.y=1.045+.012*b;
  paint(exp(-((((t%3.2)-1.51)/.066)**2)),.088*sin(1.76*t+.4));
  for(const move of limbs)move(t,f,m,bob,q,greet)
 }
}
