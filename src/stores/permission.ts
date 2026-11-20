import { defineStore } from 'pinia'
import type { RouteRecordRaw } from 'vue-router'
import { getRouterList } from '@/api/router'
import type { AppMenuItem } from '@/types/menu'

/**
 * 收集 src/views 下所有视图组件
 * 用相对路径 glob，避免别名在 glob 里的解析差异
 * key 形如 '../views/dashboard/index.vue'
 */
const viewModules = import.meta.glob('../views/**/*.vue')

/** 把组件字符串路径（'dashboard/index'）解析成真正的懒加载组件 */
function resolveComponent(componentPath?: string) {
  if (!componentPath) return undefined

  const key = Object.keys(viewModules).find((k) =>
    k.endsWith(`/${componentPath}.vue`),
  )

  if (!key) {
    console.warn(`[permission] 未找到视图组件：${componentPath}，已回退到 404`)
    return () => import('@/views/error/404.vue')
  }

  return viewModules[key]
}

/** 菜单树 → 路由配置（递归），并按角色做一次前端兜底过滤 */
function buildRoutes(list: AppMenuItem[], roles: string[]): RouteRecordRaw[] {
  return list
    .filter((item) => {
      const allow = item.meta?.roles
      // 没声明 roles 表示登录即可访问；声明了则必须命中其中一个角色
      return !allow || roles.some((r) => allow.includes(r))
    })
    .map((item) => {
      const route: RouteRecordRaw = {
        path: item.path,
        name: item.name,
        redirect: item.redirect,
        component: resolveComponent(item.component),
        meta: {
          title: item.meta?.title,
          icon: item.meta?.icon,
          hidden: item.meta?.hidden ?? false,
          keepAlive: item.meta?.keepAlive ?? false,
          affix: item.meta?.affix ?? false,
          roles: item.meta?.roles,
        },
      } as RouteRecordRaw

      if (item.children?.length) {
        route.children = buildRoutes(item.children, roles)
      }

      return route
    })
}

export const usePermissionStore = defineStore('permission', {
  state: () => ({
    /** 转换后的路由树，侧边栏菜单直接读它渲染 */
    routes: [] as RouteRecordRaw[],
    /** 动态路由是否已加载，守卫用它判断要不要重新拉取 */
    loaded: false,
    /** 已注册到 router 的动态路由 name，登出时用来移除 */
    addedRouteNames: [] as string[],
  }),
  actions: {
    /** 拉取后端菜单并转换成路由 */
    async generateRoutes(roles: string[] = []): Promise<RouteRecordRaw[]> {
      const { data } = await getRouterList()
      const routes = buildRoutes(data || [], roles)
      this.routes = routes
      this.loaded = true
      return routes
    },

    reset() {
      this.routes = []
      this.loaded = false
      this.addedRouteNames = []
    },
  },
})
