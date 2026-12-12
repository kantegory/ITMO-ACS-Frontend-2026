# Отчёт по домашней работе №2

**Выполнил:** Меньшенин Евгений Андреевич
**Группа:** K3441
**Дата выполнения и проверки:** 08.11.2026

## Тема

Улучшение доступности HTML ранее реализованного сайта.

## Цель работы

Добавить необходимые семантические связи и HTML-атрибуты к сайту рецептов «Ложка», обеспечить управление с клавиатуры и проверить результат средствами Firefox DevTools и Google Lighthouse.

## Исходные материалы

Использованы требования HW2 из подтверждённого `artifacts/frontend/2026-11-08/course/README.md` и семь страниц ЛР1 из `artifacts/frontend/2026-11-08/student/labs/K3441/Меньшенин Евгений Андреевич/lab1/`. Выбран вариант 5 — сервис обмена рецептами и кулинарных блогов. Домашняя работа размещена в отдельном каталоге; исходные лабораторные не изменены.

## Ход работы

1. Во все страницы добавлены переход «Перейти к содержимому», фокусируемый `main`, названия навигационных областей и отметки текущей страницы. Кнопка мобильного меню имеет имя, `aria-controls` и актуальное `aria-expanded`.
2. Декоративные изображения и иконки скрыты через `aria-hidden`. Содержательное изображение рецепта имеет текстовое описание. Кнопки избранного и подписки передают состояние через `aria-pressed`; названия учитывают конкретный рецепт или автора. После подписки название содержит текущий видимый текст, а после лайка — обновлённый счётчик.
3. Поля форм связаны с `label`, подсказками и сообщениями об ошибке через `aria-describedby`; добавлены `autocomplete` и динамическое `aria-invalid`. После неудачной отправки фокус переходит к первому неверному полю и показывается сводка ошибок.
4. Результат фильтрации и глобальные уведомления имеют области `status`. Новый комментарий вставляется через `textContent`, сохраняет буквальный пользовательский текст и сопровождается уведомлением. Сохранение, подписки и комментарии не требуют распознавания одной только иконки.
5. Вкладки получили роли `tablist`, `tab`, `tabpanel`, идентификаторы и связи. Проверены стрелки клавиатуры, открытие модальных окон, Escape и возврат фокуса. Диалоги связаны с заголовками, закрывающие кнопки названы, поле ссылки для копирования подписано.
6. Усилены контраст и видимый фокус, добавлено уважение `prefers-reduced-motion`. В реальных состояниях обнаружен и исправлен недостаточный контраст стандартных Bootstrap-подписей checkbox после валидации. У toast отключён полупрозрачный переход появления.
7. Bootstrap и иконочный шрифт сохранены локально. Неиспользуемые внешние шрифты и preconnect удалены, поэтому аудит и просмотр работают без CDN.

## Проверка

Проверки выполнены на локальном HTTP-сервере. Browser-тесты проверяют реальные клики и клавиатурные действия; в Chromium и Firefox прошли **7 из 7** сценариев. Сохранён исходный ожидаемо неуспешный прогон `evidence/baseline-red.json`, итоговые результаты — `integration-chromium.json` и `integration-firefox.json`.

Google Lighthouse **13.6.0**, категория Accessibility, дал **100 баллов на каждой из семи страниц**. Неуспешных аудитов и предупреждений запуска нет. JSON по каждой странице находится в `evidence/lighthouse-*.json`, открываемый отчёт — [lighthouse-index.html](evidence/lighthouse-index.html).

Firefox проверен через настоящий backend DevTools: временный профиль запускает Remote Debugging Protocol, включается `parentAccessibilityActor`, затем для каждой страницы выполняется `AccessibleWalkerActor.startAudit` с `CONTRAST`, `KEYBOARD`, `TEXT_LABEL`. Сохранены все события и снимки. Это программная проверка инструментом Firefox DevTools; ручной просмотр панели Accessibility не заявляется.

| Страница | Lighthouse Accessibility | Firefox: цепочки с замечаниями |
| --- | --- | --- |
| `index.html` | 100 | 0 |
| `search.html` | 100 | 0 |
| `login.html` | 100 | 0 |
| `register.html` | 100 | 0 |
| `recipe.html` | 100 | 0 |
| `profile.html` | 100 | 1 |
| `community.html` | 100 | 0 |

