import {ranchGoal} from './ranch';
﻿import {useEffect,useState} from 'react';
import {islands,localToMoon,origin,region,storyLevel,type Save,type Point} from './data';
import type {Marker} from './wander';

type Props={s:Save,markers:Marker[],tracking:number,track:(id:number)=>void,close:()=>void};
const place=(p:Point)=>({left:50+p.x/3.6+'%',top:50+p.z/3.6+'%'});
const centers=islands.map(a=>localToMoon(a.i,origin));
export function MoonMap({s,markers,tracking,track,close}:Props){
  const [active,select]=useState(s.span||region(s));
  const [,tick]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>tick(t=>t+1),180);
    return ()=>clearInterval(timer);
  },[]);
  const player=localToMoon(region(s),s);
  // Offset tightly grouped pins, leaving a leader to the exact world position.
  const pins:Point[]=[player];
  for(const marker of markers){
    let p:Point=marker;
    for(let n=0;n<100&&pins.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<19);n++){
      const a=n*2.4,r=4*Math.sqrt(n+1);
      p={x:marker.x+r*Math.cos(a),z:marker.z+r*Math.sin(a)};
    }
    pins.push(p);
  }
  const details=[s.installed.length+'/25 parts fitted','Moon Blocks · Round '+(s.level+1),
    'Tidal Twins · Level '+s.tideLevel,'Petal Pop · Level '+(s.petals?.level??1),
    'Chapter '+storyLevel(s)+' · '+s.alphabet.length+'/26 letters',
    s.metMelodine?'Play Secret Symphony at the piano':'Track Melodine to meet her',ranchGoal(s)];
  return <>
    <div className="cap">{s.installed.length===25?'All bridges open':'Fit all 25 Moonweaver parts to open the bridges'}</div>
    <h2>Island map</h2>
    <div className="atlas">
      <div className="lunar realms">
        <svg viewBox="-180 -180 360 360" aria-hidden="true">
          {s.installed.length===25&&centers.map((p,i)=><line key={i} x2={p.x} y2={p.z} stroke={islands[i].color} strokeWidth="5"/>)}
          {islands.map(({i,radius,color})=><circle key={i} cx={centers[i].x} cy={centers[i].z} r={radius} fill={color} stroke={i===active?'#fff':'#ffffff65'} strokeWidth={i===active?3:1}/>)}
          {markers.map(p=><line key={p.id} x1={p.x} y1={p.z} x2={pins[p.id+1].x} y2={pins[p.id+1].z} stroke="#674675" strokeWidth="1.25"/>)}
        </svg>
        {islands.map(({i,name,radius})=><button key={i} className="isleName" style={{...place(centers[i]),width:radius/1.8+'%'}} onFocus={()=>select(i)} onMouseEnter={()=>select(i)} onClick={()=>select(i)}>{name}</button>)}
        {markers.map(p=><button key={p.id} title={'Track '+p.name} aria-label={'Track '+p.name} className="friendPin" style={{...place(pins[p.id+1]),background:islands[p.id].color}} onClick={()=>track(p.id)}>{p.id===5?'♫':p.name[0]}</button>)}
        <span className="mapPlayer" style={{...place(player),rotate:-(s.yaw+islands[region(s)].yaw)+'rad'}}/>
      </div>
      <section>
        <h3>{islands[active].name}</h3>
        <p>{details[active]??'Explore freely'}</p>
        <div className="cap">Follow the golden trail</div>
        {markers.map(p=><button key={p.id} className="friendRow" onClick={()=>track(tracking===p.id?-1:p.id)}>
          <b>{tracking===p.id?'Stop '+p.name:p.name}</b>
          <span>{islands[p.span||p.area].name}{p.span?' bridge':''}</span>
        </button>)}
        <p>Select a friend to follow them. Press E nearby to talk.</p>
      </section>
    </div>
    <button onClick={close}>Close map</button>
  </>;
}
