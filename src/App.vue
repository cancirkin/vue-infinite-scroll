<script setup>
//Components
import NavbarComponent from './components/layout/Navbar.vue'
</script>

<template>
  <navbar-component />
  <div class="container">
    <router-view />
  </div>
</template>

<style scoped></style>
