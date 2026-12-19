# ДЗ5 — npm и основы Vue

Изучены основные команды npm, на их основе создан Vue-проект: SPA [ЛР3](<../../../../labs/K3441/Кижваткин Никита/lab3>) (Vue 3 + Vite).

## Команды npm

| Команда | Зачем |
|---|---|
| `npm create vite@latest lab3 -- --template vue` | создать проект на Vue из шаблона Vite |
| `npm install` | поставить зависимости из `package.json` (фиксируются в `package-lock.json`) |
| `npm install vue-router pinia axios bootstrap` | добавить зависимости приложения (`dependencies`) |
| `npm install -D vite @vitejs/plugin-vue` | добавить инструменты сборки (`devDependencies`) |
| `npm run dev` | dev-сервер с горячей перезагрузкой на http://localhost:5173 |
| `npm run build` | production-сборка в `dist/` |
| `npm run preview` | посмотреть собранный `dist/` |
| `npm ls --depth=0`, `npm outdated` | установленные и устаревшие пакеты |

Скрипты описаны в [`package.json`](<../../../../labs/K3441/Кижваткин Никита/lab3/package.json>), `node_modules` и `dist` исключены через `.gitignore`.

## Компоненты

Однофайловые компоненты (`<script setup>`, `<template>`) в [`src/components`](<../../../../labs/K3441/Кижваткин Никита/lab3/src/components>):

- **оформление:** `AppHeader`, `ThemeToggle`, `SvgIcon`, `ToastHost`, `BaseModal`, `AsyncState`;
- **рестораны:** `RestaurantCard`, `RestaurantFilters`, `RestaurantCover`, `PriceLevel`, `RatingBadge`, `PhotoCarousel`, `MenuList`, `ReviewList`, `ReviewForm`;
- **брони и профиль:** `BookingForm`, `BookingsTable`, `ProfileCard`, `ProfileEditForm`, `StatCard`, `AuthCard`.

Компоненты собраны в страницы [`src/views`](<../../../../labs/K3441/Кижваткин Никита/lab3/src/views>). Пример: `RestaurantCard` получает ресторан через `props` и использует `RestaurantCover`, `RatingBadge` и `PriceLevel`. `RestaurantFilters` получает реактивный объект фильтров из composable `useRestaurantSearch` и связывает поля с ним через `v-model`.

## Скриншоты

Поиск ресторанов (`SearchView` → `RestaurantFilters` + `RestaurantCard`):

![](img/search.png)

Ресторан (`RestaurantView` → `PhotoCarousel`, `MenuList`, `ReviewList`, `BookingForm` в `BaseModal`):

![](img/restaurant.png)

Вход (`LoginView` → `AuthCard`):

![](img/login.png)

Личный кабинет (`ProfileView` → `ProfileCard`, `StatCard`):

![](img/profile.png)

История броней (`BookingsView` → `BookingsTable`):

![](img/bookings.png)
