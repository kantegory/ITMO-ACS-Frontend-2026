# ЛР2 — взаимодействие с внешним API

Вёрстка из ЛР1 подключена к API через `fetch`. В качестве API используется собственный Go-бэкенд этого же варианта (бронирование столиков, репозиторий `table-booking`) вместо мока на json-server: он покрывает те же сценарии, включая авторизацию по JWT.

## Запуск

```bash
# в репозитории бэкенда: gateway на http://localhost:8000
docker compose up -d --build

# в папке lab2: сайт на http://localhost:5500
python3 -m http.server 5500
```

Пользователя создайте через страницу регистрации. Адрес API задан в `js/api.js` (`API_URL`).

## Авторизация

`POST /api/auth/register` и `POST /api/auth/login` возвращают `access_token` (JWT). Токен хранится в `localStorage` и отправляется в заголовке `Authorization: Bearer …`. Закрытые страницы (кабинет, брони) без токена отправляют на вход с возвратом на исходную страницу (`?next=`). На ответ 401 клиент удаляет сессию и делает то же самое.

## Используемые эндпоинты

| Страница | Запросы |
|---|---|
| Поиск | `GET /api/restaurants?cuisine&city&price&q` |
| Ресторан | `GET /api/restaurants/{id}`, `POST /api/restaurants/{id}/reviews`, `POST /api/bookings` |
| Вход, регистрация | `POST /api/auth/login`, `POST /api/auth/register` |
| Личный кабинет | `GET /api/auth/me`, `PATCH /api/auth/me`, `GET /api/bookings` |
| История броней | `GET /api/bookings`, `POST /api/bookings/{id}/cancel` |

Фильтры (в том числе по нескольким кухням: `cuisine=georgian,italian`) и сортировка (`sort=rating:desc`) выполняются на бэкенде, страница только передаёт их в query. Ответы в `snake_case` приводятся к модели страниц в `js/api.js`, ошибки бэкенда переводятся на русский.

## Структура JS

```
js/api.js      — fetch-обёртка, обработка ошибок, методы ресурсов, приведение ответов
js/auth.js     — токен и пользователь в localStorage, защита закрытых страниц
js/common.js   — шапка, тема, тосты, форматирование
js/pages/*.js  — логика каждой страницы
```

## Дополнительно (ДЗ2–4)

- **Доступность:** ссылка «Перейти к содержимому», `aria-label` у иконочных кнопок, `aria-live` для результатов и ошибок, подписи у всех полей, `caption` у таблицы, видимый фокус.
- **Темизация:** CSS-переменные, тёмная тема по `prefers-color-scheme` и переключатель с сохранением выбора.
- **SVG-спрайт:** все иконки лежат в `img/sprite.svg` и подключаются через `<use href="img/sprite.svg#id">`.
