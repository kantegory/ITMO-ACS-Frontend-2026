function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.onsubmit = async e => {
        e.preventDefault();

        try {
            const data = await api('/login', 'POST', {
                email: document.getElementById('loginEmail').value,
                password: document.getElementById('loginPassword').value
            });

            setAuth(data);
            location.href = 'profile.html';
        } catch (err) {
            alert('Ошибка входа: ' + err.message);
        }
    };
}

function initRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    form.onsubmit = async e => {
        e.preventDefault();

        const pass = document.getElementById('regPassword').value;
        const passConfirm = document.getElementById('regPasswordConfirm').value;

        if (pass !== passConfirm) {
            alert('Пароли не совпадают');
            return;
        }

        try {
            await api('/register', 'POST', {
                name: document.getElementById('regName').value,
                email: document.getElementById('regEmail').value,
                password: pass
            });

            alert('Регистрация успешна');
            location.href = 'login.html';
        } catch (err) {
            alert('Ошибка регистрации: ' + err.message);
        }
    };
}

async function initProfile() {
    const nameEl = document.getElementById('userName');
    if (!nameEl) return;

    const user = getUser();

    if (!user) {
        location.href = 'login.html';
        return;
    }

    nameEl.textContent = user.name || user.email;
    document.getElementById('userEmail').textContent = user.email;

    document.getElementById('logoutBtn').onclick = () => {
        logout();
        location.href = 'login.html';
    };

    const tbody = document.getElementById('bookingsBody');

    try {
        const list = await api(`/bookings?userId=${user.id}`);

        if (!list.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-muted">
                        Бронирований пока нет
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = list.map(b => `
            <tr>
                <td>${b.restaurantName}</td>
                <td>${b.date}</td>
                <td>${b.time}</td>
                <td>${b.guests}</td>
                <td><span class="badge bg-warning text-dark">${b.status}</span></td>
            </tr>
        `).join('');
    } catch {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-danger">
                    Ошибка загрузки
                </td>
            </tr>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initLogin();
    initRegister();
    initProfile();
});
