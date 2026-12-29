import {loadAtelier} from './atelier';
import {Chapter,Letters,WordSearch} from './Storybook';
import {spots,distance,islands,canReturn,openTo,storyLevel} from './data';
import {FlowerPanel,PetalPop,Stock} from './Flowers';
import {springReady,bloomOpen,material} from './data';
import {MoonMap} from './MoonMap';
import {tileCount,tideTarget,nextTide,upcomingWater} from './data';
import {TideBoard} from './TideBoard';
import {newTide} from './tide';
import {charge,region,isPickup,powered,waterBuild,tableReady,checkTideWin} from './data';
import { useEffect, useReducer, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  read,
  fresh,
  key,
  transfer,

  collect,
  goal,
  partNames,
  typeOf,
  total,
  advance,
  capacity,
  size,
  explorerColors,
  blockType,
  modules,
  seq,
  hairNames,
  type Spot,
  type Save,
} from './data';
import { begin, goalLines } from './rules';
import { Shape, Puzzle } from './puzzles';
import { world } from './world';
import { ValleyAudio } from './audio';
import './style.css';

let saved = read(),
  s = saved || fresh(),
  m = s.round?.won || s.level > 0 ? 'pause' : 'title',
  view: ReturnType<typeof world>,
  near: Spot | undefined,
  returnTo = 'title',
  message = '',
  timer = 0;
let draw = () => {};
const audio = new ValleyAudio(s.settings),
  fx = (k: string) => audio.fx(k);
