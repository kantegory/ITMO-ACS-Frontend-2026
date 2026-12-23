async function register(event) {
  event.preventDefault()

  try {
    const data = await request('/register', { method: 'POST', body: JSON.stringify(getFormData(event.target)) })
    saveAuth(data)
    window.location.href = 'index.html'
  } catch (error) {
    const message = document.querySelector('#error')
    message.textContent = error instanceof TypeError ? 'Сервер недоступен, попробуйте позже' : 'Пользователь с таким email уже зарегистрирован'
    message.classList.remove('d-none')
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (getToken()) {
    window.location.href = 'index.html'
    return
  }

  document.querySelector('#authForm').addEventListener('submit', register)
})
