// Radial stair and gallery share the same dimensions as the timber in library.ts.
export const foot=1.77,head=.66,steps=36;
export const rise=(a:number)=>6*(foot-a)/(foot-head);
export function storyFloor(x:number,z:number,prev:number){
 const a=Math.atan2(x,-z),r=Math.hypot(x,z);
 if(r<2.22||z<3.25&&r>24.55||Math.hypot(x,z-19)<3.15||Math.hypot(Math.abs(x)-4.5,z-11)<.87)return null;
 // Hinged entry leaves, paired towers, writing desks and the reading seats.
 const u=Math.abs(x);
 if(z>10.9&&z<15.26&&Math.abs(u-4.28)<.51||Math.hypot(u-26,z-3)<3.05)return null;
 if(prev>5.6&&r>23.52&&Math.abs(a-Math.round(a/.636)*.636)<.059&&Math.abs(a)<1.36)return null;
 if(z>5&&r>25.4&&r<29.45&&Math.abs(Math.abs(a)-(Math.PI-.27-Math.round((Math.PI-.27-Math.abs(a))/.24)*.24))<.055&&Math.abs(a)<2.92)return null;
 const stair=a>head&&a<foot&&r>14&&r<18;
 const upper=prev>5.6&&!stair;
 if(stair&&(r<14.4||r>17.6))return null;
 if(upper){
   if(Math.abs(a)>1.64||r<18.55&&!(r>14.4&&a>.47&&a<=head))return null;
 }else if(!stair&&r>13.65&&r<18.33&&a>.45&&a<foot-.002)return null;
 if(!stair&&r>11.94&&r<16.45&&Math.abs(a+1.12)<.2)return null;
 const y=stair?rise(a):upper?6:0;
 return Math.abs(y-prev)>.46?null:y;
}
