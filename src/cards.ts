import * as T from 'three';
import {designs,face,pair,type Round} from './memory';
const columns=[
 [5,200,410,609,775,1004,1171,1355,1532],
 [7,206,391,615,775,970,1182,1364,1530],
 [4,227,409,602,784,977,1167,1376,1530],
 [4,240,408,617,788,986,1172,1385,1530],
 [7,218,419,603,791,987,1178,1365,1530]
];
const rows=[0,233,441,615,810,1013];
export async function loadSheet(){
 const image=new Image();image.src=import.meta.env.BASE_URL+'mesa.png';await image.decode();
 if(image.naturalWidth!==1536||image.naturalHeight!==1024||new Set(designs).size!==40)throw Error('Card sheet');
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})!;
 const hashes=new Set<string>();
 for(let i=0;i<40;i++){
  const [x,y,w,h]=crop(i);ctx.drawImage(image,x,y,w,h,0,0,16,16);
  const pixels=ctx.getImageData(0,0,16,16).data;
  if(!pixels.some((v,j)=>j%4===2&&v<170))throw Error('Blank card');
  hashes.add(pixels.join());
 }
 if(hashes.size!==40)throw Error('Duplicate cards');
 return image;
}
function crop(i:number){
 const r=Math.floor(i/8),c=i%8,x=columns[r][c],y=rows[r];
 return [x,y,columns[r][c+1]-x,rows[r+1]-y];
}
function paint(image:HTMLImageElement,id:number){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=312;
 const c=canvas.getContext('2d')!;
 c.fillStyle=id<0?'#a94629':'#fff5eb';c.fillRect(0,0,256,312);
 if(id>=0){
  const [x,y,w,h]=crop(id),s=Math.min(233/w,288/h);
  c.drawImage(image,x,y,w,h,128-w*s/2,156-h*s/2,w*s,h*s);
 }else{
  c.translate(128,156);c.rotate(Math.PI/4);
  for(const [size,color] of [[160,'#592e27'],[143,'#faca77'],[127,'#147d80'],[103,'#104e57']] as const){
    c.fillStyle=color;c.fillRect(-size/2,-size/2,size,size)
  }
  c.rotate(-Math.PI/4);c.fillStyle='#ffdc85';c.beginPath();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?21:48;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}c.fill();
  for(const k of [-1,1])for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*26,k*(125-Math.abs(i)*6),5,0,7);c.fill()}
  c.resetTransform();
 }
 c.lineWidth=7;c.strokeStyle='#e7a951';c.beginPath();c.roundRect(7,7,242,298,23);c.stroke();
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:texture,toneMapped:false});
}
export function board(image:HTMLImageElement,round:Round,grid:HTMLElement){
 const scene=new T.Scene(),camera=new T.OrthographicCamera();
 scene.background=new T.Color('#42251f');
 const path=new T.Shape();path.moveTo(-.4,-.61);path.lineTo(.4,-.61);path.quadraticCurveTo(.5,-.61,.5,-.51);path.lineTo(.5,.51);path.quadraticCurveTo(.5,.61,.4,.61);path.lineTo(-.4,.61);path.quadraticCurveTo(-.5,.61,-.5,.51);path.lineTo(-.5,-.51);path.quadraticCurveTo(-.5,-.61,-.4,-.61);
 const geo=new T.ShapeGeometry(path,6);
 const {position,uv}=geo.attributes;
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)+.5,position.getY(i)/1.22+.5);
 const back=paint(image,-1),fronts=designs.map((_,i)=>paint(image,i));
 const edge=new T.MeshBasicMaterial({color:'#663521',toneMapped:false});
 const rim=new T.ExtrudeGeometry(path,{depth:.038,bevelEnabled:false});
 const cards=round.deck.map(id=>{
  const g=new T.Group(),front=new T.Mesh(geo,fronts[pair(id)]),rear=new T.Mesh(geo,back);
  front.position.z=.021;rear.position.z=-.021;rear.rotation.y=Math.PI;
  const body=new T.Mesh(rim,edge);body.position.z=-.019;g.add(body,front,rear);scene.add(g);return g;
 });
 let dirty=true,previousPhase="",previousTime=-1;
 const invalidate=()=>{dirty=true};
 const observer=new ResizeObserver(invalidate);observer.observe(grid);
 window.addEventListener('resize',invalidate);
 return {render(renderer:T.WebGLRenderer){
   if(!dirty&&previousPhase===round.phase&&previousTime===round.elapsed)return;
   previousPhase=round.phase;previousTime=round.elapsed;
   if(dirty){
    const w=innerWidth,h=innerHeight;Object.assign(camera,{left:0,right:w,top:h,bottom:0,near:.1,far:2000});camera.position.z=1000;camera.updateProjectionMatrix();
    cards.forEach((g,i)=>{const rect=grid.children[i].getBoundingClientRect();g.scale.setScalar(Math.min(rect.width,rect.height/1.22));g.position.set(rect.left+rect.width/2,h-rect.top-rect.height/2,0)});
    dirty=false;
   }
   cards.forEach((g,i)=>g.rotation.y=(1-face(round,round.deck[i]))*Math.PI);
   renderer.render(scene,camera);
 },dispose(){
   window.removeEventListener('resize',invalidate);observer.disconnect();geo.dispose();rim.dispose();edge.dispose();for(const m of [...fronts,back]){m.map!.dispose();m.dispose()}
 }};
}
