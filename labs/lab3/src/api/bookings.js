import client from './client'

export async function getBookings(userId) {
  const { data } = await client.get('/bookings', { params: { userId, _sort: 'date,time', _order: 'desc,desc' } })
  return data
}

export async function createBooking(booking) {
  const { data } = await client.post('/bookings', booking)
  return data
}
