import {T,PI,tau,sin,cos,exp,pow,max,min,abs,sqrt,group,mat,oval,box,ring,lathe,grid,white,ivory,teal,dark,mint,gold,honey,leather,pink,attachHead,canvasTex,gauss,star,limb,tint,twinBuns} from './sculpt.js';

export function makeLotje(stage){
const root=group(stage),body=group(root),torsoMount=group(body,0,.79,0),head=attachHead(torsoMount,1.396,1.985,0,.156,mat(0xe89569));
const [faceTex,c]=canvasTex(512);
faceTex.anisotropy=8;
function paint(blink,look){
 c.setTransform(400,0,0,-400,256,256);
 function gradient(x,y,w,h,inside,outside){
  c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,inside);g.addColorStop(1,outside);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 function dot(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
 function stroke(x,y,[cx,cy,dx,dy,ex,ey],col,w){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(cx,cy,dx,dy,ex,ey);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()}
 c.fillStyle='#ca7053';c.fillRect(-1,-1,2,2);
 gradient(0,-.074,.604,.573,'#ffcb9c','#ef986e');
 gradient(0,-.036,.49,.42,'#ffd7af','#fcb68500');
 gradient(0,.334,.6,.176,"#6e311e8f","#853c2500");
 gradient(0,-.125,.074,.054,'#e6845b','#f7926500');
 for(let s of [-1,1]){
  c.save();c.scale(s,1);
  gradient(.305,-.142,.177,.09,'#f87860d7','#fc705400');
  gradient(.215,.024,.178,.14,'#914026ad','#bc745900');
  for(let [x,y,r] of [[.28,-.109,.007],[.34,-.14,.005],[.315,-.095,.006],[.255,-.137,.005],[.126,-.106,.0045],[.168,-.086,.005],[.359,-.112,.004],[.214,-.121,.004]])
   dot(x,y,r,r,'#ae533c99');
  stroke(.134,.156+blink*.008,[.166,.2,.26,.202,.302,.163],'#663323',.027);
  c.translate(.222,-.021);const h=1-blink;
  const top=.154*h-.039,bottom=-.068*h-.039;
  c.beginPath();c.moveTo(-.112,-.013);
  c.bezierCurveTo(-.101,top,.078,top+.015*h,.111,.011);
  c.bezierCurveTo(.078,bottom,-.101,bottom,-.112,-.013);
  c.save();c.clip();c.fillStyle='#fff4df';c.fillRect(-.14,-.16,.28,.32);
  const x=-.012+look*s;
  dot(x,0,.082,.092,'#321821');dot(x,0,.074,.087,'#8e4725');
  gradient(x,-.063,.079,.081,'#eda347','#c7792900');
  dot(x,.009,.057,.068,'#23141e');
  const g=c.createLinearGradient(0,.085,0,-.025);
  g.addColorStop(0,'#2d1021e8');g.addColorStop(1,'#2d102100');c.fillStyle=g;c.fillRect(-.15,-.12,.3,.25);
  dot(x-.032*s,.039,.019,.018,'#fffefa');dot(x+.032*s,-.033,.008,.008,'#fff2d6');
  c.restore();
  stroke(-.112,-.013,[-.101,top,.078,top+.015*h,.111,.011],'#3e1f1b',.015);
  stroke(.074,.05*h-.028,[.1,.032*h-.01,.121,.014,.134,.029],'#3e1f1b',.011);
  c.restore();
 }
 gradient(0,-.232,.155,.05,'#f47b6877','#fa805500');
 stroke(-.12,-.20,[-.075,-.253,.074,-.253,.12,-.194],'#923b32',.012);
 dot(-.119,-.20,.009,.009,'#a74633');dot(.12,-.194,.009,.009,'#a74633');
 faceTex.needsUpdate=true
}
const skin=mat(0xffffff,.82);skin.map=faceTex;
// The face, ears, swept fringe and buns all follow the same head transform.
const portrait=group(head,0,-.015,.025);
portrait.scale.setScalar(1.075);
const faceSurface=grid(portrait,skin,96,60,(u,v)=>{
 const a=tau*(u-.5),b=PI*(v-.5),r=max(0,cos(b));
 const y=.527*sin(b)-.014,x=.568*pow(r,.8)*sin(a)*(1-.05*sin(b));
 const z=.513*pow(r,.86)*cos(a)+max(0,cos(a))*(.047*gauss(x,y+.121,.065,.044)+.018*gauss(x,y+.081,.042,.084)-.021*gauss(abs(x)-.212,y+.008,.12,.085)+.026*gauss(abs(x)-.285,y+.146,.14,.088));
 return [x,y,z,x/1.28+.5,y/1.28+.5]
});
faceSurface.receiveShadow=false;
paint(0,0);
ring(torsoMount,white,0,.606,0,.209,.044,.94);
const earMat=mat(0xffffff,.82);earMat.vertexColors=true;
const soft=T.MathUtils.smoothstep;
const bunRoots=[];
for(const s of [-1,1]){
 const ear=group(portrait,.55*s,-.136,.01);ear.rotation.y=s*.44;ear.rotation.z=-s*.19;
 tint(grid(ear,earMat,32,24,(u,v)=>{
  const a=tau*(u-.5),b=PI*(v-.5),x=sin(a)*cos(b),y=sin(b);
  return [.118*x*(1+.12*y),.142*y,.082*cos(a)*cos(b)-.04*gauss(x-.19*s,y,.46,.54)*max(0,cos(a))];
 }),(u,v,x,y,z)=>new T.Color(0xffbb8b).lerp(new T.Color(0xde785c),.79*gauss(x-.021*s,y,.059,.079)));
}
bunRoots.push(...twinBuns(portrait,new T.Color(0x854529),new T.Color(0x542619),new T.Color(0xb46738)));
const torso=torsoMount;
lathe(torso,ivory,[[0,-.154],[.213,-.132],[.313,-.064],[.35,.025],[.356,.155],[.34,.36],[.319,.476],[.229,.587],[0,.625]],0,0,.86);
ring(torso,teal,0,.563,0,.279,.055,.9);
lathe(torso,leather,[[.338,.042],[.36,.051],[.364,.114],[.346,.12]],0,0,.895);
box(torso,gold,0,.079,.329,.15,.103,.04,.021);
box(torso,leather,0,.079,.35,.112,.065,.016,.009);
box(torso,teal,0,.334,.296,.408,.241,.093,.042);
box(torso,white,0,.339,.331,.392,.216,.071,.032);
for(let i=0;i<3;i++)oval(torso,[pink,honey,mint][i],.112*(i-1),.341,.363,.042,.046,.023);
box(torso,teal,0,.296,-.312,.563,.611,.325,.106);
box(torso,white,0,.292,-.403,.539,.573,.253,.083);
box(torso,mint,0,.305,-.517,.401,.366,.058,.027);
star(torso,0,.307,-.563,.108);
const sides=[-1,1].map(s=>{
 const arm=group(torso,.312*s,.43,0);
 const elbow=group(arm,0,-.305,0);
 const glove=group(elbow,0,-.25,0);
 const thigh=group(body,.178*s,.75,0),shin=group(thigh,0,-.288,0),foot=group(shin,0,-.29,0);
 const sleeve=limb(arm,[[0,-.55],[.1,-.54],[.127,-.49],[.139,-.421],[.135,-.39],[.14,-.342],[.132,-.3],[.142,-.242],[.143,-.15],[.152,-.06],[.144,.021],[.092,.093],[0,.112]],ivory,-.305);
 ring(arm,teal,0,-.042,0,.137,.025);
 ring(arm,mint,0,-.072,0,.149,.009);
 lathe(elbow,mint,[[.101,-.275],[.127,-.269],[.134,-.187],[.122,-.174]]);
 ring(elbow,teal,0,-.258,0,.124,.009);
 lathe(glove,teal,[[0,-.191],[.074,-.173],[.099,-.121],[.096,-.051],[.078,.011],[0,.021]],0,0,1.08);
 oval(glove,teal,-s*.067,-.084,.064,.046,.072,.054).rotation.x=-.44;
 const pants=limb(thigh,[[0,-.563],[.123,-.53],[.148,-.46],[.149,-.421],[.155,-.394],[.151,-.33],[.145,-.299],[.157,-.235],[.164,-.176],[.163,-.043],[.152,.021],[.089,.091],[0,.105]],ivory,-.288);
 ring(shin,mint,0,-.083,0,.148,.012);
 ring(shin,white,0,-.152,0,.148,.014);
 lathe(foot,teal,[[0,-.126],[.147,-.103],[.153,-.024],[.15,.016],[.132,.058],[.1,.084],[0,.093]]);
 ring(shin,dark,0,-.172,0,.151,.012);lathe(shin,teal,[[0,-.36],[.131,-.303],[.153,-.239],[.16,-.176],[.146,-.15],[0,-.141]]);
 box(foot,dark,0,-.125,.055,.316,.094,.487,.043);
 box(foot,teal,0,-.059,.061,.309,.173,.477,.084);
 box(foot,mint,0,-.089,.066,.318,.023,.47,.011);
 box(foot,gold,.149*s,.02,0,.027,.059,.096,.012);
 return {s,arm,elbow,glove,thigh,shin,foot,sleeve,pants};
});

let lastBlink=-1,lastLook=-1;
return function draw(t,f,m,greet){
 const q=f*tau,sway=sin(q)*m,breath=sin(3*t),bob=m*(-.032-.007*cos(2*q-.62))-.002+.002*breath;
 body.position.set(.019*sway,bob,0);
 torso.rotation.set(.011*m+.003*breath,.022*cos(q)*m,.005*sway);
 for(const {s,pivot} of bunRoots){pivot.rotation.z=s*.012*sin(2*q-1.08)*m+.004*breath;pivot.rotation.x=.009*m*sin(q-.94)}
 const blink=exp(-((((t%3.2)-1.51)/.066)**2)),look=.013*sin(1.76*t+.4);
 if(abs(blink-lastBlink)>.005||abs(look-lastLook)>.0015){paint(blink,look);lastBlink=blink;lastLook=look}
 for(const a of sides){
  const {s,arm,elbow,glove,thigh,shin,foot}=a;
  const u=(f+(s<0?.5:0))%1,D=.54,v=max(0,(u-D)/(1-D)),swing=sin(PI*v)**2;
  const stride=.207;
  const z=m*(u<D?stride*(1-2*u/D):stride*(-1+2*v-sin(tau*v)/(PI*D)));
  const roll=m*(.32*exp(-(((u-.68)/.092)**2))-.127*exp(-(((u-.934)/.047)**2)))*sin(PI*v);
  const y=.172+m*.125*swing+.17*(cos(roll)-1)+(roll>0?.253:-.143)*sin(roll);
  const dy=.75+bob-y,L=.288,R=.29,d=min(L+R,sqrt(z*z+dy*dy));
  const knee=Math.acos(max(-1,min(1,(d*d-L*L-R*R)/(2*L*R))));
  thigh.rotation.x=-Math.atan2(z,dy)-Math.atan2(R*sin(knee),L+R*cos(knee));
  shin.rotation.x=knee;foot.rotation.x=roll-thigh.rotation.x-knee;
  foot.rotation.y=s*.069;
  thigh.position.x=.178*s-body.position.x;
  a.pants.userData.bend(knee);

  arm.rotation.order='ZXY';arm.rotation.z=s*(.308+.029*breath+.038*m+(s>0?greet*(1.9+.105*sin(t*5)):0));
  arm.rotation.x=.112+s*.54*m*cos(q-.18)*(s>0?1-greet:1);
  elbow.rotation.x=-.255-m*(.226-.161*s*cos(q-.64))+.026*breath;
  glove.rotation.x=.069*s*m*sin(q-.32);a.sleeve.userData.bend(elbow.rotation.x);
 }
 }}
