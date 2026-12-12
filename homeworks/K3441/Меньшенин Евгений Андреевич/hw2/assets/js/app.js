document.addEventListener('DOMContentLoaded', () => {
  const status = document.querySelector('#announcements');
  const toast = document.querySelector('#liveToast');
  const notify = (message) => {
    status.replaceChildren(document.createTextNode(message));
    if (toast) {
      toast.querySelector('.toast-body').textContent = message;
      bootstrap.Toast.getOrCreateInstance(toast, { animation: false }).show();
    }
  };
  document.querySelectorAll('[data-favorite]').forEach((button) => {
    button.addEventListener('click', () => {
      const pressed = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(pressed));
      button.classList.toggle('active', pressed);
      const icon = button.querySelector('i');
      if (icon) icon.classList.toggle('bi-heart-fill', pressed);
      notify(pressed ? 'Рецепт сохранён' : 'Рецепт удалён из сохранённых');
    });
  });
  document.querySelectorAll('[data-follow]').forEach((button) => {
    const author = button.getAttribute('aria-label').replace(/^Подписаться на автора/, '');
    button.addEventListener('click', () => {
      const following = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(following));
      button.dataset.following = String(following);
      button.textContent = following ? 'Вы подписаны' : 'Подписаться';
      button.setAttribute('aria-label', (following ? 'Вы подписаны на автора' : 'Подписаться на автора') + author);
      button.classList.toggle('btn-primary', following);
      button.classList.toggle('btn-outline-primary', !following);
      notify(following ? 'Автор добавлен в подписки' : 'Подписка отменена');
    });
  });
  document.querySelectorAll('[data-like]').forEach((button) => {
    button.addEventListener('click', () => {
      const liked = button.getAttribute('aria-pressed') !== 'true';
      const previous = Number(button.textContent.trim());
      const text = [...button.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      const count = previous + (liked ? 1 : -1);
      if (text) text.textContent = ' ' + count;
      button.setAttribute('aria-pressed', String(liked));
      button.setAttribute('aria-label', `Нравится публикация, ${count} отметок`);
      notify(liked ? 'Вы отметили публикацию' : 'Отметка снята');
    });
  });
  const catalog = document.querySelector('[data-catalog]');
  if (catalog) {
    const cards = [...catalog.querySelectorAll('[data-recipe-card]')];
    const controls = [...document.querySelectorAll('[data-filter]')];
    const query = document.querySelector('[data-search]');
    const count = document.querySelector('[data-result-count]');
    const empty = document.querySelector('.empty-state');
    const applyFilters = () => {
      const text = query.value.trim().toLocaleLowerCase('ru');
      const values = Object.fromEntries(controls.map(c => [c.name, c.value]));
      let visible = 0;
      cards.forEach(card => {
        const show = (card.dataset.title.includes(text) || card.dataset.ingredients.includes(text)) &&
          (!values.type || card.dataset.type === values.type) &&
          (!values.difficulty || card.dataset.difficulty === values.difficulty) &&
          (!values.time || Number(card.dataset.time) <= Number(values.time));
        card.closest('.recipe-col').classList.toggle('d-none', !show);
        visible += Number(show);
      });
      const noun = visible === 1 ? 'рецепт' : visible >= 2 && visible <= 4 ? 'рецепта' : 'рецептов';
      count.textContent = `${visible} ${noun}`;
      empty.style.display = visible ? 'none' : 'block';
    };
    query.addEventListener('input', applyFilters);
    controls.forEach(c => c.addEventListener('change', applyFilters));
    document.querySelector('[data-reset]').addEventListener('click', () => {
      query.value = ''; controls.forEach(c => { c.value = ''; }); applyFilters(); query.focus();
    });
  }
  document.querySelectorAll('.needs-validation').forEach(form => {
    const updateValidity = () => {
      [...form.elements].filter(el => el.willValidate).forEach(el => el.setAttribute('aria-invalid', String(!el.validity.valid)));
    };
    form.addEventListener('input', () => { if (form.classList.contains('was-validated')) updateValidity(); });
    form.addEventListener('submit', event => {
      event.preventDefault();
      form.classList.add('was-validated');
      updateValidity();
      const invalid = [...form.elements].filter(el => el.willValidate && !el.validity.valid);
      const summary = form.querySelector('.form-errors');
      summary.textContent = invalid.length ? 'Проверьте обязательные поля: ' + invalid.map(el => el.labels?.[0]?.textContent.trim()).join(', ') + '.' : '';
      if (invalid.length) invalid[0].focus();
      else notify(form.dataset.success || 'Готово! Данные сохранены');
    });
  });
  const commentForm = document.querySelector('[data-comment-form]');
  commentForm?.addEventListener('submit', event => {
    event.preventDefault();
    const input = commentForm.querySelector('textarea');
    const text = input.value.trim();
    if (!text) { input.setAttribute('aria-invalid','true'); input.focus(); notify('Введите текст комментария'); return; }
    input.setAttribute('aria-invalid','false');
    const item = document.createElement('article');
    item.className = 'd-flex gap-3 py-3 border-bottom';
    item.setAttribute('aria-label','Ваш комментарий');
    item.innerHTML = '<div class="author-avatar" aria-hidden="true">ВЫ</div><div><strong>Вы</strong><small class="text-muted"> · только что</small><p class="mb-0 mt-1"></p></div>';
    item.querySelector('p').textContent = text;
    document.querySelector('[data-comments]').prepend(item);
    input.value = ''; input.focus(); notify('Комментарий опубликован');
  });
  document.querySelector('[data-copy]')?.addEventListener('click', async () => {
    const input = document.querySelector('#share-url');
    try { await navigator.clipboard.writeText(input.value); notify('Ссылка скопирована'); }
    catch { input.focus(); input.select(); notify('Ссылка выделена. Скопируйте её сочетанием Ctrl+C или Command+C.'); }
  });
});
