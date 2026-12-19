# ДЗ4 — SVG-спрайт

Все иконки сайта вынесены в один файл [`img/sprite.svg`](<../../../../labs/K3441/Кижваткин Никита/lab2/img/sprite.svg>). Он одинаковый в ЛР1, ЛР2 и ЛР3 (в ЛР3 лежит в `public/sprite.svg`). Отдельных SVG-файлов и инлайновых `<svg>` с путями на страницах нет.

![Символы спрайта](img/sprite.png)

## Устройство

Каждая иконка — `<symbol>` с `id` и `viewBox`. Цвет задаётся через `currentColor`, поэтому иконка берёт цвет текста и сама перекрашивается в тёмной теме:

```html
<svg xmlns="http://www.w3.org/2000/svg">
  <symbol id="search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
  </symbol>
  ...
</svg>
```

На страницах иконка подключается через `<use>`. Размер задаёт класс `.icon` (`1.1em`), поэтому иконка подстраивается под размер шрифта:

```html
<svg class="icon" aria-hidden="true"><use href="img/sprite.svg#search"></use></svg>
```

В ЛР3 это компонент [`SvgIcon`](<../../../../labs/K3441/Кижваткин Никита/lab3/src/components/SvgIcon.vue>): `<SvgIcon name="calendar" />`. С пропом `label` иконка становится `role="img"` с подписью, иначе скрыта от скринридеров.

## Где используются

| Символ | Где |
|---|---|
| `logo` | логотип в шапке |
| `search` | кнопка поиска |
| `star` | рейтинг ресторана и отзывов |
| `pin` | адрес ресторана |
| `calendar` | дата брони, кнопка «Выбрать время» |
| `users` | число гостей |
| `user` | ссылка на личный кабинет |
| `moon`, `sun` | переключатель темы |
| `logout` | выход |
| `dish` | обложка ресторана вместо фото |
