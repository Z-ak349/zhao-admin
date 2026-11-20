<template>
  <!-- 有子菜单：渲染可展开的 el-sub-menu -->
  <el-sub-menu v-if="visibleChildren.length" :index="fullPath">
    <template #title>
      <el-icon v-if="iconComp" class="menu-icon"><component :is="iconComp" /></el-icon>
      <span>{{ item.meta?.title }}</span>
    </template>

    <MenuItem
      v-for="child in visibleChildren"
      :key="child.path"
      :item="child"
      :base-path="fullPath"
    />
  </el-sub-menu>

  <!-- 叶子菜单：点击直接跳转（el-menu 开了 router 模式，index 即路由路径） -->
  <el-menu-item v-else :index="fullPath">
    <el-icon v-if="iconComp" class="menu-icon"><component :is="iconComp" /></el-icon>
    <template #title>{{ item.meta?.title }}</template>
  </el-menu-item>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import * as ElementPlusIcons from '@element-plus/icons-vue'

defineOptions({ name: 'MenuItem' })

const props = defineProps<{
  item: RouteRecordRaw
  /** 父级菜单的完整路径，用于把相对 path 拼成完整路径 */
  basePath?: string
}>()

/** 过滤掉隐藏的子菜单 */
const visibleChildren = computed(() =>
  (props.item.children || []).filter((child) => !child.meta?.hidden),
)

/** 拼出完整路径：子路由写 'user' 时拼成 /system/user */
const fullPath = computed(() => {
  const p = props.item.path
  if (p.startsWith('/')) return p
  const base = props.basePath || ''
  return `${base}/${p}`.replace(/\/+/g, '/')
})

/** meta.icon 传的是 Element Plus 图标组件名，从全量图标里取真实组件 */
const iconComp = computed(() => {
  const name = props.item.meta?.icon
  if (!name) return null
  return (ElementPlusIcons as unknown as Record<string, unknown>)[name] || null
})
</script>

<style lang="scss" scoped>
.menu-icon {
  margin-right: 8px;
}
</style>
