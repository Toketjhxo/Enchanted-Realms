import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {puzzle,openings,fixed,type Board} from './lava'
export const boardZ=-8
export const boardSize=4.5
export type Display={
 board:Board,host:HTMLElement|null,marked:number,blocked:number,hover:number,
 path:number[],fill:number,side:number
}
export function displayFor(board:Board):Display{
 return {board,host:null,marked:-1,blocked:-1,hover:-1,path:[],fill:0,side:-1}
}
const unit=new T.Vector3(),yAxis=new T.Vector3(0,1,0)
export function flowBoard(land:T.Object3D){
 const root=new T.Group()
 land.add(root);root.position.set(0,.81,boardZ)
 const camera=new T.OrthographicCamera(-4,4,4,-4,3.55,9)
 camera.position.set(0,5.72,boardZ+.74)
 camera.lookAt(0,.96,boardZ)
 const standard=new T.MeshStandardMaterial({roughness:.65,metalness:.18})
 const hot=new T.MeshBasicMaterial({toneMapped:false})
 function pool(geometry:T.BufferGeometry,material:T.Material,max:number){
   const mesh=new T.InstancedMesh(geometry,material,max)
   mesh.frustumCulled=false;mesh.count=0;root.add(mesh)
   return mesh
 }
 const slab=pool(new RoundedBoxGeometry(1,1,1,2,.095),standard,64)
 const trim=pool(new RoundedBoxGeometry(1,1,1,1,.08),hot,64)
 const bars=pool(new T.BoxGeometry(),hot,1200)
 const dots=pool(new T.CylinderGeometry(1,1,1,20),hot,280)
 const meshes=[slab,trim,bars,dots]
 const matrix=new T.Matrix4(),local=new T.Matrix4(),q=new T.Quaternion(),vec=new T.Vector3(),color=new T.Color()
 function add(m:T.InstancedMesh,c:string,x:number,y:number,z:number,w:number,h:number,d:number,angle=0){
   local.makeRotationY(angle).scale(vec.set(w,h,d)).setPosition(x,y,z)
   m.setMatrixAt(m.count,local.premultiply(matrix));m.setColorAt(m.count++,color.set(c))
 }
 const idle=displayFor(puzzle(0))
 let last:Board|undefined,angles:number[]=[],signature=''
 function draw(v:Display,dt:number){
   const b=v.board,n=b.n,size=boardSize/n
   if(last!==b){angles=b.tiles.map(t=>t.rotation);last=b;signature=''}
   const stamp=[v.marked,v.hover,v.blocked,v.path.join(),v.fill,v.side,b.tiles.map(t=>t.rotation).join('')].join('/')
   if(stamp===signature)return
   signature=stamp
   for(const m of meshes)m.count=0
   for(const t of b.tiles){
     const i=t.index,x=i%n,z=Math.floor(i/n)
     const delta=(t.rotation-angles[i]+4)%4
     if(delta>.001){
       angles[i]=delta<=dt*6.4||delta>3.9?t.rotation:(angles[i]+dt*6.4)%4
       signature=''
     }
     const angle=angles[i]*Math.PI/2
     const scale=size/(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)))
     matrix.compose(vec.set((x-(n-1)/2)*size,0,(z-(n-1)/2)*size),
       q.setFromAxisAngle(yAxis,-angle),unit.set(scale,size,scale))
     const source=i===b.source,goal=i===b.goal,sel=i===v.marked,fail=i===v.blocked
     const edge=fail?'#ff3e37':sel?'#fff272':i===v.hover?'#fff4d0':source?'#ff9448':goal?'#ffdf87':'#855449'
     add(trim,edge,0,.065,0,.986,.103,.986)
     add(slab,source?'#ab3823':goal?'#a16a38':'#4b3540',0,.112,0,.943,.146,.943)
     const base=openings(t,(4-t.rotation)%4)
     const index=v.path.indexOf(i),step=index<0?-2:v.fill-index
     const dot=(radius:number,y:number,c:string)=>add(dots,c,0,y,0,radius,.012,radius)
     dot(.191,.194,'#261521')
     for(let k=0;k<4;k++){
       if(!(base&(1<<k)))continue
       const a=k*Math.PI/2,d=(k+t.rotation)%4
       const branch=(start:number,end:number,w:number,y:number,c:string)=>{
         if(end<=start)return
         const mid=(end+start)*.5
         add(bars,c,Math.sin(a)*mid,y,-Math.cos(a)*mid,w,.011,end-start,-a)
       }
       branch(0,.5,.38,.195,'#261521')
       branch(0,.5,.235,.205,'#e06138')
       branch(0,.5,.129,.211,'#9b311f')
       const diff=[-n,1,n,-1][d]
       const from=index>0&&v.path[index-1]===i+diff
       const to=index>=0&&(v.path[index+1]===i+diff||index===v.path.length-1&&v.side===d)
       if(from||to){
         const len=T.MathUtils.clamp((from?step+.5:step),0,.5)
         for(const [w,y,c] of [[.27,.221,'#ff912a'],[.139,.231,'#fff380']] as const)
           branch(from?.5-len:0,from?.5:len,w,y,c)
       }
       if(fail&&d===v.side)branch(.391,.49,.59,.25,'#fff4ce')
     }
     dot(.117,.215,'#ac3925')
     if(step>=0)dot(.137,.238,'#fff380')
     if(fixed(b,i)){
       dot(.312,.25,'#502030');dot(.26,.266,source?'#ffae43':'#fff4be')
       dot(.19,.28,goal&&step>=0?'#ff7925':'#69202a')
       if(source)dot(.128,.29,'#fff1a5')
       for(const sign of [-1,1])add(bars,'#fffbea',source?.336:-.339,.29,sign*.074,.198,.018,.065,sign*.78)
     }
   }
   for(const mesh of meshes){
     mesh.instanceMatrix.needsUpdate=true
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
 }
 function update(view:Display|undefined,dt:number){
   const v=view??idle
   draw(v,dt)
   if(!v.host)return
   const rect=v.host.getBoundingClientRect()
   if(!rect.width)return
   const u=boardSize/rect.width,cx=rect.x+rect.width/2,cy=rect.y+rect.height/2
   camera.left=-cx*u;camera.right=(innerWidth-cx)*u
   camera.top=cy*u;camera.bottom=(cy-innerHeight)*u;camera.updateProjectionMatrix()
   return camera
 }
 return update
}
