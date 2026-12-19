// Валидация форм средствами Bootstrap.
document.querySelectorAll('.needs-validation').forEach((form) => {
  const p1 = form.querySelector('#password');
  const p2 = form.querySelector('#password2');

  // Совпадение паролей проверяем при каждом вводе, чтобы подсветка обновлялась сразу.
  function checkPasswords() {
    p2.setCustomValidity(p1.value === p2.value ? '' : 'mismatch');
  }
  if (p1 && p2) {
    p1.addEventListener('input', checkPasswords);
    p2.addEventListener('input', checkPasswords);
  }

  form.addEventListener('submit', (event) => {
    if (p1 && p2) checkPasswords();
    if (!form.checkValidity()) {
      event.preventDefault();
      event.stopPropagation();
    } else {
      event.preventDefault();
      window.location.href = 'profile.html';
    }
    form.classList.add('was-validated');
  });
});

// Бронирование: минимальная дата — сегодня, после отправки показываем уведомление.
const bookingForm = document.getElementById('booking-form');
if (bookingForm) {
  const date = document.getElementById('b-date');
  date.min = new Date().toISOString().slice(0, 10);
  date.value = date.min;

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    bootstrap.Modal.getInstance(document.getElementById('booking-modal')).hide();
    bootstrap.Toast.getOrCreateInstance(document.getElementById('toast')).show();
  });
}

// Остальные демо-формы без бэкенда просто не перезагружают страницу.
document.querySelectorAll('form:not(.needs-validation):not(#booking-form)').forEach((form) => {
  form.addEventListener('submit', (event) => event.preventDefault());
});
