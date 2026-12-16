function showToast(message, type = 'success') {
    const announcer = document.getElementById('notification-status');
    if (announcer) announcer.textContent = message;
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type} border-0 position-fixed bottom-0 end-0 m-3`;
    toast.style.zIndex = 2000;
    toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body"></div>
      <button type="button" class="btn-close icon-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Закрыть уведомление"><svg class="icon" aria-hidden="true" focusable="false"><use href="assets/icons.svg#x-lg"></use></svg></button>
    </div>`;
    toast.querySelector('.toast-body').textContent = message;
    document.body.appendChild(toast);
    if (!window.bootstrap) {
        toast.classList.add('show');
        setTimeout(() => toast.remove(), 2500);
        return;
    }
    new bootstrap.Toast(toast, { delay: 2500 }).show();
    toast.addEventListener('hidden.bs.toast', () => toast.remove());
}

async function initSearchPage() {
    const container = document.getElementById('property-list');
    if (!container) return;

    const status = document.getElementById('search-status');
    container.textContent = 'Загрузка каталога...';
    status.textContent = container.textContent;
    let properties;
    try {
        properties = await api('/properties');
    } catch (error) {
        container.textContent = error.message;
        status.textContent = error.message;
        return;
    }

    const filters = {
        query: document.getElementById('search-query'),
        type: document.getElementById('filter-type'),
        city: document.getElementById('filter-city'),
        price: document.getElementById('filter-price'),
        priceValue: document.getElementById('filter-price-value')
    };

    function updatePrice() {
        const price = Number(filters.price.value).toLocaleString('ru-RU');
        filters.priceValue.textContent = price + ' ₽';
        filters.price.setAttribute('aria-valuetext', price + ' рублей');
    }
    filters.price.addEventListener('input', updatePrice);

    function render() {
        const q = (filters.query.value || '').toLowerCase().trim();
        const type = filters.type.value;
        const city = filters.city.value;
        const maxPrice = Number(filters.price.value) || Infinity;

        const list = properties.filter(p => {
            const matchQuery = !q || p.title.toLowerCase().includes(q);
            const matchType = !type || p.type === type;
            const matchCity = !city || p.city === city;
            const matchPrice = p.price <= maxPrice;

            return matchQuery && matchType && matchCity && matchPrice;
        });

        status.textContent = list.length ? 'Количество найденных объектов: ' + list.length : 'Объекты не найдены.';
        if (!list.length) {
            container.innerHTML = `<div class="col-12 text-center text-muted py-5">
        <h3 class="h5">Ничего не найдено</h3><p>Попробуйте изменить параметры поиска.</p></div>`;
            return;
        }

        container.innerHTML = list.map(p => `
      <div class="col-md-6 col-lg-4">
        <div class="card property-card h-100">
          <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.title)}">
          <div class="card-body d-flex flex-column">
            <h3 class="h6 card-title">${escapeHtml(p.title)}</h3>
            <p class="text-muted small mb-2">
              <svg class="icon" aria-hidden="true" focusable="false"><use href="assets/icons.svg#geo-alt"></use></svg> ${escapeHtml(p.city)} • ${p.rooms} комн. • ${p.area} м²
            </p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="price-tag">${p.price.toLocaleString('ru-RU')} ₽/мес</span>
              <a href="property.html?id=${p.id}" class="btn btn-sm btn-outline-primary"
                 aria-label="Подробнее: ${escapeHtml(p.title)}">Подробнее</a>
            </div>
          </div>
        </div>
      </div>`).join('');
    }

    // Слушатели: инпут ввода срабатывает при наборе текста
    filters.query.addEventListener('input', render);
    [filters.type, filters.city].forEach(el => el.addEventListener('change', render));
    filters.price.addEventListener('input', render);

    document.getElementById('btn-reset').addEventListener('click', () => {
        filters.query.value = '';
        filters.type.value = '';
        filters.city.value = '';
        filters.price.value = 200000;
        updatePrice();
        render();
    });

    render();
}

