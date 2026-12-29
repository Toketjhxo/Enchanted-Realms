import assert from 'node:assert/strict';
import {flowerGate,gardenExit,origin,fields,benchPads,distance,key as saveKey} from '../src/data.ts';
import {shoot,centre} from '../src/petals.ts';

export async function playMeadow({p,wait,act,walk,cross,visit,key,click,shot,pose,enter}){
  await p.locator('.pin3').hover();
  assert.match(await p.locator('#islandInfo').innerText(),/25 daisies/);
  await shot('daisy-map');await key('m');await wait(300);
  for(const meadow of [false,true]){
    const pads=meadow?[...benchPads]:fields[0].slice(0,40);
    const total=pads.length;
    while(pads.length){
      const [x,z]=await pose();
      pads.sort((a,b)=>distance(a,{x,z})-distance(b,{x,z}));
      const goal=pads.shift();
      await walk(goal,.8);
      assert.match(await act(),meadow?/Daisy|Wood|Screw/:/Daisy$|Machine part/);
      await key('e');await wait(180);
      if(pads.length%10===0){
        await walk(meadow?origin:flowerGate,2.77);
        await key('e');
        await click(meadow?/Fit all pieces/:/Deliver supplies/);
        console.log(meadow?'Table':'Flower gate',total-pads.length);
        if(pads.length){
          assert.equal(await p.getByRole('button',{name:meadow?/Play Petal Pop/:/Enter Daisyvale/}).count(),0);
          if(pads.length===10)await shot(meadow?'bench-parts':'flower-parts');
          await click(/^Back/);
        }
      }
    }
    if(!meadow){
      await shot('flower-portal');
      await click(/^Back/);await cross(3,false,true);enter(true);await wait(800);
      await shot('daisyvale');
      await walk(gardenExit,2.7);await key('e');await p.getByText(/Bridge closed|Bridge locked/).waitFor();
      await click(/^Back/);await visit('Pippa');
    }
  }
  await shot('flower-table');await click(/Play Petal Pop/);
  const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).petals,saveKey);
  const board=p.locator('.petalBoard>svg');
  await board.waitFor();await shot('petal-pop');
  for(let turn=0;turn<90;turn++){
    const g=await read();
    if(g.won)break;
    assert.equal(g.lost,false);
    let best=-Infinity,swap=false,angle=0;
    for(const flip of [false,true]){
      const input=flip?{...g,next:g.current,current:g.next}:g;
      for(let j=-55;j<=55;j++){
        const a=j*.022;
        const {game,removed}=shoot(input,a);
        let score=removed.length*1000-Math.abs(a);
        if(game.lost)continue;
        if(!removed.length){
          const last=game.flowers.at(-1),at=centre(last,game.offset);
          for(const f of game.flowers.slice(0,-1)){
            const q=centre(f,game.offset);
            if(f.color===input.current&&Math.hypot(at.x-q.x,at.y-q.y)<37)score+=120;
          }
          score-=last.row;
        }
        if(score>best){best=score;angle=a;swap=flip}
      }
    }
    if(swap)await key('c');
    const b=await board.boundingBox();
    await p.mouse.click(b.x+(180+Math.sin(angle)*155)*b.width/360,b.y+(486-Math.cos(angle)*155)*b.height/520);
    await p.waitForFunction(([k,n])=>JSON.parse(localStorage.getItem(k)).petals.shots>n,[saveKey,g.shots]);
    if(turn===2){
      const previous=await read();
      await click(/Save & leave/);await wait(300);await key('e');await click(/Resume Petal Pop/);
      assert.deepEqual(await read(),previous);
    }
  }
  await p.getByText('Meadow cleared!').waitFor();
  console.log('Petal Pop cleared',(await read()).shots,'shots');
  await shot('petal-victory');await click(/Walk to the moon/);
  await cross(3,true);enter(false);
  await wait(550);await key('m');await p.locator('.pin3').hover();
  assert.match(await p.locator('#islandInfo').innerText(),/Level 2/i);await shot('flower-path');
  await key('m');await wait(350);await cross(3);enter(true);
  await wait(350);await walk(origin,2.72);await key('e');await click(/Resume Petal Pop|Play Petal Pop/);
  assert.equal((await read()).level,2);
  console.log('Daisyvale level 2 started');
}
