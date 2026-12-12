const form = document.getElementById('login-form');

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('exampleInputEmail1').value.trim().toLowerCase();
    const password = document.getElementById('exampleInputPassword1').value;
    const profile = JSON.parse(localStorage.getItem('profile' + email));
    const passwordHash = await hashPassword(password);

    if (!profile || profile.passwordHash !== passwordHash) {
        alert('Неверная почта или пароль.');
        return;
    }

    const currentUser = {
        name: profile.name,
        email: profile.email
    };

    localStorage.setItem('current-user', JSON.stringify(currentUser));
    window.location.href = 'account.html';
});