<script setup>
defineProps({rows:Array,selected:Array})
defineEmits(['toggle'])
</script>
<template>
  <div class="panel results">
    <table>
      <caption class="visually-hidden">Результаты измерений по запускам моделей</caption>
      <thead><tr>
        <th scope="col">Модель</th><th scope="col" class="optional">Данные</th>
        <th scope="col" class="optional">Шаг</th><th scope="col">Точность</th><th scope="col">Время</th>
      </tr></thead>
      <tbody>
        <tr v-for="m in rows" :key="m.id" :class="{chosen:selected.includes(m)}">
          <td><label><input type="checkbox" :checked="selected.includes(m)"
            :disabled="!selected.includes(m) && (selected.length===2 || (!!selected.length && selected[0].kind!==m.kind))"
            @change="$emit('toggle',m)">{{m.name}}</label></td>
          <td class="optional">{{m.kind}}</td><td class="optional">{{m.step}}</td>
          <td><span class="meter" aria-hidden="true"><i :style="{width:m.quality+'%'}"></i></span>{{m.quality}} %</td>
          <td>{{m.latency}} мс</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
