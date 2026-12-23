const API_URL = 'http://localhost:3000'

const prices = {
  '₽': 'недорого',
  '₽₽': 'средние цены',
  '₽₽₽': 'дорого'
}

const statuses = {
  pending: { text: 'ожидает', color: 'text-bg-warning' },
  confirmed: { text: 'подтверждена', color: 'text-bg-success' },
  cancelled: { text: 'отменена', color: 'text-bg-secondary' }
}

function getToken() {
  return localStorage.getItem('accessToken')
}

function getUser() {
  return JSON.parse(localStorage.getItem('user'))
}

function saveAuth({ accessToken, user }) {
  localStorage.setItem('accessToken', accessToken)
  localStorage.setItem('user', JSON.stringify(user))
}

function logout() {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('user')
  window.location.href = 'login.html'
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' }

  if (getToken()) {
    headers.Authorization = `Bearer ${getToken()}`
  }

  const response = await fetch(API_URL + path, { ...options, headers })

  if (response.status === 401) {
    logout()
    return
  }

  if (!response.ok) {
    throw new Error(await response.json())
  }

  return response.json()
}

function getFormData(form) {
  const data = {}
  new FormData(form).forEach((value, key) => data[key] = value)
  return data
}

function getToday() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('ru-RU')
}

function getIcon(name) {
  return `<svg class="icon" aria-hidden="true" focusable="false"><use href="img/sprite.svg#${name}"></use></svg>`
}

function getPrice(price) {
  return `<span class="restaurant-card__price" aria-hidden="true">${price}</span><span class="visually-hidden">${prices[price]}</span>`
}

function getStatusBadge(status) {
  const { text, color } = statuses[status]
  return `<span class="badge ${color}">${text}</span>`
}

function initNavbar() {
  const button = document.querySelector('#logout')

  if (!getToken()) {
    button.querySelector('span').textContent = 'Войти'
    button.querySelector('use').setAttribute('href', 'img/sprite.svg#login')
    return
  }

  button.addEventListener('click', (event) => {
    event.preventDefault()
    logout()
  })
}
