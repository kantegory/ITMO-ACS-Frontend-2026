
# Домашняя работа №5 — npm и основы Vue

Кулинарный блокнот сервиса «Ложка»: учебное приложение заметок по связанному с заданием мануалу. Можно загрузить заметки, сохранить новую идею и вернуться к сохранённому списку после перезагрузки.

**Студент:** Меньшенин Евгений Андреевич
**Группа:** K3441
**Вариант предметной области:** 5, рецепты и кулинарные блоги.

## Запуск

Требуется Node.js 20.19+ или 22.12+ и npm. Рекомендуется поддерживаемая LTS-ветка Node.js. Локальная проверка выполнена на Node.js 25.7.0 и npm 11.10.1; это описание проверенного окружения, а не требование устанавливать эту версию.

Из каталога `hw5`:

```bash
npm ci
npm start

```

Открыть [приложение](http://127.0.0.1:8080/). Команда запускает Vite на порту **8080** и локальный API на [localhost:3000/notes](http://localhost:3000/notes). Остановка обоих процессов — `Ctrl+C`. Порты 8080 и 3000 должны быть свободны.

При первом запуске сервер копирует `server/seed.json` в `.data/db.json`. Новые заметки сохраняются в `.data/db.json`; перезапуск API их не удаляет. Для восстановления четырёх учебных заметок остановить приложение и выполнить:

```bash
npm run api:reset
npm start

```

После запуска обновить страницу: удачный GET заменит также список в localStorage. Сброс намеренно удаляет добавленные локальные заметки.

## Команды проекта

| Команда | Результат |
| --- | --- |
| `npm start` | API и Vite:8080 одновременно |
| `npm run dev` | Только Vite:8080; API запускается отдельно |
| `npm run api` | Только API:3000 |
| `npm run build` | Production-сборка в `dist/` |
| `npm run preview` | Просмотр `dist/` на 127.0.0.1:4173; API запускается отдельно |
| `npm test` | 8 тестов Vue/Pinia и 3 теста настоящего HTTP API |
| `npm run test:unit` | Только Vue/Pinia |
| `npm run test:browser` | Браузерные сценарии и обновление подлинных скриншотов |

Проверка production-версии:

```bash
npm run build
npm run api

# В другом терминале, из того же каталога:
npm run preview

```

## Основные команды npm

| Команда | Назначение и применение |
| --- | --- |
| `npm init` / `npm init -y` | Создание `package.json`; интерактивный вариант позволяет заполнить поля |
| `npm init vue@latest` | Запуск официального генератора нового Vue-проекта; уже готовую папку HW5 повторно инициализировать не нужно |
| `npm install` (`npm i`) | Установка зависимостей; при изменении состава или диапазонов обновляет lockfile |
| `npm install axios pinia pinia-persists bootstrap vue-router` | Добавление зависимостей приложения в `dependencies`; ключ `-S` из мануала сейчас подразумевается |
| `npm install -D vitest` | Добавление инструмента разработки в `devDependencies` |
| `npm ci` | Чистая воспроизводимая установка по `package-lock.json`; проверяет согласованность с `package.json` |
| `npm run` | Перечень scripts; `npm run dev` вызывает script `dev` |
| `npm start` / `npm test` | Сокращения для специальных scripts `start` и `test` |
| `npm run build` | В этом проекте запускает `vite build`; npm сам по себе не компилирует Vue |
| `npm uninstall <пакет>` | Удаляет пакет и его запись из манифеста/lockfile |
| `npm update` | Обновляет зависимости в разрешённых диапазонах; после этого нужны проверки и сохранение нового lockfile |
| `npm list --depth=0` | Показывает установленные прямые зависимости и версии |

Команды изменения зависимостей приведены для изучения. Для обычного запуска достаточно `npm ci` и `npm start`. Глобальные `@vue/cli` и права суперпользователя не требуются: проект работает на локальном Vite.

## Соответствие мануалу

| Учебный приём | Реализация |
| --- | --- |
| Vue 3 / Vite / Bootstrap | `src/main.js`, `vite.config.js`, классы сетки, формы и карточки |
| Router, `router-view`, ленивый `/` | `src/App.vue`, `src/router/index.js` |
| Компонент с `name` и `text` props | `src/components/NoteCard.vue` |
| Layout со slot | `src/layouts/BaseLayout.vue` |
| Форма, `v-model`, `@submit.prevent` | `src/views/NotesPage.vue` |
| `v-for`, `v-if`, `mounted` | Список карточек, состояния и первоначальная загрузка в `NotesPage.vue` |
| `mapState`, `mapActions` | Связь представления с `src/stores/notes.js` |
| Axios и DI | `src/api/instance.js`, класс `NotesApi`, сборка зависимостей в `src/api/index.js`; экземпляр API внедряется в Pinia |
| GET/POST `/notes` | Настоящие запросы к `http://localhost:3000`, локальный сервер в `server/` |
| Pinia + `pinia-persists` | `src/stores/index.js`; ключ `lozhka_hw5_notes` в localStorage |
| Создание → обновление списка → чистая форма | POST, очистка реактивного `form`, GET; состояние успеха POST отделено от ошибки последующего GET |

В сохранённом состоянии Pinia находится только массив заметок. Загрузка и ошибки принадлежат странице и не переносятся в следующую сессию. При недоступном API показан последний сохранённый список с предупреждением; отправка новых данных требует работающего API. Авторизация не входит в пример: все заметки имеют `userId: 1`.

Исправлены неточности исходного примера: POST возвращает одну заметку и не заменяет ею массив; путь layout везде один; очищается объект `form`, связанный с `v-model`, вместо одного DOM-вызова `reset()`. Если POST успешен, а следующий GET не удался, форма всё равно очищается, чтобы повтор не создал дубликат.

## Проверки и скриншоты

Проверки выполнены 08.11.2026. Подробности — в [отчёте](REPORT.md), машинные результаты — в `evidence/`. Браузерный сценарий требует запущенного `npm start`, автоматически восстанавливает исходный `.data/db.json` и закрывает Chromium:

```bash
npx playwright install chromium

# В другом терминале уже запущен npm start:
npm run test:browser

```

`PLAYWRIGHT_BROWSERS_PATH` можно задать для уже установленного браузера. Снимки создаются Playwright из работающего приложения; офлайн-сценарий блокирует сетевой запрос, пустое состояние использует временно пустую реальную базу. Эти условия явно записаны в `evidence/browser-check.json`.

![NotesPage и BaseLayout, настольная версия](screenshots/01-notes-page-desktop.png)

| Компонент или состояние | Скриншот |
| --- | --- |
| `NoteCard` с переданными props | [02-note-card-component.png](screenshots/02-note-card-component.png) |
| Форма заметки | [03-note-form-component.png](screenshots/03-note-form-component.png) |
| Заполненная форма | [04-note-form-filled.png](screenshots/04-note-form-filled.png) |
| Созданная заметка и очищенная форма | [05-created-note-and-reset.png](screenshots/05-created-note-and-reset.png) |
| Сохранённые заметки при недоступном API | [06-offline-cached-notes.png](screenshots/06-offline-cached-notes.png) |
| Пустой список | [07-empty-state.png](screenshots/07-empty-state.png) |
| Мобильная версия, 390 px | [08-notes-page-mobile.png](screenshots/08-notes-page-mobile.png) |

## Источники задания

Задание: [репозиторий преподавателя](https://github.com/kantegory/ITMO-ACS-Frontend-2026). Учебный пример: [мануал Vue](https://docs.google.com/document/d/187UkgGNrcWqkb2aCGpkHTLgeozoElMqdVgVGMBOC9gk/edit). Контрольные суммы использованных материалов от 08.11.2026 сохранены в `evidence/source-provenance.json`. В курсе это **домашняя работа №5**, хотя историческое вступление мануала упоминает лабораторную №4. Предметная область и оформление отчёта согласованы с ранее выполненной ЛР3 «Ложка».

`node_modules/`, `dist/` и изменяемая `.data/` исключены из сдаваемых исходников через `.gitignore`. Для воспроизведения достаточно исходного кода, `package.json` и lockfile.
