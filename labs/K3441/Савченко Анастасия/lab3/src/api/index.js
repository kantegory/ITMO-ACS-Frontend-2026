import instance from '@/api/instance'
import AuthApi from '@/api/auth'
import UsersApi from '@/api/users'
import RestaurantsApi from '@/api/restaurants'
import ReviewsApi from '@/api/reviews'
import BookingsApi from '@/api/bookings'

const authApi = new AuthApi(instance)
const usersApi = new UsersApi(instance)
const restaurantsApi = new RestaurantsApi(instance)
const reviewsApi = new ReviewsApi(instance)
const bookingsApi = new BookingsApi(instance)

export {
  authApi,
  usersApi,
  restaurantsApi,
  reviewsApi,
  bookingsApi
}
