import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

import constantRoutes from './routers'
import { useUserStore } from '@/stores/user'
import { usePermissionStore } from '@/stores/permission'
import { useAppStore } from '@/stores/app'

const router = createRouter({
  /**
   * 这里用 hash 模式（地址形如 /zhao-admin/#/dashboard）
   * 原因：GitHub Pages 是纯静态托管，没有服务端 rewrite，history 模式下刷新 /system/user 会直接 404。
   * hash 模式所有路由都落在 # 后面，服务器永远只请求 index.html，静态托管天然可用。
   * 若以后换成有 rewrite 能力的服务器（Nginx / 云托管），改回 createWebHistory(import.meta.env.BASE_URL) 即可。
   */
  history: createWebHashHistory(),
  routes: constantRoutes,
})

/** 免登录白名单 */
const whiteList = ['/login', '/404']

/**
 * 把动态路由挂到 Layout 外壳下
 * 兜底路由已在常量路由里注册，这里只注入业务路由
 */
function mountDynamicRoutes(routes: RouteRecordRaw[]) {
  const permission = usePermissionStore()

  routes.forEach((route) => {
    router.addRoute('Layout', route)
    if (route.name) permission.addedRouteNames.push(route.name as string)
  })
}

/** 退出登录时清掉动态路由，避免切换账号后残留上一个账号的菜单 */
export function resetRouter() {
  const permission = usePermissionStore()

  permission.addedRouteNames.forEach((name) => {
    if (router.hasRoute(name)) router.removeRoute(name)
  })
  permission.reset()
}

router.beforeEach(async (to) => {
  const user = useUserStore()
  const permission = usePermissionStore()

  // ① 未登录：白名单放行，其余踢回登录页并带上回跳地址
  if (!user.token) {
    if (whiteList.includes(to.path)) return true
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // ② 已登录还想进登录页：直接回首页
  if (to.path === '/login') return { path: '/' }

  // ③ 动态路由已加载：正常放行
  if (permission.loaded) return true

  // ④ 首次进入或刷新后（内存里没有动态路由）：拉用户信息 → 拉菜单 → 注入
  try {
    const info = await user.fetchUserInfo()
    const routes = await permission.generateRoutes(info.roles)
    mountDynamicRoutes(routes)

    // 新路由刚注入，当前导航的匹配结果还是旧的，必须 replace 重进一次
    return { path: to.path, query: to.query, hash: to.hash, replace: true }
  } catch (err) {
    console.error('[router] 初始化动态路由失败：', err)
    await user.logout()
    resetRouter()
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

// 进入页面后写入标签栏
router.afterEach((to) => {
  if (to.meta?.title && !to.meta.hidden) {
    useAppStore().addTag(to)
  }
})

export default router
