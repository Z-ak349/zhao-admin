import { defineStore } from 'pinia'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { TagsItem } from '@/types/menu'

export const useAppStore = defineStore('app', {
  state: () => ({
    /** 侧边栏是否折叠 */
    collapsed: false,
    /** 标签栏的页面集合 */
    tags: [] as TagsItem[],
  }),
  actions: {
    toggleCollapse() {
      this.collapsed = !this.collapsed
    },

    /** 进入页面时把当前路由加入标签栏（同 path 已在则跳过） */
    addTag(route: RouteLocationNormalizedLoaded) {
      const title = route.meta?.title
      if (!title) return
      if (this.tags.some((t) => t.path === route.path)) return

      this.tags.push({
        path: route.path,
        title,
        affix: route.meta?.affix ?? false,
      })
    },

    /** 关闭标签：固定标签（affix）不允许关闭 */
    removeTag(path: string) {
      const tag = this.tags.find((t) => t.path === path)
      if (!tag || tag.affix) return
      this.tags = this.tags.filter((t) => t.path !== path)
    },

    resetTags() {
      this.tags = []
    },
  },
})
