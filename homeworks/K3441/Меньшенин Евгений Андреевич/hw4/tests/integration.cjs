const { chromium, firefox } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const hw = path.basename(path.resolve(__dirname, '..'));
const base = process.env.BASE_URL || `http://127.0.0.1:8766/${hw}`;
(async () => {
  const browser = await (process.env.BROWSER === 'firefox' ? firefox : chromium).launch();
  const context = await browser.newContext({ colorScheme: 'dark' });
  const page = await context.newPage();
  const checks = [];
  async function check(name, action) { try { await action(); checks.push({ name, passed: true }); } catch (e) { checks.push({ name, passed: false, error: e.message }); } }
  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await check('Favorite exposes state and announces both transitions', async () => {
    const button = page.locator('[data-favorite]').first();
    assert.equal(await button.getAttribute('aria-pressed'), 'false');
    await button.click(); assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.match(await page.getByRole('status').textContent(), /сохранён/);
    await button.click(); assert.equal(await button.getAttribute('aria-pressed'), 'false');
  });
  await check('Skip link reaches main with keyboard', async () => {
    await page.reload(); await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('skip-link')), true);
    await page.keyboard.press('Enter'); assert.equal(await page.evaluate(() => document.activeElement.id), 'main-content');
  });
  await page.goto(`${base}/search.html`);
  await check('Filtering announces empty state and reset restores six recipes', async () => {
    await page.getByLabel('Поиск', { exact: true }).fill('несуществующее блюдо');
    assert.match(await page.locator('[data-result-count]').textContent(), /0 рецептов/);
    assert.equal(await page.locator('[data-result-count]').getAttribute('role'), 'status');
    assert.equal(await page.locator('[data-recipe-card]:visible').count(), 0);
    await page.getByRole('button', { name: 'Сбросить', exact: true }).click();
    assert.equal(await page.locator('[data-recipe-card]:visible').count(), 6);
  });
  await page.goto(`${base}/login.html`);
  await check('Invalid form focuses email and describes error; valid submission clears state', async () => {
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'email');
    assert.equal(await page.locator('#email').getAttribute('aria-invalid'), 'true');
    assert.ok(await page.locator('#email').getAttribute('aria-describedby'));
    await page.getByLabel('Электронная почта').fill('cook@example.com');
    await page.getByLabel('Пароль', { exact: true }).fill('good-password');
    await page.getByRole('button', { name: 'Войти', exact: true }).click();
    assert.equal(await page.locator('#email').getAttribute('aria-invalid'), 'false');
    assert.match(await page.getByRole('status').textContent(), /успешно вошли/);
  });
  await page.goto(`${base}/recipe.html`);
  await check('Comment submission preserves literal user text and announces addition', async () => {
    const text = '<img src=x onerror=alert(1)> Мой комментарий';
    await page.getByLabel('Ваш комментарий').fill(text);
    await page.getByRole('button', { name: 'Опубликовать', exact: true }).click();
    assert.match(await page.locator('[data-comments]').textContent(), /<img src=x/);
    assert.equal(await page.locator('[data-comments] img').count(), 0);
    assert.match(await page.getByRole('status').textContent(), /Комментарий опубликован/);
  });
  await page.goto(`${base}/community.html`);
  await check('Follow keeps author context and visible label; like count name stays current', async () => {
    const follow = page.locator('[data-follow]').first();
    await follow.click();
    assert.equal(await follow.getAttribute('aria-pressed'), 'true');
    assert.match(await follow.getAttribute('aria-label'), /Вы подписаны.*Анна Котова/);
    await follow.click();
    assert.equal(await follow.getAttribute('aria-pressed'), 'false');
    assert.match(await follow.getAttribute('aria-label'), /Подписаться.*Анна Котова/);
    const like = page.locator('[data-like]').first();
    await like.click();
    assert.equal(await like.getAttribute('aria-pressed'), 'true');
    assert.match(await like.getAttribute('aria-label'), new RegExp(like ? (await like.textContent()).trim() : ''));
  });
  await page.goto(`${base}/profile.html`);
  await check('Tabs work with keyboard and modal returns focus', async () => {
    const saved = page.getByRole('tab', {name: 'Сохранённые', exact:true});
    await saved.focus(); await page.keyboard.press('ArrowRight');
    assert.equal(await page.getByRole('tab', {name:'Мои публикации'}).getAttribute('aria-selected'),'true');
    const opener = page.getByRole('button', {name:'Редактировать профиль'});
    await opener.click(); await page.getByRole('dialog', {name:'Редактировать профиль'}).waitFor({state:'visible'});
    await page.waitForFunction(() => document.activeElement?.classList.contains('modal'));
    await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({state:'hidden'});
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-bs-target') === '#editProfile');
    assert.equal(await opener.evaluate(el => el === document.activeElement), true);
  });
  if (hw !== 'hw2') {
    await page.goto(`${base}/index.html`);
    await check('System theme, explicit preference across pages, reset and changing OS preference', async () => {
      assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'dark');
      await page.getByLabel('Цветовая тема').selectOption('light');
      assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'light');
      await page.goto(`${base}/search.html`);
      assert.equal(await page.getByLabel('Цветовая тема').inputValue(), 'light');
      assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'light');
      await page.getByLabel('Цветовая тема').selectOption('system');
      assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'dark');
      await page.emulateMedia({ colorScheme: 'light' });
      await page.waitForFunction(() => document.documentElement.getAttribute('data-bs-theme') === 'light');
      assert.equal(await page.locator('html').getAttribute('data-bs-theme'), 'light');
    });
  }
  await page.goto(`${base}/index.html`);
  await check('Shared SVG icons have rendered geometry', async () => {
    assert.ok(await page.locator('svg.icon use').count() >= 10, 'Expected shared sprite icons in the page');
    await page.waitForFunction(() => [...document.querySelectorAll('svg.icon')].filter(svg => svg.getBoundingClientRect().width > 0).every(svg => svg.getBBox().width > 0 && svg.getBBox().height > 0));
  });
  await page.setViewportSize({width:390,height:844});
  await check('Mobile menu sprite renders and opens navigation', async () => {
    const menu = page.getByRole('button', {name:'Открыть меню'});
    assert.ok(await menu.locator('svg').evaluate(svg=>svg.getBBox().width)>0);
    await menu.click(); await page.getByRole('link',{name:'Сообщество',exact:true}).first().waitFor({state:'visible'});
    assert.equal(await menu.getAttribute('aria-expanded'),'true');
  });
  await browser.close();
  fs.writeFileSync(path.join(__dirname, '../evidence', `integration-${process.env.BROWSER || 'chromium'}.json`), JSON.stringify({date:new Date().toISOString(), browser:process.env.BROWSER || 'chromium', checks},null,2));
  for (const c of checks) console.log(`${c.passed ? 'PASS' : 'FAIL'} ${c.name}${c.error ? ': '+c.error : ''}`);
  process.exitCode = checks.every(c => c.passed) ? 0 : 1;
})().catch(e => {console.error(e);process.exitCode=1;});
