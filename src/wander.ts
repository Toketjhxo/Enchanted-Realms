import {bridgeHeight,distance,edge,islands,landing,localFromMoon,localToMoon,names,type Point,type Save} from './data.ts';
import {navigation} from './roam.ts';

export const villagers:Save['avatar'][]=[
  {gender:0,face:0,hair:1,hairColor:0,coat:5,pants:1},
  {gender:0,face:1,hair:2,hairColor:1,coat:0,pants:6},
  {gender:0,face:2,hair:1,hairColor:2,coat:2,pants:5},
  {gender:1,face:1,hair:0,hairColor:3,coat:4,pants:2},
  {gender:1,face:0,hair:2,hairColor:5,coat:3,pants:0}
];
const tour=[4,1,2,3,5,6,7,8,9,10,11];
export type Marker=Point & {id:number,name:string,area:number,span:number,y:number};
type Step=Point & {area:number,span:number};
// Each local circuit starts near the host's landmark and ends on the path to the bridge.
const circuits:Record<number,number[][]>={
  5:[[-2.8,2.13],[-3.9,3.55],[-3.45,1.43],[-2.8,2.13],[-1.45,4.32],[-1,6.3],[0,9.7]],
  6:[[-1.55,7.63],[-4.59,6.37],[-2.42,5.32],[2.65,5.57],[3.32,7.57],[.84,8.48],[0,11]]
};
export function wanderers(unlocked=()=>true,startingArea=0){
  const grids=[0,1,2,3].map(navigation);
  const used:Point[]=[];
  const visitors=[...names,...villagers.map(()=>'Visitor')].map((name,id)=>{
    const guest=id-names.length;
    const circuit=circuits[id];
    const area=guest>=0?3:circuit&&unlocked()&&startingArea===id?id:0;
    function spawn(){
      if(circuit&&area===id)return {x:circuit[0][0],z:circuit[0][1]};
      const choices=grids[area].points.filter(p=>distance(p,{x:0,z:7})>4&&distance(p,{x:0,z:7})<(id===0?11:29)&&used.every(q=>distance(p,q)>4));
      const p=choices[Math.floor(Math.random()*choices.length)];
      used.push(p);
      return p
    }
    const {x,z}=spawn();
    const marker:Marker={name,id,...localToMoon(area,{x,z}),area,span:0,y:islands[area].h};
    const path:Step[]=[];
    let timer=circuit&&area===id?4:0,stops=1,trip=guest>=0?2*guest:0;
    let waypoint=area===id&&circuit?1:0;
    function plan(){
      const area=marker.area,grid=grids[area],from=localFromMoon(area,marker);
      const add=(p:Point,zone=area,span=0)=>path.push({...localToMoon(zone,p),area:zone,span});
      if(circuit&&area===id&&waypoint<circuit.length){
        // Follow the same clear approach in reverse when arriving from the Moon.
        if(waypoint===0)for(const [x,z] of circuit.slice(-2).reverse())add({x,z});
        const [x,z]=circuit[waypoint++];
        add({x,z});
        return
      }
      if(!id||!unlocked()||(!circuit||area===0)&&stops-->0){
        if(grid)grid.route(from,grid.destination(from)).forEach(p=>add(p));
        else if(area===4){
          for(const p of [{x:6,z:24},{x:6,z:16},{x:0,z:16},{x:0,z:8},{x:-6,z:6},{x:0,z:8},{x:0,z:16},{x:6,z:16},{x:6,z:24}])add(p);
        }else if(area===8){
          for(const [x,z] of [[-.85,13],[0,10.5],[1,8],[0,5],[1,8],[0,10.5],[-.85,13],[0,16]])add({x,z})
        }else if(area===7){
          for(const [x,z] of [[0,21],[-1.3,17],[-1,14],[.9,10],[0,6],[.9,10],[-1,14],[0,21]])add({x,z})
        }else{
          const r=edge(area)-(area===10?4:1);
          for(const a of [.55,1.1,.55,0])add({x:r*Math.sin(a),z:r*Math.cos(a)});
        }
        return;
      }
      const i=area||(id===4||guest>=0?tour[trip++%tour.length]:id);
      if(circuit)waypoint=0;
      const approach=area?{x:0,z:edge(i)-3}:landing(i,28);
      if(grid)grid.route(from,grid.points.reduce((a,b)=>distance(a,approach)<distance(b,approach)?a:b)).forEach(p=>add(p));
      add(approach);
      const moon=landing(i,edge(0)),shore=localToMoon(i,{x:0,z:edge(i)});
      if(area)add({x:0,z:edge(i)},area);else add(moon,0);
      add(area?moon:shore,0,i);
      if(area)add(landing(i,28),0);
      else add({x:0,z:edge(i)-(i>4?1:3)},i);
      stops=guest>=0?1:area?2:i>=4?1:3;
    }
    function move(dt:number){
      if(timer>0){timer-=dt;return false}
      if(!path.length)plan();
      const p=path[0],d=distance(p,marker),t=Math.min(1,dt*(p.span?3.2:circuit&&p.area===id?1.04:1.75)/(d||1));
      marker.x+=(p.x-marker.x)*t;marker.z+=(p.z-marker.z)*t;
      marker.area=p.area;marker.span=p.span;
      marker.y=p.span?bridgeHeight(p.span,islands[p.span].d-localFromMoon(p.span,marker).z):islands[p.area].h;
      if(d<.001||t===1){path.shift();if(!path.length)timer=1.5+Math.random()*3}
      return true;
    }
    return {marker,move};
  });
  return {visitors,grids};
}
