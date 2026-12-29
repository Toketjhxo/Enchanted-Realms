import {landing,region,stepAcross,groveGate,distance} from '../src/data.ts';
export function cross(s,i){
 const from=region(s),target=from?groveGate:landing(i),dir=from?{x:0,z:1}:landing(i,1);
 if((from&&from!==i)||distance(s,target)>1)return false;
 for(let j=0;j<330;j++){
   s.x+=dir.x*.35;s.z+=dir.z*.35;
   if(stepAcross(s))return true;
   if(!s.span&&j>2)return false;
 }
 return false;
}
