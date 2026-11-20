/*
 * 布局外壳：左侧边栏 + 右侧（顶栏 / 标签栏 / 内容区）
 */
<template>
  <div class="app-container" :class="{ 'is-collapse': app.collapsed }">
    <aside class="layout-sidebar">
      <Sidebar />
    </aside>

    <div class="layout-main">
      <Header />
      <TagsView />
      <AppMain />
    </div>
  </div>
</template>

<script lang="ts" setup>
import Sidebar from './components/Sidebar.vue'
import Header from './components/Header.vue'
import TagsView from './components/TagsView.vue'
import AppMain from './components/AppMain.vue'
import { useAppStore } from '@/stores/app'

const app = useAppStore()
</script>

<style lang="scss" scoped>
.app-container {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #f5f7fa;
}

.layout-sidebar {
  flex-shrink: 0;
  width: 220px;
  height: 100%;
  background: #263445;
  transition: width 0.28s ease;
}

.app-container.is-collapse .layout-sidebar {
  width: 64px;
}

.layout-main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  height: 100%;
}
</style>

<style lang="scss">
/* 路由切换过渡：不能写在 scoped 里，过渡类名作用在子组件根节点上 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
