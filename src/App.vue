<template>
  <div class="layout">
    <aside class="sidebar">
      <div class="logo">Doc Agent</div>
      <nav>
        <RouterLink to="/chat">💬 对话</RouterLink>
        <RouterLink to="/documents">📄 文档管理</RouterLink>
        <RouterLink to="/health">🔧 服务状态</RouterLink>
      </nav>
    </aside>
    <main class="main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #f5f6fa;
  color: #1a1a1a;
  height: 100vh;
  overflow: hidden;
}

#app { height: 100vh; }
</style>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 200px;
  background: #1e2130;
  display: flex;
  flex-direction: column;
  padding: 24px 0;
  flex-shrink: 0;
}

.logo {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  padding: 0 20px 24px;
  border-bottom: 1px solid #2e3347;
  letter-spacing: 0.5px;
}

nav {
  display: flex;
  flex-direction: column;
  padding: 16px 0;
  gap: 4px;
}

nav a {
  display: block;
  padding: 10px 20px;
  color: #9aa0b4;
  text-decoration: none;
  font-size: 14px;
  border-radius: 0;
  transition: all 0.15s;
}

nav a:hover { color: #fff; background: #2e3347; }
nav a.router-link-active { color: #fff; background: #4f6ef7; }

.main {
  flex: 1;
  overflow: hidden;
  background: #fff;
  display: flex;
  flex-direction: column;
}
</style>