На странице профиля Firefox выдал одно **WARNING `FOCUSABLE_NO_SEMANTICS`** для именованной области `role="tabpanel" tabindex="0"`. Фокусируемость сохранена, чтобы пользователь клавиатуры мог перейти к содержимому вкладки, начинающемуся с неинтерактивного текста. Предупреждение не скрыто: оно есть в [исходном результате](evidence/firefox-devtools-profile.json). В измеренных Firefox сочетаниях текста и фона минимальный коэффициент контраста — **5,16:1**; это результат измеренных узлов, а не утверждение о каждом пикселе страницы.

Дополнительно axe-core с правилами WCAG A/AA и WCAG 2.1 A/AA не выявил нарушений на **7 страницах и 8 интерактивных состояниях**. В `incomplete` сохранены случаи определения контраста на градиентном фоне и на `select` со встроенной SVG-стрелкой Bootstrap. Они не переименованы в успешно пройденные проверки. Дополнительные измерения контраста и именованных элементов выполнены Firefox. Автоматические проверки и клавиатурные сценарии не заменяют отдельного полного теста с программой экранного доступа.

## Сравнение Lighthouse до и после — 12.12.2026

Повторно проверена только главная страница `index.html` исходной ЛР1 и текущей HW2. Оба запуска выполнены Lighthouse 13.6.0 в Chromium 151.0.7922.34 с одинаковыми desktop-настройками 1440 × 1000 и масштабом 1. Результаты от 08.11.2026 выше сохранены отдельно.

| Версия | Accessibility | Неуспешные проверки | Предупреждения запуска |
| --- | ---: | --- | --- |
| До, ЛР1 | 95 | `color-contrast` — недостаточный контраст текста и фона | Нет |
| После, HW2 | 100 | Нет | Нет |

Исходная версия загружала Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Manrope и Lora с исходных CDN; ответы и применение стилей и шрифтов проверены до аудита. Во время аудита эти ресурсы также вернули HTTP 200. Запрос отсутствующего `favicon.ico` вернул 404; предупреждений запуска Lighthouse при этом нет. Сетевые ответы, настройки и происхождение снимков приведены в [сведениях о запуске](evidence/lighthouse-before-after/run.json).

**До:** [HTML](evidence/lighthouse-before-after/before.html), [JSON](evidence/lighthouse-before-after/before.json).

![Lighthouse Accessibility до изменений — 95](evidence/lighthouse-before-after/before.png)

**После:** [HTML](evidence/lighthouse-before-after/after.html), [JSON](evidence/lighthouse-before-after/after.json).

![Lighthouse Accessibility после изменений — 100](evidence/lighthouse-before-after/after.png)

Автоматический аудит выявляет лишь часть проблем доступности; оценка не заменяет ручную проверку и тестирование с программой экранного доступа.

## Скриншоты

![Главная страница](evidence/index-desktop.png)

![Форма входа с ошибками и клавиатурным фокусом](evidence/invalid-login-light.png)

![Открытый диалог](evidence/share-dialog-light.png)

Снимки остальных страниц в Chromium имеют суффикс `-desktop.png`, снимки Firefox — префикс `firefox-`. Результаты обоих обязательных инструментов сведены в `lighthouse-summary.json` и `firefox-devtools-summary.json`.

## Использованные технологии

HTML5, CSS3, JavaScript, Bootstrap 5.3.3, Playwright 1.62.1, Chromium 151.0.7922.34, Firefox 153.0 и axe-core 4.14.0. Все снимки получены из реально запущенных локальных страниц. Команды повторения проверок приведены в [README.md](README.md).

## Вывод

Доступность всех семи страниц и динамических состояний улучшена и проверена в двух браузерах, Google Lighthouse и backend Firefox DevTools. Сохранены исходные данные проверок, включая одно предупреждение Firefox и неопределённые автоматические проверки контраста.


## Дополнительный аудит шести страниц — 12.12.2026

