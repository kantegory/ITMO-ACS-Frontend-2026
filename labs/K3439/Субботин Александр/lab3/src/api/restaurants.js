// Рестораны вместе с кухней и районом (_expand). Рейтинг и число отзывов хранит и пересчитывает
// сервер (server.js), поэтому для карточек отзывы не нужны — только для страницы ресторана
const CARD_PARAMS = { _expand: ['cuisine', 'district'] }
const PAGE_PARAMS = { _expand: ['cuisine', 'district'], _embed: ['menu', 'reviews'] }

class RestaurantsApi {
  constructor(instance) {
    this.API = instance
  }

  // params — фильтры, которые выполняет сервер: q, cuisineId, districtId, priceLevel, rating_gte,
  // feature, _sort, _order, _limit
  getAll = async (params = {}) => {
    const response = await this.API.get('/restaurants', { params: { ...CARD_PARAMS, ...params } })
    return response.data
  }

  getById = async (id) => {
    const response = await this.API.get(`/restaurants/${id}`, { params: PAGE_PARAMS })
    return response.data
  }

  // Рейтинг после нового отзыва: сервер уже пересчитал его, забираем только сам ресторан
  getRating = async (id) => {
    const response = await this.API.get(`/restaurants/${id}`)
    const { rating, reviewsCount } = response.data
    return { rating, reviewsCount }
  }
}

export default RestaurantsApi
