import type {Save,Spot} from './data';
export const packets=[
 [-5.8,11.4,'the flowering cactus by the bridge'],
 [6.8,9.3,'the wagon wheel'],
 [-11.4,4.4,'the split rail fence'],
 [11.7,2.4,'the old water tower'],
 [-8.3,-4.3,'the hay bales west of the barn'],
 [9,-6.8,'the barrels behind the barn'],
 [-3.6,-10.7,'the red rocks behind the barn'],
 [3.8,3.8,'the porch bench']
] as const;
export const cardTable={x:3.26,z:-5.28};
export const ready=(s:Save)=>s.packets.length===packets.length;
export function ranchSpots(s:Save):Spot[]{
 const door:Spot={x:0,z:1.55,kind:'ranchDoor',name:s.inBarn?'Leave the ranch':'Enter Cody’s Ranch',id:0};
 if(s.inBarn)return [door,{...cardTable,kind:'machine',name:'Amber Mesa Memory',id:0}];
 const result=[door];
 if(s.metCody)packets.forEach(([x,z],id)=>{
   if(!s.packets.includes(id))result.push({x,z,id,kind:'cards',name:'pack of 10 cards'})
 });
 return result
}
export function ranchGoal(s:Save){
 if(!s.metCody)return 'M · Track Cody for the card hunt';
 if(!ready(s))return (s.packets.length*10)+' / 80 cards · '+(s.inBarn?'Search outside':'Find the glowing packs');
 return s.inBarn?'Play Memory at the back table':'Enter the ranch to play Memory'
}
export function ranchHint(s:Save){
 const next=packets.find((_,i)=>!s.packets.includes(i));
 return next?'Look near '+next[2]+'.':'The play table is in the back right corner of my barn.'
}
export function useDoor(s:Save){
 s.inBarn=!s.inBarn;
 Object.assign(s,s.inBarn?{x:0,z:.12,yaw:0}:{x:0,z:3.62,yaw:Math.PI})
}
const outdoorBlocks=[
 [-4.18,2.61,1.12,.6],[3.57,2.61,1.35,.61],[-5.58,2.95,.25,.25],[5.58,2.95,.25,.25],
 [-9.7,-4.7,1,.95],[10.1,-6.7,.74,.85],[12.57,1.3,1.18,1.1],
 [7.95,9.5,.9,.42],[-12.56,4.54,.21,2.3]
];
const indoorBlocks=[
 [-4.56,-4.6,.71,1.85],[-2.65,-4.27,.64,1.11],[-2.57,-6.67,1.36,.41],
 [.08,-6.76,.94,.33],[3.26,-5.28,1.61,.98],[3.26,-3.82,.5,.5],
 [-4.97,-.38,.38,1.41],[4.77,-.32,.68,1.38],[1.68,1.09,.49,.35]
];
export function canStand(x:number,z:number,inside:boolean){
 if(inside){
   if(Math.abs(x)>5.07||z>1.13||z< -6.75)return false
 }else if(Math.abs(x)<5.86&&z<1.96&&z> -7.65)return false;
 return !(inside?indoorBlocks:outdoorBlocks).some(([a,b,w,h])=>Math.abs(x-a)<w+.22&&Math.abs(z-b)<h+.22)
}
