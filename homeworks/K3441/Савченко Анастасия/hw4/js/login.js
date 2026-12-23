async function login(event) {
  event.preventDefault()

  try {
    const data = await request('/login', { method: 'POST', body: JSON.stringify(getFormData(event.target)) })
    saveAuth(data)
    window.location.href = 'index.html'
  } catch (error) {
    const message = document.querySelector('#error')
    message.textContent = error instanceof TypeError ? 'Сервер недоступен, попробуйте позже' : 'Неверный email или пароль'
    message.classList.remove('d-none')
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (getToken()) {
    window.location.href = 'index.html'
    return
  }

  document.querySelector('#authForm').addEventListener('submit', login)
})
