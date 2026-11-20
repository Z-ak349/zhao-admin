<template>
  <section class="app-main">
    <router-view v-slot="{ Component, route: currentRoute }">
      <transition name="fade" mode="out-in">
        <keep-alive :include="cachedViews">
          <component :is="Component" :key="currentRoute.path" />
        </keep-alive>
      </transition>
    </router-view>
  </section>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import { usePermissionStore } from '@/stores/permission'

/**
 * keep-alive 的 include 需要「组件名」，而路由上写的是 name（如 Dashboard）
 * 这里按 meta.keepAlive 收集需要缓存的视图名，和组件名保持一致即可
 */
const permission = usePermissionStore()

function collectKeepAlive(routes: RouteRecordRaw[], list: string[] = []) {
  routes.forEach((item) => {
    if (item.meta?.keepAlive && item.name) list.push(item.name as string)
    if (item.children?.length) collectKeepAlive(item.children, list)
  })
  return list
}

const cachedViews = computed(() => collectKeepAlive(permission.routes))
</script>

<style lang="scss" scoped>
.app-main {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  min-height: 0;
}
</style>
