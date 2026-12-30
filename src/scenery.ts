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
const tinted=new T.MeshStandardMaterial({roughness:.8,metalness:.03})
function batchPaint(m:T.Material){
 return m instanceof T.MeshStandardMaterial&&!m.map&&!m.transparent&&!m.vertexColors&&m.emissive.getHex()===0&&m.side===T.FrontSide&&m.metalness===.03&&m.roughness===.8?tinted:m
}
const fixed=new WeakSet<T.InstancedMesh>()
export function batch(g:Node){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),bins=new Map<string,T.Mesh[]>();
 g.traverse(o=>{if(o instanceof T.Mesh){
  const k=o.geometry.uuid+batchPaint(o.material).uuid;
  if(!bins.has(k))bins.set(k,[]);
  bins.get(k)!.push(o);
 }});
 g.clear();
 for(const ms of bins.values()){
   const m=new T.InstancedMesh(ms[0].geometry,batchPaint(ms[0].material as T.Material),ms.length);
   if(m.material===tinted)ms.forEach((v,i)=>m.setColorAt(i,(v.material as T.MeshStandardMaterial).color));
   m.name=ms[0].name||g.name;
   ms.forEach((v,i)=>m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,v.matrixWorld)));
   m.receiveShadow=true;fixed.add(m);g.add(m);
 }
}
// Keep the transforms and materials of distant scenery, but spend fewer
// triangles on rounded edges, small spheres and railings.
const coarse=new Map<T.BufferGeometry,T.BufferGeometry>([
 [soft,square],[ball,new T.SphereGeometry(1,6,4)],
 [pipe,new T.CylinderGeometry(1,1,1,6)],[loop,new T.TorusGeometry(1,.042,3,14)]
]);
// Weld vertices within a small fraction of a distant model's bounds. Reuse
// the original vertex buffers, so bringing a model closer only swaps indices.
function silhouette(g:T.BufferGeometry){
 const cached=coarse.get(g)
 if(cached)return cached
 const pos=g.attributes.position
 if(!pos||pos.count<400)return g
 g.computeBoundingBox()
 const {min,max}=g.boundingBox!,step=22/Math.max(max.x-min.x,max.y-min.y,max.z-min.z)
 const cells=new Map<number,number>(),remap=new Uint32Array(pos.count)
 for(let i=0;i<pos.count;i++){
   const k=Math.round((pos.getX(i)-min.x)*step)+32*Math.round((pos.getY(i)-min.y)*step)+1024*Math.round((pos.getZ(i)-min.z)*step)
   if(!cells.has(k))cells.set(k,i)
   remap[i]=cells.get(k)!
 }
 const faces=[],idx=g.index
 for(let i=0;i<(idx?.count??pos.count);i+=3){
   const a=remap[idx?idx.getX(i):i],b=remap[idx?idx.getX(i+1):i+1],c=remap[idx?idx.getX(i+2):i+2]
   if(a!==b&&a!==c&&b!==c)faces.push(a,b,c)
 }
 if(!faces.length)return g
 const low=new T.BufferGeometry()
 for(const key in g.attributes)low.setAttribute(key,g.attributes[key])
 low.setIndex(faces);coarse.set(g,low);return low
}
export function sceneryDetail(root:Node){
 const fine:T.Object3D[]=[]
 const groups:{mesh:T.InstancedMesh,full:number,far:number}[]=[]
 const meshes:{mesh:T.InstancedMesh,full:T.BufferGeometry,low:T.BufferGeometry}[]=[];
 root.traverse(mesh=>{
   if(!(mesh instanceof T.InstancedMesh)){
     if(mesh instanceof T.Mesh&&mesh.name==='Folio')fine.push(mesh)
     return
   }
   const original=mesh.geometry
   original.computeBoundingSphere()
   const radius=original.boundingSphere!.radius
   const matrix=new T.Matrix4()
   let size=0
   const major:number[]=[],minor:number[]=[]
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,matrix)
     const scale=radius*matrix.getMaxScaleOnAxis()
     size=Math.max(size,scale)
     if(scale<.53)minor.push(i);else major.push(i)
   }
   if(size<.74)fine.push(mesh)
   else if(fixed.has(mesh)&&mesh.count>40&&minor.length&&major.length){
     // Store the large pieces first once, then vary only the draw count.
     // Keep the full bounds, and move tint and transform as one record.
     mesh.computeBoundingSphere()
     const order=major.concat(minor)
     for(const attr of [mesh.instanceMatrix,mesh.instanceColor]){
       if(!attr)continue
       const old=attr.array.slice(),n=attr.itemSize
       for(let j=0;j<order.length;j++){
         const k=order[j]*n
         attr.array.set(old.subarray(k,k+n),j*n)
       }
     }
     groups.push({mesh,full:mesh.count,far:major.length})
   }
   const low=silhouette(original)
   if(low!==original)meshes.push({mesh,full:mesh.geometry,low});
 });
 let detailed=true;
 return (near:boolean)=>{
   if(near===detailed)return;
   detailed=near;
   for(const mesh of fine)mesh.visible=near;
   for(const {mesh,full,far} of groups)mesh.count=near?full:far;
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
