// Radial stair and gallery share the same dimensions as the timber in library.ts.
export const entranceBook={x:0,z:19};
export const foot=1.77,head=.66,steps=36;
export const rise=(a:number)=>6*(foot-a)/(foot-head);
export function storyFloor(x:number,z:number,prev:number){
 const a=Math.atan2(x,-z),r=Math.hypot(x,z);
 if(r<2.22||z<3.25&&r>24.55||Math.hypot(x-entranceBook.x,z-entranceBook.z)<3.15)return null;
 // Keep the passage between the desks and the spiral stair clear.
 if(prev<1){
   for(const [cx,cz,angle] of [[10.6,10.2,-.33],[9,-11,.21],[-11.6,10.7,-.14],[-17,6.1,.29]]){
     const dx=x-cx,dz=z-cz,c=Math.cos(angle),s=Math.sin(angle);
     if(Math.abs(c*dx-s*dz)<2.86&&Math.abs(s*dx+c*dz)<(cx===-17?1.06:1.55))return null;
   }
   const dx=Math.abs(x)-16,dz=z-14.2;
   if(Math.abs(.825*dx+.565*dz)<2.97&&Math.abs(-.565*dx+.825*dz)<.79)return null;
   if(Math.hypot(x+22,z-8)<1.76||Math.abs(x+20.52)<5.2&&Math.abs(z-3.54+.15*(x+20.52))<.42)return null;
 }
 const u=Math.abs(x);
 if(Math.hypot(u-26,z-3)<3.05)return null;
 if(prev>5.6&&r>23.52&&Math.abs(a-Math.round(a/.636)*.636)<.059&&Math.abs(a)<1.36)return null;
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
