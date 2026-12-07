async function renderRestaurants() {
    const box = document.getElementById('restaurantsContainer');
    const noResults = document.getElementById('noResults');
    const fCuisine = document.getElementById('filterCuisine');
    const fDistrict = document.getElementById('filterDistrict');
    const fPrice = document.getElementById('filterPrice');

    const params = new URLSearchParams();

    if (fCuisine.value) params.append('cuisine', fCuisine.value);
    if (fDistrict.value) params.append('district', fDistrict.value);
    if (fPrice.value) params.append('price', fPrice.value);

    const query = params.toString();

    try {
        const list = await api('/restaurants' + (query ? '?' + query : ''));

        box.innerHTML = '';
        noResults.classList.toggle('d-none', list.length > 0);

        list.forEach(r => {
            box.insertAdjacentHTML('beforeend', `
                <div class="col-sm-6 col-lg-4">
                    <div class="card rb-restaurant-card shadow-sm h-100">
                        <img src="${r.image}" class="card-img-top" alt="${r.name}">
                        <div class="card-body">
                            <h5 class="card-title">${r.name}</h5>
                            <p class="card-text text-muted small">${r.description}</p>
                            <div class="mb-2">
                                <span class="badge bg-primary">${r.cuisine}</span>
                                <span class="badge bg-secondary">${r.price}</span>
                            </div>
                            <a href="restaurant.html?id=${r.id}" class="btn btn-outline-primary w-100">
                                Подробнее
                            </a>
                        </div>
                    </div>
                </div>
            `);
        });
    } catch (e) {
        box.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    Не удалось загрузить рестораны
                </div>
            </div>
        `;
        console.error(e);
    }
}

function initIndex() {
    if (!document.getElementById('restaurantsContainer')) return;

    const fCuisine = document.getElementById('filterCuisine');
    const fDistrict = document.getElementById('filterDistrict');
    const fPrice = document.getElementById('filterPrice');
    const btnReset = document.getElementById('btnResetFilters');

    fCuisine.onchange = renderRestaurants;
    fDistrict.onchange = renderRestaurants;
    fPrice.onchange = renderRestaurants;

    btnReset.onclick = () => {
        fCuisine.value = '';
        fDistrict.value = '';
        fPrice.value = '';
        renderRestaurants();
    };

    renderRestaurants();
}

document.addEventListener('DOMContentLoaded', initIndex);
