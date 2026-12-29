import {useEffect, useState} from 'react';
import {arrows,completed,newTide,slide} from './tide';
import {checkTideWin,tideTarget,tileCount,type Save} from './data';

const colors=['#f5fcff','#d6f1f8','#b4eadc','#8ed8cc','#f6e5ad','#ffcba9','#eda5a3','#e5b3dd','#cebdec','#b1c7f1','#ffd582'];
export function TideBoard({s,leave,refresh,fx,unlock,advance}:{advance:()=>void;unlock:()=>void;s:Save;leave:()=>void;refresh:()=>void;fx:(k:string)=>void}){
  const b=s.tide!;
  const [reset,confirm]=useState(false);
  const [moving,animate]=useState(false);
  const [level,celebrate]=useState(false);
  const won=level||completed(b);
  function turn(key:string){
    if(reset||won)return;
    const old=s.tide!;
    const next=slide(old,key);
    if(next===old)return;
    s.tide=next;
    s.tideBest=Math.max(next.score,s.tideBest);
    const cleared=checkTideWin(s);
    if(cleared){unlock();celebrate(true);}
    fx(cleared||completed(next)?'win':next.over?'miss':next.merged.length?'clear':'splash');
    animate(s.settings.motion);
    refresh();
  }
  useEffect(()=>{
    function handle(e:KeyboardEvent){
      if(!arrows.includes(e.key))return;
      e.preventDefault();
      if(!e.repeat)turn(e.key);
    }
    window.addEventListener('keydown',handle);
    return ()=>window.removeEventListener('keydown',handle);
  });
  useEffect(()=>{
    if(!moving)return;
    const timer=setTimeout(()=>animate(false),112);
    return ()=>clearTimeout(timer);
  },[moving,b]);
  const tile=(value:number,i:number,to=i)=>{
    const x=(to%4-i%4)*100,y=(Math.floor(to/4)-Math.floor(i/4))*100;
    return <div key={i} style={{left:(i%4)*25+'%',top:Math.floor(i/4)*25+'%',
      transform:'translate('+x+'%,'+y+'%)',animation:moving?'glide .11s ease-out':'none'}}>
      <b style={{background:colors[Math.min(10,Math.log2(value)-1)],fontSize:value>=10000?'1.35em':value>=1000?'1.6em':'2em',
        animation:!moving&&s.settings.motion&&(b.born===i||b.merged.includes(i))?'rise .16s ease-out':'none'}}>{value}</b>
    </div>;
  };
  return <>
    <div className="cap">WaterExpress　 /　 {s.tideWon?'Free play':'Level '+s.tideLevel+' · '+tideTarget(s.tideLevel)+' points'}</div>
    <h2>Tidal Twins</h2>
    <div className="tideStats"><span>Score <b>{b.score}</b></span><span>Best <b>{s.tideBest}</b></span><span>Moves <b>{b.turns}</b></span></div>
    <div className="iceGrid" role="img" aria-label={'Number puzzle. Rows: '+b.cells.join(' ')}>
      {b.cells.map((_,i)=><i key={i}/>)}
      <section key={b.turns+(moving?'a':'b')}>
        {moving?b.slides.map(a=>tile(a.value,a.from,a.to)):b.cells.map((value,i)=>value?tile(value,i):null)}
      </section>
      {(reset||won||b.over)&&!moving&&<article>
        <h2>{reset?'Start over?':level?'Level '+s.tideLevel+' complete!':won?'2048!':'No moves left'}</h2>
        <p>{reset?'This will clear the current board.':won?b.score+' points · '+(s.tideWon?'The moon bridge is open!':'Keep playing to finish this level.'):'Try a new pair of tiles.'}</p>
        {s.tideWon&&!reset&&<button className="primary" onClick={advance}>Level {s.tideLevel+1} · {tileCount(s.tideLevel+1)} tiles · {tideTarget(s.tideLevel+1)} points</button>}
        {won&&!b.over&&!reset&&<button onClick={()=>{if(completed(b))b.endless=true;celebrate(false);refresh()}}>Keep playing this board</button>}
        {(reset||b.over)&&<button className="primary" onClick={()=>{s.tide=newTide();celebrate(false);confirm(false);refresh()}}>New board</button>}
        <button onClick={reset?()=>confirm(false):leave}>{reset?'Cancel':'Back to the water'}</button>
      </article>}
    </div>
    <p>{s.tideWon?'Keep merging equal tiles to reach 2048 and beyond.':'Slide with the arrow keys. '+Math.max(0,tideTarget(s.tideLevel)-b.score)+' points to open the moon bridge.'}</p>
    <footer>
      {arrows.map((key,i)=><button aria-label={key} key={key} disabled={reset||won||b.over} onClick={()=>turn(key)}>{['←','↑','→','↓'][i]}</button>)}
      <button disabled={reset||won||b.over} onClick={()=>confirm(true)}>Restart</button>
      <button onClick={leave}>Save &amp; leave</button>
    </footer>
  </>;
}
