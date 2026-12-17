<script setup>
import { onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import SiteHeader from "./components/SiteHeader.vue";
import { useAuth } from "./composables/useAuth";
const router = useRouter();
const { user, logout } = useAuth();
function expire() {
  logout();
  router.replace({
    path: "/login",
    query: { next: router.currentRoute.value.fullPath },
  });
}
onMounted(() => window.addEventListener("session-expired", expire));
onUnmounted(() => window.removeEventListener("session-expired", expire));
</script>
<template>
  <a class="skip-link" href="#main">Перейти к содержимому</a>
  <SiteHeader />
  <main id="main" class="container" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <component
        :is="Component"
        v-if="!(route.meta.auth || route.meta.role) || user"
        :key="route.fullPath"
      />
    </RouterView>
  </main>
  <footer class="text-center pb-4 mx-2">
    <p class="mb-0">© 2026 ООО «ФиндерДжобс»</p>
  </footer>
</template>
