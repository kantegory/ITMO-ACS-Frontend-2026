<template>
  <a class="skip-link" href="#main">Перейти к содержимому</a>
  <header class="site-header">
    <div class="container header-inner">
      <router-link class="brand" to="/" aria-label="Ложка — кулинарный блокнот">
        <span class="brand-mark" aria-hidden="true">л.</span>
        <span>Ложка<span class="brand-caption">ГОТОВИМ И ЗАПОМИНАЕМ</span></span>
      </router-link>
      <nav aria-label="Основная навигация"><router-link to="/" class="nav-current" aria-current="page">Мой блокнот</router-link></nav>
      <span class="header-detail">Маленькие секреты большой кухни</span>
    </div>
  </header>
  <main id="main" class="container main-content"><slot /></main>
  <footer class="container site-footer"><span>Ложка · Место для вкусных идей</span><span>Кулинарный блокнот</span></footer>
</template>
