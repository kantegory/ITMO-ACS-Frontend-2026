class ReviewsApi {
  constructor(instance) {
    this.API = instance
  }

  create = async (data) => {
    return this.API({
      method: 'POST',
      url: '/664/reviews',
      data
    })
  }
}

export default ReviewsApi
