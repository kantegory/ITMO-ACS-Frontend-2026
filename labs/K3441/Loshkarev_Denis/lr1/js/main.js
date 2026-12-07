
const restaurants = [
    {
        id: 1,
        name: "Итальянский дворик",
        cuisine: "Итальянская",
        district: "Центральный",
        price: "$$",
        rating: 4.5,
        image: "https://placehold.co/400x250/e67e22/ffffff?text=Итальянский+дворик",
        description: "Уютный итальянский ресторан с домашней пастой и пиццей."
    },
    {
        id: 2,
        name: "Сакура",
        cuisine: "Японская",
        district: "Северный",
        price: "$$$",
        rating: 4.8,
        image: "https://placehold.co/400x250/e74c3c/ffffff?text=Сакура",
        description: "Суши и роллы из свежайших ингредиентов."
    },
    {
        id: 3,
        name: "Теремок",
        cuisine: "Русская",
        district: "Южный",
        price: "$",
        rating: 4.2,
        image: "https://placehold.co/400x250/2ecc71/ffffff?text=Теремок",
        description: "Традиционная русская кухня: блины, борщ, пельмени."
    },
    {
        id: 4,
        name: "Генацвале",
        cuisine: "Грузинская",
        district: "Центральный",
        price: "$$",
        rating: 4.7,
        image: "https://placehold.co/400x250/9b59b6/ffffff?text=Генацвале",
        description: "Хачапури, хинкали и грузинское вино."
    },
    {
        id: 5,
        name: "Пицца Романа",
        cuisine: "Итальянская",
        district: "Южный",
        price: "$",
        rating: 4.0,
        image: "https://placehold.co/400x250/f39c12/ffffff?text=Пицца+Романа",
        description: "Быстрая и вкусная пицца с доставкой."
    },
    {
        id: 6,
        name: "Москва",
        cuisine: "Русская",
        district: "Центральный",
        price: "$$$",
        rating: 4.9,
        image: "https://placehold.co/400x250/3498db/ffffff?text=Москва",
        description: "Ресторан высокой русской кухни."
    }
];

function renderRestaurants(data) {
    const container = document.getElementById('restaurantsContainer');
    const noResults = document.getElementById('noResults');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    if (data.length === 0) {
        noResults.classList.remove('d-none');
        return;
    }
    
    noResults.classList.add('d-none');
    
    data.forEach(restaurant => {
        const col = document.createElement('div');
        col.className = 'col-sm-6 col-lg-4';
        col.innerHTML = `
            <div class="card rb-restaurant-card shadow-sm">
                <img src="${restaurant.image}" class="card-img-top" alt="${restaurant.name}">
                <div class="card-body">
                    <h5 class="card-title">${restaurant.name}</h5>
                    <p class="card-text text-muted small">${restaurant.description}</p>
                    <div class="mb-2">
                        <span class="badge bg-primary">${restaurant.cuisine}</span>
                        <span class="badge bg-secondary">${restaurant.price}</span>
                    </div>
                    <p class="text-warning mb-2">
                        ${'★'.repeat(Math.floor(restaurant.rating))}${restaurant.rating % 1 ? '☆' : ''}
                        <span class="text-muted">(${restaurant.rating})</span>
                    </p>
                    <a href="restaurant.html" class="btn btn-outline-primary w-100">Подробнее</a>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

function filterRestaurants() {
    const cuisine = document.getElementById('filterCuisine')?.value || '';
    const district = document.getElementById('filterDistrict')?.value || '';
    const price = document.getElementById('filterPrice')?.value || '';
    
    const filtered = restaurants.filter(r => {
        const matchCuisine = !cuisine || r.cuisine === cuisine;
        const matchDistrict = !district || r.district === district;
        const matchPrice = !price || r.price === price;
        return matchCuisine && matchDistrict && matchPrice;
    });
    
    renderRestaurants(filtered);
}

function initFilters() {
    const filterCuisine = document.getElementById('filterCuisine');
    const filterDistrict = document.getElementById('filterDistrict');
    const filterPrice = document.getElementById('filterPrice');
    const btnReset = document.getElementById('btnResetFilters');
    
    if (filterCuisine) filterCuisine.addEventListener('change', filterRestaurants);
    if (filterDistrict) filterDistrict.addEventListener('change', filterRestaurants);
    if (filterPrice) filterPrice.addEventListener('change', filterRestaurants);
    
    if (btnReset) {
        btnReset.addEventListener('click', () => {
            if (filterCuisine) filterCuisine.value = '';
            if (filterDistrict) filterDistrict.value = '';
            if (filterPrice) filterPrice.value = '';
            renderRestaurants(restaurants);
        });
    }
}

function initBooking() {
    const btnSubmit = document.getElementById('btnSubmitBooking');
    if (!btnSubmit) return;
    
    btnSubmit.addEventListener('click', () => {
        const date = document.getElementById('bookingDate').value;
        const time = document.getElementById('bookingTime').value;
        
        if (!date || !time) {
            alert('Пожалуйста, выберите дату и время!');
            return;
        }
        
        alert(`Столик забронирован на ${date} в ${time}!`);
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('bookingModal'));
        if (modal) modal.hide();
        
        document.getElementById('bookingForm').reset();
    });
}

function initForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Вход выполнен! (демо)');
            window.location.href = 'profile.html';
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = document.getElementById('regPassword').value;
            const confirm = document.getElementById('regPasswordConfirm').value;
            
            if (password !== confirm) {
                alert('Пароли не совпадают!');
                return;
            }
            
            alert('Регистрация успешна! (демо)');
            window.location.href = 'login.html';
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderRestaurants(restaurants);
    initFilters();
    initBooking();
    initForms();
});