# FitLife frontend

React-приложение на TypeScript и Vite. Общая инструкция по запуску frontend и backend, маршрутам и возможностям проекта находится в [`../README.md`](../README.md).

## Локальный запуск

```bash
npm ci
npm run dev
```

Для работы страниц, использующих данные, запустите backend из `../backend` командой `docker compose up --build -d`. Vite проксирует запросы `/api` на локальные backend-сервисы.

Тему сайта можно переключить кнопкой солнца/луны в шапке; выбранный вариант сохраняется в браузере.

## Команды

- `npm run build` — проверка типов и production-сборка.
- `npm run lint` — ESLint.
- `npm run format` — форматирование Prettier.
- `npm run format:check` — проверка форматирования.
- `npm run preview` — просмотр production-сборки.
