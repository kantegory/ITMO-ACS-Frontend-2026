<script setup>
defineProps({name:{type:String,required:true}})
</script>
<template>
  <svg aria-hidden="true"><use :href="'/shared/icons.svg#'+name"/></svg>
</template>
