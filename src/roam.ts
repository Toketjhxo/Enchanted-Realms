import {bookGate,flowerGate,gardenExit,houses,trees,holes,forestBridge,groveGate,waterGate,shore,origin,distance,type Point} from './data.ts';

// One connected walkable grid per world. Sample anywhere on it, then
// shorten the path where a straight segment clears all obstacles.
export function navigation(zone:number){
  const house=houses[zone];
  const entry={x:house.x,z:house.z+(zone===2?5:4)};
  const inside={x:house.x,z:house.z+(zone===2?2:1.55)};
  const obstacles=[house,{...origin,r:2.08},
    ...(zone===0?[forestBridge,waterGate,flowerGate,bookGate]:zone===1?[groveGate]:zone===3?[gardenExit]:[shore]).map(p=>({...p,r:1.8})),
    ...(zone===1?trees:zone===0?holes[0]:[])];
  const safe=(p:Point)=>Math.hypot(p.x,p.z)<31 && obstacles.every(o=>distance(o,p)>o.r+.61);
  const clear=(a:Point,b:Point)=>{
    const x=b.x-a.x,z=b.z-a.z;
    return obstacles.every(o=>{
      const t=Math.max(0,Math.min(1,((o.x-a.x)*x+(o.z-a.z)*z)/(x*x+z*z||1)));
      return Math.hypot(o.x-a.x-t*x,o.z-a.z-t*z)>o.r+.49;
    });
  };
  const id=(p:Point)=>p.x*100+p.z;
  const nodes=new Map<number,Point>([[id(entry),entry]]);
  const links=new Map<Point,Point[]>();
  for(const a of nodes.values()){
    const neighbors:Point[]=[];
    for(const dx of [-1,0,1]) for(const dz of [-1,0,1]){
      if(!dx&&!dz)continue;
      const b={x:a.x+dx,z:a.z+dz};
      if(!safe(b)||!clear(a,b))continue;
      if(!nodes.has(id(b)))nodes.set(id(b),b);
      neighbors.push(nodes.get(id(b))!);
    }
    links.set(a,neighbors);
  }
  const points=[...nodes.values()];
  function route(from:Point,to=entry){
    if(clear(from,to))return [to];
    const start=points.reduce((best,p)=>distance(from,p)<distance(from,best)&&clear(from,p)?p:best,entry);
    const previous=new Map<Point,Point|null>([[start,null]]);
    for(const p of previous.keys()){
      if(p===to)break;
      for(const q of links.get(p)!)if(!previous.has(q))previous.set(q,p);
    }
    const path:Point[]=[];
    let next:Point|null=to;
    while(next){
      path.unshift(next);
      if(clear(from,next))break;
      let prev:Point|null=previous.get(next)!;
      while(prev && previous.get(prev) && clear(next,previous.get(prev)!))prev=previous.get(prev)!;
      next=prev;
    }
    return path;
  }
  function destination(from:Point){
    for(let i=0;i<32;i++){
      const target=points[Math.floor(Math.random()*points.length)];
      if(distance(from,target)>7)return target;
    }
    return entry;
  }
  return {inside,entry,points,route,destination,clear};
}