function store() {
  if (saved && m !== 'custom')
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      message = 'Save failed. Check your browser storage.';
    }
}
function refresh() {
  store();
  draw();
}
function toast(text: string) {
  message = text;
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    message = '';
    draw();
  }, 2700);
  draw();
}
let captured = false;
function capture() {
  const canvas = document.querySelector('canvas');
  if (canvas && !document.pointerLockElement && canvas.requestPointerLock)
    try {
      canvas.requestPointerLock()?.catch(() => {});
    } catch {}
}
function change(page = 'play') {
  if (m === 'crew' && page !== 'crew') { s.met[region(s)] = true; view.goHome(); }
  if(page==='play'&&!s.introductions[region(s)]&&!s.span){
    s.introductions[region(s)]=true;page='welcome';
  }
  m = page;
  message = '';
  if (m === 'play') capture();
  else {
    captured = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  audio.area = m === 'puzzle' ? 1 : s.wins ? 2 : 0;
  audio.update(s.settings, m === 'pause');
  document.documentElement.style.setProperty('--ui', String(s.settings.scale / 100));
  refresh();
}
function create() {
  s = { ...fresh(), settings: s.settings };
  view.reset();
  view.rebuild();
  change('custom');
}
function home() {
  if (s.level && !s.round?.won) return;
  saved = null;
  try {
    localStorage.removeItem(key);
  } catch {}
  s = { ...fresh(), settings: s.settings };
  view.reset();
  view.rebuild();
  change('title');
}
function play() {
  s.name = s.name.trim() || 'Pip';
  saved = s;
  audio.start();
  view.reset();
  view.rebuild();
  change();
}
function interact() {
  if (!near || m !== 'play' || view.falling()) return;
  const p = near;
  if(s.library&&p.kind==='machine'){change('lectern');fx('lock');return}
  if(p.kind==='bookGate'){change('bookGate');fx('lock');return}
  if(p.kind==='flowerGate'||(s.meadow&&p.kind==='machine')){
    change(p.kind==='machine'?'bench':'flowerGate');fx('lock');return;
  }
  if(s.water && p.kind==='machine'){
    if(!tableReady(s)){change('tileLoad');return}
    s.tide ??=newTide();
    change('tide');
    return;
  }
  if(p.kind==='tideGate'){change('tideGate');fx('water');return}
  if (p.kind === 'door') {
    if (view.knock()) fx('lock');
    else toast(s.met[region(s)] ? 'Just a moment...' : p.name.split("'")[0]+' is out exploring.');
    return;
  }
  if (p.kind === 'machine' || p.kind === 'gate' || p.kind === 'crew') {
    change(p.kind);
    if (p.kind !== 'crew') fx('lock');
  } else if (size(s) >= capacity) {
    toast(s.meadow?'Bag full. Visit the flower table.':region(s)===0&&springReady(s)?'Bag full. Visit the flower bridge.':s.water?'Bag full. Visit the tide table.':s.side ? 'Bag full. Visit the woodland loom.' : waterBuild(s)?'Bag full. Bring supplies to the blue bridge.':'Bag full. Visit the Moonweaver.');
    fx('miss');
  } else if (collect(s, p)) {
    fx('pick');
    view.rebuild();
    refresh();
    toast(s.library?p.name+' bound · '+s.alphabet.length+'/26':p.name + ' collected  ·  ' + size(s) + '/10 slots');
  }
}
function Parts() {
  return (
    <div className="parts">
      {partNames.map((name, j) => {
        const n = s.installed.filter((id) => typeOf(id) === j).length,
          h = s.parts.filter((id) => typeOf(id) === j).length;
        return (
          <div key={j} title={modules[j]}>
            <span>{name}</span>
            <span>
              {seq(5).map((k) => (
                <i key={k} className={k < n ? 'set' : k < n + h ? 'found' : ''} />
              ))}
            </span>
            <small>
              {n}/5 · {h} held
            </small>
          </div>
        );
      })}
    </div>
  );
}
function saveStory(){
  change();toast('Saved. Walk past the fountain and across the bridge home.');
}
function Journal() {
  if(s.library)return <>
    <div className="cap">STORYBOOK · Chapter {storyLevel(s)}</div>
    <h2>{goal(s)}</h2>
    <Letters s={s}/>
    <p>Letters go directly into your book. Collect the alphabet once to unlock all ten word searches at the centre of the library.</p>
    <button onClick={saveStory}>Save progress</button>
    <button onClick={()=>change()}>Close</button>
  </>;
  if(s.meadow||region(s)===0&&springReady(s))return <>
    <div className="cap">{s.meadow?'Daisyvale · Petal Pop':'Moon base'}</div>
    <h2>{goal(s)}</h2>
    <Stock s={s} table={s.meadow}/>
    <p>{s.meadow?'Build the table in the middle of the meadow. Match three or more daisies of one colour to clear the board and open the moon bridge.':bloomOpen(s)?'Follow the pink path to Daisyvale. Open the map with M to see all your levels.':'Bring the daisies and machine parts to the pink bridge marked Daisyvale. Watch out for craters!'}</p>
    {s.meadow&&<p>{s.met[3]?'Knock on the mushroom cottage in the northwest for help.':'Look for Pippa, the squirrel with a bouquet.'}</p>}
    <button onClick={()=>change()}>Close</button>
  </>;
  if(s.water)return <>
    <div className="cap">WaterExpress · Level {s.tideLevel}</div>
    <h2>Tidal Twins</h2>
    <p>Collect {tileCount(s.tideLevel)} floating ice tiles. Carry them to the central tide table in batches of ten or fewer. Press E to load them. Slide with the arrow keys and merge matching numbers. Score {tideTarget(s.tideLevel)} points in one game to open the moon bridge.</p>
    <p>{s.slotted.length}/{tileCount(s.tideLevel)} loaded · {s.tiles.length} held · Best score {s.tideBest}</p>
    <p>{s.met[2]?"Knock at Walter’s igloo in the northeast for help.":"Find Walter out on the water for help."}</p>
    <button onClick={()=>change()}>Close</button>
  </>;
  return (
    <>
      <div className="cap">
        {s.name} · Round {s.level + 1}
      </div>
      <h2>{goal(s)}</h2>
      {s.side ? (
        <>
          <p>
            Find floating shapes in the woods. Carry up to ten at a time to the wooden loom in the central
            clearing. Blocks stay here until you play.
          </p>
          <div className="cargo">
            {s.cargo.map((id) => (
              <Shape key={id} j={blockType(id)} />
            ))}
          </div>
          <p>
            {s.loaded.length}/{total(s)} loaded · {size(s)}/10 in your bag
          </p>
        </>
      ) : (
        <>
          <Parts />
          <WaterProgress/>
          <p>
            {s.round?.won ? 'Visit the forest bridge to start round ' + (s.level+2) + ' with ' + (total(s)+10) + ' blocks.' :
              'Install 25 parts in the Moonweaver to power the forest bridge. Press M to find the crossing.'}
          </p>
        </>
      )}
      <p>
        {s.side
          ? s.met[1] ? "Need help? Knock on Foxy's red door in the northeast." : 'Look for Foxy among the trees.'
          : (s.met[0] ? "Knock at Lotje's tower beside the Moonweaver for help. " : 'Look for Lotje on the moon. ') +
            'A crater empties your bag. Lost parts reappear elsewhere.'}
      </p>
      <button onClick={() => change()}>Close</button>
    </>
  );
}
function Machine() {
  const build = !s.side,
    count = build?s.parts.length:s.cargo.length;
  function deposit(one: boolean) {
    transfer(s, one);
    view.rebuild();
    refresh();
    fx(build ? 'build' : 'lock');
  }
  return (
    <>
      <div className="cap">{build ? 'Moon base · Assembly' : 'Whisperwood · Round ' + (s.level + 1)}</div>
      <h2>{build ? 'Moonweaver' : 'Woodland loom'}</h2>
      {build ? (
        <>
          <p>{s.installed.length} / 25 parts installed</p>
          <Parts />
        </>
      ) : (
        <>
          <p>
            {s.loaded.length} / {total(s)} blocks loaded · {s.cargo.length} in your bag
          </p>
          <div className="cargo">
            {s.loaded.map((id) => (
              <Shape key={id} j={blockType(id)} />
            ))}
          </div>
        </>
      )}
      {count > 0 ? (
        <>
          <button onClick={() => deposit(true)}>{build ? 'Install one' : 'Load one'}</button>
          <button className="primary" onClick={() => deposit(false)}>
            {build ? 'Install all' : 'Load all'} ({count})
          </button>
        </>
      ) : build || s.loaded.length < total(s) ? (
        <p>
          {build
            ? s.installed.length === 25
              ? 'The forest bridge is open. Follow the green path.'
              : 'Find the remaining parts on the moon.'
            : 'Look for blocks between the trees. Bring them back here.'}
        </p>
      ) : s.round?.won ? (
        <p>The moon bridge is open!</p>
      ) : (
        <button
          className="primary"
          onClick={() => {
            if (!s.round || s.round.over) s.round = begin(s);
            change('puzzle');
          }}
        >
          {s.round && !s.round.over ? 'Resume puzzle' : 'Play Moon Blocks'}
        </button>
      )}
      <footer>
        <button onClick={() => change()}>Back</button>
      </footer>
    </>
  );
}
function WaterProgress(){
  if(!waterBuild(s))return <p>Win round 1 in Whisperwood and return to the moon to start building the WaterExpress bridge.</p>;
  return <section className="waterProgress">
    {[[s.charged.length,20,s.drops.length,'Water drops'],[s.fitted.length,10,s.bridgeParts.length,'Machine parts']].map(([n,max,held,label])=>
      <div key={label}><b>{label} · {n}/{max}</b><span>{held} held</span><progress value={n} max={max}/></div>)}
  </section>
}
function TileLoad(){
  return <>
    <div className="cap">WaterExpress · Level {s.tideLevel}</div>
    <h2>Tide table</h2>
    <p>{s.slotted.length} / {tileCount(s.tideLevel)} tiles loaded · {s.tiles.length} in your bag</p>
    <div className="sockets">{seq(tileCount(s.tideLevel)).map(i=><i key={i} className={i<s.slotted.length?'filled':i<s.slotted.length+s.tiles.length?'held':''}>{i%2?4:2}</i>)}</div>
    {tableReady(s)?<button className="primary" onClick={()=>{s.tide??=newTide();change('tide')}}>Play Tidal Twins</button>
    :s.tiles.length?<button className="primary" onClick={()=>{
      transfer(s);checkTideWin(s);view.rebuild();fx('water');refresh()
    }}>Load all tiles ({s.tiles.length})</button>:<p>Look for floating number tiles on the lagoon. Bring them here in batches of up to ten.</p>}
    <button onClick={()=>change()}>Back</button>
  </>
}
function startNextTide(){
  if(!nextTide(s))return;
  view.reset();
  view.rebuild();
  change();
  fx('water');
}
function TideGate(){
  const target=upcomingWater(s);
  const open=s.water?s.tideWon:powered(s);
  return <>
    <div className="cap">{s.water?'Moon bridge':'WaterExpress'}</div>
    <h2>{open?'Bridge open':s.water||!waterBuild(s)?'Bridge locked':'Build the bridge'}</h2>
    {s.water?<p>{open?'Level '+s.tideLevel+' complete. Return home or start the next level.':'Complete level '+s.tideLevel+' by scoring '+tideTarget(s.tideLevel)+' points in one game at the tide table.'}</p>:null}
    {open&&(!s.water||s.tideWon)&&<p>Level {target} · Collect {tileCount(target)} ice tiles and score {tideTarget(target)} points to reopen the moon bridge.</p>}
    {s.water&&open&&<button onClick={startNextTide}>Start level {target}</button>}
    {!s.water&&!open&&<>
        <WaterProgress/>
        {waterBuild(s)&&<p>Bring both supplies here from across the moon. The Moonweaver keeps its original parts.</p>}
      </>}
    {!s.water&&!powered(s)&&waterBuild(s)&&!!size(s)&&<button className="primary" onClick={()=>{charge(s);view.rebuild();fx('water');refresh()}}>Deliver supplies ({size(s)})</button>}
    {open&&<p>Walk across the bridge to continue.</p>}
    <button onClick={()=>change()}>Back</button>
  </>;
}
function Gate(){
 const i=near?.id??0;
 const open=i?openTo(s,i):canReturn(s);
 return <>
  <div className="cap">{islands[i].name}</div>
  <h2>{open?'Bridge open':'Bridge closed'}</h2>
  <p>{i>4?'Coming soon. This island is still asleep.':open?'Walk across the wooden bridge to continue.':i?'Install 25 parts in the Moonweaver.':guideLines().hints[0]}</p>
  <button onClick={()=>change()}>Back</button>
 </>;
}
const femaleNames = ['Mila', 'Lou', 'Pip'],maleNames=['Milo','Leo','Finn'];
function Character() {
  const v = s.avatar;
  const swatches = explorerColors(v.gender);
  const names=v.gender?maleNames:femaleNames;
  function choose(k: keyof Save['avatar'], n: number) {
    v[k] = n;
    view.outfit();
    fx('pick');
    refresh();
  }
  return (
    <>
      <div className="cap">Your moon mission</div>
      <h2>Create your explorer</h2>
      <div className="gender" role="group" aria-label="Character">
        {['Female','Male'].map((label,i)=><button key={i} aria-pressed={i===v.gender}
          className={v.gender===i?'primary':''} onClick={()=>{
            if(i===v.gender)return;
            if(names.includes(s.name))s.name=(i?maleNames:femaleNames)[v.face];
            v.hair=i?0:1;choose('gender',i);
          }}>{label}</button>)}
      </div>
      <input
        className="name"
        aria-label="Explorer name"
        placeholder="Your name"
        maxLength={20}
        value={s.name}
        onChange={(e) => {
          s.name = e.target.value;
          draw();
        }}
      />
      <div>
        {names.map((name, i) => (
          <button
            className={v.face === i ? 'primary' : ''}
            key={i}
            onClick={() => {
              if (names.includes(s.name)) s.name = name;
              v.hair = v.gender?0:[1, 2, 0][i];
              choose('face', i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p>Hairstyle</p>
      {['Short', 'Bob', 'Buns'].map((name, i) => (
        <button className={v.hair === i ? 'primary' : ''} key={i} onClick={() => choose('hair', i)}>
          {name}
        </button>
      ))}
      {(['hairColor', 'coat', 'pants'] as const).map((k, i) => (
        <div className="colors" key={k}>
          <span>{['Hair', 'Top', v.gender ? 'Pants' : 'Skirt'][i]}</span>
          {swatches[k].map((color, j) => {
            const label = j===swatches[k].length-1 ? 'Original' : i
              ? ['Mint', 'Peach', 'Lilac', 'Vanilla', 'Sky', 'Rose', 'Pistachio', 'Pearl'][j]
              : hairNames[j];
            return (
              <button
                key={j}
                aria-label={k + ' ' + label}
                title={label}
                style={{ background: color, color: !i && [2, 3, 4].includes(j) ? 'white' : undefined }}
                onClick={() => choose(k, j)}
              >
                {v[k] === j ? '✓' : ''}
              </button>
            );
          })}
        </div>
      ))}
      <footer>
        <button className="primary" disabled={!s.name.trim()} onClick={play}>
          Start mission
        </button>
      </footer>
    </>
  );
}
function guideLines(){
 const a=region(s),name=['Lotje','Foxy','Walter','Pippa','Merlin'][a];
 let hints:string[];
 if(s.library)hints=s.alphabet.length<26?[
   'Bind the alphabet once. Your book keeps every letter you find.',
   'Look for gold letters in the garden and on both floors. Press E beside a stand.',
   'Take the curved stair on the right. Eight letters are on the gallery. Read the great book in the centre once you have all 26.'
 ]:['Read the great book in the centre. Your puzzle is saved as you go.',
   'Look for the least common letter in a word. Check every straight line through it.',
   'Pick the first and last letters, even backwards or diagonally. You can always walk home through the garden.'];
 else if(canReturn(s))hints=['Well done! The bridge home is open.','Look towards the Moon beyond the railings.','Walk back across the wooden bridge, or start a harder level at the central table.'];
 else if(s.meadow)hints=s.bench.length<30?['Restore the flower table in the meadow.',
   'Check the little stands. Gather ten daisies, ten pieces of wood and ten screws.',
   'Carry up to ten at a time to the centre. Use E and add your supplies. The table stays built.']:
   ['Clear the canopy at the flower table.','Aim at groups of your colour and click. Three matching blooms will fall.','Bounce shots off the walls. Press C to swap colours and look for clusters that hold up other blooms.'];
 else if(s.water)hints=s.slotted.length<tileCount(s.tideLevel)?['The shallow water is safe. Gather the floating tiles.',
   'Check the stands between the rocks. Your bag holds ten tiles.',
   'Press E beside the tide table to load tiles. You need '+(tileCount(s.tideLevel)-s.slotted.length)+' more at the table.']:
   ['Score '+tideTarget(s.tideLevel)+' points at the tide table.','The arrows move all tiles at once. Equal tiles merge and earn points.','Try keeping the highest number in a corner. Leave space for new tiles.'];
 else if(s.side)hints=s.loaded.length<total(s)?['Gather the pastel blocks among the trees.','Look between trunks and across the stream. Your bag holds ten.',
   'Use E at the woodland loom to load each batch. You still need '+(total(s)-s.loaded.length)+' at the loom.']:
   ['Clear '+goalLines(s.level)+' rows at the loom.','Move with the arrows and rotate before dropping a piece.','Try to keep the surface flat. Leave room for a long piece and use Space to drop it.'];
 else if(!openTo(s,1))hints=['Build the Moonweaver to open the forest bridge. Watch out for craters!',
   'Find the parts on little stands. Use E to collect them, ten at a time.',
   'Take each batch to the Moonweaver near my house. Install '+(25-s.installed.length)+' more parts. Press M for your map.'];
 else if(!waterBuild(s))hints=['The forest bridge is open.','Follow the green trail to Whisperwood.','Walk across the bridge and complete round one at the loom before returning.'];
 else if(!powered(s))hints=['The blue bridge needs repairs.','Collect water drops and spare parts on the Moon.','Deliver 20 drops and 10 parts in batches at the WaterExpress bridge. Use M to find it.'];
 else if(!springReady(s))hints=['Visit Walter on WaterExpress.','Follow the blue trail to the bridge.','Score 250 at the tide table to get supplies for Daisyvale.'];
 else if(!bloomOpen(s))hints=['The pink bridge needs repairs.','Collect daisies and machine parts on the Moon.','Deliver 25 daisies and 15 parts at the Daisyvale bridge. Check M for progress.'];
 else if(!openTo(s,4))hints=['Visit Pippa in Daisyvale.','Follow the pink trail. Build the table at the centre of the field.','Finish the first round of Petal Pop to unlock STORYBOOK.'];
 else hints=['All four bridges are open.','Follow the violet path to STORYBOOK.','Check M for each challenge. Hover over the island symbols for details.'];
 if(!s.span){
   const item=spots(s).filter(isPickup).sort((u,v)=>distance(s,u)-distance(s,v))[0];
   if(size(s)===capacity){
     hints[0]='Your bag is full. Deliver a batch before looking for more.';
   }else if(item){
     const angle=Math.atan2(s.x-item.x,s.z-item.z)-s.yaw;
     const facing=['straight ahead','to your left','behind you','to your right'][(Math.round(angle*2/Math.PI)%4+4)%4];
     const floor=s.library&&s.storyY!==item.y?(item.y?' on the gallery':' downstairs'):'';
     hints[2]+=' Look '+facing+floor+' for '+item.name.toLowerCase()+'.';
   }
 }
 const guide=[
   'Welcome to THE MOON! Find 25 machine parts, press E to collect them and bring batches of ten to the Moonweaver. The green road leads to your first bridge. M opens your map. Press H for help.',
   'In Moon Blocks, load '+total(s)+' shapes at the woodland loom. Press E at the loom to play. Move and rotate with the arrows, hold with C and drop with Space. Clear '+goalLines(s.level)+' rows to go home.',
   'In Tidal Twins, gather '+tileCount(s.tideLevel)+' ice tiles and press E at the tide table to load them. Use the arrow keys to slide equal numbers together. Score '+tideTarget(s.tideLevel)+' points in one game to reopen the bridge.',
   'In Petal Pop, build the table with ten daisies, ten screws and ten pieces of wood. Press E there to play. Aim and click to match three blooms. C swaps colours. Clear the canopy to go home.',
   'In STORYBOOK, bind all 26 letters once. Search the garden, hall and gallery. Press E by the floating book to play Word Search. Select both ends of a word. Click a listed word for a clue. Save and walk home whenever you like.'
 ][a];
 return {name,hints,guide};
}
function Dialogue() {
  const [length, setLength] = useState(0),[step,next]=useState(0);
  const {name,hints,guide}=guideLines();
  const [intro,toggle]=useState(m==='welcome');
  const text=intro?'Hello, '+s.name+'! I’m '+name+'. '+guide:hints[step];
  useEffect(() => {
    let j = 0;
    const id = setInterval(
      () => {
        if (j >= text.length) {
          clearInterval(id);
          return;
        }
        if(text[j]!==' '&&s.library)audio.tone(236+42*Math.sin(j),.13,.08,'triangle');
        else if(text[j]!==' '&&s.meadow){
          const f=[580,720,510,640,490][Math.floor(j/4)%5];
          audio.tone(f,.088,.072,'triangle');audio.tone(f*1.2,.051,.056,'sine',.041);
        }else if (text[j] !== ' ') audio.syllable(!s.side, Math.floor(j / 4),s.water);
        j += 4;
        setLength(n=>Math.max(n,j));
      },
      s.meadow?78:s.water?83:s.side?72:87,
    );
    return () => clearInterval(id);
  }, [text]);
  return (
    <>
      <div className="cap">{s.library?'Keeper of the great book':s.meadow?'Flower keeper':s.water?'Lagoon keeper':s.side ? 'Forest guardian' : 'Mission specialist'}</div>
      <h2>{name}</h2>
      <p style={{ minHeight: '8em' }} onClick={()=>setLength(text.length)}>{text.slice(0, length)}</p>
      <button onClick={()=>{setLength(0);next(0);toggle(!intro)}}>{intro?'Get a hint':'How to play'}</button>
      {!intro&&step<2&&<button onClick={()=>{setLength(0);next(step+1)}}>Hint {step+2} of 3</button>}
      <button onClick={() => change()}>See you!</button>
    </>
  );
}
function Settings() {
  const a = s.settings;
  return (
    <>
      <h2>Settings</h2>
      {(['master', 'music', 'nature', 'effects', 'scale', 'sensitivity'] as const).map((k, j) => (
        <label key={k}>
          {['Master volume', 'Music', 'Ambience', 'Effects & voices', 'Interface', 'Mouse sensitivity'][j]}
          <input
            type="range"
            min={j < 4 ? 0 : j === 4 ? 80 : 30}
            max={j < 4 ? 100 : j === 4 ? 130 : 180}
            value={a[k]}
            onChange={(e) => {
              a[k] = +e.target.value;
              change(m);
            }}
          />
          {a[k]}%
        </label>
      ))}
      {(['quality', 'motion', 'slow'] as const).map((k, j) => (
        <label key={k}>
          {['High resolution', 'Ambient motion', 'Turn-based puzzle'][j]}
          <input
            type="checkbox"
            checked={a[k]}
            onChange={() => {
              a[k] = !a[k];
              view.resize();
              change(m);
            }}
          />
        </label>
      ))}
      <footer>
        <button
          onClick={() => {
            a.master = a.master ? 0 : 70;
            change(m);
          }}
        >
          {a.master ? 'Mute' : 'Unmute'}
        </button>
        <button onClick={() => change(returnTo)}>Done</button>
      </footer>
    </>
  );
}
function App() {
  const [, rerender] = useReducer((n) => n + 1, 0);
  draw = rerender;
  useEffect(() => {
    const canvas = document.querySelector('canvas')!;
    view = world(
      canvas,
      () => s,
      () => m,
      (p) => {
        near = p;
        draw();
      },
      (n) => {
        refresh();
        toast(n ? 'You fell! ' + n + ' items have respawned.' : 'You fell! Back on safe ground.');
      },
      () => change('crew'),
      () => {near=undefined;fx('pick');change()},
      (d, x, k) => audio.ambient(d, x, k),
    );
    const unlock = () => {
      audio.start();
      if (audio.ctx?.state === 'running') {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      }
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    canvas.onclick = () => {
      if (m === 'play') capture();
    };
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) {
        if (m === 'play') captured = true;
        else document.exitPointerLock();
      } else {
        const released = captured;
        captured = false;
        if (released && m === 'play' && !view.falling()) change('pause');
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.repeat || ['petals','puzzle', 'victory', 'custom'].includes(m) || view.falling()) return;
      if (e.code === 'Escape' && m !== 'title') {
        change(m === 'play' ? 'pause' : m === 'settings' ? returnTo : m === 'confirm' ? 'title' : 'play');
        return;
      }
      if (e.code === 'Tab' && (m === 'play' || m === 'bag')) e.preventDefault();
      if(e.code==='KeyO'&&(m==='play'||m==='sky')){change(m==='play'?'sky':'play');return}
      if(e.code==='KeyH'&&m==='play'){change('hint');return}
      if(region(s)===0&&e.code==='KeyM'&&(m==='play'||m==='map')){change(m==='play'?'map':'play');return}
      const menu = ({ Tab: 'bag', KeyV: 'portrait', KeyJ: 'bag', KeyP: 'pause' } as Record<string, string>)[
        e.code
      ];
      if (menu && (m === menu || m === 'play')) change(m === menu ? 'play' : menu);
      else if (m === 'play' && e.code === 'KeyE') interact();
    });
    window.addEventListener('blur', () => {
      if (m === 'play') change('pause');
      store();
    });
    window.addEventListener('pagehide', store);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void audio.ctx?.suspend();
      else void audio.ctx?.resume();
    });
    setInterval(() => {
      if (m === 'play' && !view.falling()) store();
    }, 450);
  }, []);
  const settings = (
    <button
      onClick={() => {
        returnTo = m;
        audio.start();
        change('settings');
      }}
    >
      Settings
    </button>
  );
  const building = region(s)===0 && waterBuild(s);
  const floral=s.meadow||region(s)===0&&springReady(s);
  const built=s.meadow?s.bench.length:s.arch.length,required=s.meadow?30:40;
  const n=s.water?tableReady(s)?s.tide?.score??0:s.slotted.length:s.side?s.loaded.length+s.cargo.length:building?s.fitted.length+s.charged.length:s.parts.length+s.installed.length;
  const max=s.water?tableReady(s)?tideTarget(s.tideLevel):tileCount(s.tideLevel):s.side?total(s):building?30:25;
  return (
    <>
      <canvas />
      {m === 'title' ? (
        <div className="title">
          <div className="brand">
            <svg viewBox="0 0 64 64" aria-hidden="true">
              <path d="M37 5C13 16 24 49 51 42Q58 40 61 36A28 28 0 1 1 37 5Z" fill="#edb45e" stroke="#ad6b3f" strokeWidth="1.5"/>
              <path d="M46 3Q47 17 58 18Q47 20 46 32Q44 20 34 18Q44 17 46 3ZM28 35L30 40L35 42L30 44L28 50L26 44L21 42L26 40Z" fill="#fff9cd" stroke="#ad6b3f"/>
            </svg>
            ENCHANTED REALMS
          </div>
          <h1>Moonweaver</h1>
          <p>
            Build a machine on the moon.
            <br />
            Walk the bridges to four enchanted islands.
          </p>
          {saved && (
            <button className="primary" onClick={play}>
              Continue　 →
            </button>
          )}
          <button className={!saved ? 'primary' : ''} onClick={() => (saved ? change('confirm') : create())}>
            New game　 →
          </button>
          {settings}
        </div>
      ) : m==='sky'?<div className="skyview"><button onClick={()=>change()}>O　Back to {islands[region(s)].name}</button></div>:m === 'play' ? (
        <>
          {s.span?<aside><div className="cap">Moon crossing</div><strong>{islands[s.span].name} bridge</strong><small>Walk straight ahead or turn back.</small></aside>:s.library?<aside>
            <div className="cap">STORYBOOK · Chapter {storyLevel(s)}</div>
            <strong>{goal(s)}</strong>
            <progress value={s.alphabet.length} max={26}/>
            <small>{s.alphabet.length}/26 letters · Tab for your book</small>
          </aside>:floral?<aside>
            <div className="cap">{s.meadow?'✿　Daisyvale · L'+(s.petals?.level??1):'☾　Moon base'}</div>
            <strong>{goal(s)}</strong>
            <progress value={built} max={required}/>
            <small>{built}/{required} fitted · {size(s)}/10 held · Tab for details</small>
          </aside>:<aside>
            <div className="cap">
              {s.water?'≈　WaterExpress · L'+s.tideLevel:s.side ? '❧　Whisperwood' : '☾　Moon base'}　·　{s.water&&s.tideWon?'Complete':n+'/'+max}
            </div>
            <strong>{goal(s)}</strong>
            <progress value={n} max={max} />
            <small>{s.water?tableReady(s)?'Tidal Twins · Best '+s.tideBest:s.tiles.length+'/10 tiles held · '+s.slotted.length+' loaded':
              s.side?s.loaded.length+' loaded · '+size(s)+'/10 held':building?
              s.charged.length+'/20 drops · '+s.fitted.length+'/10 parts delivered':s.installed.length+' installed · '+size(s)+'/10 held'}</small>
            {building&&<small>Bag · {s.drops.length} drops · {s.bridgeParts.length} parts</small>}
          </aside>}
          <nav className="tools">
            <button onClick={()=>change("sky")}><kbd>O</kbd>Islands</button>
            {region(s)===0&&<button onClick={()=>change('map')}><kbd>M</kbd>Map</button>}
            {s.library&&<button onClick={saveStory}>Save progress</button>}
            {['Tab　Log', 'V　Explorer', 'P　Menu'].map((name, j) => (
              <button key={j} onClick={() => change(['bag', 'portrait', 'pause'][j])}>
                <kbd>{name.split('　')[0]}</kbd>{name.split('　')[1]}
              </button>
            ))}
          </nav>
          <div className="aim">·</div>
          {s.library?<div className="bookStrip"><Letters s={s}/></div>:<div className="belt">
            {seq(capacity).map((i) => (
              <span key={i} className={i<size(s)?'packed':''}>
                {i < size(s) ? (
                  floral?({Daisy:'✿',Wood:'▰',Screw:'⚒','Machine part':'⚙'} as Record<string,string>)[material((s.meadow?s.benchBag:s.wreath)[i],s.meadow)]:
                  s.water?(s.tiles[i]%2?4:2):building?(i<s.bridgeParts.length?'⚙':<i className="dropIcon"/>):s.side ? (
                    <Shape j={blockType(s.cargo[i])} />
                  ) : i>=s.parts.length ? <i className="dropIcon"/> : (
                    ['▰', '≋', '▣', '⚙', '◉'][typeOf(s.parts[i])]
                  )
                ) : (
                  '·'
                )}
              </span>
            ))}
          </div>}
          {near && (
            <button className="action" onClick={interact}>
              <kbd>E</kbd>{' '}
              {isPickup(near)
                ? 'Pick up'
                : near.name.endsWith('bridge')?'Inspect':near.kind === 'crew'
                  ? 'Talk to'
                  : near.kind === 'door' ? 'Knock on' : 'Use'}{' '}
              {near.name}
            </button>
          )}
          <div className="controls">WASD　Move　 ·　 Shift　Run　 ·　 Mouse　Look　 ·　 H　Hint</div>
        </>
      ) : (
        <div className={'shade ' + m}>
          <main>
            {m === 'custom' && <Character />}
            {m === 'portrait' && (
              <>
                <h2>{s.name}</h2>
                <p>
                  {s.library?'STORYBOOK · Chapter '+storyLevel(s):s.meadow?'Daisyvale · Level '+(s.petals?.level??1):s.water?'WaterExpress · Level '+s.tideLevel:'Round '+(s.level+1)+' · '+total(s)+' blocks'}
                </p>
                <button onClick={() => change()}>Back</button>
              </>
            )}
            {(m==='flowerGate'||m==='bench')&&<FlowerPanel table={m==='bench'} s={s} change={change} fx={fx} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='petals'&&<PetalPop s={s} change={change} fx={fx} refresh={refresh} unlock={view.rebuild}/>}
            {(m==='bookGate'||m==='lectern')&&<Chapter s={s} change={change} refresh={refresh} fx={fx}
              desk={m==='lectern'} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='search'&&<WordSearch s={s} change={change} refresh={refresh} fx={fx} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='map'&&<MoonMap s={s} close={()=>change()}/>}
            {m === 'machine' && <Machine />}
            {m==='tileLoad'&&<TileLoad/>}
            {m==='tideGate'&&<TideGate/>}
            {m==='tide'&&<TideBoard s={s} advance={startNextTide} unlock={view.rebuild} refresh={refresh} leave={()=>change()} fx={fx}/>}
            {m === 'gate' && <Gate />}
            {m === 'puzzle' && (
              <Puzzle
                s={s}
                refresh={refresh}
                leave={() => change()}
                fx={fx}
                win={() => {
                  view.rebuild();
                  change('victory');
                  fx('win');
                }}
              />
            )}
            {m === 'victory' && (
              <>
                <div className="cap">✦　Round {s.level + 1} complete　✦</div>
                <h2>Well done, {s.name}!</h2>
                <p>
                  {total(s)} blocks placed · {s.round?.lines} rows cleared
                  <br />
                  {s.round?.score} points · Best {s.best}
                </p>
                <p>
                  {s.side ? 'Return to the Moonweaver or start the next round.' : 'Welcome home!'} Play again for {total(s) + 10} blocks and faster drops. The menu
                  locks until you win that round.
                </p>
                {s.side&&<button
                  className="primary"
                  onClick={() => {
                    if (advance(s)) {
                      view.reset();
                      view.rebuild();
                      change();
                    }
                  }}
                >
                  Play again · {total(s) + 10} blocks
                </button>}
                <button onClick={() => change()}>{s.side ? 'Walk to the moon bridge' : 'Stay on the moon'}</button>
                <button onClick={home}>Main menu · reset</button>
              </>
            )}
            {m === 'confirm' && (
              <>
                <h2>Start over?</h2>
                <p>This replaces your current mission.</p>
                <button onClick={create}>New mission</button>
                <button onClick={() => change('title')}>Cancel</button>
              </>
            )}
            {m === 'pause' && (
              <>
                <h2>Paused</h2>
                <button className="primary" onClick={() => change()}>
                  Resume
                </button>
                {settings}
                <button onClick={() => change('portrait')}>Explorer</button>
                <button onClick={() => change('bag')}>Mission log</button>
                {region(s)===0&&<button onClick={()=>change('map')}>Moon map</button>}
                {s.water&&s.tideWon&&<button onClick={startNextTide}>Start WaterExpress level {s.tideLevel+1}</button>}
                {region(s)===0&&s.round?.won && <button onClick={() => change('victory')}>Round results</button>}
                {s.library&&<button onClick={saveStory}>Save progress</button>}
                {s.library||s.water||s.meadow?<button onClick={()=>change('title')}>Save and quit</button>:!s.level || s.round?.won ? (
                  <button onClick={home}>Main menu · reset</button>
                ) : (
                  <p>Complete round {s.level + 1} to unlock the main menu.</p>
                )}
              </>
            )}
            {m === 'settings' && <Settings />}
            {(m === 'crew'||m==='welcome'||m==='hint') && <Dialogue />}
            {m === 'bag' && <Journal />}
          </main>
        </div>
      )}
      {message && <div className="toast">{message}</div>}
    </>
  );
}
const root=createRoot(document.getElementById('root')!);
loadAtelier().then(()=>root.render(<App />)).catch(error=>{
  console.error(error);
  root.render(<div className="title"><h2>Couldn’t load the model library</h2><button onClick={()=>location.reload()}>Retry</button></div>);
});
