import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {bridgeHeight,islands,rainbow,rim} from './data';
export type Node=T.Object3D;
export const tau=Math.PI*2;
export const brass='#edb060',honey='#ffe795',oak='#9c5342',dark='#613849',slate='#665196',pearl='#ffe5bc';
const square=new T.BoxGeometry(),soft=new RoundedBoxGeometry(1,1,1,1,.13),
 ball=new T.SphereGeometry(1,12,8),pipe=new T.CylinderGeometry(1,1,1,16),point=new T.ConeGeometry(1,1,12),
 loop=new T.TorusGeometry(1,.042,6,40),raw=new T.IcosahedronGeometry(1,0),gem=new T.LatheGeometry(
   [[0,-1],[.29,-1],[.96,-.21],[.96,.21],[.29,1],[0,1]].map(([r,y])=>new T.Vector2(r,y)),6
 ).toNonIndexed();
gem.computeVertexNormals();
const paints=new Map<string,T.MeshStandardMaterial>();
export function node(g:Node,x=0,y=0,z=0,name=''){
 const a=new T.Group();a.position.set(x,y,z);a.name=name;g.add(a);return a;
}
export function place(g:Node,geo:T.BufferGeometry,col:string,x:number,y:number,z:number,w:number,h:number,d:number){
 if(!paints.has(col)){
   const lit=col.startsWith('+'),glass=col.startsWith('~'),c=lit||glass?col.slice(1):col;
   paints.set(col,new T.MeshStandardMaterial({color:c,roughness:glass?.22:c===brass?.4:.8,metalness:c===brass?.32:.03,
    transparent:glass,opacity:glass?.71:1,depthWrite:!glass,emissive:lit||glass?c:0,emissiveIntensity:lit?.8:.21}));
 }
 const m=new T.Mesh(geo,paints.get(col));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
}
export const brick=(g:Node,c:string,x:number,y:number,z:number,w:number,h:number,d:number)=>place(g,square,c,x,y,z,w,h,d);
export const box=(g:Node,c:string,x:number,y:number,z:number,w:number,h:number,d:number)=>place(g,soft,c,x,y,z,w,h,d);
export const disc=(g:Node,c:string,x:number,y:number,z:number,r:number,h:number)=>place(g,pipe,c,x,y,z,r,h,r);
export const cone=(g:Node,c:string,x:number,y:number,z:number,r:number,h:number)=>place(g,point,c,x,y,z,r,h,r);
export const ring=(g:Node,c:string,x:number,y:number,z:number,r:number)=>place(g,loop,c,x,y,z,r,r,r);
export const orb=(g:Node,c:string,x:number,y:number,z:number,r:number,h=r,d=r)=>place(g,ball,c,x,y,z,r,h,d);
export const rock=(g:Node,c:string,x:number,y:number,z:number,r:number,h=r,d=r)=>place(g,raw,c,x,y,z,r,h,d);
export const crystal=(g:Node,c:string,x:number,y:number,z:number,r:number,h:number)=>place(g,gem,c,x,y,z,r,h,r);
export function beam(g:Node,c:string,a:number[],b:number[],r:number){
 const v=new T.Vector3(...a),w=new T.Vector3(...b),p=v.clone().lerp(w,.5);
 const m=disc(g,c,p.x,p.y,p.z,r,v.distanceTo(w)+.018);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return m;
}
export function batch(g:Node){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),bins=new Map<string,T.Mesh[]>();
 g.traverse(o=>{if(o instanceof T.Mesh){
  const k=o.geometry.uuid+o.material.uuid;
  if(!bins.has(k))bins.set(k,[]);
  bins.get(k)!.push(o);
 }});
 g.clear();
 for(const ms of bins.values()){
   const m=new T.InstancedMesh(ms[0].geometry,ms[0].material,ms.length);
   m.name=ms[0].name||g.name;
   ms.forEach((v,i)=>m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,v.matrixWorld)));
   m.receiveShadow=true;g.add(m);
 }
}
// Keep the transforms and materials of distant scenery, but spend fewer
// triangles on rounded edges, small spheres and railings.
const coarse=new Map<T.BufferGeometry,T.BufferGeometry>([
 [soft,square],[ball,new T.SphereGeometry(1,6,4)],
 [pipe,new T.CylinderGeometry(1,1,1,6)],[loop,new T.TorusGeometry(1,.042,3,14)]
]);
export function sceneryDetail(root:Node){
 const meshes:{mesh:T.InstancedMesh,full:T.BufferGeometry,low:T.BufferGeometry}[]=[];
 root.traverse(mesh=>{
   if(!(mesh instanceof T.InstancedMesh))return;
   const low=coarse.get(mesh.geometry);
   if(low)meshes.push({mesh,full:mesh.geometry,low});
 });
 let detailed=true;
 return (near:boolean)=>{
   if(near===detailed)return;
   detailed=near;
   for(const {mesh,full,low} of meshes)mesh.geometry=near?full:low;
 };
}
export function crossing(parent:Node,i:number){
 const a=islands[i],start=rim-.36,end=a.d-(i>4?a.radius-1:rim)+.36;
 const root=node(parent,0,0,0,'bridge.'+a.id);root.rotation.y=a.yaw;
 const g=node(root,0,0,0,'chestnut'),count=Math.ceil((end-start)/.63),step=(end-start)/count;
 const y=(d:number)=>bridgeHeight(i,d)+.105;
 for(let j=0;j<count;j++){
  const t=start+step*(j+.5),q=node(g,0,y(t),-t);
  q.rotation.x=Math.atan2(y(t+step*.5)-y(t-step*.5),step);
  box(q,[oak,'#c27d50','#b9714e','#ce895e'][j%4],0,-.106,0,4.87,.245,step*1.025);
  const stripe=i===5?rainbow[Math.floor(j/4)%rainbow.length]:a.color;
  brick(q,stripe,0,.028,0,1.76,.04,step*1.013);
  for(const k of [-1,1]){
    disc(q,brass,k*1.99,.022,0,.068,.025);
    if(j%4===0){
      const b=Math.min(end,t+4*step),x=k*2.28;
      box(g,dark,x,y(t)+.297,-t,.222,2.18,.222);
      for(const h of [.46,1.21,-.37])beam(g,h===1.21?stripe:oak,[x,y(t)+h,-t],[x,y(b)+h,-b],h===.46?.059:.145);
      disc(g,brass,x,y(t)+1.4,-t,.202,.136);
      orb(g,'+'+stripe,x,y(t)+1.58,-t,.161,.216,.161);
    }
  }
 }
 batch(g);
 const sign=node(root,0,0,-31.45,'waymark');
 for(const k of [-1,1]){
   const x=k*2.68;
   disc(sign,oak,x,1,0,.164,2);
   disc(sign,brass,x,2.05,0,.236,.153);
   crystal(sign,'+'+a.color,x,2.53,0,.286,.486);
 }
 batch(sign);
 const c=document.createElement('canvas');c.width=640;c.height=192;
 const ctx=c.getContext('2d')!;
 ctx.fillStyle='#412d47';ctx.beginPath();ctx.roundRect(6,6,628,180,30);ctx.fill();
 ctx.lineWidth=7;ctx.strokeStyle=a.color;ctx.stroke();
 ctx.fillStyle='#ffedcd';ctx.font='bold 69px Georgia';ctx.textAlign='center';ctx.fillText(a.name,320,92,592);
 ctx.fillStyle=a.color;ctx.font='bold 38px Segoe UI';ctx.fillText('ISLAND  '+String(i).padStart(2,'0'),320,153);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const label=new T.Mesh(new T.PlaneGeometry(3.92,1.176),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1}));
 label.position.set(3.64,1.48,-30.83);label.rotation.y=-.32;root.add(label);

}
