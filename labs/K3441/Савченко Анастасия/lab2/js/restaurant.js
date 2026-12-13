const restaurantId = Number(new URLSearchParams(window.location.search).get('id'))

function getMenuRow({ name, category, price }) {
  return `
    <tr>
      <td>${name}</td>
      <td>${category}</td>
      <td>${price} ₽</td>
    </tr>
  `
}

function getReviewCard({ author, rating, comment }) {
  return `
    <div class="card mb-3">
      <div class="card-body">
        <h3 class="h6 card-title">${author}, оценка ${rating}</h3>
        <p class="card-text">${comment}</p>
      </div>
    </div>
  `
}

function getTableOption({ id, name, place, seats }) {
  return `<option value="${id}">${name}, ${place}, мест: ${seats}</option>`
}

async function loadRestaurant() {
  const restaurant = await request(`/restaurants/${restaurantId}?_embed=menu&_embed=reviews&_embed=tables`)
  const { name, city, address, cuisine, price, rating, description, opening_time, closing_time, menu, reviews, tables } = restaurant

  document.title = name
  document.querySelector('#name').textContent = name
  document.querySelector('#address').textContent = `${city}, ${address}`
  document.querySelector('#info').innerHTML = `${cuisine} кухня <span class="restaurant-card__price">${price}</span>, рейтинг ${rating}`
  document.querySelector('#description').textContent = description
  document.querySelector('#hours').textContent = `Работаем с ${opening_time} до ${closing_time}`
  document.querySelector('#menu').innerHTML = menu.map(getMenuRow).join('')
  document.querySelector('#reviews').innerHTML = reviews.length ? reviews.map(getReviewCard).join('') : '<p>Отзывов пока нет</p>'
  document.querySelector('#table').innerHTML = tables.map(getTableOption).join('')
}

async function createBooking(event) {
  event.preventDefault()

  const booking = getFormData(event.target)
  booking.tableId = Number(booking.tableId)
  booking.guest_count = Number(booking.guest_count)
  booking.restaurantId = restaurantId
  booking.userId = getUser().id
  booking.status = 'pending'

  await request('/600/bookings', { method: 'POST', body: JSON.stringify(booking) })
  window.location.href = 'bookings.html'
}

async function createReview(event) {
  event.preventDefault()

  const review = getFormData(event.target)
  review.rating = Number(review.rating)
  review.restaurantId = restaurantId
  review.userId = getUser().id
  review.author = getUser().name

  await request('/664/reviews', { method: 'POST', body: JSON.stringify(review) })
  bootstrap.Modal.getInstance('#reviewModal').hide()
  event.target.reset()
  loadRestaurant()
}

function redirectGuests() {
  document.querySelectorAll('[data-auth]').forEach((button) => {
    button.removeAttribute('data-bs-toggle')
    button.addEventListener('click', () => window.location.href = 'login.html')
  })
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar()
  loadRestaurant()

  if (!getToken()) {
    redirectGuests()
  }

  document.querySelector('#bookingForm').addEventListener('submit', createBooking)
  document.querySelector('#reviewForm').addEventListener('submit', createReview)
})
