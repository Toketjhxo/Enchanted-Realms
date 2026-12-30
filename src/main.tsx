import {ready as deckReady,ranchGoal,ranchHint,useDoor} from './ranch';
import {Duskspire} from './Duskspire'
import {LavaFlow} from './LavaFlow'
import {Memory} from './Mesa';
import {Symphony,Practice} from './Symphony';
import './games.css';
import {loadAtelier} from './atelier';
import {Chapter,Letters,WordSearch} from './Storybook';
import {names,spots,distance,islands,canReturn,openTo,storyLevel} from './data';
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
import {conversation} from './conversation';
import { begin } from './rules';
import { Shape, Puzzle } from './puzzles';
import { world } from './world';
import { ValleyAudio } from './audio';
import './style.css';

let saved = read(),
  s = saved || fresh(),
  speaker=0, m = 'title',
  view: ReturnType<typeof world>,
  near: Spot | undefined,
  returnTo = 'title',
  message = '',
  timer = 0;
const lastLines:string[]=[];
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

  m = page;
  message = '';
  if (m === 'play'||m==='dusk') capture();
  else {
    captured = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  audio.area = s.outer===7&&m!=='title'?7:m === 'puzzle' ? 1 : s.wins ? 2 : 0;
  audio.update(s.settings, m === 'pause');
  document.documentElement.style.setProperty('--ui', String(s.settings.scale / 100));
  refresh();
}
function create() {
  lastLines.length=0;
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
  if (!near || m !== 'play') return;
  const p = near;
  if(p.kind==='castle'){
    if(s.dusk.journey>0){
      s.dusk.returning=true;toast('Cleo is walking back to the castle.');return
    }
    change('dusk');return
  }
  if(p.kind==='dragon'){
    view.greetDragon()
    fx('align')
    toast(s.flow.restored===1?'The dragon gives you a little bow. The whole mountain glows!':'The dragon chirps a warm hello.')
    return
  }
  if(p.kind==='ranchDoor'){useDoor(s);view.reset();view.rebuild();refresh();fx('lock');return}
  if(p.kind==='cards'){
    if(!s.packets.includes(p.id))s.packets.push(p.id);
    view.rebuild();refresh();fx('pick');toast(deckReady(s)?'All 80 cards found! Head inside Cody’s ranch.':ranchGoal(s));return
  }
  if(s.outer===6&&p.kind==='machine'&&!deckReady(s)){toast(s.metCody?ranchHint(s):ranchGoal(s));return}
  if(s.outer===7&&p.kind==='machine'){change('flow');return}
  if(s.outer===5&&p.kind==='machine'&&p.id){change('practice');return}
  if(p.kind==='machine'&&(s.outer===5||s.outer===6)){change(s.outer===5?'symphony':'memory');return}
  if(s.library&&p.kind==='machine'){change('lectern');fx('lock');return}
  if(p.kind==='crew'){
    speaker=p.id;
    lastLines[speaker]=conversation(s,speaker,view.markers(),lastLines[speaker]);
    if(speaker<names.length){
      if(speaker===5)s.metMelodine=true;
      else if(speaker===6){
        if(!s.metCody){s.metCody=true;view.rebuild()}
      }else if(!s.met[speaker]){
        s.met[speaker]=true;
        view.rebuild();
      }
      view.track(-1);
    }
    change('crew');fx('pick');return;
  }
  if(p.kind==='machine'&&!s.met[region(s)]){
    toast(goal(s)+'. Press M to find them.');return;
  }
  if(s.meadow&&p.kind==='machine'){change('bench');fx('lock');return}
  if(s.water && p.kind==='machine'){
    if(!tableReady(s)){change('tileLoad');return}
    s.tide ??=newTide();
    change('tide');
    return;
  }
  if(p.kind==='machine'){
    change('machine');fx('lock');
  } else if (size(s) >= capacity) {
    toast('Bag full. Visit the '+['Moonweaver','woodland loom','tide table','flower table'][region(s)]+'.');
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
  if(s.outer===6||s.outer===5)return <><h2>{islands[s.outer].name}</h2>
   {s.outer===6?<><p>{ranchGoal(s)}</p><p>{s.metCody?ranchHint(s):'Press M to track Cody between the Moon and Amber Mesa.'}</p></>:<p>Press M to track Melodine between the Moon and Cloudsong. Try the instruments along the rainbow paths and play Secret Symphony at the piano.</p>}
   <button onClick={()=>change()}>Close</button></>;
  if(s.outer)return <><h2>{islands[s.outer].name}</h2><p>Explore freely. Follow the bridge back to the Moon whenever you like.</p><button onClick={()=>change()}>Close</button></>;
  if(s.library)return <>
    <div className="cap">STORYBOOK · Chapter {storyLevel(s)}</div>
    <h2>{goal(s)}</h2>
    <Letters s={s}/>
    <p>Letters go directly into your book. Collect the alphabet once to unlock all ten word searches at the open book by the library entrance.</p>
    <button onClick={saveStory}>Save progress</button>
    <button onClick={()=>change()}>Close</button>
  </>;
  if(s.meadow)return <>
    <h2>{goal(s)}</h2><Stock s={s} table/>
    <p>Build the table in the meadow and match groups of three flowers to clear the canopy.</p>
    <button onClick={()=>change()}>Close</button>
  </>;
  if(s.water)return <>
    <div className="cap">WaterExpress · Level {s.tideLevel}</div>
    <h2>Tidal Twins</h2>
    <p>Collect {tileCount(s.tideLevel)} floating ice tiles. Carry them to the central tide table in batches of ten or fewer. Press E to load them. Slide with the arrow keys and merge matching numbers. Score {tideTarget(s.tideLevel)} points in one game to finish the level.</p>
    <p>{s.slotted.length}/{tileCount(s.tideLevel)} loaded · {s.tiles.length} held · Best score {s.tideBest}</p>
    <p>{goal(s)}</p>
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
          <p>{s.installed.length===25?'All routes lead to Lotje’s house.':'Fit all 25 parts to open every route.'}</p>
        </>
      )}
      <p>Press M to find any character.</p>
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
    if(build&&s.installed.length===25){change();toast('All eleven routes are open! Follow the paths from Lotje’s house.');}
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
              ? 'The Moonweaver is complete.'
              : 'Find the remaining parts on the moon.'
            : 'Look for blocks between the trees. Bring them back here.'}
        </p>
      ) : s.round?.won ? (
        <p>Round complete!</p>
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
const femaleNames=['Mila','Lou','Pip'],maleNames=['Milo','Leo','Finn'];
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
function Dialogue() {
  const [length,setLength]=useState(0);
  const a=speaker,name=names[a]??'Visitor';
  const text=m==='welcome'?'Hello, '+s.name+'! I’m Lotje. Walk any bridge or talk to us with E to start a mission. Press M to find us again.':lastLines[a];
  useEffect(() => {
    let j = 0;
    const id = setInterval(
      () => {
        if (j >= text.length) {
          clearInterval(id);
          return;
        }
        if(text[j]!==' '&&a===4)audio.tone(236+42*Math.sin(j),.13,.08,'triangle');
        else if(text[j]!==' '&&a===3){
          const f=[580,720,510,640,490][Math.floor(j/4)%5];
          audio.tone(f,.088,.072,'triangle');audio.tone(f*1.2,.051,.056,'sine',.041);
        }else if (text[j] !== ' ') audio.syllable(a!==1, Math.floor(j / 4),a===2);
        j += 4;
        setLength(n=>Math.max(n,j));
      },
      a===3?78:a===2?83:a===1?72:87,
    );
    return () => clearInterval(id);
  }, [text]);
  return (
    <>
      <div className="cap">{a<names.length?islands[a].name:'Daisyvale traveller'}</div>
      <h2>{name}</h2>
      <p style={{ minHeight: '8em' }} onClick={()=>setLength(text.length)}>{text.slice(0, length)}</p>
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
      () => speaker,
      () => {near=undefined;fx('pick');change()},
      (d, x, k) => audio.ambient(d, x, k,s.outer===7&&s.z<4&&!s.span),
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
        if(m==='dusk')return;
        if (m === 'play') captured = true;
        else document.exitPointerLock();
      } else {
        const released = captured;
        captured = false;
        if (released && m === 'play') change('pause');
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.repeat || ['dusk','flow','memory','symphony','practice','petals','puzzle', 'victory', 'custom'].includes(m)) return;
      if (e.code === 'Escape' && m !== 'title') {
        change(m === 'play' ? 'pause' : m === 'settings' ? returnTo : m === 'confirm' ? 'title' : 'play');
        return;
      }
      if (e.code === 'Tab' && (m === 'play' || m === 'bag')) e.preventDefault();
      if(e.code==='KeyL'&&s.outer===7&&!s.span&&(m==='play'||m==='peak')){change(m==='play'?'peak':'play');return}
      if(e.code==='KeyL'&&s.library&&!s.span&&(m==='play'||m==='panorama')){change(m==='play'?'panorama':'play');return}
      if(e.code==='KeyO'&&(m==='play'||m==='sky')){change(m==='play'?'sky':'play');return}
      if(e.code==='KeyM'&&(m==='play'||m==='map')){change(m==='play'?'map':'play');return}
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
      if (m === 'play') store();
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
  const floral=s.meadow;
  const built=s.meadow?s.bench.length:s.arch.length,required=s.meadow?30:40;
  const n=s.water?tableReady(s)?s.tide?.score??0:s.slotted.length:s.side?s.loaded.length+s.cargo.length:s.parts.length+s.installed.length;
  const max=s.water?tableReady(s)?tideTarget(s.tideLevel):tileCount(s.tideLevel):s.side?total(s):25;
  return (
    <>
      <canvas />
      {m==='dusk'?<Duskspire save={s} audio={audio} overlay={view.overlay} store={store} exit={done=>{
        if(done){s.dusk.journey=.0001;s.dusk.returning=false}
        Object.assign(s,{x:done?1.18:0,z:done?2.75:4.71,yaw:Math.PI})
        view.reset();view.rebuild();change()
      }}/>:m==='flow'?<LavaFlow save={s.flow} store={store} exit={()=>{view.outfit();change()}} connect={view.flow} sfx={fx}/>:m==='memory'?<Memory save={s} store={store} exit={()=>change()} overlay={view.overlay}/>:m==='practice'&&near?<Practice instrument={near} exit={()=>change()} tone={f=>audio.tone(f,near?.id===1?.92:.56,.14,near?.id===2?'triangle':'sine')}/>:m==='symphony'?<Symphony exit={()=>change()} tone={f=>audio.tone(f,.5,.13)}/>:m === 'title' ? (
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
            Meet the friends of the Moon.
            <br />
            Build the Moonweaver to open all eleven routes.
          </p>
          {saved && (
            <button className="primary" onClick={play}>
              Resume　 →
            </button>
          )}
          <button className={!saved ? 'primary' : ''} onClick={() => (saved ? change('confirm') : create())}>
            New game　 →
          </button>
          {settings}
        </div>
      ) : m==='peak'?<div className="skyview lavaViews">
        <button onClick={()=>view.peakView(0)}>Volcano</button>
        <button onClick={()=>view.peakView(1)}>Crater</button>
        <button onClick={()=>view.peakView(2)}>Underside</button>
        <button className="primary" onClick={()=>change()}>L　Back to Ember Peak</button>
      </div>:m==='panorama'?<div className="skyview"><button onClick={()=>change()}>L　Back to Storybook</button></div>:m==='sky'?<div className="skyview"><button onClick={()=>change()}>O　Back to {islands[region(s)].name}</button></div>:m === 'play' ? (
        <>
          {s.span?<aside><div className="cap">Moon crossing</div><strong>{islands[s.span].name} bridge</strong><small>Walk straight ahead or turn back.</small></aside>:s.outer?<aside><strong>{islands[s.outer].name}</strong><small>{s.outer===5?(s.metMelodine?'Play at the piano':'M · Track Melodine'):s.outer===6?ranchGoal(s):s.outer===8?'The Shifting Labyrinth · Level '+(s.dusk.times.length+1):s.outer===7?(s.flow.restored===1?'Full Eruption':('Lava Flow · '+Object.keys(s.flow.scores).length+'/16 · '+(s.z<4?'Restore the channels':'Enter the cave'))):'Explore freely / M for map'}</small></aside>:s.library?<aside>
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
              s.side?s.loaded.length+' loaded · '+size(s)+'/10 held':s.installed.length+' installed · '+size(s)+'/10 held'}</small>

          </aside>}
          <nav className="tools">
            {s.outer===7&&!s.span&&<button onClick={()=>change('peak')}><kbd>L</kbd>Peak view</button>}
            {s.library&&!s.span&&<button onClick={()=>change('panorama')}><kbd>L</kbd>Library view</button>}
            <button onClick={()=>change("sky")}><kbd>O</kbd>Islands</button>
            <button onClick={()=>change('map')}><kbd>M</kbd>Map</button>
            {s.library&&<button onClick={saveStory}>Save progress</button>}
            {['Tab　Log', 'V　Explorer', 'P　Menu'].map((name, j) => (
              <button key={j} onClick={() => change(['bag', 'portrait', 'pause'][j])}>
                <kbd>{name.split('　')[0]}</kbd>{name.split('　')[1]}
              </button>
            ))}
          </nav>
          <div className="aim">·</div>
          {s.outer?null:s.library?<div className="bookStrip"><Letters s={s}/></div>:<div className="belt">
            {seq(capacity).map((i) => (
              <span key={i} className={i<size(s)?'packed':''}>
                {i < size(s) ? (
                  floral?({Daisy:'✿',Wood:'▰',Screw:'⚒','Machine part':'⚙'} as Record<string,string>)[material((s.meadow?s.benchBag:s.wreath)[i],s.meadow)]:
                  s.water?(s.tiles[i]%2?4:2):s.side ? (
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
                : near.kind==='castle'?'Enter':near.kind==='dragon'?'Greet':near.kind==='ranchDoor'?'':near.kind==='cards'?'Pick up':near.name.endsWith('bridge')?'Inspect':near.kind === 'crew'
                  ? 'Talk to'
                  : near.kind === 'door' ? 'Knock on' : 'Use'}{' '}
              {near.name}
            </button>
          )}
          <div className="controls">
            <span><kbd>WASD</kbd>Move</span><span><kbd>Shift</kbd>Run</span>
            <span><kbd>Mouse</kbd>Look</span><span><kbd>E</kbd>Interact</span>
          </div>
        </>
      ) : (
        <div className={'shade ' + m}>
          <main>
            {m === 'custom' && <Character />}
            {m === 'portrait' && (
              <>
                <h2>{s.name}</h2>
                <p>
                  {s.outer?islands[s.outer].name:s.library?'STORYBOOK / Chapter '+storyLevel(s):s.meadow?'Daisyvale · Level '+(s.petals?.level??1):s.water?'WaterExpress · Level '+s.tideLevel:'Round '+(s.level+1)+' · '+total(s)+' blocks'}
                </p>
                <button onClick={() => change()}>Back</button>
              </>
            )}
            {m==='bench'&&<FlowerPanel s={s} change={change} fx={fx} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='petals'&&<PetalPop s={s} change={change} fx={fx} refresh={refresh} unlock={view.rebuild}/>}
            {m==='lectern'&&<Chapter s={s} change={change} refresh={refresh} fx={fx}
              desk={m==='lectern'} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='search'&&<WordSearch s={s} change={change} refresh={refresh} fx={fx} rebuild={()=>{view.reset();view.rebuild()}}/>}
            {m==='map'&&<MoonMap s={s} markers={view.markers()} tracking={view.tracking()} track={id=>{view.track(id);change()}} close={()=>change()}/>}
            {m === 'machine' && <Machine />}
            {m==='tileLoad'&&<TileLoad/>}
            {m==='tide'&&<TideBoard s={s} advance={startNextTide} unlock={view.rebuild} refresh={refresh} leave={()=>change()} fx={fx}/>}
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
                  {s.side ? 'Return to Lotje’s house or start the next round.' : 'Welcome home!'} Play again for {total(s) + 10} blocks and faster drops. 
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
                <button onClick={()=>change('map')}>Island map</button>
                {s.water&&s.tideWon&&<button onClick={startNextTide}>Start WaterExpress level {s.tideLevel+1}</button>}
                {region(s)===0&&s.round?.won && <button onClick={() => change('victory')}>Round results</button>}
                {s.library&&<button onClick={saveStory}>Save progress</button>}
                <button onClick={()=>change('title')}>Save and quit</button>
              </>
            )}
            {m === 'settings' && <Settings />}
            {(m === 'crew'||m==='welcome') && <Dialogue />}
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
