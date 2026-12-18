import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { filterRecipes, normalize, youtubeId } from '../src/lib/recipes.js'
const { recipes } = JSON.parse(
  fs.readFileSync(new URL('../db.seed.json', import.meta.url), 'utf8'),
)
const filters = {
  query: '',
  time: '',
  type: '',
  difficulty: '',
  ingredients: ['chickpea', 'cauliflower', 'coconut-milk'],
  sort: 'new',
}
test('Фильтр требует все выбранные ингредиенты и учитывает время', () => {
  assert.deepEqual(
    filterRecipes(recipes, filters).map((item) => item.id),
    [1],
  )
  assert.deepEqual(filterRecipes(recipes, { ...filters, time: '30' }), [])
  assert.equal(recipes.length, 4)
  assert.equal(normalize('  ЗЕЛЁНЫЙ  '), 'зеленый')
})
test('Ссылки YouTube: разрешённые адреса и отказ постороннему домену', () => {
  assert.equal(youtubeId('https://youtu.be/HYc0xGTDFzI'), 'HYc0xGTDFzI')
  assert.equal(
    youtubeId('https://www.youtube.com/watch?v=HYc0xGTDFzI'),
    'HYc0xGTDFzI',
  )
  assert.equal(youtubeId(''), '')
  assert.throws(() => youtubeId('https://example.com/watch?v=HYc0xGTDFzI'))
})