const tokenKey = 'rentalAccessToken';
let currentUser;
let activeChat;

function getToken() {
    return localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey);
}

function clearSession() {
    localStorage.removeItem(tokenKey);
    sessionStorage.removeItem(tokenKey);
    currentUser = null;
}

function escapeHtml(value) {
    const span = document.createElement('span');
    span.textContent = value;
    return span.innerHTML.replaceAll('"', '&quot;');
}

async function api(path, { method = 'GET', body, authorized = false } = {}) {
    const headers = { Accept: 'application/json' };
    if (body) headers['Content-Type'] = 'application/json';
    if (authorized) headers.Authorization = 'Bearer ' + getToken();

    let response;
    try {
        response = await fetch(path, { method, headers, body: JSON.stringify(body) });
    } catch {
        throw new Error('Сервер недоступен. Попробуйте ещё раз.');
    }

    const data = await response.json().catch(() => null);
    if (response.ok && data !== null) return data;
    if (authorized && response.status === 401) {
        clearSession();
        location.href = 'login.html';
    }

    const messages = {
        'Cannot find user': 'Неверная почта или пароль.',
        'Incorrect password': 'Неверная почта или пароль.',
        'Email already exists': 'Этот адрес уже зарегистрирован.'
    };
    const detail = typeof data === 'string' ? data : '';
    if (!detail && response.status === 404 && path.startsWith('/properties/')) {
        throw new Error('Объект не найден.');
    }
    throw new Error(messages[detail] || detail || 'Не удалось выполнить запрос.');
}

function initAuthNavbar() {
    document.querySelectorAll('.guest-only').forEach(el => {
        el.style.display = currentUser ? 'none' : '';
    });
    document.querySelectorAll('.auth-only').forEach(el => {
        el.style.display = currentUser ? 'inline-flex' : '';
    });
    document.querySelectorAll('.user-name-display').forEach(el => {
        el.textContent = currentUser?.name || '';
    });
}

window.logout = function () {
    clearSession();
    location.href = 'index.html';
};

function initAuthForm() {
    const form = document.querySelector('#login-form, #register-form');
    if (!form) return;

    const register = form.id === 'register-form';
    const submit = form.querySelector('[type="submit"]');
    const errorMessage = form.querySelector('.form-error');
    const password = form.elements.namedItem('password');
    const confirmation = form.elements.namedItem('password2');
    const confirmationFeedback = document.getElementById('reg-password2-error');
    const fields = Array.from(form.querySelectorAll('input[required]'));

    function updateValidation() {
        if (confirmation) {
            const mismatch = confirmation.value !== '' && confirmation.value !== password.value;
            confirmation.setCustomValidity(mismatch ? 'Пароли не совпадают.' : '');
            confirmationFeedback.textContent = mismatch ? 'Пароли не совпадают.' : 'Повторите пароль (минимум 6 символов).';
        }
        fields.forEach(field => {
            if (field.validity.valid) field.removeAttribute('aria-invalid');
            else field.setAttribute('aria-invalid', 'true');
        });
    }

    form.addEventListener('input', () => {
        errorMessage.textContent = '';
        if (form.classList.contains('was-validated')) updateValidation();
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        errorMessage.textContent = '';
        form.classList.add('was-validated');
        updateValidation();
        if (!form.checkValidity()) {
            errorMessage.textContent = 'Проверьте отмеченные поля.';
            fields.find(field => !field.validity.valid)?.focus();
            return;
        }

        const values = new FormData(form);
        const body = { email: values.get('email'), password: values.get('password') };
        if (register) {
            body.name = values.get('name');
            body.phone = values.get('phone');
        }

        submit.disabled = true;
        try {
            const { accessToken } = await api(register ? '/register' : '/login', { method: 'POST', body });
            clearSession();
            const storage = document.getElementById('remember')?.checked ? localStorage : sessionStorage;
            storage.setItem(tokenKey, accessToken);
            location.href = 'cabinet.html';
        } catch (error) {
            errorMessage.textContent = error.message;
            submit.disabled = false;
        }
    });
}

