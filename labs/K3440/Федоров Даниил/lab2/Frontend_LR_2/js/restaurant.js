async function loadRestaurant() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || '1';
    const info = document.getElementById('restaurant-info');

    try {
        const response = await fetch('http://127.0.0.1:3000/restaurants/' + encodeURIComponent(id));

        if (!response.ok) {
            throw new Error('Ошибка API: ' + response.status);
        }

        const restaurant = await response.json();

        document.getElementById('restaurant-name').textContent = restaurant.name;
        info.textContent =
            `${restaurant.cuisine} кухня | ${restaurant.district} район | Средний чек ${restaurant.price} ₽`;
        document.title = restaurant.name + ' | Рестораны СПБ';

        const photo = document.createElement('img');
        photo.src = restaurant.image;
        photo.alt = 'Интерьер ресторана ' + restaurant.name;
        photo.className = 'img-fluid mb-3 restaurant-photo';
        document.getElementById('restaurant-photo').appendChild(photo);

        const menu = document.getElementById('restaurant-menu');
        for (const dish of restaurant.menu) {
            const item = document.createElement('li');
            item.textContent = `${dish.name} - ${dish.price} ₽`;
            menu.appendChild(item);
        }

        const reviews = document.getElementById('restaurant-reviews');
        const template = document.getElementById('review-template');

        for (const review of restaurant.reviews) {
            const quote = template.content.cloneNode(true);
            quote.querySelector('p').textContent = review.text;
            quote.querySelector('figcaption').textContent = `${review.author} | ${review.rating}/5`;
            reviews.appendChild(quote);
        }

        document.getElementById('restaurant-details').classList.remove('d-none');
    } catch (error) {
        info.textContent = 'Не удалось загрузить информацию о ресторане.';
        console.error(error);
    }
}

loadRestaurant();