class BookingsApi {
  constructor(instance) {
    this.API = instance
  }

  getByUser = async (userId) => {
    return this.API({
      url: `/600/bookings?_expand=restaurant&_expand=table`,
      params: {
        userId,
        _sort: 'reservation_date',
        _order: 'desc'
      }
    })
  }

  getUpcoming = async (userId, today) => {
    return this.API({
      url: '/600/bookings?_expand=restaurant',
      params: {
        userId,
        status_ne: 'cancelled',
        reservation_date_gte: today,
        _sort: 'reservation_date',
        _limit: 3
      }
    })
  }

  create = async (data) => {
    return this.API({
      method: 'POST',
      url: '/600/bookings',
      data
    })
  }

  cancel = async (id) => {
    return this.API({
      method: 'PATCH',
      url: `/600/bookings/${id}`,
      data: { status: 'cancelled' }
    })
  }
}

export default BookingsApi
