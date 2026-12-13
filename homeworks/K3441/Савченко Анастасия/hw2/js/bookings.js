let selectedBookingId = null

function getBookingRow({ id, restaurant, table, reservation_date, reservation_start, reservation_end, guest_count, status }) {
  const canCancel = status !== 'cancelled' && reservation_date >= getToday()
  const cancelButton = canCancel ? `<button type="button" class="btn btn-sm btn-outline-danger" data-bs-toggle="modal" data-bs-target="#cancelModal" data-id="${id}" aria-label="Отменить бронь: ${restaurant.name}, ${formatDate(reservation_date)}">Отменить</button>` : ''

  return `
    <tr>
      <td><a href="restaurant.html?id=${restaurant.id}">${restaurant.name}</a></td>
      <td>${formatDate(reservation_date)}</td>
      <td>${reservation_start}-${reservation_end}</td>
      <td>${guest_count}</td>
      <td>${table.name}</td>
      <td>${getStatusBadge(status)}</td>
      <td>${cancelButton}</td>
    </tr>
  `
}

async function loadBookings() {
  const bookings = await request(`/600/bookings?userId=${getUser().id}&_expand=restaurant&_expand=table&_sort=reservation_date&_order=desc`)
  const list = document.querySelector('#bookings')

  if (!bookings.length) {
    list.innerHTML = '<tr><td colspan="7">Броней пока нет</td></tr>'
    return
  }

  list.innerHTML = bookings.map(getBookingRow).join('')
}

async function cancelBooking() {
  await request(`/600/bookings/${selectedBookingId}`, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled' }) })
  loadBookings()
}

document.addEventListener('DOMContentLoaded', () => {
  if (!getToken()) {
    window.location.href = 'login.html'
    return
  }

  initNavbar()
  loadBookings()

  document.querySelector('#cancelModal').addEventListener('show.bs.modal', (event) => {
    selectedBookingId = event.relatedTarget.dataset.id
  })
  document.querySelector('#confirmCancel').addEventListener('click', cancelBooking)
})
