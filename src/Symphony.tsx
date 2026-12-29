import {useState,useEffect,useRef} from 'react';
import {notes,pitch,attempts,secret,score} from './notes';
import {rainbow} from './data';
const color=(n:number)=>({'--note':rainbow[n]??'#fff'} as React.CSSProperties);
const tones=(ns:number[])=>ns.map((n,i)=><span className="tone" style={color(n)} key={i}>{notes[n]}</span>);
const empty=()=>[-1,-1,-1,-1];
function Keys({play}:{play:(i:number)=>void}){
 return <div>{notes.map((n,i)=><button className="key" style={color(i)} key={n} onClick={()=>play(i)}>{n}</button>)}</div>
}
export function Practice({instrument,exit,tone}:{instrument:{id:number,name:string},exit:()=>void,tone:(f:number)=>void}){
 const [played,set]=useState<number[]>([]);
 function play(i:number){
  tone(pitch[i]*[1,1,.5,2][instrument.id]);set(ns=>[...ns.slice(-5),i])
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat)return;
   if(e.key==='Escape')exit();
   const n=notes.indexOf(e.key.toUpperCase());if(n>=0)play(n)
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 });
 return <div className="song"><div className="scoreBook"><h1>{instrument.name}</h1>
 <p>Try the six notes of the secret symphony.</p>
 <Keys play={play}/><p aria-live="polite">{tones(played)}</p>
 <button onClick={exit}>Back to garden</button></div></div>
}
export function Symphony({exit,tone}:{exit:()=>void,tone:(frequency:number)=>void}){
 const [code,reset]=useState(()=>secret()),[rows,history]=useState<number[][]>([]),[guess,edit]=useState(empty),[cursor,select]=useState(0);
 const last=rows.at(-1),won=last&&score(code,last).exact===4,over=won||rows.length===attempts;
 const log=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[rows]);
 function insert(n:number){
  if(over)return;
  const next=guess.slice();next[cursor]=n;edit(next);
  if(n>=0){tone(pitch[n]);const open=next.indexOf(-1);select(open<0?(cursor+1)%4:open)}
 }
 function submit(){
  if(over||guess.includes(-1))return;
  history([...rows,guess]);edit(empty());select(0)
 }
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.repeat)return;
   const n=notes.indexOf(e.key.toUpperCase());
   if(e.key==='Escape')exit();
   else if(n>=0)insert(n);
   else if(e.key==='Backspace'||e.key==='Delete')insert(-1);
   else if(e.key==='ArrowRight'||e.key==='ArrowLeft')select((cursor+(e.key==='ArrowLeft'?3:1))%4);
   else if(e.key==='Enter'&&!(e.target instanceof HTMLButtonElement))submit()
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 });
 return <div className="song"><div className="scoreBook">
 <div className="songBar"><b>♫　Cloudsong · {rows.length} / {attempts}</b><button onClick={exit}>Back to garden</button></div>
 <h1>Melodine’s Secret Symphony</h1>
 <p>Find four notes in order. Notes can repeat. Pick a slot to change it.</p>
 <div className="history" ref={log} aria-live="polite">
 {rows.map((row,i)=>{const {exact,other}=score(code,row);return <div className="attempt" key={i}><b>{i+1}</b><div>{tones(row)}</div><b>{exact} exact</b><span>{other} misplaced</span></div>})}
 </div>
 {over?<div role="status"><h2>{won?'✦ Symphony solved!':'Out of attempts'}</h2><p>The secret notes were</p>{tones(code)}</div>:<>
 <div>{guess.map((n,i)=><button key={i} style={color(n)} className={'key '+(i===cursor?'current':'')} onClick={()=>select(i)} aria-pressed={i===cursor} aria-label={'Slot '+(i+1)+' '+(notes[n]??'empty')}>{notes[n]??'·'}</button>)}</div>
 <p>Exact = right place · Misplaced = right note elsewhere</p>
 <Keys play={insert}/>
 <button onClick={()=>insert(-1)} disabled={guess[cursor]<0}>Remove</button>
 <button className="primary" disabled={guess.includes(-1)} onClick={submit}>Submit guess</button></>}
 <button onClick={()=>{reset(secret(code));history([]);edit(empty());select(0)}}>{over?'Play again':'Restart'}</button>
 </div></div>
}
