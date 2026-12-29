import {ranchHint,ready} from './ranch.ts';
﻿import {islands,names,total,tileCount,tideTarget,type Save} from './data.ts';
import {goalLines} from './rules.ts';
import type {Marker} from './wander';

const jokes=[
  'I asked the Moonweaver for a day off. It gave me a light year!',
  'I tried to hide in a row of blocks. Then the whole row disappeared!',
  'What did one ice tile say to the other? We should stick together. We could be twice as cool!',
  'Why do daisies make terrible secret keepers? They always spill the seeds.',
  'I borrowed a book about levitation. I still can’t put it down.'
];
const tips=[
  'Your bag has ten pockets. Even a half-full bag can be emptied at the Moonweaver.',
  'I save a narrow gap for the long block. Press C to hold a piece for later.',
  'I keep my biggest tile in a corner. That gives the little ones room to meet.',
  'Try a shot off the wall. A flower tucked behind the others can bring down a whole bunch!',
  'The curved stairs on the right lead to eight letters upstairs. The open book is back by the bridge.'
];

export function conversation(s:Save,id:number,guides:Marker[],previous='',random=Math.random){
  const choose=(lines:string[])=>{
    const pool=lines.filter(line=>line!==previous);
    return pool[Math.floor(random()*pool.length)]??lines[0];
  };
  if(id>=names.length){
    return choose(guides.map(({name,area,span})=>{
      const place=span?'on the '+islands[span].name+' bridge':area?'on '+islands[area].name:'on the Moon';
      return 'Looking for a friend? '+name+' is '+place+' right now. Give them a wave for me!';
    }));
  }
  if(id===5){
    if(!s.metMelodine)return 'Hi, I’m Melodine! Come visit Cloudsong. Try the harp, the stage and the music box, then play my Secret Symphony at the blue piano!';
    return choose(['Listen for four notes. The same note can appear more than once.','Each misplaced note belongs in the symphony. Try it in a different spot!'])
  }
  if(id===6){
    if(!s.metCody)return (s.outer===6?'Welcome to my ranch!':'Howdy, I’m Cody! Visit my ranch on Amber Mesa.')+' Want to play some Memory, cowboy? I’ve hidden all 80 cards in eight packs around the ranch. Find them and let’s play!';
    return (ready(s)?'You found all 80 cards, partner! ':'Howdy, partner! ')+ranchHint(s)
  }
  const first=[
    'My machine parts are ready on the Moon. Fit all 25 in the Moonweaver to open every bridge. You can make several trips.',
    'My blocks are waiting in Whisperwood. Bring '+total(s)+' to the woodland loom.',
    'My ice tiles are floating in WaterExpress. Bring '+tileCount(s.tideLevel)+' to the tide table.',
    'I’ve set out supplies in Daisyvale. Gather ten daisies, ten screws and ten pieces of wood for the flower table.',
    'The golden letters are waiting in the library. Collect all 26 and return to the open book by the bridge.'
  ];
  if(!s.met[id])return 'Hello, '+s.name+'! I’m '+names[id]+'. '+first[id];
  const finished=s.installed.length===25;
  const bridge=s.arch.length===40||(s.fitted.length===10&&s.charged.length===20);
  const progress=[
    finished?'The Moonweaver has vanished! Follow the coloured paths to see where everyone has wandered.':
      s.parts.length?'You have '+s.parts.length+' parts with you. The Moonweaver is in the middle of the Moon.':'I counted '+(25-s.installed.length)+' parts left to fit. Look for the little glowing stands.',
    s.loaded.length<total(s)?'The loom still needs '+(total(s)-s.loaded.length)+' blocks. Look between the trees.':'This round takes '+goalLines(s.level)+' rows. Space drops a piece straight down.',
    s.slotted.length<tileCount(s.tideLevel)?'The tide table needs '+(tileCount(s.tideLevel)-s.slotted.length)+' more tiles. It’s safe to walk on the lagoon.':'Aim for '+tideTarget(s.tideLevel)+' points in one game. Only matching numbers merge.',
    s.bench.length<30?'The flower table needs '+(30-s.bench.length)+' more pieces. Come back to the middle of the field with each batch.':'Press C to swap your next bloom. Three matching blooms will fall together.',
    s.alphabet.length===26?'Your alphabet is complete! The book by the entrance is ready for you.':'You’re missing '+(26-s.alphabet.length)+' letters. Look around the edges of both floors.'
  ];
  const lines=[progress[id],tips[id]];
  if(finished||bridge){
    lines.push(jokes[id],bridge?'Why did the bridge get invited to every party? It brought everyone together!':'The Moonweaver vanished into thin air. I guess it needed some space!');
  }
  return choose(lines);
}
