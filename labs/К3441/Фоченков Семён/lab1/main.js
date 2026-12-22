import {request, applyTheme, chooseTheme, preferredTheme, followTheme, delta} from '/shared/client.js'
const $ = id => document.getElementById(id)
const api = location.pathname.startsWith('/lab2')
$('stage').textContent = api ? '02 / Данные из API' : '01 / Макет на Bootstrap'
applyTheme(preferredTheme())
followTheme(applyTheme)
$('theme').onclick = () => chooseTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
let name = api ? (await request('me').catch(()=>null))?.name : 'demo'
let selected = []
let generation = 0
function count(length) {
  $('count').textContent = 'Найдено ' + length + ' · Выбрано ' + selected.length + ' из 2'
  $('compare').disabled = selected.length !== 2
}
async function load() {
  const current = ++generation
  $('error').textContent = ''
  const q = $('q').value.trim().toLowerCase()
  const kind = $('kind').value
  const tbody = document.querySelector('tbody')
  tbody.replaceChildren()
  selected = []
  $('summary').hidden = true
  count(0)
  try {
    const data = api ? await request('models' + (kind ? '?kind=' + encodeURIComponent(kind) : ''))
      : await fetch('/sample.json').then(r=>r.json())
    if (current !== generation) return
    const rows = data.filter(m=>(!kind || m.kind === kind) && m.name.toLowerCase().includes(q))
    count(rows.length)
    for (const model of rows) {
      const tr = tbody.insertRow()
      const label = document.createElement('label')
      const box = document.createElement('input')
      box.type = 'checkbox'
      label.append(box,model.name)
      tr.insertCell().append(label)
      for (const v of [model.kind, model.step]) {
        const cell = tr.insertCell()
        cell.className = 'optional'
        cell.textContent = v
      }
      const meter = document.createElement('span')
      meter.className = 'meter'
      const bar = document.createElement('i')
      bar.style.width = model.quality + '%'
      meter.append(bar)
      tr.insertCell().append(meter, model.quality + ' %')
      tr.insertCell().textContent = model.latency + ' мс'
      box.onchange = () => {
        if (box.checked) selected.push(model)
        else selected = selected.filter(x=>x.id !== model.id)
        for (const [i,input] of [...tbody.querySelectorAll('input')].entries()) {
          input.disabled = !input.checked && (selected.length >= 2 || (selected.length && rows[i].kind !== selected[0].kind))
        }
        tr.classList.toggle('chosen',box.checked)
        $('summary').hidden = true
        count(rows.length)
      }
    }
  } catch(e) { $('error').textContent = e.message }
}
function render() {
  $('error').textContent = ''
  let page = location.hash.slice(1) || 'list'
  if (!name && page !== 'register') page='login'
  const register = page === 'register'
  $('auth').hidden = !['login','register'].includes(page)
  $('profile').hidden = page !== 'profile'
  $('list').hidden = page !== 'list'
  $('who').textContent = 'Псевдоним — ' + (name || '')
  $('title').textContent = register ? 'Регистрация' : 'Вход'
  $('submit').textContent = register ? 'Создать аккаунт' : 'Войти'
  $('switch').textContent = register ? 'Уже есть аккаунт' : 'Регистрация'
  $('switch').href = register ? '#login' : '#register'
  $('pass').autocomplete = register ? 'new-password' : 'current-password'
  if(page === 'list') load()
}
$('auth').querySelector('form').onsubmit = async e=>{
  e.preventDefault()
  const data = {name:$('alias').value,password:$('pass').value}
  try {
    name = api ? (await request(location.hash === '#register' ? 'register' : 'login', data)).name : data.name
    $('pass').value = ''
    if (location.hash === '#list') render()
    else location.hash = 'list'
  } catch(e) { $('error').textContent = e.message }
}
$('out').onclick = async () => {
  try { if(api) await request('logout',{}) }
  catch(e) { $('error').textContent = e.message; return }
  name = null
  location.hash = 'login'
}
$('filters').onsubmit = e=>{e.preventDefault();load()}
$('compare').onclick = () => {
  const [a,b] = selected
  $('summary').textContent = b.name + ' относительно ' + a.name + ' — точность ' + delta(a.quality,b.quality) + ' п. п., время ' + delta(a.latency,b.latency) + ' мс.'
  $('summary').hidden = false
}
window.addEventListener('hashchange',render)
render()
