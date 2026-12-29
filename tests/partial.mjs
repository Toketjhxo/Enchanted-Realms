import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { fresh, seq, key } from '../src/data.ts';
import assert from 'node:assert/strict';
const server = spawn(process.execPath, ['serve.mjs'], { env: { ...process.env, PORT: '5198' } });
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-unsafe-swiftshader'],
});
const p = await b.newPage();
const press = (k) => p.keyboard.press(k),
  click = (name) => p.getByRole('button', { name }).first().click(),
  save = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
p.setDefaultTimeout(7500);
try {
  await p.addInitScript(() => {
    window.voices = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      if (this.type !== 'sine') window.voices.push(this.type);
      return start.apply(this, args);
    };
  });
  await p.goto('http://127.0.0.1:5198');

  const fixture = async (s) => {
    await p.evaluate(
      ([k, s]) => window.addEventListener('pagehide', () => localStorage.setItem(k, JSON.stringify(s))),
      [key, s],
    );
    await p.reload();
    await click(s.level || s.round?.won ? /^Resume$/ : /^Continue/);
    await p.waitForTimeout(380);
  };
  const s = { ...fresh(),introductions:Array(5).fill(true), met:[true,true,false],x: -6, z: 5 };
  await fixture(s);
  await press('e');
  await p.waitForTimeout(2250);
  assert.ok(await p.evaluate(() => window.voices.filter((t) => t === 'triangle').length > 4));
  await fixture({ ...s, x: 27.1, z: -15.35 });
  await press('e');
  await p.getByText(/Bridge locked|Bridge closed/).waitFor();
  const g = { ...s, side: true, installed: seq(25), met:[true,true,false], x: 13, z: -9 };
  await fixture(g);
  await press('e');
  await p.waitForTimeout(2250);
  assert.ok(await p.evaluate(() => window.voices.filter((t) => t === 'sawtooth').length > 5));
  await fixture({ ...g, x: 7, z: 10, cargo: [8, 9, 10], loaded: seq(8) });
  await p.keyboard.down('w');
  await p.waitForTimeout(550);
  await p.keyboard.up('w');
  await p.waitForTimeout(1400);
  const after = await save();
  assert.equal(after.fallen, 0);
  assert.deepEqual(after.cargo, [8, 9, 10]);
  assert.deepEqual(after.loaded, seq(8));
  assert.equal(Object.keys(after.locations).length, 0);
  const f = { ...g, level: 1, x: 0, z: 2.55, loaded: seq(30) };
  await fixture(f);
  await press('e');
  await click(/Play Moon Blocks/);
  await click(/Start puzzle/);
  await p.waitForTimeout(1400);
  assert.ok((await save()).round.y > 0);
  await press('c');
  assert.equal((await save()).round.held, 0);
  await press('Escape');
  const y = (await save()).round.y;
  await p.waitForTimeout(1200);
  assert.equal((await save()).round.y, y);
  await click(/Resume/);
  for (let i = 0; i < 15 && !(await save()).round.over; i++) await press('Space');
  assert.ok((await save()).round.over && !(await save()).round.won);
  await click(/Restart puzzle/);
  assert.equal((await save()).round.q.length, 30);
  const { begin } = await import('../src/rules.ts');
  f.round = begin(f);
  f.round.won = f.round.over = true;
  await fixture(f);
  await press('p');
  await click(/Main menu/);
  assert.equal(await save(), null);
  console.log('Both dialogue effects, gate lock, safe forest, retry, pause, menu reset passed');
} finally {
  await b.close();
  server.kill();
}
