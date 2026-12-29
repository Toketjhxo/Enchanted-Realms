import {useLayoutEffect,useEffect,useRef,useState,useReducer} from 'react';
import {advanceCards,choose,deal,designs,matches,pair,shape} from './memory';
import {board,loadSheet} from './cards';
import type {Save} from './data';
import type {WebGLRenderer} from 'three';

type Props={save:Save,store:()=>void,exit:()=>void,overlay:(draw?:(renderer:WebGLRenderer,dt:number)=>void)=>void}
export function Memory({save,store,exit,overlay}:Props){
 const [image,setImage]=useState<HTMLImageElement>(),[error,fail]=useState(false);
 const [confirm,ask]=useState<number|null>(null);
 const [,draw]=useReducer(x=>x+1,0),grid=useRef<HTMLDivElement>(null);
 const r=save.memory;
 function update(){store();draw()}
 function load(){fail(false);loadSheet().then(setImage).catch(()=>fail(true))}
 useEffect(()=>{load();if(r&&r.phase!=='won'){r.paused=true;update()}},[]);
 useLayoutEffect(()=>{
  if(!image||!r||!grid.current)return;
  const cards=board(image,r,grid.current);
  overlay((renderer,dt)=>{if(advanceCards(r,dt))update();cards.render(renderer)});
  return ()=>{overlay();cards.dispose()}
 },[image,r,overlay]);
 function start(level:number){
  if(!image)return;
  if(r&&r.phase!=='won'&&confirm===null){r.paused=true;ask(level)}
  else{save.memory=deal(level);ask(null)}
  update()
 }
 function pause(){if(r&&r.phase!=='won'){r.paused=!r.paused;update()}}
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat)return;
   if(e.key==='Escape'){
    if(confirm!==null)ask(null);else if(!r||r.phase==='won'||error)exit();else pause()
   }
  }
  function blur(){if(r&&!r.paused)pause()}
  window.addEventListener('keydown',key);window.addEventListener('blur',blur);
  return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('blur',blur)}
 });
 const title='Amber Mesa Memory',won=r?.phase==='won';
 const [cols,rows]=shape(r?.level??0);
 const total=cols*rows/2,count=(r?.matched.length??0)/2;
 const modal=!image||!r||won||r.paused;
 return <div className="mesa">
 {image&&r&&<div className="tabletop" inert={modal}>
 <div className="ranchBar"><strong>{title}</strong>
 <span aria-live="polite">{r.level?'Lv '+r.level+' · ':''}{count}/{total} pairs · {total-count} left · {r.moves} moves</span>
 <div><button onClick={pause}>Pause</button><button onClick={()=>start(r.level)}>Restart</button></div></div>
 <div className="cardGrid" ref={grid} style={{'--w':cols,'--h':rows} as React.CSSProperties}>
 {r.deck.map((id,i)=>{
 const done=r.matched.includes(id),visible=r.selected.includes(id),locked=r.phase!=='playing'||visible||done;
 return <button key={id} aria-label={'Card '+(i+1)+(visible||done?', '+designs[pair(id)]:'')+(done?', matched':'')} aria-disabled={locked}
 className={done?'found':visible?r.phase==='check'?(matches(r)?'found':'miss'):'turned':''}
 onKeyDown={e=>{
   const step=Number(getComputedStyle(grid.current!).getPropertyValue('--cols'));
   const jump=({ArrowUp:-step,ArrowDown:step,ArrowLeft:-1,ArrowRight:1} as Record<string,number>)[e.key];
   if(jump){e.preventDefault();(grid.current?.children[i+jump] as HTMLButtonElement)?.focus()}
  }}
 onClick={()=>{if(choose(r,id))update()}}/>
 })}
 </div></div>}
 {modal&&<div className="mesaShade"><div className="ranch" role="dialog" aria-label={title}>
 <div className="badge">★　CODY’S RANCH　★</div><h1>{title}</h1>
 {error?<><p role="alert">Couldn’t load all 40 illustrations. Check the game files and try again.</p><button onClick={load}>Try again</button></>:!image?<p>Checking the deck…</p>:!r?<><img src={import.meta.env.BASE_URL+'cody.png'} alt="Cody"/>
 <p>Welcome to my ranch! Want to play some memory, cowboy? I’ve hidden all the cards. Find the pairs and let’s play!</p>
 <button className="deal" onClick={()=>start(1)}>Start levels · 3 × 4</button>
 <button onClick={()=>start(0)}>Play all 40 pairs</button><small>The board grows every five levels.</small></>:confirm!==null?<><h2>Deal a new hand?</h2><p>This replaces your current round.</p>
 <button className="deal" onClick={()=>start(confirm)}>Confirm restart</button><button onClick={()=>ask(null)}>Cancel</button></>:won?<><div className="stars">✦ ★ ✦</div><h2>All {total} pairs found!</h2><p>{r.level?'Level '+r.level+' complete · ':''}{r.moves} moves</p>
 <button className="deal" onClick={()=>start(r.level?r.level+1:0)}>{r.level?'Next level':'Play again'}</button>
 <button onClick={()=>start(r.level?0:1)}>{r.level?'Play all 40 pairs':'Start levels'}</button></>:<>
 <h2>Round paused</h2><p>{count} of {total} pairs · {r.moves} moves</p>
 <button className="deal" onClick={pause}>Resume</button>
 <button onClick={()=>start(r.level)}>Restart</button><button onClick={()=>start(r.level?0:1)}>{r.level?'Play all 40 pairs':'Start levels'}</button></>}
 {confirm===null&&<div><button onClick={exit}>Back to Amber Mesa</button></div>}
 </div></div>}
 </div>
}