Автоматический аудит Accessibility при первоначальной загрузке каждой страницы без входа и взаимодействий, Lighthouse 13.6.0, Chromium 151.0.7922.34, desktop 1440 × 1000, DPR 1, throttling provided. Этот запуск относится к шести страницам; результаты главной страницы и замеры 08.11.2026 выше сохранены отдельно.

В исходных страницах загрузились объявленные Google Fonts Manrope и Lora; текущие страницы не подключают их внешнюю таблицу стилей и используют запасные системные и serif-шрифты по CSS. CSS, JavaScript и шрифт иконок проверены; подмены ресурсов не применялись. На страницах без иконок загрузка шрифта иконок проверена отдельно, поскольку браузер не запрашивает неиспользуемый шрифт.

Во всех шести исходных проверках обнаружен `color-contrast`; в текущих проверках непройденных автоматических проверок нет. Во всех 12 отчётах предупреждения Lighthouse и ошибки выполнения отсутствуют. Оценка не заменяет ручную проверку доступности, клавиатуры, скринридера и интерактивных состояний; они в этом запуске не проверялись.

| Страница | До | После | Файлы до | Файлы после | Метаданные |
| --- | ---: | ---: | --- | --- | --- |
| search.html | 94 | 100 | [JSON](evidence/lighthouse-before-after/search/before.json), [HTML](evidence/lighthouse-before-after/search/before.html), [PNG](evidence/lighthouse-before-after/search/before.png) | [JSON](evidence/lighthouse-before-after/search/after.json), [HTML](evidence/lighthouse-before-after/search/after.html), [PNG](evidence/lighthouse-before-after/search/after.png) | [run.json](evidence/lighthouse-before-after/search/run.json) |
| login.html | 92 | 100 | [JSON](evidence/lighthouse-before-after/login/before.json), [HTML](evidence/lighthouse-before-after/login/before.html), [PNG](evidence/lighthouse-before-after/login/before.png) | [JSON](evidence/lighthouse-before-after/login/after.json), [HTML](evidence/lighthouse-before-after/login/after.html), [PNG](evidence/lighthouse-before-after/login/after.png) | [run.json](evidence/lighthouse-before-after/login/run.json) |
| register.html | 93 | 100 | [JSON](evidence/lighthouse-before-after/register/before.json), [HTML](evidence/lighthouse-before-after/register/before.html), [PNG](evidence/lighthouse-before-after/register/before.png) | [JSON](evidence/lighthouse-before-after/register/after.json), [HTML](evidence/lighthouse-before-after/register/after.html), [PNG](evidence/lighthouse-before-after/register/after.png) | [run.json](evidence/lighthouse-before-after/register/run.json) |
| recipe.html | 96 | 100 | [JSON](evidence/lighthouse-before-after/recipe/before.json), [HTML](evidence/lighthouse-before-after/recipe/before.html), [PNG](evidence/lighthouse-before-after/recipe/before.png) | [JSON](evidence/lighthouse-before-after/recipe/after.json), [HTML](evidence/lighthouse-before-after/recipe/after.html), [PNG](evidence/lighthouse-before-after/recipe/after.png) | [run.json](evidence/lighthouse-before-after/recipe/run.json) |
| profile.html | 96 | 100 | [JSON](evidence/lighthouse-before-after/profile/before.json), [HTML](evidence/lighthouse-before-after/profile/before.html), [PNG](evidence/lighthouse-before-after/profile/before.png) | [JSON](evidence/lighthouse-before-after/profile/after.json), [HTML](evidence/lighthouse-before-after/profile/after.html), [PNG](evidence/lighthouse-before-after/profile/after.png) | [run.json](evidence/lighthouse-before-after/profile/run.json) |
| community.html | 92 | 100 | [JSON](evidence/lighthouse-before-after/community/before.json), [HTML](evidence/lighthouse-before-after/community/before.html), [PNG](evidence/lighthouse-before-after/community/before.png) | [JSON](evidence/lighthouse-before-after/community/after.json), [HTML](evidence/lighthouse-before-after/community/after.html), [PNG](evidence/lighthouse-before-after/community/after.png) | [run.json](evidence/lighthouse-before-after/community/run.json) |
