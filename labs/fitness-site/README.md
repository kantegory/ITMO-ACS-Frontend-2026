# FitLife

FitLife — фитнес-платформа с каталогом тренировок, журналом статей и личным кабинетом. Пользователи могут регистрироваться, планировать занятия, отмечать тренировки завершёнными и сохранять измерения прогресса.

## Структура проекта

```text
fitness-site/
├── backend/
│   ├── db/init/
│   ├── openapi/
│   ├── services/
│   └── docker-compose.yml
└── frontend/
    ├── public/
    └── src/
        ├── app/
        ├── pages/
        ├── widgets/
        ├── features/
        ├── entities/
        └── shared/
```

Frontend организован по FSD. API-контракт backend находится в [`backend/openapi/microservices.openapi.yaml`](backend/openapi/microservices.openapi.yaml).

## Технологии

- **Frontend:** React 19, TypeScript, Vite, React Router, Axios, CSS Modules.
- **Backend:** Node.js, Express, TypeORM, PostgreSQL.
- **Инфраструктура:** Docker Compose, PostgreSQL, RabbitMQ.

## Требования

- Node.js и npm
- Docker Desktop или Docker Engine с Docker Compose

## Запуск

### 1. Запустить backend

Из директории `fitness-site`:

```bash
cd backend
docker compose up --build -d
docker compose ps
```

Compose запускает PostgreSQL, RabbitMQ и сервисы авторизации, пользователей, тренировок, плана тренировок, прогресса и блога. При первом запуске PostgreSQL создаёт базы, таблицы и демонстрационные данные.

### 2. Запустить frontend

В отдельном терминале, также из `fitness-site`:

```bash
cd frontend
npm ci
npm run dev
```

Откройте адрес Vite, указанный в терминале (по умолчанию `http://localhost:5173`). Для работы запросов к API backend должен быть запущен. Прокси в `frontend/vite.config.ts` направляет запросы `/api` в соответствующие сервисы на `localhost:3001–3006`.

## Возможности приложения

- Главная страница с подборкой тренировок и статей.
- Каталог тренировок с поиском, фильтрами и сортировкой.
- Страница тренировки с рекомендациями и добавлением занятия в план.
- Журнал статей с категориями, пагинацией и формой публикации.
- Регистрация и вход.
- Личный кабинет с планом и историей тренировок, профилем и графиком измерений.

Frontend-маршруты:

| Адрес                    | Страница                             |
| ------------------------ | ------------------------------------ |
| `/`                      | Главная                              |
| `/workouts`              | Каталог тренировок                   |
| `/workouts/:workoutSlug` | Страница тренировки                  |
| `/blog`                  | Журнал                               |
| `/blog/:articleSlug`     | Статья                               |
| `/login`                 | Вход                                 |
| `/register`              | Регистрация                          |
| `/profile`               | Личный кабинет, доступен после входа |

## Backend-сервисы

| Сервис        | Порт на хосте | Основные маршруты                                                        |
| ------------- | ------------: | ------------------------------------------------------------------------ |
| Auth          |          3001 | `/auth/register`, `/auth/login`, `/auth/validate`                        |
| User          |          3002 | `/users`, `/users/:id`, `/users/:id/profile`                             |
| Workout       |          3003 | `/workouts`, `/workouts/:id`                                             |
| User Workouts |          3004 | `/user-workouts`, `/user-workouts/assign`, `/user-workouts/:id/complete` |
| Progress      |          3005 | `/progress`                                                              |
| Blog          |          3006 | `/blog/posts`, `/blog/posts/:id`                                         |

RabbitMQ management UI доступен по адресу `http://localhost:15672`. PostgreSQL используется сервисами внутри Docker-сети; порт базы на хост не опубликован.

## Демонстрационный аккаунт

- Email: `anna@example.test`
- Пароль: `FitDemo2026!`

Этот аккаунт и пароль предназначены только для локального учебного окружения. В Compose используются демонстрационные credentials — конфигурация не предназначена для production.

## Полезные команды

Команды frontend запускаются из `frontend/`:

| Команда                | Назначение                              |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Запуск Vite в режиме разработки         |
| `npm run build`        | Проверка TypeScript и production-сборка |
| `npm run preview`      | Локальный просмотр production-сборки    |
| `npm run lint`         | Проверка ESLint                         |
| `npm run format`       | Форматирование Prettier                 |
| `npm run format:check` | Проверка форматирования                 |

Команды backend запускаются из `backend/`:

```bash
docker compose logs -f
docker compose down
```

`docker compose down` останавливает контейнеры, но сохраняет данные PostgreSQL. SQL seed можно повторно применить к уже созданной базе:

```bash
docker compose exec -T postgres \
  psql -U fitness_admin -d fitness_admin \
  < db/init/02-seed-demo-data.sql
```

Инициализационные SQL-файлы автоматически запускаются только при первом создании volume PostgreSQL. Удаление volume уничтожит сохранённые данные.