function renderRental(rental, property) {
    const rented = rental.kind === 'rented';
    return `
        <div class="col-12">
            <div class="card border-0 shadow-sm h-100">
                <div class="card-body">
                    <div class="d-flex justify-content-between">
                        <h2 class="h6 mb-1">${escapeHtml(property.title)}</h2>
                        <span class="badge ${rented ? 'bg-success' : 'bg-warning text-dark'}">${rented ? 'Активна' : 'Сдаётся'}</span>
                    </div>
                    <p class="text-muted small mb-2">${escapeHtml(property.city)} • ${escapeHtml(rental.details)}</p>
                    <p class="price-tag mb-2">${property.price.toLocaleString('ru-RU')} ₽/мес</p>
                    <div class="d-flex gap-2">
                        <a href="property.html?id=${property.id}" class="btn btn-sm btn-outline-primary"
                           aria-label="Открыть объект: ${escapeHtml(property.title)}">Открыть объект</a>
                        <button type="button" class="btn btn-sm btn-primary" data-chat="${property.id}"
                                aria-haspopup="dialog" aria-controls="chatModal"
                                aria-label="Чат: ${escapeHtml(property.title)}">Чат</button>
                    </div>
                </div>
            </div>
        </div>`;
}

async function initCabinetPage() {
    const status = document.getElementById('cabinet-status');
    if (!status) return;
    if (!currentUser) {
        location.href = 'login.html';
        return;
    }

    try {
        const [rentals, deals, properties] = await Promise.all([
            api('/rentals', { authorized: true }),
            api('/deals', { authorized: true }),
            api('/properties')
        ]);
        const propertiesById = new Map(properties.map(property => [property.id, property]));
        const name = currentUser.name || currentUser.email;
        document.getElementById('user-greeting').textContent = name;
        document.getElementById('avatar-letter').textContent = name.charAt(0).toUpperCase();

        for (const kind of ['rented', 'renting']) {
            const cards = rentals.filter(rental => rental.kind === kind && propertiesById.has(rental.propertyId));
            document.querySelector('#tab-' + kind + ' .row').innerHTML = cards
                .map(rental => renderRental(rental, propertiesById.get(rental.propertyId))).join('') ||
                '<p class="text-muted">Пока нет объектов.</p>';
        }
        document.querySelector('#tab-history tbody').innerHTML = deals.map(deal => `
            <tr>
                <td>${escapeHtml(deal.date)}</td>
                <td>${escapeHtml(propertiesById.get(deal.propertyId)?.title || 'Объект недоступен')}</td>
                <td>${deal.amount.toLocaleString('ru-RU')} ₽</td>
                <td>${escapeHtml(deal.status)}</td>
            </tr>`).join('') || '<tr><td colspan="4" class="text-muted">Пока нет сделок.</td></tr>';

        document.querySelectorAll('[data-chat]').forEach(button => {
            const property = propertiesById.get(Number(button.dataset.chat));
            button.addEventListener('click', () => openChat(property, button));
        });
        status.hidden = true;
        document.getElementById('cabinet-content').classList.remove('d-none');
    } catch (error) {
        status.textContent = error.message;
    }
}

async function initPropertyPage() {
    const status = document.getElementById('property-status');
    if (!status) return;

    try {
        const id = new URLSearchParams(location.search).get('id') ?? '1';
        const property = await api('/properties/' + encodeURIComponent(id));
        document.title = property.title + ' — Аренда жилья';
        document.getElementById('prop-title').textContent = property.title;
        document.getElementById('prop-price').textContent = property.price.toLocaleString('ru-RU') + ' ₽/мес';
        document.getElementById('prop-city').textContent = property.city;
        document.getElementById('prop-rooms').textContent = property.rooms + ' комн.';
        document.getElementById('prop-area').textContent = property.area + ' м²';
        document.getElementById('prop-desc').textContent = property.desc;
        document.getElementById('prop-owner').textContent = property.owner;
        document.getElementById('prop-owner-letter').textContent = property.owner.charAt(0);
        document.getElementById('prop-conditions').innerHTML = property.conditions
            .map(condition => '<li>' + escapeHtml(condition) + '</li>').join('');
        const photo = document.getElementById('main-photo');
        photo.src = property.img;
        photo.alt = property.title;

        const button = document.getElementById('btn-chat');
        button.addEventListener('click', () => openChat(property, button));
        status.hidden = true;
        document.getElementById('property-content').classList.remove('d-none');
    } catch (error) {
        status.textContent = error.message;
    }
}

