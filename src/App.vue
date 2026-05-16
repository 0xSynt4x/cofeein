<template>
  <div class="app-container">
    <div class="main-content">
      <component :is="currentView" @navigate="currentTab = $event" />
    </div>

    <nav class="tab-bar" v-show="currentTab !== 'about'">
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'home' }"
        @click="currentTab = 'home'"
      >
        <span class="icon">🏠</span>
        <span class="text">今日</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'add' }"
        @click="currentTab = 'add'"
      >
        <span class="icon">➕</span>
        <span class="text">记录</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'history' }"
        @click="currentTab = 'history'"
      >
        <span class="icon">📅</span>
        <span class="text">历史</span>
      </div>
      <div 
        class="tab-item" 
        :class="{ active: currentTab === 'settings' }"
        @click="currentTab = 'settings'"
      >
        <span class="icon">⚙️</span>
        <span class="text">设置</span>
      </div>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import HomeView from './views/HomeView.vue'
import AddView from './views/AddView.vue'
import HistoryView from './views/HistoryView.vue'
import SettingsView from './views/SettingsView.vue'
import AboutView from './views/AboutView.vue'

const currentTab = ref('home')

const views = {
  home: HomeView,
  add: AddView,
  history: HistoryView,
  settings: SettingsView,
  about: AboutView
}

const currentView = computed(() => views[currentTab.value])
</script>

<style>
/* 全局样式 */
:root {
  --primary: #FF6B9D;
  --bg-color: #1A1A1A;
  --panel-bg: #2D2D2D;
  --text-main: #FFFFFF;
  --text-sub: #999999;
  --nav-bg: #2D080C;
}

body {
  margin: 0;
  padding: 0;
  background-color: var(--bg-color);
  color: var(--text-main);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

* {
  box-sizing: border-box;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  padding-bottom: 60px; /* 留出底部导航栏高度 */
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background-color: var(--nav-bg);
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-top: 1px solid rgba(0, 0, 0, 0.5);
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--text-sub);
  cursor: pointer;
  flex: 1;
  height: 100%;
}

.tab-item.active {
  color: var(--primary);
}

.tab-item .icon {
  font-size: 24px;
  margin-bottom: 2px;
}

.tab-item .text {
  font-size: 12px;
}
</style>
