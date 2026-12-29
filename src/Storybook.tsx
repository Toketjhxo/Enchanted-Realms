import {useMemo,useRef,useState} from 'react';
import {bookOpen,storyLevel,type Save} from './data';
import {alphabet,complete,generate,lastLevel,line,selectWord} from './words';

type Props={s:Save;change:(m?:string)=>void;fx:(key:string)=>void;rebuild:()=>void;refresh:()=>void};
export function Letters({s}:{s:Save}){
  return <div className="alphabet">{[...alphabet].map((c,i)=><b key={i} className={s.alphabet.includes(i)?'bound':''}>{c}</b>)}</div>;
}

export function Chapter({s,change,fx,rebuild,desk}:Props&{desk:boolean}){
  const level=storyLevel(s),ready=s.alphabet.length===26;
  const done=s.search&&complete(s.search)&&s.search.level===lastLevel;
  const resume=s.search&&!complete(s.search);
  const title=desk?'The great book':s.library?'Moon bridge':'STORYBOOK';
  return <>
    <div className="cap">{title}</div>
    <h2>{!bookOpen(s)?'Bridge locked':!s.library?'Bridge unlocked':!desk?'Return to the moon':ready?'Word search':'Bind the alphabet'}</h2>
    {!bookOpen(s)?<p>Finish Petal Pop level 1, the bubble shooter in Daisyvale, to unlock this bridge.</p>:<>
      {!desk&&s.library?<p>Your letters and puzzle progress will be saved.</p>:
        !ready?<><p>Find all 26 glowing letters in the library. Press E to add each one to your book. Return to the lectern in the centre to play.</p>
        <Letters s={s}/><p>{s.alphabet.length} / 26 letters bound</p></>:
        <p>{done?'All ten chapters are complete.':('Chapter '+level+' · '+(resume?s.search!.found.length+' of ':'')+level*10+' words')}</p>}
      {desk?ready&&<button className="primary" onClick={()=>{
        if(!s.search||complete(s.search))s.search=generate(level);
        fx('pick');change('search');
      }}>{done?'Replay chapter 10':resume?'Resume word search':'Start chapter '+level}</button>:
        <p>Walk across the bridge to continue.</p>}
    </>}
    <button onClick={()=>change()}>Back</button>
  </>;
}

function stroke(a:number,b:number,n:number){
  return {x1:a%n+.5,y1:Math.floor(a/n)+.5,x2:b%n+.5,y2:Math.floor(b/n)+.5};
}
const ink=['#f1aac4','#a2d8be','#b3c9f0','#e8c271','#bfa9ec'];
export function WordSearch({s,change,fx,rebuild,refresh}:Props){
  const g=s.search!,n=g.width,done=complete(g);
  const [start,setStart]=useState(-1),[end,setEnd]=useState(-1),[hint,setHint]=useState(-1);
  const [message,tell]=useState('');
  const drag=useRef(-1);
  const [remaining,filter]=useState(false);
  const letters=useMemo(()=>[...g.cells].map((c,i)=><span key={i} role="gridcell" data-index={i} tabIndex={i===0?0:-1}
    className={i===hint?'hinted':i===start?'anchor':''}>{c}</span>),[g.cells,hint,start]);
  const grid=useRef<HTMLDivElement>(null);
  const index=(e:React.PointerEvent)=>{
    const rect=grid.current!.getBoundingClientRect();
    const x=Math.floor(n*(e.clientX-rect.left)/rect.width),y=Math.floor(n*(e.clientY-rect.top)/rect.height);
    return x<0||y<0||x>=n||y>=n?-1:x+y*n;
  };
  function reset(){
    drag.current=-1;setStart(-1);setEnd(-1);setHint(-1);tell('');
  }
  function finish(a:number,b:number){
    reset();
    if(selectWord(g,a,b)){
      tell(g.found.at(-1)+' found!');fx(complete(g)?'win':'clear');refresh();
    }else{tell('Try another straight line.');fx('miss')}
  }
  function choose(i:number){
    if(done||i<0)return;
    if(start===i)reset();
    else if(start<0){setStart(i);setEnd(i);tell('Select the last letter.')}
    else finish(start,i);
  }
  function down(e:React.PointerEvent<HTMLDivElement>){
    const i=index(e);
    if(i<0||done||e.button!==0)return;
    if(start===i){reset();return}
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current=i;
    if(start<0)setStart(i);
    setEnd(i);tell('');
  }
  function up(e:React.PointerEvent<HTMLDivElement>){
    if(drag.current<0)return;
    const i=index(e),a=drag.current;drag.current=-1;
    if(i<0)reset();
    else if(i!==a)finish(a,i);
    else if(start!==i)choose(i);
    else tell('Select the last letter.');
  }
  return <div className="searchLayout">
    <div ref={grid} role="grid" aria-label="Word search" className="lettersGrid"
      style={{gridTemplateColumns:'repeat('+n+',1fr)',fontSize:'min('+54/n+'vh,'+36/n+'vw,1.65rem)'}}
      onPointerDown={down} onPointerUp={up} onPointerCancel={reset}
      onPointerMove={e=>{if(start>=0)setEnd(index(e))}}
      onKeyDown={e=>{
        const i=Number((e.target as HTMLElement).dataset.index);
        const step=({ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1} as Record<string,number>)[e.key];
        if(step){e.preventDefault();const j=(i+step+n*n)%(n*n);
          (grid.current!.children[j+1] as HTMLElement).focus();if(start>=0)setEnd(j)}
        if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}
      }}>
      <svg viewBox={'0 0 '+n+' '+n} aria-hidden="true" strokeLinecap="round" strokeWidth=".84">
        {g.entries.filter(e=>g.found.includes(e.word)).map(e=><line key={e.word} {...stroke(e.start,e.end,n)}
          stroke={ink[g.found.indexOf(e.word)%ink.length]} opacity=".69"/>)}
        {start>=0&&end>=0&&<line {...stroke(start,end,n)} stroke={line(start,end,n).length?'#a1ccc9':'#f3b4a1'} opacity=".7"/>}
      </svg>
      {letters}
    </div>
    <section>
      <div className="cap">STORYBOOK · Chapter {g.level}</div>
      <h2>{done?g.level===lastLevel?'Book complete!':'Chapter complete!':'Word search'}</h2>
      <strong>{g.found.length} / {g.entries.length} words</strong>
      <progress value={g.found.length} max={g.entries.length}/>
      {!done&&<><p>Drag across a word or click its first and last letters. Click a word for a hint.</p>
        {g.level>1&&<label className="filterWords"><input type="checkbox" checked={remaining} onChange={e=>filter(e.target.checked)}/> Only show missing words ({g.entries.length-g.found.length})</label>}
        <div className="wordList">{g.entries.filter(e=>!remaining||!g.found.includes(e.word)).map(e=><button key={e.word} disabled={g.found.includes(e.word)}
          onClick={()=>{reset();setHint(e.start);tell('Find '+e.word+' from the gold square.')}}>{e.word}</button>)}</div>
        <small aria-live="polite">{message||'Your progress saves automatically.'}</small></>}
      {done&&<button className="primary" onClick={()=>{
        s.search=generate(Math.min(lastLevel,g.level+1));reset();fx('pick');refresh();
      }}>{g.level===lastLevel?'Replay 100 words':'Next chapter · '+(g.level+1)*10+' words'}</button>}
      <button onClick={()=>change()}>Back to library</button>
      <button className={done?'':'primary'} onClick={()=>{refresh();change()}}>Save & explore</button>
    </section>
  </div>;
}
