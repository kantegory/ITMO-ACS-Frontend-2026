# Домашняя работа 5. Приложение заметок

Учебное приложение по [методичке курса](https://docs.google.com/document/d/187UkgGNrcWqkb2aCGpkHTLgeozoElMqdVgVGMBOC9gk/edit?tab=t.0#heading=h.nwwskuvdwee). Vue Router открывает страницу заметок, Pinia хранит список, а Axios отправляет запросы к JSON Server. Форма и карточка заметки лежат в `src/components`.

## Запуск

Нужны Node.js 20.19+ или 22.12+ и npm. Из папки `hw5` выполните:

```sh
npm ci
npm run api
```

В другом терминале из той же папки выполните `npm run dev` и откройте [http://localhost:5173/](http://localhost:5173/). Для проверки сборки выполните `npm run build`, затем `npm run preview` при работающем API.

На первом запуске JSON Server создаёт рабочий файл `data.json` из `db.json`. Новые заметки сохраняются в рабочем файле.

Команда `npm install <пакет>` добавляет зависимость, `npm install -D <пакет>` добавляет зависимость для разработки, а `npm ci` устанавливает версии из `package-lock.json`.
