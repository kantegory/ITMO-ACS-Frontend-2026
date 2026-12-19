import { bookingsApi, restaurantsApi } from '../api.js';
import { isAuthenticated } from '../auth.js';
import {
  CUISINES, alertHtml, cover, escapeHtml, formatDate, icon, initLayout, plural, priceLevel, showToast,
} from '../common.js';

initLayout();

const root = document.getElementById('restaurant');
const id = Number(new URLSearchParams(location.search).get('id'));
let restaurant;

function averageRating(reviews, fallback) {
  if (!reviews.length) return fallback;
  return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
}

function reviewHtml(r) {
  return `
    <article class="mb-3">
      <div class="d-flex justify-content-between"><strong>${escapeHtml(r.userName)}</strong>
        <span class="rating" aria-label="Оценка ${r.rating} из 5">${icon('star')} ${r.rating}</span></div>
      <p class="mb-1">${escapeHtml(r.text)}</p>
      <small class="text-muted-tb"><time datetime="${r.createdAt}">${formatDate(r.createdAt)}</time></small>
    </article>`;
}

function reviewFormHtml() {
  if (!isAuthenticated()) {
    return `<p class="mb-0"><a class="text-accent" href="login.html?next=${encodeURIComponent(location.pathname + location.search)}">Войдите</a>, чтобы оставить отзыв.</p>`;
  }
  return `
    <form id="review-form">
      <h3 class="h6">Оставить отзыв</h3>
      <div class="row g-2">
        <div class="col-sm-3">
          <label class="visually-hidden" for="review-rating">Оценка</label>
          <select class="form-select" id="review-rating" name="rating">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${n} ★</option>`).join('')}</select>
        </div>
        <div class="col-sm-9">
          <label class="visually-hidden" for="review-text">Текст отзыва</label>
          <input class="form-control" id="review-text" name="text" placeholder="Ваши впечатления" required maxlength="500">
        </div>
      </div>
      <button class="btn btn-outline-secondary btn-sm mt-2" type="submit">Отправить</button>
    </form>`;
}

function render() {
  const r = restaurant;
  const reviews = [...r.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  document.title = `${r.name} — TableBook`;

  root.innerHTML = `
    <nav aria-label="Хлебные крошки">
      <ol class="breadcrumb">
        <li class="breadcrumb-item"><a href="index.html">Рестораны</a></li>
        <li class="breadcrumb-item active" aria-current="page">${escapeHtml(r.name)}</li>
      </ol>
    </nav>
    <div class="row g-4">
      <div class="col-lg-8">
        <div id="photos" class="carousel slide rounded-4 overflow-hidden mb-4" aria-label="Фотографии ресторана">
          <div class="carousel-inner">
            ${r.photos.map((p, i) => `<div class="carousel-item${i ? '' : ' active'}" role="group" aria-label="Фото ${i + 1} из ${r.photos.length}">${cover(p, true)}</div>`).join('')}
          </div>
          <button class="carousel-control-prev" type="button" data-bs-target="#photos" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Предыдущее фото</span></button>
          <button class="carousel-control-next" type="button" data-bs-target="#photos" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Следующее фото</span></button>
        </div>

        <h1 class="h2">${escapeHtml(r.name)}</h1>
        <p class="d-flex flex-wrap gap-3 text-muted-tb">
          <span class="rating" aria-label="Рейтинг ${averageRating(reviews, r.rating)}">${icon('star')} ${averageRating(reviews, r.rating)}</span>
          <span>${icon('pin')} ${escapeHtml(r.city)}, ${escapeHtml(r.address)}</span>
          <span class="badge text-bg-secondary align-self-center">${CUISINES[r.cuisine] ?? r.cuisine}</span>
          ${priceLevel(r.price_level)}
        </p>
        <p>${escapeHtml(r.description)}</p>

        <ul class="nav nav-tabs mt-4" role="tablist">
          <li class="nav-item" role="presentation"><button class="nav-link active" id="menu-tab" data-bs-toggle="tab" data-bs-target="#menu" type="button" role="tab" aria-controls="menu" aria-selected="true">Меню</button></li>
          <li class="nav-item" role="presentation"><button class="nav-link" id="reviews-tab" data-bs-toggle="tab" data-bs-target="#reviews" type="button" role="tab" aria-controls="reviews" aria-selected="false">Отзывы (${reviews.length})</button></li>
        </ul>
        <div class="tab-content card border-top-0 rounded-top-0 p-3 mb-4">
          <div class="tab-pane fade show active" id="menu" role="tabpanel" aria-labelledby="menu-tab">
            ${r.menuItems.map((m) => `
              <div class="menu-item d-flex justify-content-between py-2">
                <div><strong>${escapeHtml(m.name)}</strong><div class="small text-muted-tb">${escapeHtml(m.description)}</div></div>
                <span class="fw-semibold text-nowrap">${m.price} ₽</span>
              </div>`).join('')}
          </div>
          <div class="tab-pane fade" id="reviews" role="tabpanel" aria-labelledby="reviews-tab">
            ${reviews.map(reviewHtml).join('') || '<p class="text-muted-tb">Отзывов пока нет — станьте первым.</p>'}
            <hr>
            ${reviewFormHtml()}
          </div>
        </div>
      </div>

      <aside class="col-lg-4">
        <div class="card shadow-sm filters">
          <div class="card-body">
            <h2 class="h5">Забронировать столик</h2>
            <p class="small text-muted-tb">Вместимость зала — ${r.capacity} ${plural(r.capacity, 'гость', 'гостя', 'гостей')}. Бронь подтверждается сразу.</p>
            ${isAuthenticated()
              ? `<button class="btn btn-accent w-100" data-bs-toggle="modal" data-bs-target="#booking-modal">${icon('calendar')} Выбрать время</button>`
              : `<a class="btn btn-accent w-100" href="login.html?next=${encodeURIComponent(location.pathname + location.search)}">Войдите, чтобы забронировать</a>`}
          </div>
        </div>
      </aside>
    </div>`;

  document.getElementById('booking-title').textContent = `Бронирование: ${r.name}`;
  document.getElementById('review-form')?.addEventListener('submit', submitReview);
}

async function submitReview(event) {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const review = await restaurantsApi.addReview(restaurant.id, {
      rating: Number(form.elements.rating.value),
      text: form.elements.text.value.trim(),
    });
    restaurant.reviews.push(review);
    render();
    bootstrap.Tab.getOrCreateInstance(document.getElementById('reviews-tab')).show();
    showToast('Спасибо за отзыв!');
  } catch (error) {
    showToast(error.message, 'danger');
  }
}

const bookingForm = document.getElementById('booking-form');
const dateInput = document.getElementById('b-date');
dateInput.min = new Date().toISOString().slice(0, 10);
dateInput.value = dateInput.min;

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const errorBox = document.getElementById('booking-error');
  errorBox.innerHTML = '';
  bookingForm.classList.add('was-validated');
  if (!bookingForm.checkValidity()) return;

  const { date, time, guests, comment } = bookingForm.elements;
  const startsAt = `${date.value}T${time.value}:00`;
  if (new Date(startsAt) <= new Date()) {
    errorBox.innerHTML = alertHtml('Выберите время в будущем.');
    return;
  }

  try {
    await bookingsApi.create({
      restaurantId: restaurant.id,
      startsAt,
      guests: Number(guests.value),
      comment: comment.value.trim(),
    });
    bootstrap.Modal.getOrCreateInstance(document.getElementById('booking-modal')).hide();
    bookingForm.reset();
    bookingForm.classList.remove('was-validated');
    dateInput.value = dateInput.min;
    showToast('Столик забронирован! Детали — в разделе «Мои брони».');
  } catch (error) {
    errorBox.innerHTML = alertHtml(error.message);
  }
});

async function load() {
  if (!id) {
    root.innerHTML = alertHtml('Ресторан не указан.', 'warning');
    return;
  }
  try {
    restaurant = await restaurantsApi.get(id);
    render();
  } catch (error) {
    root.innerHTML = alertHtml(error.status === 404 ? 'Ресторан не найден.' : error.message);
  } finally {
    root.setAttribute('aria-busy', 'false');
  }
}

load();
