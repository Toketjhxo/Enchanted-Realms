import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
const executablePath =
  process.env.CHROME_PATH ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/chromium',
  ].find(existsSync);
const server = spawn(process.execPath, ['serve.mjs'], {
  env: { ...process.env, PORT: '5197' },
  stdio: 'pipe',
});
let browser;
try {
  browser = await chromium.launch({
    executablePath,
    args: ['--enable-unsafe-swiftshader', '--no-proxy-server'],
  });
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on('console', (e) => {
    if (e.type() === 'error') console.log(e.text().slice(0, 200));
  });
  p.setDefaultTimeout(15000);
  const key = (k) => p.keyboard.press(k),
    click = (name) => p.getByRole('button', { name }).first().click(),
    wait = (n) => p.waitForTimeout(n),
    shot = async (name) => {
      await wait(700);
      await p.screenshot({ path: 'tests/shots/' + name + '.jpg', quality: 81 });
    };
  await p.goto('http://127.0.0.1:5197');
  await shot('title');
  const { best } = await import('./rules.mjs');
  const { fresh, seq, key: storage, groveGate, forestBridge,islands,landing,fields } = await import('../src/data.ts');
  const save = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), storage);
  async function fixture(s) {
    await p.evaluate(
      ([k, s]) => window.addEventListener('pagehide', () => localStorage.setItem(k, JSON.stringify(s))),
      [storage, s],
    );
    await p.reload();
    await click(s.round?.won || s.level ? /^Resume$/ : /^Continue/);
    await wait(300);
  }
  await click(/New game/);
  await click('coat Rose');
  await p.getByLabel('Explorer name').fill('Luna');
  await shot('character');
  await click(/Start mission/);await click(/See you/);
  await shot('spawn');
  console.log('Pointer lock', await p.evaluate(() => !!document.pointerLockElement));
  await key('g');
  await wait(550);
  assert.equal((await save()).z, 7);
  await p.mouse.move(640, 350);
  await p.mouse.move(720, 357, { steps: 5 });
  await wait(600);
  console.log('yaw', (await save()).yaw);
  assert.notEqual((await save()).yaw, 0);
  assert.equal((await save()).name, 'Luna');
  assert.equal(await p.locator('.belt>span').count(),10);
  await key('m');await p.locator('.pin1').hover();
  assert.match(await p.locator('#islandInfo').innerText(),/Build this bridge/);
  await p.locator('.pin2').hover();await shot('locked-map');
  assert.match(await p.locator('#islandInfo').innerText(),/Build this bridge/);
  await key('m');await wait(250);
  await fixture({...fresh(),introductions:Array(5).fill(true),...fields[0][0]});
  await key('e');
  await wait(210);
  assert.equal((await save()).parts.length, 1);
  await fixture({ ...fresh(),introductions:Array(5).fill(true), met:[true,true,false],x: -6, z: 5 });
  await key('e');
  await wait(1100);await shot('lotje');
  await p.getByRole('heading', { name: 'Lotje' }).waitFor();
  await fixture({ ...fresh(),introductions:Array(5).fill(true), x: 6, z: 8, parts: [1, 2, 3] });
  await shot('crater');
  await p.keyboard.down('w');
  await wait(600);
  await p.keyboard.up('w');
  await wait(1500);
  assert.equal((await save()).parts.length, 0);
  assert.equal((await save()).fallen, 1);
  await fixture({ ...fresh(),introductions:Array(5).fill(true), x: 0, z: 2.6, parts: [24], installed: seq(24) });
  await key('e');
  await click(/Install all/);
  await shot('built');
  const base = {
    ...fresh(),introductions:Array(5).fill(true),
    ...landing(1,30),yaw:islands[1].yaw,
    installed: seq(25),
    settings: { ...fresh().settings, slow: true },
  };
  await fixture(base);
  await key('m');await p.locator('.pin1').hover();
  assert.match(await p.locator('#islandInfo').innerText(),/20 blocks/);
  await shot('forest-map');await key('m');await wait(200);
  await key('e');await shot('tree-forestBridge');
  await click(/^Back/);
  const walkDeck=async (outward,step='w')=>{
    await p.keyboard.down('Shift');await p.keyboard.down(step);
    await p.waitForFunction(([k,out])=>JSON.parse(localStorage[k]).side===out,[storage,outward],{timeout:25000});
    await p.keyboard.up(step);await p.keyboard.up('Shift');
  };
  await walkDeck(true);
  await shot('forest');
  const grove = { ...base, side: true, met:[true,true,false], x: 13, z: -9 };
  await fixture(grove);
  await key('e');
  await wait(1100);await shot('foxy');
  await p.getByRole('heading', { name: 'Foxy' }).waitFor();
  await fixture({ ...grove, x: groveGate.x, z: groveGate.z - 2.6, loaded: seq(20) });
  await key('e');
  await p.getByText(/Bridge locked|Bridge closed/).waitFor();
  await fixture({ ...grove, x: 0, z: 2.51, loaded: seq(16), cargo: [16, 17, 18, 19] });
  await key('e');
  await click(/Load all/);
  await shot('loom');
  await click(/Play Moon Blocks/);
  await click(/Start puzzle/);
  for (let j = 0; j < 20; j++) {
    const r = (await save()).round;
    if (r.over) break;
    for (let k of best(r))
      await key({ '↻': 'ArrowUp', '←': 'ArrowLeft', '→': 'ArrowRight', '⤓': 'Space' }[k]);
    if (j === 6) await shot('blocks');
  }
  await p.locator('.victory').waitFor();
  await shot('victory');
  const won = await save();
  assert.ok(won.side && won.round.won);
  await click(/Walk to the moon bridge/);
  await fixture({ ...won, yaw: Math.PI, x: groveGate.x, z: groveGate.z - 2.6 });
  await walkDeck(false);
  assert.equal((await save()).side, false);
  await shot('return');
  assert.ok((await save()).z<0);
  await key('m');await p.locator('.pin1').hover();
  assert.match(await p.locator('#islandInfo').innerText(),/30 blocks/);
  await key('m');await wait(250);
  await walkDeck(true,'s');
  assert.equal((await save()).level, 1);
  await p.reload();
  await p.locator('.pause').waitFor();
  assert.equal(await p.getByRole('button', { name: /Main menu/ }).count(), 0);
  assert.deepEqual(errors, []);
  console.log('Mission checks passed');
} finally {
  await browser?.close();
  server.kill();
}
