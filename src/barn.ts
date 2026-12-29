import * as T from 'three';
import {node,beam,orb,box,disc,cone,place,ring,brick,batch,tau,brass,type Node} from './scenery';
import {contact} from './atelier';
import {cardTable} from './ranch';

export const red='#c34931',cream='#ffe3ac',oak='#9d5330',dark='#542b29',teal='#208f92',light='+#ffc459';
export function star(g:Node,x:number,y:number,z:number,r:number,c=brass){
 const s=new T.Shape();
 for(let j=0;j<10;j++){const a=j*Math.PI/5,d=j%2?r*.51:r;s[j?'lineTo':'moveTo'](Math.sin(a)*d,Math.cos(a)*d)}
 s.closePath();
 return place(g,new T.ExtrudeGeometry(s,{depth:.045,bevelSize:.014,bevelThickness:.013,bevelSegments:2}),c,x,y,z,1,1,1)
}
export function lantern(g:Node,x:number,y:number,z:number){
 disc(g,light,x,y,z,.144,.365);
 for(const k of [-1,1]){disc(g,dark,x,y+k*.203,z,.201,.066);for(const l of [-1,1])disc(g,oak,x+k*.114,y,z+l*.114,.018,.4)}
 cone(g,brass,x,y+.31,z,.238,.19);ring(g,dark,x,y+.466,z,.101)
}
function windowFrame(g:Node,x:number,y:number,z:number){
 box(g,dark,x,y,z,1.97,1.96,.14);box(g,light,x,y,z+.08,1.69,1.68,.072);
 for(const k of [-1,0,1]){
  box(g,cream,x+k*.89,y,z+.14,.105,1.84,.113);
  box(g,cream,x,y+k*.89,z+.14,1.88,.11,.11);
  if(k)for(let j=0;j<3;j++)box(g,teal,x+k*1.169,y+(j-1)*.612,z+.083,.421,.589,.112)
 }
 box(g,oak,x,y-.988,z+.222,2.24,.167,.511)
}
function pot(g:Node,x:number,y:number,z:number){
 disc(g,red,x,y+.234,z,.323,.467);disc(g,teal,x,y+.441,z,.367,.104);
 for(let j=0;j<7;j++){
  const u=x+Math.sin(j*2.4)*.26,v=z+Math.cos(j*2.4)*.261;
  orb(g,'#5e9848',u,y+.63,v,.166,.233,.136);
  orb(g,j%2?'#ff8b89':'#ffd63c',u,y+.818,v,.137,.128,.132)
 }
}
function door(g:Node,z:number){
 box(g,dark,0,1.71,z,2.48,3.54,.18);
 for(let j=-4;j<=4;j++)box(g,j%2?'#b96538':'#bf7043',j*.226,1.648,z+.115,.219,3.05,.133);
 for(const k of [-1,1]){
  box(g,cream,k*1.147,1.682,z+.18,.182,3.394,.2);
  box(g,teal,0,1.73+k*1.363,z+.23,2.14,.161,.12);
  beam(g,teal,[k*.915,.467,z+.218],[-k*.915,1.68,z+.218],.086)
 }
 box(g,cream,0,3.436,z+.212,2.7,.193,.262);box(g,teal,0,1.756,z+.193,2.07,.166,.15);
 star(g,0,2.45,z+.219,.421);orb(g,brass,.816,1.61,z+.344,.117)
}
function sign(g:Node){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=224;
 const c=canvas.getContext('2d')!;c.textAlign='center';c.textBaseline='middle';
 c.font='bold 142px Georgia';c.fillStyle='#ffecb6';c.fillText("Cody’s Ranch",512,117,997);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(5.32,1.19),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}));
 label.position.set(0,4.96,2.14);g.add(label)
}
export function barn(parent:Node){
 const g=node(parent);
 box(g,red,0,2.63,-2.85,11.21,5.32,8.69);
 for(let j=-12;j<=12;j++){
  const h=5.34+3.46*(1-Math.abs(j)/12.6);
  box(g,['#bd3624','#ce4833','#d15032'][(j+12)%3],j*.45,h*.5,1.534,.444,h,.185)
 }
 for(const s of [-1,1]){
  for(let j=0;j<20;j++)box(g,j%2?red:'#b33627',5.612*s,2.66,-7.04+j*.442,.144,5.31,.431);
  const side=node(g,5.678*s,0,-2.99);side.rotation.y=s*Math.PI/2;
  for(const x of [-1.97,1.97])windowFrame(side,x,2.57,0);
  for(const z of [-7.21,1.606])box(g,cream,s*5.537,2.738,z,.246,5.49,.22);
  windowFrame(g,s*3.377,2.038,1.659);
  const roof=node(g,0,8.92,-2.72);roof.rotation.z=-s*.555;
  box(roof,dark,s*3.65,0,0,7.45,.31,10.35);
  for(let j=0;j<15;j++)box(roof,j%2?'#6a3830':'#62302c',s*3.677,.174,-4.76+.68*j,7.385,.18,.653);
  for(const z of [-5.16,5.16])box(roof,cream,s*3.645,0,z,7.54,.309,.253);
  beam(g,cream,[s*4.86,5.786,1.73],[s*1.26,6.61,1.73],.094);
  box(g,cream,s*5.54,2.678,-2.81,.247,.165,9.1);
  box(g,cream,s*5.51,5.27,-2.77,.27,.25,9.17)
 }
 box(g,dark,0,8.981,-2.673,.57,.53,10.53);
 box(g,cream,0,5.66,1.728,10.12,.177,.16);
 const round=disc(g,teal,0,6.94,1.718,.924,.17);round.rotation.x=Math.PI/2;
 ring(g,cream,0,6.94,1.84,.916);star(g,0,6.94,1.84,.65);
 box(g,brass,0,4.96,1.826,6.64,1.32,.236);box(g,dark,0,4.96,1.994,6.48,1.18,.232);
 for(const k of [-1,1])star(g,k*2.912,4.967,2.133,.195);
 door(g,1.67);
 for(let j=0;j<7;j++)box(g,j%2?oak:'#b46a43',0,.067,1.82+j*.329,11.78,.176,.321);
 for(const x of [-5.56,-1.98,1.98,5.56]){
  box(g,cream,x,2.046,3.45,.211,3.933,.23);
  for(const k of [-1,1]){box(g,teal,x,1.98+k*1.52,3.45,.333,.429,.354);beam(g,cream,[x,3.09,3.45],[x+(x>0?-1:1)*.7,3.92,3.45],.082)}
 }
 for(let j=0;j<22;j++)box(g,j%2?'#238888':'#2f9694',-5.73+j*.546,4.043,2.74,.542,.185,2.71).rotation.x=.142;
 box(g,cream,0,3.79,4.034,12.12,.208,.212);
 for(const x of [-1.59,1.59]){lantern(g,x,2.62,2.225);beam(g,dark,[x,3.079,2.245],[x,3.169,1.66],.057)}
 for(const x of [2.77,4.61])box(g,oak,x,.539,2.657,.126,.759,.651);
 for(const y of [.89,1.16,1.416])box(g,oak,3.69,y,2.305,2.315,.226,.139);
 box(g,teal,3.69,.872,2.634,2.389,.151,.706);
 for(const x of [-4.94,-4.08,5.1])pot(g,x,.17,2.81);
 batch(g);g.children.forEach(o=>o.castShadow=true);sign(parent);
 contact(parent,0,.013,-2,8.2);
}
function table(g:Node,x:number,z:number,w:number,d:number,h:number){
 for(const a of [-1,1])for(const b of [-1,1])box(g,dark,x+a*(w*.5-.19),h/2,z+b*(d*.5-.19),.16,h,.16);
 box(g,oak,x,h,z,w,.193,d);box(g,'#c07643',x,h+.103,z,w-.071,.093,d-.07)
}
function rug(g:Node,x:number,z:number,w:number,d:number){
 for(const [i,c] of [dark,red,cream,teal,'#c3583b'].entries())box(g,c,x,.021+i*.006,z,w-i*.204,.027,d-i*.204);
 for(let j=-2;j<=2;j++){
  const a=node(g,x,.066,z+j*.662);a.rotation.y=.785;
  for(const k of [0,1])brick(a,k?teal:cream,0,.008*k,0,.452-.2*k,.009,.452-.2*k)
 }
}
export function interior(parent:Node){
 const g=node(parent);
 // Continuous backing closes the seams between rounded boards.
 brick(g,dark,0,-.078,-2.87,11.86,.137,9.45);
 for(const k of [-1,1]){
  brick(g,dark,k*5.673,2.573,-2.78,.106,5.183,9.268);
  brick(g,dark,0,2.573,-2.78+k*4.603,11.773,5.183,.108)
 }
 for(let j=0;j<22;j++){
  brick(g,j%3?oak:'#b7683e',0,-.078,1.344-j*.406,11.79,.16,.401);
  for(const k of [-1,1])box(g,j%2?'#b7673c':'#af5b36',k*5.558,2.44,1.37-j*.411,.14,4.98,.408)
 }
 for(let j=-13;j<=13;j++)for(const z of [-7.26,1.719])box(g,j%2?'#bc6b40':oak,j*.415,2.451,z,.41,5,.155);
 box(g,oak,0,5.066,-2.7,11.84,.26,9.57);
 for(const x of [-5.28,-2.64,0,2.64,5.28])box(g,dark,x,4.78,-2.75,.228,.3,9.07);
 for(const x of [-5.29,-.95,1.39,5.29])box(g,dark,x,2.42,-7.073,.218,4.94,.229);
 const front=node(g,0,0,1.641);front.rotation.y=Math.PI;door(front,0);
 for(const k of [-1,1])windowFrame(front,k*3.41,2.275,0);
 const left=node(g,-5.431,0,-3.84);left.rotation.y=Math.PI/2;windowFrame(left,0,2.83,0);
 const right=node(g,5.452,0,-3.98);right.rotation.y=-Math.PI/2;windowFrame(right,0,2.65,0);
 rug(g,-2.98,-3.631,3.369,4.59);rug(g,3.17,-4.98,3.789,4.17);
 // Fireside sofa, cushions and coffee.
 box(g,'#713934',-4.602,.464,-4.6,1.394,.711,3.682);
 box(g,'#803735',-5.171,1.035,-4.6,.392,1.661,3.62);
 for(let j=-1;j<=1;j++){
  box(g,'#c25d38',-4.507,.811,-4.6+j,1.113,.312,.987);
  box(g,'#a94431',-4.98,1.331,-4.6+j,.341,.96,1.052).rotation.z=.182
 }
 for(const k of [-1,1]){
  box(g,'#9b4533',-4.59,.938,-4.6+k*1.623,1.37,.694,.313);
  box(g,k>0?teal:cream,-4.58,1.267,-4.6+k*1.115,.28,.711,.746).rotation.z=.309
 }
 table(g,-2.67,-4.28,1.26,2.189,.604);
 box(g,teal,-2.72,.826,-4.6,.699,.104,.667).rotation.y=.252;
 disc(g,cream,-2.63,.93,-3.83,.148,.351);ring(g,cream,-2.794,.942,-3.83,.091);
 box(g,dark,-2.66,1.33,-6.812,2.85,2.74,.815);
 box(g,'#311e25',-2.66,.794,-6.382,1.898,1.468,.093);
 for(const k of [-1,1])for(let i=0;i<4;i++)box(g,i%2?'#a16c59':'#bd8e72',-2.66+k*1.124,.197+i*.399,-6.425,.416,.394,.57);
 box(g,oak,-2.66,1.77,-6.398,2.981,.245,.89);
 for(const k of [-1,1])for(let i=0;i<2;i++)box(g,brass,-2.66+k*.922,1.08+i*.326,-6.088,.062,.015,.048);
 box(g,'#965346',-2.66,3.521,-6.924,2.08,3.126,.51);
 star(g,-2.66,3.292,-6.604,.638);
 for(let j=0;j<3;j++)beam(g,oak,[-3.29,.17,-6.32+j*.094],[-2.033,.244,-6.249+j*.094],.143);
 lantern(g,-3.713,2.147,-6.321);pot(g,-1.77,1.921,-6.342);
 for(let j=0;j<4;j++){
  box(g,dark,.161,.248+j*.719,-6.88,1.828,.133,.651);
  for(let k=0;k<8;k++){
   const h=.45+.104*Math.cos(k*11+j),x=-.565+k*.203,y=.321+j*.719;
   box(g,[teal,red,cream,'#784234','#52335c'][((j+2)*3+k)%5],x,y+h/2,-6.849,.18,h,.376);
   for(const f of [.12,.8])box(g,brass,x,y+h*f,-6.658,.147,.018,.012)
  }
 }
 for(const x of [-.743,1.059])box(g,oak,x,1.563,-6.86,.112,3.129,.66);
 // The turquoise felt and face-down cards mark the play table.
 const {x,z}=cardTable;
 table(g,x,z,3.274,1.99,1.082);
 box(g,teal,x,1.269,z,3.027,.058,1.762);
 const cards=node(parent);
 for(let j=0;j<12;j++){
  const a=node(cards,x+(j%4-1.5)*.49,1.323,z+(Math.floor(j/4)-1)*.528);
  box(a,cream,0,0,0,.345,.051,.451);box(a,red,0,.029,0,.314,.016,.424);
  box(a,brass,0,.044,0,.175,.016,.175).rotation.y=Math.PI/4
 }
 batch(cards);
 disc(g,oak,x,.454,-3.742,.23,.862);disc(g,teal,x,.888,-3.742,.475,.192);
 box(g,teal,x,2.987,-7.123,2.92,1.77,.122);box(g,dark,x,2.987,-7.012,2.734,1.554,.086);
 for(const k of [-1,1])star(g,x+k*.916,3,-6.93,.264);
 star(g,x,3,-6.93,.535);
 // Coat rack with a felt hat and red neckerchief. Boots sit by the door.
 disc(g,dark,-4.92,1.42,-.33,.092,2.784);disc(g,oak,-4.92,.1,-.33,.412,.17);
 beam(g,oak,[-4.92,1.911,-.33],[-4.39,2.38,-.33],.069);
 const hat=node(g,-4.92,2.656,-.33);hat.rotation.x=.22;
 orb(hat,oak,0,0,0,.72,.084,.631);disc(hat,oak,0,.226,0,.413,.531);disc(hat,teal,0,.142,0,.427,.123);star(hat,0,.18,.434,.107);
 box(g,red,-4.46,1.841,-.29,.269,.89,.259).rotation.z=.14;
 for(let j=0;j<4;j++)box(g,cream,-4.42,1.534+j*.111,-.151,.236,.039,.037);
 for(const x of [1.476,1.887]){
  disc(g,oak,x,.359,1.103,.184,.664);disc(g,dark,x,.637,1.103,.209,.081);
  box(g,dark,x,.144,.986,.378,.281,.612);star(g,x,.453,.907,.089)
 }
 table(g,4.603,-.292,1.281,2.319,1.022);pot(g,4.641,1.18,-.642);lantern(g,4.46,1.491,.331);
 for(const [u,v] of [[-2.3,-2.4],[3.3,-4.8],[.35,-1.24]]){
  disc(g,dark,u,4.47,v,.03,1.012);lantern(g,u,3.701,v)
 }
 batch(g);
 for(const [x,z,r] of [[-2.67,-4.28,1.23],[-4.59,-4.6,1.53],[3.26,-3.74,.71],[3.26,-5.28,1.86]]){
  contact(parent,x,.044,z,r)
 }
 const fire=node(parent,-2.66,.283,-6.107);
 for(let i=-3;i<=3;i++){
  const h=.65+.23*Math.cos(i*4);
  const flame=cone(fire,i%2?'+#ff6b15':'+#ffac29',i*.159,h*.41,0,.207,h);
  flame.rotation.z=Math.sin(i)*.27;
  orb(fire,'+#ffd843',i*.157,.2,.08,.113,.253,.123)
 }
 const ember=new T.PointLight('#ff8c35',6,6);ember.position.set(-2.66,1.33,-5.66);parent.add(ember);
 const lamp=new T.PointLight('#ffe3a2',9,8);lamp.position.set(2.991,3.12,-4.577);parent.add(lamp);
 return (t:number,deckReady:boolean)=>{cards.visible=deckReady;fire.scale.y=1+.17*Math.sin(8*t)+.101*Math.sin(16.21*t);ember.intensity=6*fire.scale.y}
}
