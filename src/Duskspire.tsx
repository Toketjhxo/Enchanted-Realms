import * as T from 'three'
import {useEffect,useRef,useState} from 'react'
import {hall,mazeRoom} from './duskArt'
import {cleo} from './cleo'
import {advance,adjacent,cell,cellSize,center,distances,dx,dz,free,generateMaze,type Pos,type Maze} from './labyrinth'
import type {Save} from './data'
import type {ValleyAudio} from './audio'
import './dusk.css'

type Render=(renderer:T.WebGLRenderer,dt:number)=>void
type Props={save:Save,audio:ValleyAudio,store:()=>void,exit:(leave:boolean)=>void,overlay:(r?:Render)=>void}
type Phase='hall'|'talk'|'maze'|'won'|'choice'|'pause'
const timeText=(s:number)=>Math.floor(s/60)+'∶'+String(Math.floor(s%60)).padStart(2,'0')
const distance=(a:Pos,b:Pos)=>Math.hypot(a.x-b.x,a.z-b.z)
const pages=[
 'Welcome to Duskspire! I’m Cleo. There’s one way out of each labyrinth. Look for a glowing passage. The walls stay still until the next level.',
 'Use WASD or the arrow keys to walk. Hold Shift to run or Ctrl to sneak. Hold the period key to see where you’ve been. You can look around while the map is open.',
 'Press R to restart this same maze or Esc to take a break. There’s no time limit. Go through the passage behind me when you’re ready. I’ll walk with you!'
]
// The chart receives visited cells and recorded steps only. It never uses the goal.
function chart(canvas:HTMLCanvasElement,m:Maze,visited:Map<number,number>,trail:Pos[],p:Pos){
 const c=canvas.getContext('2d')!,w=canvas.width,unit=(w-36)/m.size,tier=Math.floor(m.level/10)
 const x=(v:number)=>18+unit*(.5+v/cellSize),y=(v:number)=>w-18-unit*(.5-v/cellSize)
 c.fillStyle='#07060b';c.fillRect(0,0,w,w)
 c.strokeStyle='#fffcde';c.lineWidth=3;c.strokeRect(18,18,w-36,w-36)
 const breadth=unit*(.31+.35*(1-Math.exp(-tier*.36)))
 c.lineCap=c.lineJoin='round'
 c.shadowColor='#edeaff';c.shadowBlur=6;c.strokeStyle='white';c.lineWidth=breadth
 c.beginPath()
 for(const [i,mask] of visited){
   const q=center(m,i),a=x(q.x),b=y(q.z)
   c.moveTo(a,b);c.lineTo(a+.01,b)
   for(let d=0;d<4;d++)if(mask&1<<d){c.moveTo(a,b);c.lineTo(a+unit*dx[d]*.52,b+unit*dz[d]*.52)}
 }
 c.stroke();c.shadowBlur=0
 if(tier){
   c.lineWidth=Math.max(.65,unit*.016);c.strokeStyle='#e6e2fc'
   for(const [i,mask] of visited){
     const q=center(m,i)
     for(let d=0;d<4;d++){
       if(m.links[i]&1<<d)continue
       c.save();c.translate(x(q.x),y(q.z));c.rotate(d*Math.PI/2)
       const length=.28+.64*(1-Math.exp(-tier*.43))
       c.beginPath();c.moveTo(-unit*length/2,-unit*.458);c.lineTo(unit*length/2,-unit*.458);c.stroke()
       c.fillStyle='#fff'
       if(tier>=2)for(const side of [-1,1])c.fillRect(side*unit*length/2,-unit*.475,unit*.035,unit*.035)
       if(tier>=3)c.fillRect(-unit*.022,-unit*.481,unit*.044,unit*.044)
       if(tier>=4&&mask)c.fillRect(-unit*length*.4,-unit*.411,unit*length*.8,unit*.009)
       if(tier>=5){
         const joints=Math.min(tier-3,Math.floor(unit/3))
         for(let k=1;k<joints;k++)c.fillRect(unit*length*.8*(k/joints-.5),-unit*.46,.84,unit*.05)
       }
       c.restore()
     }
   }
 }
 c.strokeStyle='#e9b54b99';c.lineWidth=Math.max(2,unit*.047);c.beginPath()
 for(let i=0;i<trail.length;i++){
   const q=trail[i]
   if(!i||distance(trail[i-1],q)>.8)c.moveTo(x(q.x),y(q.z))
   else c.lineTo(x(q.x),y(q.z))
 }
 c.lineTo(x(p.x),y(p.z));c.stroke()
 c.shadowBlur=13;c.shadowColor='#ffad12';c.fillStyle='#ffbd24'
 c.beginPath();c.arc(x(p.x),y(p.z),Math.max(4,unit*.093),0,2*Math.PI);c.fill()
}
export function Duskspire({save,audio,store,exit,overlay}:Props){
 const [pausedMaze,setPausedMaze]=useState(false)
 const [phase,setPhase]=useState<Phase>('hall'),[page,setPage]=useState(0),[prompt,setPrompt]=useState('')
 const [level,setLevel]=useState(save.dusk.times.length+1),[map,setMap]=useState(false)
 const timer=useRef<HTMLSpanElement>(null),paper=useRef<HTMLCanvasElement>(null),edge=useRef<HTMLDivElement>(null)
 const handle=useRef((action:string)=>{})
 useEffect(()=>{
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(69,1,.045,48)
   scene.background=new T.Color('#694f86');const fog=scene.fog=new T.Fog('#947ba9',9,19)
   const atrium=new T.Group(),rooms=new T.Group()
   scene.add(atrium,rooms,new T.HemisphereLight('#fff0fc','#ffcccb',1.72))
   const sun=new T.DirectionalLight('#ffdfaa',1.47);sun.position.set(-4,7,3)
   const light=new T.PointLight('#ffd699',8,7)
   scene.add(sun,light)
   const hallUpdate=hall(atrium),drawMaze=mazeRoom(rooms),friend=cleo(scene)
   const keys=new Set<string>(),p={x:0,z:5.74},npc={x:0,z:-12.85}
   const trail:Pos[]=[],visited=new Map<number,number>(),queue:Pos[]=[]
   let maze:Maze,mode:Phase='hall',previous:Phase='hall',talked=false,conversation=0,held=false
   let yaw=0,pitch=.076,elapsed=0,stamp=performance.now(),bump=0,steps=0,contact=false,winTime=0
   let action='',reaction=0,walked=0,index=0,hint='',active=true
   const canvas=document.querySelector('canvas')!
   function lock(){if(!document.pointerLockElement)canvas.requestPointerLock()?.catch(()=>{})}
   function change(next:Phase){
     mode=next;setPhase(next);keys.clear();held=false;setMap(false);stamp=performance.now()
     if(next==='choice'||next==='pause'||next==='talk')document.exitPointerLock?.()
   }
   function placePlayer(z:number){
     p.x=0;p.z=z;yaw=0;pitch=.076;steps=bump=0;contact=false;queue.length=0;walked=0
   }
   function retrace(){
     // On restart Cleo walks back through the open corridors.
     const dist=distances(maze)
     let i=cell(maze,npc),from=npc
     while(true){
       const point=center(maze,i)
       queue.push(point);walked+=distance(point,from);from=point
       if(i===0)break
       for(let d=0;d<4;d++){
         const j=adjacent(maze.size,i,d)
         if(maze.links[i]&1<<d&&dist[j]<dist[i]){i=j;break}
       }
     }
   }
   function start(restart=false){
     if(!restart){
       maze=generateMaze(save.dusk.times.length+1,save.dusk.seed)
       visited.clear();trail.length=0;setLevel(maze.level)
     }
     placePlayer(0);index=0;elapsed=0;reaction=0
     if(restart)retrace()
     else {npc.x=.46;npc.z=1.16}
     visited.set(0,visited.get(0)??0)
     trail.push({...p});change('maze');audio.mazeLevel=maze.level;audio.mazeEffect('pass')
   }
   function speak(){
     if(mode==='hall'&&distance(npc,p)<2.78&&p.z<-9.25){
       conversation=0;setPage(0);change('talk')
     }else if(mode==='talk'){
       if(++conversation<pages.length)setPage(conversation)
       else {
         if(!talked){
           // Step aside so the explorer can pass through the opening.
           queue.push({x:.99,z:npc.z},{...p});walked=.99+distance(queue[0],p)
         }
         talked=true;change('hall');lock()
       }
     }
   }
   function leave(done:boolean){
     if(!active)return
     active=false;audio.mazeLevel=0;audio.ambient(.25,0,'');overlay();exit(done)
   }
   function pause(){
     if(mode==='maze'||mode==='hall'){previous=mode;setPausedMaze(mode==='maze');change('pause')}
   }
   handle.current=cmd=>{
     if(cmd==='talk')speak()
     if(cmd==='resume'){change(previous);lock()}
     if(cmd==='next'){start();lock()}
     if(cmd==='leave')leave(mode==='choice')
     if(cmd==='restart'){start(true);lock()}
   }
   function showMap(on:boolean){
     held=on;setMap(on)
     if(on&&paper.current)chart(paper.current,maze,visited,trail,p)
   }
   function down(e:KeyboardEvent){
     if(e.code==='Escape'){pause();return}
     if(e.code==='KeyE'&&!e.repeat){
       if(mode==='hall'&&p.z>5.1)leave(false)
       else speak()
       return
     }
     if(mode!=='hall'&&mode!=='maze')return
     if(e.code.startsWith('Arrow')||e.ctrlKey||e.code.startsWith('Control'))e.preventDefault()
     if(mode==='maze'&&e.code==='Period'){if(!e.repeat)showMap(true);return}
     if(mode==='maze'&&e.code==='KeyR'&&!e.repeat&&!held&&!e.ctrlKey&&!e.metaKey){start(true);return}
     keys.add(e.code)
   }
   function up(e:KeyboardEvent){keys.delete(e.code);if(e.code==='Period')showMap(false)}
   function look(e:MouseEvent){
     if(mode!=='hall'&&mode!=='maze')return
     const f=.000035*save.settings.sensitivity
     yaw-=e.movementX*f;pitch=T.MathUtils.clamp(pitch+e.movementY*f,-1.34,1.34)
   }
   function click(){if(mode==='maze'||mode==='hall')lock()}
   function lost(){if(!document.pointerLockElement)pause()}
   window.addEventListener('keydown',down);window.addEventListener('keyup',up)
   window.addEventListener('blur',pause);document.addEventListener('mousemove',look)
   document.addEventListener('pointerlockchange',lost);canvas.addEventListener('click',click)
   function allowed(x:number,z:number){
     if(mode==='maze')return free(maze,x,z)
     if(!talked&&Math.hypot(x-npc.x,z-npc.z)<.66)return false
     return Math.hypot(x,z)<5.48||Math.abs(x)<1.17&&z> -10.86&&z<6.57||
       Math.hypot(x,z+13)<2.97||Math.abs(x)<1.24&&z< -13&&z>(talked?-16.6:-16)
   }
   function discover(){
     const next=cell(maze,p)
     if(next===index)return
     const d=[maze.size,1,-maze.size,-1].indexOf(next-index)
     const fresh=!visited.has(next)
     visited.set(index,(visited.get(index)??0)|1<<d)
     visited.set(next,(visited.get(next)??0)|1<<(d^2))
     index=next
     const m=maze.links[index],dead=(m&(m-1))===0
     if(fresh||dead){
       action=dead?'shrug':'clap';reaction=dead?1.14:.84
     }
   }
   function follow(dt:number){
     const last=queue.at(-1)??npc
     const delta=distance(p,last)
     if(delta>.077){queue.push({...p});walked+=delta}
     let step=Math.min(Math.max(0,walked-1.94),dt*(walked>3?9.8:5.56))
     if(reaction>0&&action==='shrug')step=0
     const walking=step>.001
     while(queue.length&&step>.00001){
       const target=queue[0],d=distance(npc,target)
       const amount=Math.min(step,d)
       npc.x+=(target.x-npc.x)*amount/(d||1);npc.z+=(target.z-npc.z)*amount/(d||1)
       walked-=amount;step-=amount
       if(amount===d)queue.shift()
     }
     return walking
   }
   function render(renderer:T.WebGLRenderer,dt:number){
     const now=performance.now(),delta=(now-stamp)/1000;stamp=now
     const inside=mode==='maze'||mode==='won'||mode==='choice'||mode==='pause'&&previous==='maze'
     let moving=false
     if(mode==='maze'){
       elapsed+=delta
       if(timer.current&&timer.current.textContent!==timeText(elapsed))timer.current.textContent=timeText(elapsed)
     }
     if((mode==='maze'||mode==='hall')&&!held){
       const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
       const right=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
       const gait=keys.has('ControlLeft')||keys.has('ControlRight')?'sneak':keys.has('ShiftLeft')||keys.has('ShiftRight')?'run':'walk'
       const stride=dt*({walk:4.15,run:7.45,sneak:1.75}[gait])/(Math.hypot(forward,right)||1)
       const before={...p}
       const hit=advance(p,stride*(right*Math.cos(yaw)-forward*Math.sin(yaw)),stride*(-forward*Math.cos(yaw)-right*Math.sin(yaw)),allowed)
       if(inside){
         discover()
         if(distance(trail.at(-1)!,p)>.104)trail.push({...p})
         steps+=distance(before,p)
         if(steps>.1+({walk:1.36,run:1.68,sneak:1.01}[gait])||hit&&!contact){
           const lengths=[0,1,2,3].map(d=>{
             let k=index,n=0
             while(n<6&&maze.links[k]&1<<d){k=adjacent(maze.size,k,d);n++}
             return n
           })
           const a=lengths[0]+lengths[2],b=lengths[1]+lengths[3]
           audio.mazeEffect(hit&&!contact?'bump':gait,Math.max(a,b),Math.min(a,b),.76*Math.sin(yaw+index))
           steps=0
         }
         if(hit&&!contact)bump=.21
         contact=hit
         if(index===maze.exit){
           const goal=center(maze,index)
           if((p.x-goal.x)*dx[maze.face]+(p.z-goal.z)*dz[maze.face]>.83){
             save.dusk.times.push(elapsed);store();change('won');winTime=0;audio.mazeEffect('pass')
           }
         }
       }else{
         const next=p.z>5.1?'E　Return outside':distance(p,npc)<2.78&&p.z<-9.25?'E　Talk to Cleo':talked&&p.z< -12?'Walk through the golden passage':''
         if(next!==hint){hint=next;setPrompt(next)}
         if(p.z< -16.17&&talked){start();return}
       }
       if(talked)moving=follow(dt)
     }
     if(mode==='won'){
       winTime+=dt
       moving=follow(dt)
       const a=Math.atan2(p.x-npc.x,p.z-npc.z)
       yaw+=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))*Math.min(1,dt*4.8)
       pitch=T.MathUtils.damp(pitch,.24,5,dt)
       if(winTime>3.1){placePlayer(0);index=0;change('choice')}
     }
     if(mode!=='pause')reaction-=dt
     friend.root.position.set(npc.x,inside?.014:.074,npc.z)
     fog.near=inside?9:17;fog.far=inside?19:36
     const toward=moving&&queue.length?queue[0]:p
     const turn=Math.atan2(toward.x-npc.x,toward.z-npc.z)-friend.root.rotation.y
     friend.root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9)
     friend.animate(mode==='pause'?0:dt,moving,mode==='won'?'proud':reaction>0?action:'',save.settings.motion)
     atrium.visible=!inside;rooms.visible=inside
     if(inside)drawMaze(maze,index);else hallUpdate(p.x,p.z,talked)
     if(inside&&mode==='maze')audio.ambient(.44+.08*Math.sin(now/3170),.22*Math.sin(now/3750),'')
     bump=Math.max(0,bump-dt)
     if(edge.current)edge.current.style.opacity=String(bump*3.2)
     camera.position.set(p.x,1.58+.027*Math.sin(bump*30),p.z)
     camera.rotation.set(-pitch,yaw,0,'YXZ')
     light.position.copy(camera.position);light.position.y=2.69
     if(camera.aspect!==innerWidth/innerHeight){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
     renderer.render(scene,camera)
     if(import.meta.env.DEV&&location.search==='?survey')canvas.dataset.dusk=JSON.stringify({mode,p,npc,index,yaw,elapsed,action,held})
   }
   overlay(render)
   return ()=>{
     overlay();audio.mazeLevel=0
     window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)
     window.removeEventListener('blur',pause);document.removeEventListener('mousemove',look)
     document.removeEventListener('pointerlockchange',lost);canvas.removeEventListener('click',click)
     scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
   }
 },[])
 return <div className="dusk">
   <div ref={edge} className="duskBump"/>
   {phase==='hall'&&prompt&&(prompt.startsWith('Walk')?<div className="duskPrompt">{prompt}</div>:<button className="duskPrompt" onClick={()=>prompt.includes('Cleo')?handle.current('talk'):prompt.includes('Return')&&handle.current('leave')}>{prompt}</button>)}
   {phase==='maze'&&<div className="duskTimer">Level {level}　<span ref={timer}>0∶00</span></div>}
   <canvas width={1024} height={1024} className={'duskMap '+(map?'open':'')} ref={paper}/>
   {phase==='talk'&&<section className="duskPaper"><h2>Cleo</h2><p>{pages[page]}</p><button onClick={()=>handle.current('talk')}>{page===2?'Let’s go':'Next'}　E</button></section>}
   {phase==='won'&&<div className="duskWin">CONGRATULATIONS</div>}
   {phase==='choice'&&<section className="duskPaper"><h2>Level {level} · {timeText(save.dusk.times.at(-1)!)}</h2><button onClick={()=>handle.current('next')}>CONTINUE</button><button onClick={()=>handle.current('leave')}>LEAVE ISLAND</button></section>}
   {phase==='pause'&&<section className="duskPaper"><h2>Duskspire</h2><button onClick={()=>handle.current('resume')}>Resume</button>{pausedMaze&&<button onClick={()=>handle.current('restart')}>Restart maze</button>}<button onClick={()=>handle.current('leave')}>Return outside</button></section>}
 </div>
}
