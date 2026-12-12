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

    if (localStorage.getItem(key)) {
        alert('Профиль с такой почтой уже существует.');
        return;
    }

    const passwordHash = await hashPassword(password);
    const profileData = {
        name: name,
        email: email,
        passwordHash: passwordHash
    };

    localStorage.setItem(key, JSON.stringify(profileData));

    window.location.href = 'login.html';
});
