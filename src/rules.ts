import { seq, shapes, blockType, total } from './data.ts';
export const width = 8,
  height = 14;
export const goalLines = (level: number) => 5 + level * 4;
export const fallTime = (level: number, lines: number) =>
  Math.max(260, 1120 * Math.pow(0.86, level) - lines * 32);
export const rotate = (a: number[][]) => a[0].map((_, x) => a.map((row) => row[x]).reverse());
export function begin(s: { level: number; side: boolean; loaded: number[]; installed: number[] }) {
  if (!s.side || s.loaded.length !== total(s) || s.installed.length !== 25) throw Error('Loom not ready');
  const q = s.loaded.map((id) => blockType(id));
  return {
    target: goalLines(s.level),
    b: seq(height).map(() => seq(width).map(() => -1)),
    shape: shapes[q[0]],
    q,
    x: 2,
    y: 0,
    lines: 0,
    score: 0,
    delay: false,
    over: false,
    won: false,
    held: -1,
    swapped: false,
    combo: 0,
  };
}
export type Round = ReturnType<typeof begin>;
export function fits(s: Round, x = s.x, y = s.y, a = s.shape) {
  return a.every((r, j) => r.every((v, k) => !v || s.b[y + j]?.[x + k] === -1));
}
export function landing(s: Round) {
  let y = s.y;
  while (fits(s, s.x, y + 1)) y++;
  return y;
}
function spawn(s: Round) {
  if (!s.q.length && s.held !== -1) {
    s.q = [s.held];
    s.held = -1;
  }
  if (!s.q.length) {
    s.over = true;
    s.won = s.lines >= s.target;
    return;
  }
  s.shape = shapes[s.q[0]];
  s.y = 0;
  s.x = Math.floor((width - s.shape[0].length) / 2);
  s.delay = false;
  s.over = !fits(s);
}
export function move(old: Round, k: string) {
  if (old.over) return old;
  const s = { ...old };
  if (k === 'C') {
    if (s.swapped || (s.held === -1 && s.q.length === 1)) return old;
    s.q = s.q.slice(1);
    if (s.held !== -1) s.q.unshift(s.held);
    s.held = old.q[0];
    s.swapped = true;
    spawn(s);
  } else if (k === '↻') {
    const a = rotate(s.shape);
    for (const [d, h] of [
      [0, 0],
      [-1, 0],
      [1, 0],
      [-2, 0],
      [2, 0],
      [0, -1],
      [0, -2],
    ])
      if (s.y + h >= 0 && fits(s, s.x + d, s.y + h, a)) {
        s.shape = a;
        s.x += d;
        s.y += h;
        break;
      }
  } else if (k === '←' || k === '→') {
    const x = s.x + (k === '←' ? -1 : 1);
    if (fits(s, x)) s.x = x;
  } else if (k === '↓' && fits(s, s.x, s.y + 1)) {
    s.y++;
    s.delay = false;
  } else if (k === '↓' && !s.delay) s.delay = true;
  else if (k === '⤓' || k === '↓') {
    let b = s.b.map((r) => [...r]),
      y = landing(s);
    s.shape.forEach((r, j) =>
      r.forEach((v, x) => {
        if (v) b[y + j][s.x + x] = s.q[0];
      }),
    );
    b = b.filter((r) => r.includes(-1));
    const n = height - b.length;
    s.combo = n ? s.combo + 1 : 0;
    s.score += 10 + 100 * n * n + Math.max(0, s.combo - 1) * 50;
    s.lines += n;
    while (b.length < height) b.unshift(Array(width).fill(-1));
    s.b = b;
    s.q = s.q.slice(1);
    s.swapped = false;
    spawn(s);
  }
  return s;
}
