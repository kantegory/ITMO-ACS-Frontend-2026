const form = document.getElementById('login-form');

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('exampleInputEmail1').value.trim().toLowerCase();
    const password = document.getElementById('exampleInputPassword1').value;
   
    try {
        const response = await fetch('http://127.0.0.1:3000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            alert('Вход не удался. Проверь почту и пароль.');
            return;
        }

        const data = await response.json();

        localStorage.setItem('current-user', JSON.stringify(data.user));
        localStorage.setItem('accessToken', data.accessToken);
        window.location.href = 'account.html';
    } catch (error) {
        alert('Не удалось связаться с сервером.');
        console.error(error);
    }
});