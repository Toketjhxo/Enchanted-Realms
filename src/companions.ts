import * as T from 'three';
import {contact} from './atelier';
import {node,place,orb,disc,beam,batch,brass,type Node} from './scenery';

const ink='#4c303e',white='#fff4e7',pink='#ff97ac';
function curl(parent:Node,color:string,points:number[][],width:number){
 const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
 const tube=new T.TubeGeometry(curve,18,width,7,false);
 place(parent,tube,color,0,0,0,1,1,1)
}
function ear(g:Node,x:number,y:number,w:number,h:number,c:string,z:number){
 const shape=new T.Shape();
 shape.moveTo(-w,0);shape.quadraticCurveTo(-w*.36,h*1.32,0,h);
 shape.quadraticCurveTo(w*.44,h*.83,w,0);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:.07,bevelThickness:.036,bevelSize:.038,bevelSegments:4});
 place(g,geo,c,x,y,z,1,1,1).rotation.z=-Math.sign(x)*.23
}
export function companion(parent:Node,i:number,x:number,z:number){
 const root=node(parent,x,.04,z),g=node(root),head=node(root,0,1.52,0);
 const cat=i===0,rabbit=i===1,owl=i===2;
 const fur=['#cabdf7','#ffead3','#88b7ea'][i],coat=['#5277ba','#ab71d8','#537db7'][i];
 const trim=cat?'#ffe9be':'#e6baf1';
 orb(head,fur,0,0,0,.752,.626,.619);
 if(!owl){
  orb(head,cat?'#fff5fb':fur,0,-.116,.081,.701,.492,.565);
  orb(head,cat?'#e1d4ff':'#ffc1ce',0,.368,.466,.137,.118,.049)
 }else{
  orb(head,white,0,-.16,.19,.641,.396,.443);
  orb(head,'#e69a36',0,-.144,.624,.122,.104,.09);
  orb(head,brass,0,-.207,.635,.071,.085,.057)
 }
 for(const s of [-1,1]){
  if(cat){ear(head,.36*s,.302,.23,.54,fur,-.015);ear(head,.393*s,.385,.121,.347,pink,.127)}
  if(rabbit){
   const earGroup=node(head,.319*s,.618,.02);earGroup.rotation.z=-s*.158;
   orb(earGroup,fur,0,.14,0,.235,.622,.206);
   orb(earGroup,'#fc9eae',0,.203,.127,.132,.423,.111)
  }
  if(owl){
   ear(head,.49*s,.266,.131,.224,fur,-.06);
   orb(head,white,s*.283,-.059,.316,.392,.379,.297);
   orb(g,fur,s*.493,.642,.032,.18,.38,.226).rotation.z=s*.48;
   for(let j=0;j<3;j++)orb(g,'#f5af52',s*.226+j*.074-.074,.132,.087,.076,.124,.173)
  }else{
   orb(g,fur,s*.183,.183,.041,.117,.18,.138);
   orb(g,coat,s*.335,.815,0,.121,.205,.152).rotation.z=s*.62;
   orb(g,fur,s*(cat?.465:.339),.635,rabbit?.409:.038,.11,.162,.126).rotation.z=s*(cat?.57:1.04)
  }
  const u=s*.279;
  curl(head,ink,[[u-.099,-.078,.58+s*.038],[u,.009,.608],[u+.099,-.078,.58-s*.038]],.027);
  orb(head,pink,s*.405,-.186,.525,.113,.063,.029).rotation.y=s*.52;
  if(cat)for(const d of [0,.068])beam(head,'#937aa9',[s*.49,-.13-d,.461],[s*.667,-.142-d*1.36,.404],.011)
 }
 if(!owl){
  orb(head,'#cb686e',0,-.112,.667,.056,.043,.039);
  curl(head,ink,[[-.124,-.18,.647],[-.07,-.224,.655],[0,-.175,.664],[.07,-.224,.655],[.124,-.18,.647]],.016);
  const skirt=new T.LatheGeometry([[0,.296],[.395,.296],[.441,.338],[.446,.382],[.303,.82],[.254,1.03],[0,1.04]].map(([r,y])=>new T.Vector2(r,y)),36);
  place(g,skirt,coat,0,0,0,1,1,.88);disc(g,trim,0,.366,0,.451,.043).scale.z=.398;
  for(let n=-2;n<=2;n++)orb(g,white,n*.166,.446,.357-.027*n*n,.022);
  for(const s of [-1,1]){
   orb(g,trim,s*.101,.581+s*.028,.353,.066,.044,.035);
   beam(g,trim,[s*.101+.046,.587+s*.028,.342],[s*.101+.046,.785+s*.028,.304],.019)
  }
  beam(g,trim,[-.055,.758,.303],[.148,.813,.296],.021)
 }else{
  orb(g,coat,0,.603,0,.536,.578,.414);orb(g,white,0,.53,.144,.423,.422,.31);
  for(const k of [-1,0,1])orb(g,'#f3d9cb',k*.17,.54,.43-k*k*.034,.074,.09,.028);
  for(const k of [-1,1])beam(g,brass,[0,.926,.43],[k*.159,.793,.444],.022)
 }
 if(cat){
  curl(g,fur,[[.307,.415,-.143],[.706,.401,-.205],[.909,.679,-.124],[.815,.864,-.081],[.676,.794,-.083]],.064);
  disc(g,'#ee657c',0,.957,0,.312,.083);orb(g,brass,0,.914,.361,.097);orb(g,ink,0,.875,.442,.022)
 }
 if(rabbit){
  const flute=node(g,0,.735,.523);flute.rotation.z=.349;
  beam(flute,brass,[-.615,0,0],[.607,0,0],.05);
  for(let j=-3;j<=3;j++)orb(flute,ink,j*.126,0,.049,.016);
  for(const s of [-1,1]){
   disc(flute,brass,s*.552,0,0,.091,.044).rotation.z=Math.PI/2;
   orb(flute,fur,s*.312,-.045,.012,.102,.107,.116)
  }
 }
 batch(g);batch(head);contact(parent,x,0,z,.81);
 return (t:number)=>{
  head.rotation.y=.27*Math.sin(t*.84+i);head.rotation.z=.087*Math.cos(t*1.32+i);
  root.rotation.y=Math.sin(t*.52+i)*.31;
  head.position.y=1.52+.036*Math.sin(t*2.7+i);g.scale.y=1+.025*Math.sin(t*2.7+i)
 }
}
