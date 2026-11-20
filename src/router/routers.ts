/*
 * 常量路由：启动时就注册，不依赖权限
 * 业务路由由 mock 接口下发菜单，在登录后的守卫里动态注入 Layout 的 children
 */
import type { RouteRecordRaw } from 'vue-router'

export const layout = () => import('@/layouts/index.vue')

const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', hidden: true, public: true },
  },
  {
    // 外壳路由：业务页面都挂到它的 children 下
    path: '/',
    name: 'Layout',
    component: layout,
    redirect: '/dashboard',
    children: [],
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '页面不存在', hidden: true, public: true },
  },
  {
    // 兜底路由：启动就注册，避免访问「尚未注入的动态路由」时 vue-router 报 no match
    // 这里用组件而不是 redirect，否则重定向会在路由解析阶段就把目标吞掉，守卫来不及注入动态路由
    // 动态路由匹配分数更高，注入后依然优先命中真实路由
    path: '/:pathMatch(.*)*',
    name: 'CatchAll',
    component: () => import('@/views/error/404.vue'),
    meta: { hidden: true, public: true },
  },
]

export default constantRoutes
