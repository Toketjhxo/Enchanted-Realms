// Test-only arrow selection. No access to the next random tile.
export function solver(){
 const weights=[16,15,14,13,9,10,11,12,8,7,6,5,1,2,3,4].map(v=>Math.pow(.68,16-v));
 const lines=Array.from({length:4},(_,d)=>Array.from({length:16},(_,i)=>{
   const a=i>>2,b=d<2?i%4:3-i%4;
   return d%2?b*4+a:a*4+b;
 }));
 function shift(b,d){
   const order=lines[d],a=Array(16).fill(0);
   for(let i=0;i<16;i+=4){
     let k=i,prev=0;
     for(let j=i;j<i+4;j++){
       const v=b[order[j]];
       if(!v)continue;
       if(v===prev){a[order[k-1]]*=2;prev=0}
       else {a[order[k++]]=v;prev=v}
     }
   }
   for(let i=0;i<16;i++)if(a[i]!==b[i])return a;
 }
 function quality(b){
   let q=0;
   for(let i=0;i<16;i++){
     q+=b[i]*weights[i];
     if(!b[i])q+=.85;
     else if(b[i]===b[i+4] || (i%4<3&&b[i]===b[i+1]))q+=.45;
   }
   return q;
 }
 function pick(b,depth){
   let best=-1e6,key=-1;
   for(let d=0;d<4;d++){
     const a=shift(b,d);
     if(!a)continue;
     let value=0;
     if(!depth)value=quality(a);
     else {
       let n=0;
       for(let i=0;i<16;i++)if(!a[i]){
         n++;a[i]=2;
         value+=pick(a,depth-1)[0];
         a[i]=0;
       }
       value=value/n+.1*quality(a);
     }
     if(value>best){best=value;key=d}
   }
   return [best,key];
 }
 return b=>pick(b,b.filter(v=>!v).length<6?2:1)[1];
}