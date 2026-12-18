// ЛР2: пароль проверяет сервер, браузер получает JWT и публичные данные аккаунта.
const destination = new URLSearchParams(location.search).get('next');
if (destination) $('.auth-alternative a').href += '?next=' + encodeURIComponent(nextPage());
function showAuthError(message) {$('#auth-error').textContent=message;$('#auth-error').hidden=false;}
async function submitAuth(route, form) {
  const button = form.querySelector('button[type=submit]');
  button.disabled = true; $('#auth-error').hidden = true;
  try {
    const fields = form.elements;
    const data = {email:fields.email.value.trim().toLowerCase(),password:fields.password.value};
    if (route === 'register') {
      data.name=fields.name.value.trim();
      if (data.name.length<2) throw new Error('Введите имя минимум из двух символов.');
      if (data.password!==fields.confirm.value) throw new Error('Пароли не совпадают.');
    }
    await API.authenticate(route,data);
    location.href=nextPage();
  } catch (error) {showAuthError(error.message);}
  finally {button.disabled=false;}
}
const loginForm=$('#login-form');
if (loginForm) {
  loginForm.addEventListener('submit',event=>{event.preventDefault();submitAuth('login',loginForm);});
  $('[data-demo-login]').addEventListener('click',()=>{
    loginForm.elements.email.value='demo@prigotovili.local';
    loginForm.elements.password.value='gotovim123';
    submitAuth('login',loginForm);
  });
}
const registerForm=$('#register-form');
if (registerForm) registerForm.addEventListener('submit',event=>{event.preventDefault();submitAuth('register',registerForm);});
