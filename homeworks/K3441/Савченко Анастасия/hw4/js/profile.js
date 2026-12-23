function getBookingItem({ restaurant, restaurantId, reservation_date, reservation_start, reservation_end, guest_count, status }) {
  return `
    <li class="list-group-item">
      ${getIcon('calendar')} <a href="restaurant.html?id=${restaurantId}">${restaurant.name}</a>, ${formatDate(reservation_date)}, ${reservation_start}-${reservation_end}, гостей: ${guest_count}
      ${getStatusBadge(status)}
    </li>
  `
}

async function loadProfile() {
  const { name, email, phone_num } = await request(`/600/users/${getUser().id}`)
  const form = document.querySelector('#profileForm')

  document.querySelector('#userName').textContent = name
  document.querySelector('#userEmail').textContent = `Email: ${email}`
  document.querySelector('#userPhone').textContent = `Телефон: ${phone_num}`

  form.name.value = name
  form.email.value = email
  form.phone_num.value = phone_num
}

async function loadBookings() {
  const bookings = await request(`/600/bookings?userId=${getUser().id}&_expand=restaurant&status_ne=cancelled&reservation_date_gte=${getToday()}&_sort=reservation_date&_limit=3`)
  const list = document.querySelector('#bookings')

  if (!bookings.length) {
    list.innerHTML = '<li class="list-group-item">Броней пока нет</li>'
    return
  }

  list.innerHTML = bookings.map(getBookingItem).join('')
}

async function updateProfile(event) {
  event.preventDefault()

  const data = getFormData(event.target)
  await request(`/600/users/${getUser().id}`, { method: 'PATCH', body: JSON.stringify(data) })
  localStorage.setItem('user', JSON.stringify({ ...getUser(), ...data }))
  bootstrap.Modal.getInstance('#profileModal').hide()
  loadProfile()
}

document.addEventListener('DOMContentLoaded', () => {
  if (!getToken()) {
    window.location.href = 'login.html'
    return
  }

  initNavbar()
  loadProfile()
  loadBookings()
  document.querySelector('#profileForm').addEventListener('submit', updateProfile)
})
