const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync(require('node:path').join(__dirname, 'public/assets/js/theme.js'), 'utf8');

function openPage({ darkSystem = false, saved = null } = {}) {
  const dataset = {};
  const attributes = {};
  const listeners = {};
  const storage = new Map(saved ? [['reserva.hw4.theme', saved]] : []);
  const icon = { href: '', setAttribute(name, value) { this[name] = value; } };
  const button = {
    setAttribute: (name, value) => { attributes[name] = value; },
    querySelector: () => icon,
    addEventListener: (name, fn) => { listeners[name] = fn; }
  };
  const media = {
    matches: darkSystem,
    addEventListener: (name, fn) => { listeners[`media:${name}`] = fn; }
  };
  const document = {
    documentElement: { dataset },
    querySelector: () => button,
    addEventListener: (name, fn) => { listeners[name] = fn; }
  };
  vm.runInNewContext(script, {
    document,
    window: { matchMedia: () => media },
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    }
  });
  listeners.DOMContentLoaded();
  return { dataset, attributes, storage, icon, listeners, media };
}

test('theme follows the system until the user chooses one, then persists', () => {
  const page = openPage({ darkSystem: true });
  assert.equal(page.attributes['aria-pressed'], 'true');
  assert.equal(page.icon.href, 'assets/images/icons.svg#icon-sun');
  assert.equal(page.dataset.theme, undefined);
  page.media.matches = false;
  page.listeners['media:change']();
  assert.equal(page.attributes['aria-pressed'], 'false');
  assert.equal(page.icon.href, 'assets/images/icons.svg#icon-moon');
  page.listeners.click();
  assert.equal(page.dataset.theme, 'dark');
  assert.equal(page.storage.get('reserva.hw4.theme'), 'dark');
  assert.equal(page.attributes['aria-pressed'], 'true');
  assert.equal(page.icon.href, 'assets/images/icons.svg#icon-sun');
  page.media.matches = true;
  page.listeners['media:change']();
  assert.equal(page.dataset.theme, 'dark');
  const nextPage = openPage({ saved: page.storage.get('reserva.hw4.theme') });
  assert.equal(nextPage.dataset.theme, 'dark');
  nextPage.listeners.click();
  assert.equal(nextPage.dataset.theme, 'light');
  assert.equal(nextPage.icon.href, 'assets/images/icons.svg#icon-moon');
});
