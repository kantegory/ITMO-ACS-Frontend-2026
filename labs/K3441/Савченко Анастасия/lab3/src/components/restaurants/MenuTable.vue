<template>
  <table class="table">
    <caption class="visually-hidden">Меню ресторана</caption>
    <thead>
      <tr>
        <th scope="col">Блюдо</th>
        <th scope="col">Категория</th>
        <th scope="col">Цена</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="dish in menu" :key="dish.id">
        <td>{{ dish.name }}</td>
        <td>{{ dish.category }}</td>
        <td>{{ dish.price }} ₽</td>
      </tr>
    </tbody>
  </table>
</template>

<script>
export default {
  name: 'MenuTable',

  props: {
    menu: {
      type: Array,
      required: true
    }
  }
}
</script>
