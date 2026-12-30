<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";
</script>

<template>
  <!-- The first Tab on each page shows this link -->
  <a href="#main" class="skip-link">Skip to main content</a>
  <header class="site-header">
    <RouterLink to="/" class="brand">Campus Library</RouterLink>
    <nav aria-label="Main">
      <RouterLink to="/">Books</RouterLink>
      <RouterLink to="/reservations">My reservations</RouterLink>
      <RouterLink to="/help">Help</RouterLink>
    </nav>
  </header>
  <main id="main">
    <RouterView />
  </main>
  <footer class="site-footer">
    <p>Campus Library · open 7:30 to 20:00, Monday to Saturday</p>
  </footer>
</template>
