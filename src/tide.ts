export type Tide = {
  cells: number[];
  score: number;
  turns: number;
  over: boolean;
  endless: boolean;
  born: number;
  merged: number[];
  slides: {from:number; to:number; value:number}[];
};

export const arrows = ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
function spawn(board: Tide, random: () => number) {
  const free = board.cells.flatMap((v,i) => v ? [] : [i]);
  board.born = free[Math.floor(random()*free.length)];
  board.cells[board.born] = random() < .9 ? 2 : 4;
}
export function newTide(random = Math.random): Tide {
  const board: Tide = {cells:Array(16).fill(0),score:0,turns:0,over:false,endless:false,born:-1,merged:[],slides:[]};
  spawn(board, random);
  spawn(board, random);
  return board;
}
export const completed = (b: Tide) => !b.endless && b.cells.some(v=>v>=2048);
export const stuck = (cells:number[]) => cells.every((v,i) =>
  v && v!==cells[i+4] && (i%4===3 || v!==cells[i+1]));

export function slide(board:Tide, key:string, random=Math.random):Tide {
  const direction=arrows.indexOf(key);
  if(direction<0 || board.over || completed(board)) return board;
  const next:Tide={...board, cells:Array(16).fill(0),merged:[],slides:[]};
  for(let line=0;line<4;line++){
    const at=(k:number)=>{
      const j=direction>=2?3-k:k;
      return direction%2 ? j*4+line : line*4+j;
    };
    let slot=0, mergeable=false;
    for(let i=0;i<4;i++){
      const from=at(i), value=board.cells[from];
      if(!value)continue;
      const merge:boolean=mergeable && next.cells[at(slot-1)]===value;
      const to=at(merge?slot-1:slot++);
      next.slides.push({from,to,value});
      next.cells[to]+=value;
      if(merge){
        next.score+=2*value;
        next.merged.push(to);
      }
      mergeable=!merge;
    }
  }
  if(next.cells.every((v,i)=>v===board.cells[i]))return board;
  next.turns++;
  spawn(next,random);
  next.over=stuck(next.cells);
  return next;
}
