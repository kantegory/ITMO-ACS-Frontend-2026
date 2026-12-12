#!/usr/bin/env node
// Repeat the normal UI input; never writes localStorage or calls game internals.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = __dirname;
const solutions = JSON.parse(fs.readFileSync(path.join(root, 'solutions.json')));
const output = path.resolve(process.env.REPLAY_OUTPUT || path.join(root, 'replay-output'));
fs.mkdirSync(output, { recursive: true });
const records = [];
const save = () => fs.writeFileSync(path.join(output, 'progress.json'), JSON.stringify(records, null, 2) + '\n');

async function cssGame(context, name, url) {
  const page = await context.newPage();
  await page.goto(url);
  for (const s of solutions[name]) {
    await page.waitForFunction(n => document.querySelector('#level-counter .current')?.textContent === String(n), s.level);
    await page.locator('#code').fill(s.solution);
    await page.waitForFunction(() => !document.querySelector('#next').classList.contains('disabled'));
    records.push({ game: name, level: s.level, solution: s.solution, accepted: true,
      marker: await page.locator(`.level-marker[data-level="${s.level - 1}"]`).getAttribute('class'),
      time: new Date().toISOString() });
    save();
    if (s.level === solutions[name].length) await page.screenshot({ path: path.join(output, `${name}-last-level.png`) });
    await page.locator('#next').click();
  }
  await page.locator('#share').waitFor({ state: 'visible' });
  await page.locator('#level-indicator').click();
  await page.screenshot({ path: path.join(output, `${name}-complete.png`) });
  if (await page.locator('.level-marker.solved').count() !== solutions[name].length) throw new Error(`${name}: missing solved marker`);
  return page;
}

async function gitGame(context) {
  const page = await context.newPage();
  await page.goto('https://learngitbranching.js.org/?locale=ru_RU');
  const input = page.locator('#commandTextField');
  const send = async command => { await input.fill(command); await input.press('Enter'); };
  const close = page.getByRole('button', { name: 'Close', exact: true });
  await close.waitFor({ state: 'visible' });
  await close.click();
  await close.waitFor({ state: 'detached' });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  for (const [index, s] of solutions.git.entries()) {
    if (index > 0) {
      const cancel = page.getByText('Отмена', { exact: true });
      await cancel.waitFor({ state: 'visible', timeout: 15000 });
      await cancel.click();
      await cancel.waitFor({ state: 'detached' });
      await page.waitForTimeout(900);
    }
    if (s.id === 'remote1') {
      await send('levels');
      await page.locator('.modalView.show:has(.levelDropdownView)').waitFor({ state: 'visible' });
      await page.waitForTimeout(900);
      await page.locator('.levelDropdownTab[data-id="remote"]').click();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(900);
    }
    // Built-in level options suppress explanatory popups only. The goal and
    // actual Git simulation still validate the command sequence normally.
    await send('level ' + s.id + ' --noIntroDialog --noStartCommand');
    await page.waitForFunction(title => document.querySelector('#levelToolbarMount')?.textContent.includes(title), s.title.trim());
    await page.waitForTimeout(1500);
    await send(s.solution);
    await page.waitForFunction(id => document.querySelector('#levelIcon-' + id)?.classList.contains('solved'), s.id, { timeout: 90000 });
    records.push({ game: 'git', level: s.id, solution: s.solution, accepted: true,
      marker: await page.locator('#levelIcon-' + s.id).getAttribute('class'), time: new Date().toISOString() });
    save();
    console.log('Accepted:', s.id);
  }
  await page.screenshot({ path: path.join(output, 'git-last-level.png') });
  return page;
}

(async () => {
  const browser = await chromium.launch({ headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {}) });
  try {
    const context = await browser.newContext({ viewport: { width: 1500, height: 1000 }, locale: 'ru-RU' });
    await cssGame(context, 'froggy', 'https://flexboxfroggy.com/#ru');
    await cssGame(context, 'garden', 'https://cssgridgarden.com/#ru');
    await gitGame(context);
    if (records.length !== 72) throw new Error(`Expected 72 accepted records, got ${records.length}`);
    console.log('Completed all 72 tasks. Evidence:', output);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
