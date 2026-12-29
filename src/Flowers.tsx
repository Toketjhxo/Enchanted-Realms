import {useEffect,useRef,useState} from 'react';
import {bloomLevel,bloomOpen,buildArch,springReady,supplies,transfer,type Save} from './data';
import {aim,centre,colors,garden,launch,patience,shoot} from './petals';

export function Stock({s,table}:{s:Save;table:boolean}){
  const built=supplies(table?s.bench:s.arch,table),bag=supplies(table?s.benchBag:s.wreath,table);
  return <section className="waterProgress">{built.map(({name,count,max},i)=>
    <div key={name}><b>{name==='Daisy'?'Daisies':name==='Machine part'?'Machine parts':name==='Screw'?'Screws':name} · {count}/{max}</b>
      <span>{bag[i].count} held</span><progress value={count} max={max}/></div>)}</section>
}
type Props={s:Save;change:(page?:string)=>void;rebuild:()=>void;fx:(key:string)=>void};
export function FlowerPanel({s,change,rebuild,fx,table}:{table:boolean}&Props){
  const ready=table?s.bench.length===30:s.meadow?!!s.petals?.won:bloomOpen(s);
  const title=table?'Flower table':s.meadow?'Moon bridge':'Daisyvale';
  return <>
    <div className="cap">{title}</div>
    <h2>{ready?table?'Ready to play':'Bridge open':table?'Build the table':s.meadow||!springReady(s)?'Bridge locked':'Build the flower bridge'}</h2>
    {!springReady(s)?<p>Complete level 1 in WaterExpress and return to the moon to find the building supplies.</p>:
    !ready&&(!s.meadow||table)?<>
      <p>{table?'Gather daisies, wood and screws on the little stands in the field.':'Collect daisies and machine parts on the moon. Bring them here in batches of ten.'}</p>
      <Stock s={s} table={table}/>
      {!!(table?s.benchBag:s.wreath).length&&<button className="primary" onClick={()=>{
        if(table)transfer(s);else buildArch(s);
        rebuild();fx('build');change(table?'bench':'flowerGate');
      }}>{table?'Fit all pieces':'Deliver supplies'}</button>}
    </>:table?<p>Match three or more daisies of one colour. Clear the flower canopy before it reaches the dotted line.</p>:
    s.meadow?<p>{ready?'The path home is open. Your table will stay built.':'Build the central table and clear Petal Pop to return to the moon.'}</p>:
    <p>Level {bloomLevel(s)} · {s.bench.length<30?'Build the table in the meadow and play Petal Pop.':'Clear the canopy in Petal Pop.'}</p>}
    {ready&&!table&&<p>Walk across the bridge to continue.</p>}
    {ready&&table&&<button className="primary" onClick={()=>{
      if(table){
        if(!s.petals||s.petals.won)s.petals=garden(bloomLevel(s));
        change('petals');
      }
    }}>{s.petals?.won?'Play level '+bloomLevel(s):s.petals?.shots?'Resume Petal Pop':'Play Petal Pop'}</button>}
    <button onClick={()=>change()}>Back</button>
  </>;
}

