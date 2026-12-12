const filters = document.getElementById('filters-form');
const searchInput = document.getElementById('filter-search');


function filterRestaurants() {
    const search = searchInput.value.trim().toLowerCase();
    const cuisine = document.getElementById('filter-cuisine').value;
    const district = document.getElementById('filter-district').value;
    const price = document.getElementById('filter-price').value;
    const restaurants = document.querySelectorAll('[data-cuisine]');
    
    for (const restaurant of restaurants) {
        const name = restaurant.querySelector('.card-title').textContent.toLowerCase();
        const matchesName = name.includes(search);
        const matchesCuisine = cuisine === '' || restaurant.dataset.cuisine === cuisine;
        const matchesDistrict = district === '' || restaurant.dataset.district === district;
        const matchesPrice = price === '' || Number(restaurant.dataset.price) <= Number(price);

        const matches = matchesName && matchesCuisine && matchesDistrict && matchesPrice;
        restaurant.classList.toggle('d-none', !matches);
    }
}

filters.addEventListener('change', filterRestaurants);
searchInput.addEventListener('input', filterRestaurants);
filters.addEventListener('submit', function (event) {
    event.preventDefault();
});
filterRestaurants();
