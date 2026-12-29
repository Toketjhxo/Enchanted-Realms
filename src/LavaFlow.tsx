import {useEffect,useRef,useState} from 'react'
import {beginFlow,currentBoard,finishFlow,hint,linked,moveLimit,modes,openings,perTier,rotate,solve,tierOf,tiers,timeLimit,trace,fixed,type Progress,type Attempt} from './lava'
import {displayFor,type Display} from './flowBoard'
import './lava.css'

type Props={save:Progress,store:()=>void,exit:()=>void,sfx:(key:string)=>void,connect:(fn?:(dt:number)=>Display|undefined)=>void}
const rules=['Restore a continuous route. Spare branches are fine.','Match the fewest possible turns.','Restore the network without any hints.','Start the correct flow before the clock runs out.']
const stars=(n:number)=>'★'.repeat(n)+'☆'.repeat(3-n)
const label=(i:number)=>tiers[tierOf(i)]+' · '+(i%perTier+1)
export function LavaFlow({save:p,store,exit,connect,sfx}:Props){
 const [revision,bump]=useState(0)
 const [tier,setTier]=useState(p.attempt?tierOf(p.attempt.id):p.unlocked)
 const [mode,setMode]=useState(p.attempt?.mode??0)
 const [attempt,setAttempt]=useState<Attempt|null>(null)
 const [pending,setPending]=useState<Attempt|null>(null)
 const [loading,setLoading]=useState<number|null>(null)
 const [error,setError]=useState('')
 useEffect(()=>{
   if(loading===null)return
   const timeout=setTimeout(()=>{
     try{
       const next=beginFlow(loading,mode)
       if(p.attempt)setPending(next);else open(next)
     }catch{setError('This network could not be verified. Choose another network.')}
     setLoading(null)
   },32)
   return ()=>clearTimeout(timeout)
 },[loading,mode])
 useEffect(()=>{
   const back=(e:KeyboardEvent)=>{if(e.code==='Escape'&&!attempt){if(pending)setPending(null);else exit()}}
   window.addEventListener('keydown',back)
   return ()=>window.removeEventListener('keydown',back)
 },[attempt,pending])
 function open(a:Attempt){
   bump(i=>i+1);p.attempt=a;setPending(null);setAttempt(a);setMode(a.mode);setTier(tierOf(a.id));store()
 }
 if(attempt)return <Round key={attempt.id+"-"+attempt.mode+"-"+revision} {...{save:p,store,exit,connect,sfx}} a={attempt} open={open} menu={()=>{store();setAttempt(null)}}/>
 return <div className="lavaMenu">
 <section className="lavaPaper">
 <header><span>EMBER PEAK　·　{Object.keys(p.scores).length}/16 RESTORED</span><button onClick={exit}>Back to cave</button></header>
 <h1>Lava Flow</h1>
 <p>The ancient channels have gone cold. Turn the stones to carry magma from the sun to the hollow seal.</p>
 <div className="lavaMeter"><i style={{width:p.restored*100+'%'}}/></div>
 <small>{p.restored===1?'Full Eruption':p.rewards.length?'Moon rewards · '+p.rewards.join(' · '):'Restore the first network to light the Moon’s ember lanterns.'}</small>
 {error&&<p role="alert">{error}</p>}
 {loading!==null?<p role="status">Checking the channels…</p>:pending?<div className="lavaConfirm"><h2>Replace your unfinished attempt?</h2><p>Your stars and best scores stay saved.</p>
 <button onClick={()=>setPending(null)}>Cancel</button><button className="ignite" onClick={()=>open(pending)}>Start new attempt</button></div>:<>
 {p.attempt&&<button className="ignite resumeFlow" onClick={()=>open(p.attempt!)}>Resume {label(p.attempt.id)}　→</button>}
 <div className="lavaChoices">{tiers.map((t,i)=><button key={t} disabled={i>p.unlocked} aria-pressed={tier===i} onClick={()=>setTier(i)}>{t}<small>{i>p.unlocked?'Locked':['4 × 4','5 × 5','6 × 6','8 × 8'][i]}</small></button>)}</div>
 <div className="lavaOptions"><label>Challenge <select value={mode} onChange={e=>setMode(+e.target.value)}>{modes.map((m,i)=><option value={i} key={m}>{m}</option>)}</select></label><small>{rules[mode]}</small></div>
 <div className="lavaChoices levels">{[0,1,2,3].map(i=>{
   const id=tier*4+i,s=p.scores[id]
   return <button key={id} onClick={()=>{setError('');setLoading(id)}}>
     <b>Network {i+1}</b><strong>{stars(s?.stars??0)}</strong><small>{s?'Best · '+s.moves+' turns':'Play →'}</small>
     {mode>0&&s?.challenges.includes(mode)&&<small>✓ Completed</small>}
   </button>
 })}</div>
 <small>{tier<3?'Complete all four networks to unlock '+tiers[tier+1]+'.':'Each network has a limited number of turns.'}</small></>}
 </section></div>
}
function Round({a,save:p,sfx,store,exit,menu,open,connect}:Props&{a:Attempt,menu:()=>void,open:(a:Attempt)=>void}){
 const host=useRef<HTMLDivElement>(null)
 const [v]=useState(()=>displayFor(currentBoard(a)))
 const b=v.board,n=b.n,limit=moveLimit(b,a.mode),timed=a.mode===3
 const [,update]=useState(0),paint=()=>update(x=>x+1)
 const spent=a.moves>=limit&&!trace(b).win
 const [r]=useState(()=>({phase:spent?'lost':'play',cool:0,stamp:Math.ceil(a.seconds),stars:0,
   message:spent?'No turns left. Restart for another try.':n===4?'Tap a stone to turn it clockwise. Connect the solid sun to the hollow seal.':'Turn stones clockwise. Test your route with Start Flow.'}))
 const blocked=()=>r.phase!=='play'||r.cool>0
 function clear(){v.marked=v.blocked=-1;v.path=[];v.fill=0;v.side=-1}
 function test(){
   if(blocked())return
   if(timed&&a.seconds>=timeLimit(b))return
   clear()
   const result=trace(b)
   v.path=result.path;v.side=result.side;r.phase='flow';r.message='Following the channels…';sfx('bubble');paint()
 }
 function turn(i:number){
   if(blocked()||fixed(b,i))return
   const links=()=>[0,1,2,3].filter(d=>linked(b,i,d))
   const old=links()
   if(!rotate(b,a,i))return
   clear();r.cool=.175;sfx('stone')
   if(links().some(d=>!old.includes(d)))sfx('align')
   r.message='Press Start Flow to test your route.'
   if(a.moves===limit&&!trace(b).win){r.phase='lost';r.message='No turns left. Try a different route.'}
   store();paint()
 }
 function help(){
   if(blocked()||a.mode===2)return
   clear();v.marked=hint(b,a)
   r.message=v.marked<0?'All set! Press Start Flow.':a.moves+solve(b).cost>limit?'Too few turns left. Restart for a fresh attempt.':'Turn the highlighted tile once clockwise.'
   store();paint()
 }
 useEffect(()=>{
   v.host=host.current
   const key=(e:KeyboardEvent)=>{
     if(e.code==='Escape'){e.preventDefault();menu()}
     const d=({ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1} as Record<string,number>)[e.code]
     if(d&&v.host){
       e.preventDefault()
       const cells=Array.from(v.host.querySelectorAll('button'))
       let i=cells.indexOf(document.activeElement as HTMLButtonElement)
       for(let j=0;j<cells.length;j++){
         i=i<0?0:(i+d+cells.length)%cells.length
         if(!cells[i].disabled){cells[i].focus();break}
       }
     }
   }
   window.addEventListener('keydown',key)
   let last=performance.now()
   connect(dt=>{
     const now=performance.now(),elapsed=(now-last)/1000;last=now
     if(r.cool>0){r.cool=Math.max(0,r.cool-dt);if(!r.cool)paint()}
     if(timed&&r.phase==='play'){
       a.seconds+=elapsed
       if(a.seconds>=timeLimit(b)){r.phase='lost';r.message='Time is up. Try this network again.';paint()}
       if(Math.ceil(a.seconds)!==r.stamp){r.stamp=Math.ceil(a.seconds);store();paint()}
     }
     if(r.phase==='flow'){
       const before=v.fill
       v.fill+=dt*3.4
       if(Math.floor(v.fill/3)>Math.floor(before/3))sfx('bubble')
       if(v.fill>=v.path.length-1+(v.side>=0?.55:.14)){
         if(v.path.at(-1)===b.goal){
           r.stars=finishFlow(p,a);r.phase='won';sfx('restore')
           for(let i=0;i<r.stars;i++)sfx('star'+i)
           r.message=p.restored===1?'Full Eruption':'Network restored';store()
         }else{
           v.blocked=v.path.at(-1)!;r.phase='play';r.message='Blocked at the marked stone. Line up both openings.';sfx('stop')
         }
         paint()
       }
     }
     return v
   })
   return ()=>{connect();window.removeEventListener('keydown',key)}
 },[])
 const end=r.phase==='won'||r.phase==='lost'
 const reset=()=>open(beginFlow(a.id,a.mode))
 return <div className="lavaPlay">
 <div className="lavaGrid" ref={host} style={{gridTemplateColumns:'repeat('+n+',1fr)'}}>
 {b.tiles.map((t,i)=><button key={i} disabled={fixed(b,i)||end||r.phase==='flow'} onFocus={()=>v.hover=i} onBlur={()=>v.hover=-1}
   onMouseEnter={()=>v.hover=i} onMouseLeave={()=>v.hover=-1} onClick={()=>turn(i)}
   aria-label={t.kind+' row '+(Math.floor(i/n)+1)+' column '+(i%n+1)+' · '+['north','east','south','west'].filter((_,j)=>openings(t)&1<<j).join(' ')}
   className={i===v.blocked?'jam':i===v.marked?'reveal':''}/>)}
 </div>
 <section className="lavaPaper lavaPanel">
 <header><span>{label(a.id)}</span><button onClick={()=>{store();exit()}}>Back to cave</button></header>
 <h1>Lava Flow</h1><small>{modes[a.mode]}　·　{n} × {n}</small>
 <div className="lavaStats"><b>{a.moves}{isFinite(limit)?' / '+limit:''} turns</b><span>Par {b.optimal}</span>{timed&&<b>{Math.max(0,Math.ceil(timeLimit(b)-a.seconds))} s</b>}</div>
 <div aria-live="polite" className="flowNotice">{r.message}</div>
 {end?<>{r.stars>0&&<><strong className="flowStars">{stars(r.stars)}</strong><small>{Object.keys(p.scores).length} of 16 restored　·　Best {p.scores[a.id].moves} turns</small></>}
 {r.stars>0&&a.id<15&&tierOf(a.id+1)<=p.unlocked&&<button className="ignite" onClick={()=>open(beginFlow(a.id+1,a.mode))}>Next network →</button>}</>:<>
 <button className="ignite" disabled={blocked()} onClick={test}>Start Flow</button>
 <small>★ Restore　 ★ Meet par　 ★ Meet par unaided</small></>}
 <div className="lavaRow"><button onClick={help} disabled={blocked()||a.mode===2}>Hint</button>
 <button onClick={reset} disabled={r.phase==='flow'}>{r.stars?'Replay':'Restart'}</button>
 <button onClick={menu}>Networks</button></div>
 </section></div>
}