function Daisy({x,y,c,r=17}:{x:number;y:number;c:number;r?:number}){
  return <g transform={`translate(${x} ${y}) scale(${r/17})`}>
    <circle r="17" fill="#fffffa" stroke="#674a681f"/>
    <path d="M-14 8Q0 24 14 8" stroke="#84678e36" fill="none" strokeWidth="2"/>
    <g fill={colors[c]}>{[0,60,120,180,240,300].map(a=>
      <ellipse key={a} cy="-9.2" rx="5.6" ry="7.5" transform={'rotate('+a+')'}/>)}</g>
    <circle fill="#fff3ba" stroke="#87503245" r="6.3"/><circle fill="#bb7541" r="3.1"/>
    <ellipse cx="-8" cy="-10" rx="4" ry="1.7" fill="#fff" opacity=".48" transform="rotate(-32 -8 -10)"/>
  </g>;
}
type Result=ReturnType<typeof shoot>;
export function PetalPop({s,change,fx,refresh,unlock}:{s:Save;change:(page?:string)=>void;fx:Props['fx'];refresh:()=>void;unlock:()=>void}){
  const g=s.petals!;
  const [angle,point]=useState(0);
  const [flight,fly]=useState<Result|null>(null);
  const [pop,burst]=useState<Result|null>(null);
  const busy=useRef(false);
  const ended=g.won||g.lost;
  const trace=flight??aim(g,angle);
  const path='M'+trace.path.map(p=>p.x+' '+p.y).join(' L');
  function fire(a:number){
    if(ended||busy.current)return;
    busy.current=true;
    const result=shoot(g,a);
    fx('launch');fly(result);
  }
  useEffect(()=>{
    if(!flight)return;
    const timer=setTimeout(()=>{
      s.petals=flight.game;
      if(flight.game.won)unlock();
      fx(flight.game.won?'win':flight.game.lost?'miss':flight.removed.length?'pop':'lock');
      burst(flight);fly(null);busy.current=false;refresh();
    },s.settings.motion?330:15);
    return ()=>clearTimeout(timer);
  },[flight]);
  function swap(){
    if(!ended&&!busy.current){s.petals={...g,current:g.next,next:g.current};fx('pick');refresh()}
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.code==='Escape'&&!busy.current)change();
      if(ended||busy.current)return;
      if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
        e.preventDefault();point(a=>Math.max(-1.22,Math.min(1.22,a+(e.code==='ArrowLeft'?-.035:.035))));
      }
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)fire(angle)}
      if(e.code==='KeyC'&&!e.repeat)swap();
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  const direction=(e:React.MouseEvent<SVGSVGElement>)=>{
    const rect=e.currentTarget.getBoundingClientRect();
    const x=(e.clientX-rect.left)*360/rect.width,y=(e.clientY-rect.top)*520/rect.height;
    return Math.max(-1.22,Math.min(1.22,Math.atan2(x-launch.x,Math.max(1,launch.y-y))));
  };
  function reset(level:number){s.petals=garden(level);burst(null);point(0);unlock();refresh()}
  const ghost=aim(g,angle).flower;
  return <div className="petalLayout">
    <div className="petalBoard">
      <svg viewBox="0 0 360 520" aria-label="Flower shooter" onMouseMove={e=>point(direction(e))} onClick={e=>fire(direction(e))}>
        <path d="M0 420H360" stroke="#b97680" strokeWidth="2" strokeDasharray="5 6"/>
        {g.flowers.map(b=><Daisy key={b.row*10+b.col} {...centre(b,g.offset)} c={b.color}/>)}
        {!ended&&!flight&&<>
          <path d={path} stroke="#6b7095" strokeWidth="2.4" strokeDasharray="3 7" fill="none"/>
          {ghost&&<g opacity=".45"><Daisy {...centre(ghost,g.offset)} c={g.current}/></g>}
        </>}
        {flight&&<g><animateMotion dur=".32s" path={path} fill="freeze"/><Daisy x={0} y={0} c={g.current}/></g>}
        {pop&&s.settings.motion&&<g key={g.shots}>{pop.removed.map((b,i)=>
          <g key={i} className="fallPetal"><Daisy {...centre(b,g.offset)} c={b.color}/></g>)}</g>}
        <path d="M132 520Q180 422 228 520" fill="#8bbba2"/>
        <circle {...{cx:launch.x,cy:launch.y}} r="29" fill="#fff4cc" stroke="#bf955f" strokeWidth="3"/>
        {!flight&&<Daisy {...launch} c={g.current} r={23}/>}
      </svg>
      {ended&&<article><h2>{g.won?'Meadow cleared!':'Canopy too low'}</h2>
        <p>{g.score} points · {g.shots} shots</p>
        {g.won&&<p>The moon bridge is open.{g.level===1&&<><br/>STORYBOOK bridge unlocked!</>}</p>}
        <button className="primary" onClick={()=>reset(g.level+Number(g.won))}>{g.won?'Play level '+(g.level+1):'Try again'}</button>
        <button onClick={()=>change()}>{g.won?'Walk to the moon bridge':'Back to the meadow'}</button></article>}
    </div>
    <section>
      <div className="cap">Daisyvale · Level {g.level}</div>
      <h2>Petal Pop</h2>
      <strong>{g.score} points</strong>
      <p>Aim and click to shoot. Match 3 or more daisies of one colour. Bounce shots off the sides.</p>
      <p>Clear every flower before the canopy reaches the line.</p>
      <div className="petalCounter">{patience(g.level)-g.misses===1?'1 miss':(patience(g.level)-g.misses)+' misses'} until a new row</div>
      <button disabled={ended||!!flight} onClick={swap} className="swap"><svg width="39" height="39"><Daisy x={19} y={19} c={g.next}/></svg>Swap next · C</button>
      <small>← → Aim　 Space Shoot</small>
      {!ended&&<button onClick={()=>change()} disabled={!!flight}>Save &amp; leave</button>}
    </section>
  </div>;
}
