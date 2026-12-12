async function loadRestaurants() {
    const list = document.getElementById('restaurant-list');
    const template = document.getElementById('restaurant-card');

    try {
        const response = await fetch('http://127.0.0.1:3000/restaurants');

        if (!response.ok) {
            throw new Error('Ошибка API: ' + response.status);
        }

        const restaurants = await response.json();

        for (const restaurant of restaurants) {
            const card = template.content.firstElementChild.cloneNode(true);

            card.querySelector('.card-title').textContent = restaurant.name;
            card.querySelector('.card-text').textContent =
                `${restaurant.cuisine} кухня | ${restaurant.district} район | Средний чек ${restaurant.price} ₽`;
            card.querySelector('a').href = restaurant.page;

            card.dataset.cuisine = restaurant.cuisine;
            card.dataset.district = restaurant.district;
            card.dataset.price = restaurant.price;

            list.appendChild(card);
        }

        filterRestaurants();
    } catch (error) {
        list.textContent = 'Не удалось загрузить рестораны.';
        console.error(error);
    }
}

loadRestaurants();