const form = document.getElementById('register-form');

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('exampleInputEmail1').value.trim().toLowerCase();
    const password = document.getElementById('exampleInputPassword1').value;
    const key = 'profile' + email;

    if (name === '') {
        alert('Пожалуйста, введите ваше имя.');
        return;     
    }

    try{
        const response = await fetch('http://127.0.0.1:3000/signup', {
            method: 'POST',
            headers: {'content-type': 'application/json'},
            body: JSON.stringify({ name, email, password })
        });

        if (!response.ok) {
            alert('Ошибка регистрации: ' + response.status);
            return;
        }

        window.location.href = 'login.html';

    } catch (error) {
        alert('Не удалось связаться с сервером');
        console.error(error);
    }
});
