<script setup>
import {ref, watch} from 'vue'
import {useModels} from '../composables/useModels.js'
import Icon from '../components/Icon.vue'
import ModelTable from '../components/ModelTable.vue'
import Comparison from '../components/Comparison.vue'
const {q, kind, types, rows, apply, loading, error, reload} = useModels()
const selected = ref([]), show = ref(false)
watch(rows,()=>{selected.value=[]; show.value=false})
function toggle(m) {
  show.value = false
  selected.value = selected.value.includes(m)
    ? selected.value.filter(x=>x.id!==m.id) : [...selected.value,m]
}
</script>
<template>
  <div class="overline">03 / Каталог экспериментов</div>
  <h1>Запуски моделей</h1>
  <p>Выберите две версии одной серии. Первая станет базой сравнения.</p>
  <form class="tools" @submit.prevent="apply">
    <div><label for="q">Поиск по названию</label><input id="q" class="form-control" type="search" v-model="q" placeholder="Например, Atlas"></div>
    <div><label for="kind">Тип данных</label><select id="kind" class="form-select" v-model="kind">
      <option value="">Все типы</option><option v-for="type in types" :key="type">{{type}}</option>
    </select></div>
    <button class="btn primary"><Icon name="search"/>Найти</button>
    <button type="button" class="btn" @click="q='';kind='';apply()">Сбросить</button>
  </form>
  <div v-if="error" role="alert">{{error}} <button class="btn" @click="reload">Повторить</button> <RouterLink to="/login">Войти</RouterLink></div>
  <p v-else-if="loading" role="status">Загрузка…</p>
  <p v-else-if="!rows.length" role="status">Совпадений нет. Сбросьте фильтры.</p>
  <template v-else>
    <ModelTable :rows="rows" :selected="selected" @toggle="toggle"/>
    <div class="resultbar">
      <span role="status">Найдено {{ rows.length }} · Выбрано {{ selected.length }} из 2</span>
      <button class="btn primary" :disabled="selected.length!==2" @click="show=true"><Icon name="compare"/>Сравнить</button>
    </div>
    <Comparison v-if="show && selected.length===2" :a="selected[0]" :b="selected[1]"/>
  </template>
</template>
