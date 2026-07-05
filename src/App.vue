<script setup>
import { useRoute } from 'vue-router'
import { useThemeStore } from '@/stores/theme'
import { Sunny, Moon } from '@element-plus/icons-vue'

const route = useRoute()
const themeStore = useThemeStore()
</script>

<template>
  <div class="app-layout" :data-theme="themeStore.theme">
    <!-- 顶部导航 -->
    <header class="app-header">
      <router-link to="/" class="brand">
        <img src="@/assets/logo.jpg" alt="logo" class="brand-logo" />
        <span class="brand-text">PengHui</span>
        <span class="brand-sub">前端学习笔记</span>
      </router-link>

      <nav class="nav-links">
        <router-link to="/" class="nav-link">首页</router-link>
        <router-link to="/notes" class="nav-link">技术列表</router-link>
        <router-link to="/wallpapers" class="nav-link">壁纸收藏</router-link>
        <a
          href="https://github.com/jph123"
          target="_blank"
          rel="noopener"
          class="nav-link"
          >GitHub</a
        >
        <button class="theme-btn" @click="themeStore.toggleTheme()">
          <el-icon :size="18">
            <Sunny v-if="themeStore.theme === 'dark'" />
            <Moon v-else />
          </el-icon>
        </button>
      </nav>
    </header>

    <!-- 主内容 -->
    <main class="app-main">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>

    <!-- 页脚 -->
    <footer class="app-footer">
      <p>Copyright © 2022 PengHui · 前端学习笔记</p>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 32px;
  background: var(--bg-header);
  backdrop-filter: blur(16px) saturate(180%);
  border-bottom: 1px solid var(--border);
  transition: background 0.3s, border-color 0.3s;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.brand-logo {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  object-fit: cover;
}

.brand-text {
  font-size: 18px;
  font-weight: 800;
  color: var(--text-primary);
}

.brand-sub {
  font-size: 13px;
  color: var(--text-tertiary);
  padding-left: 10px;
  border-left: 1px solid var(--border);
  margin-left: 2px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--brand);
  background: var(--bg-hover);
}

.theme-btn {
  width: 36px;
  height: 36px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-card);
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  margin-left: 4px;
}

.theme-btn:hover {
  color: var(--brand);
  border-color: var(--brand);
}

.app-main {
  flex: 1;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  padding: 40px 24px;
}

.app-footer {
  text-align: center;
  padding: 24px;
  border-top: 1px solid var(--border);
  color: var(--text-tertiary);
  font-size: 13px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
