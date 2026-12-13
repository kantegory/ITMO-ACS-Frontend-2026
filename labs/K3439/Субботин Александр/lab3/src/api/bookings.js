import { ownList } from '@/api/instance'

class BookingsApi {
  constructor(instance) {
    this.API = instance
  }

  // Список json-server-auth сам не фильтрует, поэтому userId передаём явно. Сортирует сервер: по дате,
  // а внутри дня по времени. Проверка доступа json-server-auth сравнивает адрес запроса с собранным
  // заново через querystring.stringify, где запятая записана как %2C. axios оставляет запятую как есть,
  // и тогда адреса не совпадают (401). URLSearchParams кодирует запятую — параметры передаём им
  getByUser = (userId) => ownList(async () => {
    const response = await this.API.get('/bookings', {
      params: new URLSearchParams({ userId, _expand: 'restaurant', _sort: 'date,time', _order: 'desc,desc' }),
    })
    return response.data
  })

  create = async (data) => {
    const response = await this.API.post('/bookings', data)
    return response.data
  }

  cancel = async (id) => {
    const response = await this.API.patch(`/bookings/${id}`, { status: 'cancelled' })
    return response.data
  }
}

export default BookingsApi
