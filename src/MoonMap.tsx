import {storyLevel,bookOpen,bookPath,flowerPath,bloomOpen,bloomLevel,springReady,supplies} from './data';
import {useState} from 'react';
import {bridges,islands,landing,forestPath,waterPath,origin,houses,powered,waterBuild,
  upcomingForest,upcomingWater,tileCount,tideTarget,type Save,type Point} from './data';
import {goalLines} from './rules';

const icons = [
  <path d="M19 3a10 10 0 1 0 9 17A10 10 0 0 1 19 3" fill="#8972af"/>,
  <g><path d="M16 28V12" stroke="#885e49" strokeWidth="4"/><path fill="#408867" d="M16 2 6 14h4L3 23h26l-7-9h4Z"/></g>,
  <path d="M16 2C14 9 6 14 6 20a10 10 0 0 0 20 0c0-6-8-11-10-18" fill="#3589b6"/>,
  <g>{[0,60,120,180,240,300].map(a=><ellipse key={a} cx="16" cy="8" rx="4.4" ry="7" fill="#dc7894" transform={'rotate('+a+' 16 16)'}/>)}<circle cx="16" cy="16" r="5" fill="#f3c55f"/></g>,
  <g stroke="#795291" strokeWidth="2" strokeLinejoin="round" fill="#ffefcb"><path d="M16 9Q10 5 2 6v19q8-1 14 3 6-4 14-3V6Q22 5 16 9v19Z"/><path d="M6 12l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1"/><path fill="#de7891" stroke="none" d="M20 5h4v11l-2-2-2 2Z"/></g>
];
function trail(points:Point[],color:string){
  const coords=points.map(p=>p.x+','+p.z).join(' ');
  return <g strokeLinejoin="round" fill="none">
    <polyline points={coords} stroke="#fff9de" strokeWidth="1.5"/>
    <polyline points={coords} stroke={color} strokeWidth=".75" strokeDasharray="1.18 .42" strokeLinejoin="round"/>
  </g>;
}
export function MoonMap({s,close}:{s:Save;close:()=>void}){
  const [active,select]=useState(0);
  const wood=s.installed.length===25,water=powered(s);
  const [flowers,parts]=supplies(s.arch,false);
  const level=active===4?storyLevel(s):active===3?bloomLevel(s):active===1?upcomingForest(s):upcomingWater(s);
  const names=islands.map(a=>a.name);
  const unlocked=[wood,wood,water,bloomOpen(s),bookOpen(s)];
  const house=houses[0];
  return <>
    <div className="cap">Moon base　 /　 M</div>
    <h2>Island map</h2>
    <div className="atlas">
      <div className="lunar">
        <svg viewBox="-39 -39 78 78" aria-hidden="true">
          {bookOpen(s)&&trail(bookPath,'#8967ac')}
          {bloomOpen(s)&&trail(flowerPath,'#da7799')}
          {wood&&trail(forestPath,'#53846d')}
          {water&&trail(waterPath,'#468cb6')}
          <g transform={'translate('+house.x+' '+house.z+')'} stroke="#a36f66" strokeWidth=".22">
            <path d="M-1.42 1.67v-2L0-2l1.42 1.67v2z" fill="#fff3d4"/>
            <path d="M-1.94-.43 0-2.28 1.94-.43 1.68-.14 0-1.66-1.68-.14z" fill="#df9e93"/>
            <path d="M-.47 1.67V.66a.47.47 0 0 1 .94 0v1.01Z" fill="#c19184"/>
          </g>
        </svg>
        {[origin,...bridges].map((p,i)=>
          <button key={i} aria-label={names[i]} aria-describedby="islandInfo"
            className={'pin pin'+i+(active===i?' chosen':'')}
            style={{left:(50+p.x/78*100)+'%',top:(50+p.z/78*100)+'%'}}
            onFocus={()=>select(i)} onMouseEnter={()=>select(i)} onClick={()=>select(i)}>
            <svg viewBox="0 0 32 32">{icons[i]??<text x="16" y="24" fontSize="24" textAnchor="middle" fill="#806196">✦</text>}</svg>
            {i>0&&!unlocked[i]&&<i aria-label="Locked"/>}
          </button>)}
        <span className="mapPlayer" style={{left:(50+(s.span?landing(s.span,35).x:s.x)/78*100)+'%',top:(50+(s.span?landing(s.span,35).z:s.z)/78*100)+'%',rotate:-s.yaw+'rad'}}/>
      </div>
      <section id="islandInfo" aria-live="polite">
        <div className="cap">{active===0?'Home':active===4&&bookOpen(s)?'Unlocked · Level '+level:unlocked[active]?'Level '+level:'Locked'}</div>
        <h3>{names[active]}</h3>
        {active>4?<p>Coming soon. This bridge is closed.</p>:!active?<p>{wood?'Your home amongst the stars. Follow the coloured paths to open bridges.':
          'Install 25 machine parts to power the forest bridge. '+s.installed.length+'/25 installed.'}</p>:
          active===4?<p>{bookOpen(s)?(s.alphabet.length<26?'Collect the alphabet once in the library ('+s.alphabet.length+'/26). ':'Alphabet complete. ')+'Find '+level*10+' words in chapter '+level+'. Save and return at any time.':'Complete Petal Pop level 1, the bubble shooter in Daisyvale, to unlock the book bridge.'}</p>:
          !unlocked[active]?<>
            <p>Build this bridge to reveal your next level.</p>
            <p>{active===3?springReady(s)?flowers.count+'/25 daisies and '+parts.count+'/15 machine parts delivered.':'Finish WaterExpress level 1 and return to the moon first.':active===1?(25-s.installed.length)+' parts left at the Moonweaver.':
              !waterBuild(s)?'Finish Whisperwood level 1 and return to the moon first.':
              s.charged.length+'/20 drops and '+s.fitted.length+'/10 machine parts delivered.'}</p></>:
          active===3?<p>{s.bench.length<30?'Build the table with 10 daisies, 10 pieces of wood and 10 screws. ':''}Match groups of three or more to clear the canopy in <b>Petal Pop</b>.{!bookOpen(s)&&" Win level 1 to unlock STORYBOOK."}</p>:
          active===1?<p>Gather <b>{10+level*10} blocks</b> and load the woodland loom. Place every block and clear <b>{goalLines(level-1)} rows</b>.</p>:
          <p>Bring <b>{tileCount(level)} ice tiles</b> to the tide table. Score <b>{tideTarget(level)} points</b> on one board.</p>}
        <small>Hover over a marker or use Tab to inspect it. The purple arrow shows your position.</small>
      </section>
    </div>
    <button onClick={close}>Close map</button>
  </>;
}
