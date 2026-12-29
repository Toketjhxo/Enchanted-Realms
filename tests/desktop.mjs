import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const server = spawn(process.execPath, ['serve.mjs'], { env: { ...process.env, PORT: '5199' } });
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args: ['--enable-unsafe-swiftshader'],
});
const p = await b.newPage();
const key = (k) => p.keyboard.press(k),
  click = (name) => p.getByRole('button', { name }).first().click(),
  wait = (n) => p.waitForTimeout(n);
try {
  await p.goto('http://127.0.0.1:5199');
  console.log(b.version());
  await click(/New game/);
  await click(/Start mission/);await click(/See you/);
  await p.keyboard.down('w');
  await wait(420);
  await p.keyboard.up('w');
  await key('p');
  await click(/^Settings$/);
  for (let j = 0; j < 4; j++) {
    const slider = p.locator('input').nth(j);
    await slider.press('Home');
    assert.equal(await slider.inputValue(), '0');
    await slider.press('End');
    assert.equal(await slider.inputValue(), '100');
  }
  await click(/Done/);
  await click(/Resume/);
  for (let [width, height] of [
    [1280, 720],
    [1366, 768],
    [2560, 1080],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await wait(500);
    if(await p.getByText('Paused').isVisible()) await click(/Resume/);
    await p.locator('aside').waitFor();
    assert.ok(
      await p.evaluate(
        () =>
          document.querySelector('aside').getBoundingClientRect().right <
          document.querySelector('nav').getBoundingClientRect().left,
      ),
    );
    await key('j');
    await p.locator('main').waitFor();
    assert.ok(
      await p.evaluate(() => document.querySelector('main').getBoundingClientRect().bottom <= innerHeight),
    );
    await key('j');
    await p.locator('aside').waitFor();
    console.log('layout', width, height);
  }
  const info = await p.evaluate(async () => {
    let gl = document.querySelector('canvas').getContext('webgl2'),
      ext = gl.getExtension('WEBGL_debug_renderer_info');
    const start = performance.now();
    let n = 0;
    while (performance.now() - start < 3000) {
      await new Promise(requestAnimationFrame);
      n++;
    }
    return [
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Unknown',
      (1000 * n) / (performance.now() - start),
      JSON.parse(localStorage.getItem('enchanted-moon-grove')).z,
    ];
  });
  console.log(info);
  assert.ok(info[2] < 7);
  await p.evaluate(() => window.dispatchEvent(new Event('blur')));
  await p.getByText('Paused').waitFor();
  await p.reload();
  await click(/Continue/);
  await key('p');
  await click(/Settings/);
  for (let j = 0; j < 4; j++) assert.equal(await p.locator('input').nth(j).inputValue(), '100');
  console.log('Desktop checks passed');
} finally {
  await b.close();
  server.kill();
}
