export const notes=['C','D','E','F','G','A'];
export const pitch=[261.63,293.66,329.63,349.23,392,440];
export const attempts=8;
export function secret(previous:number[]=[]){
 const code=Array.from({length:4},()=>Math.floor(Math.random()*notes.length));
 if(code.join()===previous.join())code[0]=(code[0]+1)%notes.length;
 return code
}
export function score(code:number[],guess:number[]){
 const exact=guess.filter((n,i)=>n===code[i]).length;
 const total=notes.reduce((sum,_,i)=>sum+Math.min(code.filter(n=>n===i).length,guess.filter(n=>n===i).length),0);
 return {exact,other:total-exact}
}
