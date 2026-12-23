function getRestaurantCard({ id, name, city, address, cuisine, price }) {
  return `
    <div class="col-sm-6 col-xl-4 mb-4">
      <div class="card h-100">
        <img src="img/placeholder.svg" class="card-img-top restaurant-card__photo" alt="">
        <div class="card-body">
          <h2 class="h5 card-title">${name}</h2>
          <p class="card-text text-secondary">${getIcon('location')} ${city}, ${address}</p>
          <p class="card-text">${cuisine} кухня ${getPrice(price)}</p>
          <a href="restaurant.html?id=${id}" class="btn btn-outline-primary">Подробнее<span class="visually-hidden"> о ресторане ${name}</span></a>
        </div>
      </div>
    </div>
  `
}

async function loadRestaurants(params = '') {
  const restaurants = await request(`/restaurants?${params}`)
  const list = document.querySelector('#restaurants')

  if (!restaurants.length) {
    list.innerHTML = '<p>Ничего не найдено</p>'
    return
  }

  list.innerHTML = restaurants.map(getRestaurantCard).join('')
}

function search(event) {
  event.preventDefault()

  const params = new URLSearchParams()
  new FormData(event.target).forEach((value, key) => {
    if (value) {
      params.append(key, value)
    }
  })

  loadRestaurants(params.toString())
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar()
  loadRestaurants()
  document.querySelector('#filters').addEventListener('submit', search)
})
