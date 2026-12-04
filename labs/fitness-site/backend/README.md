# FitLife backend

Backend состоит из шести Node.js/Express-сервисов, PostgreSQL и RabbitMQ. Общая инструкция по проекту и запуску frontend находится в [`../README.md`](../README.md).

## Запуск

```bash
docker compose up --build -d
docker compose ps
```

Для просмотра логов и остановки контейнеров:

```bash
docker compose logs -f
docker compose down
```

Остановка контейнеров не удаляет volume PostgreSQL. Инициализационные SQL-файлы выполняются при первом создании базы; повторное применение демонстрационных данных:

```bash
docker compose exec -T postgres \
  psql -U fitness_admin -d fitness_admin \
  < db/init/02-seed-demo-data.sql
```

## Состав

- `services/` — сервисы auth, user, workout, userworkouts, progress и blog.
- `db/init/` — создание баз данных и демонстрационные данные.
- `openapi/microservices.openapi.yaml` — OpenAPI-контракт.

Сервисы доступны на портах `3001–3006`. PostgreSQL доступен контейнерам во внутренней Docker-сети; RabbitMQ management UI — на `http://localhost:15672`.

Compose содержит credentials для локальной разработки и не предназначен для production.
