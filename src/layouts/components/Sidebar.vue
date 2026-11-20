<template>
  <div class="sidebar">
    <!-- logo 区 -->
    <div class="sidebar-logo">
      <img :src="logo" class="logo-img" alt="logo" />
      <span v-show="!app.collapsed" class="logo-text">Zhao-admin</span>
    </div>

    <!-- 菜单区：数据来自 permission store（即后端下发的菜单） -->
    <el-scrollbar class="menu-scroll">
      <el-menu
        :default-active="activeMenu"
        :collapse="app.collapsed"
        :collapse-transition="false"
        unique-opened
        router
        background-color="#263445"
        text-color="#c8d0d8"
        active-text-color="#42e0a0"
      >
        <MenuItem v-for="item in menus" :key="item.path" :item="item" />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import MenuItem from './MenuItem.vue'
import { usePermissionStore } from '@/stores/permission'
import { useAppStore } from '@/stores/app'
import logo from '@/assets/images/logo.png'

const route = useRoute()
const permission = usePermissionStore()
const app = useAppStore()

/** 侧边栏只渲染未隐藏的菜单 */
const menus = computed<RouteRecordRaw[]>(() =>
  permission.routes.filter((item) => !item.meta?.hidden),
)

/** 当前高亮菜单 */
const activeMenu = computed(() => route.path)
</script>

<style lang="scss" scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 0 16px;
  flex-shrink: 0;
  overflow: hidden;

  .logo-img {
    width: 28px;
    height: 28px;
    flex-shrink: 0;
  }

  .logo-text {
    font-size: 16px;
    font-weight: 600;
    color: #e6f2ec;
    white-space: nowrap;
  }
}

.menu-scroll {
  flex: 1;

  :deep(.el-menu) {
    border-right: none;
  }

  // 菜单项尺寸对齐设计稿（50px 高、14px 字号、18px 图标）
  :deep(.el-menu-item),
  :deep(.el-sub-menu__title) {
    height: 50px;
    line-height: 50px;
    font-size: 14px;
  }

  :deep(.el-menu-item .el-icon),
  :deep(.el-sub-menu__title .el-icon) {
    font-size: 18px;
    width: 18px;
  }

  // 选中项：浅绿底 + 左侧主色竖条
  :deep(.el-menu-item.is-active) {
    background: rgba(66, 185, 131, 0.12) !important;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background: #42b983;
    }
  }

  :deep(.el-menu-item:hover),
  :deep(.el-sub-menu__title:hover) {
    background: rgba(255, 255, 255, 0.08) !important;
  }
}
</style>
