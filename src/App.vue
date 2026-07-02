<template>
  <router-view />
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

:root {
  --primary-color: #C54400;
  --primary-light: #FFB74D;
  --primary-dark: #9E3600;
  --gradient-start: #C54400;
  --gradient-end: #9E3600;
  --sidebar-width: 200px;
  --header-height: 60px;
}
</style>
