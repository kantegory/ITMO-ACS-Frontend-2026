<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
const query = ref("");
const router = useRouter();
</script>
<template>
  <section class="hero">
    <p class="eyebrow">ВАШ СЛЕДУЮЩИЙ ШАГ</p>
    <h1>Работа, которая<br />вам подходит</h1>
    <p>Находите вакансии, знакомьтесь с компаниями и отправляйте отклики.</p>
    <form
      class="hero-search"
      @submit.prevent="
        router.push({
          path: '/vacancies',
          query: query.trim() ? { q: query.trim() } : {},
        })
      "
    >
      <label for="home-query" class="sr-only">Название вакансии</label
      ><input
        id="home-query"
        v-model="query"
        placeholder="Должность или ключевое слово"
        type="search"
      /><button>Найти работу</button>
    </form>
  </section>
  <section class="grid features">
    <article class="card">
      <span class="step">01</span>
      <h2>Выбирайте</h2>
      <p>Фильтруйте вакансии по отрасли, зарплате и опыту.</p>
    </article>
    <article class="card">
      <span class="step">02</span>
      <h2>Расскажите о себе</h2>
      <p>Сохраните резюме с навыками и опытом в личном кабинете.</p>
    </article>
    <article class="card">
      <span class="step">03</span>
      <h2>Откликайтесь</h2>
      <p>Отправляйте отклики и следите за ними в своём аккаунте.</p>
    </article>
  </section>
</template>