function renderChatMessage(message) {
    const own = message.from === 'me';
    const time = message.time.includes('T') ? new Date(message.time).toLocaleString('ru-RU') : message.time;
    return `
            <div class="mb-3 p-2 rounded ${own ? 'chat-message-own text-end' : 'bg-body-tertiary'}">
                <strong>${own ? 'Вы' : escapeHtml(message.name)}</strong>
                <p class="mb-1 small">${escapeHtml(message.text)}</p>
                <small class="text-muted">${escapeHtml(time)}</small>
            </div>`;
}

async function openChat(property, button) {
    if (!currentUser) {
        location.href = 'login.html';
        return;
    }
    if (activeChat) return;
    const chat = { propertyId: property.id, opener: button };
    activeChat = chat;
    button.disabled = true;
    try {
        const messages = await api('/messages?propertyId=' + property.id, { authorized: true });
        document.getElementById('chat-title').textContent = 'Чат — ' + property.title;
        document.getElementById('chat-input').value = '';
        document.getElementById('chat-error').textContent = '';
        document.getElementById('chat-messages').innerHTML = messages.map(renderChatMessage).join('') ||
            '<p class="text-muted text-center py-3" id="empty-chat">Пока нет сообщений. Напишите первым!</p>';
        bootstrap.Modal.getOrCreateInstance(document.getElementById('chatModal')).show();
    } catch (error) {
        activeChat = null;
        showToast(error.message, 'danger');
    } finally {
        button.disabled = false;
    }
}

function initChatHandlers() {
    const modal = document.getElementById('chatModal');
    if (!modal) return;

    const input = document.getElementById('chat-input');
    const button = document.getElementById('chat-send');
    const errorMessage = document.getElementById('chat-error');
    input.maxLength = 2000;
    const send = async () => {
        const chat = activeChat;
        const text = input.value.trim();
        if (!chat || !text || button.disabled) return;

        errorMessage.textContent = '';
        button.disabled = true;
        input.disabled = true;
        try {
            const message = await api('/messages', {
                method: 'POST', body: { propertyId: chat.propertyId, text }, authorized: true
            });
            if (activeChat === chat) {
                input.value = '';
                document.getElementById('empty-chat')?.remove();
                const messages = document.getElementById('chat-messages');
                messages.insertAdjacentHTML('beforeend', renderChatMessage(message));
                messages.scrollTop = messages.scrollHeight;
            }
        } catch (error) {
            if (activeChat === chat) errorMessage.textContent = error.message;
        } finally {
            button.disabled = false;
            input.disabled = false;
            if (activeChat === chat) input.focus();
        }
    };

    button.addEventListener('click', send);
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            send();
        }
    });
    modal.addEventListener('shown.bs.modal', () => {
        const messages = document.getElementById('chat-messages');
        messages.scrollTop = messages.scrollHeight;
        input.focus();
    });
    modal.addEventListener('hide.bs.modal', () => {
        if (modal.contains(document.activeElement)) document.activeElement.blur();
    });
    modal.addEventListener('hidden.bs.modal', () => {
        activeChat?.opener.focus();
        activeChat = null;
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    initSearchPage();
    initAuthForm();
    initChatHandlers();

    if (getToken()) {
        try {
            currentUser = await api('/me', { authorized: true });
        } catch (error) {
            const status = document.getElementById('cabinet-status');
            if (status) status.textContent = error.message;
            else initPropertyPage();
            return;
        }
    }
    initAuthNavbar();
    initCabinetPage();
    initPropertyPage();
});
