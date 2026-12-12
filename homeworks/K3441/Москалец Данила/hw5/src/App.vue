<template>
    <header class="border-bottom">
        <nav class="container py-3 d-flex align-items-center gap-3" aria-label="Основное меню">
            <span class="fs-5 fw-semibold">Sangel</span>
            <RouterLink class="link-dark" :to="{ name: 'notes' }">Заметки</RouterLink>
        </nav>
    </header>
    <main class="container py-4">
        <RouterView />
    </main>
</template>
