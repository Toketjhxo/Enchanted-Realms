export const designs=['Fox','Tortoise','Snake','Owl','Roadrunner','Saguaro','Lotus','Palm','Flowering cactus','Prickly pear','Agave','Sunflower','Lily','Succulent','Crystal','Potion','Treasure','Coin','Turquoise','Amethyst','Ruby','Globe','Key','Quill','Hat','Boots','Rope','Lantern','Guitar','Canteen','Saddle','Compass','Skull','Ammonite','Claw','Log','Moon','Plume','Bell jar','Pendant'];
export const sizes=[[4,3],[4,4],[5,4],[6,4],[6,5],[6,6],[8,5],[8,6],[9,6],[10,6],[10,7],[10,8]];
export function shape(level:number){return sizes[level?Math.min(11,Math.floor((level-1)/5)):11]}
export type Round={level:number,deck:number[],matched:number[],selected:number[],moves:number,phase:'playing'|'flip'|'check'|'return'|'won',elapsed:number,paused:boolean}
export const pair=(id:number)=>Math.floor(id/2);
function shuffle<T>(a:T[]){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
export function deal(level:number):Round{
 const [w,h]=shape(level);
 const ids=shuffle(designs.map((_,i)=>i)).slice(0,w*h/2);
 return {level,deck:shuffle(ids.flatMap(i=>[2*i,2*i+1])),matched:[],selected:[],moves:0,phase:'playing',elapsed:0,paused:false};
}
export function valid(r:Round){
 if(!r||!Number.isSafeInteger(r.level)||r.level<0)return false;
 const [w,h]=shape(r.level);
 if(![r.deck,r.selected,r.matched].every(Array.isArray)||r.deck.length!==w*h||new Set(r.deck).size!==w*h||
 !r.deck.every(id=>Number.isInteger(id)&&id>=0&&id<80&&r.deck.includes(id^1)))return false;
 const visible=[...r.selected,...r.matched];
 return visible.every(id=>r.deck.includes(id))&&new Set(visible).size===visible.length&&r.matched.every(id=>r.matched.includes(id^1))&&
 Number.isSafeInteger(r.moves)&&r.moves>=r.matched.length/2&&Number.isFinite(r.elapsed)&&r.elapsed>=0&&r.elapsed<=1&&typeof r.paused==='boolean'&&
 (r.phase==='won'?r.matched.length===w*h:r.matched.length<w*h)&&
 (r.phase==='playing'?r.selected.length<2:r.phase==='flip'?r.selected.length===1:r.phase==='won'?!r.selected.length:
 (r.phase==='check'||r.phase==='return')&&r.selected.length===2&&r.moves>r.matched.length/2&&(r.phase!=='return'||!matches(r)));
}
export function choose(r:Round,id:number){
 if(r.paused||r.phase!=='playing'||r.selected.includes(id)||r.matched.includes(id)||!r.deck.includes(id))return false;
 r.selected.push(id);r.elapsed=0;
 if(r.selected.length===2){r.moves++;r.phase='check'}else r.phase='flip';
 return true;
}
export const matches=(r:Round)=>pair(r.selected[0])===pair(r.selected[1]);
export const flipTime=.29;
export function advanceCards(r:Round,dt:number){
 if(r.paused||r.phase==='playing'||r.phase==='won')return false;
 r.elapsed+=dt;
 if(r.elapsed<(r.phase==='check'?flipTime+(matches(r)?.32:.71):flipTime))return false;
 r.elapsed=0;
 if(r.phase==='check'){
   if(!matches(r)){r.phase='return';return true}
   r.matched.push(...r.selected);r.selected=[];
 }
 if(r.phase==='return')r.selected=[];
 r.phase=r.matched.length===r.deck.length?'won':'playing';
 return true;
}
export function face(r:Round,id:number){
 if(r.matched.includes(id))return 1;
 const index=r.selected.indexOf(id);
 if(index<0)return 0;
 const t=(1-Math.cos(Math.PI*Math.min(1,r.elapsed/flipTime)))/2;
 return r.phase==='return'?1-t:r.phase==='playing'||(r.phase==='check'&&!index)?1:t;
}
