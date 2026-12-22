const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const script = fs.readFileSync(require('node:path').join(__dirname, 'public/assets/js/theme.js'), 'utf8');

function openPage({ darkSystem = false, saved = null } = {}) {
  const dataset = {};
  const attributes = {};
  const listeners = {};
  const storage = new Map(saved ? [['reserva.hw3.theme', saved]] : []);
  const icon = { textContent: '' };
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
  assert.equal(page.dataset.theme, undefined);
  page.media.matches = false;
  page.listeners['media:change']();
  assert.equal(page.attributes['aria-pressed'], 'false');
  page.listeners.click();
  assert.equal(page.dataset.theme, 'dark');
  assert.equal(page.storage.get('reserva.hw3.theme'), 'dark');
  assert.equal(page.attributes['aria-pressed'], 'true');
  page.media.matches = true;
  page.listeners['media:change']();
  assert.equal(page.dataset.theme, 'dark');
  const nextPage = openPage({ saved: page.storage.get('reserva.hw3.theme') });
  assert.equal(nextPage.dataset.theme, 'dark');
  nextPage.listeners.click();
  assert.equal(nextPage.dataset.theme, 'light');
});
