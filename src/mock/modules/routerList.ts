import type { MockMethod } from 'vite-plugin-mock'
import type { AppMenuItem } from '@/types/menu'

/**
 * 后端下发的菜单树
 * component 用「视图相对路径字符串」，前端通过 import.meta.glob 匹配真实组件
 */
const menuList: AppMenuItem[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: 'dashboard/index',
    meta: { title: '工作台', icon: 'HomeFilled', keepAlive: true, affix: true },
  },
  {
    path: '/system',
    name: 'System',
    redirect: '/system/user',
    meta: { title: '系统管理', icon: 'Setting', roles: ['admin'] },
    children: [
      {
        path: 'user',
        name: 'SystemUser',
        component: 'system/user/index',
        meta: { title: '用户管理', icon: 'User', keepAlive: true, roles: ['admin'] },
      },
      {
        path: 'role',
        name: 'SystemRole',
        component: 'system/role/index',
        meta: { title: '角色权限', icon: 'Avatar', roles: ['admin'] },
      },
      {
        path: 'menu',
        name: 'SystemMenu',
        component: 'system/menu/index',
        meta: { title: '菜单管理', icon: 'Menu', keepAlive: true, roles: ['admin'] },
      },
      {
        path: 'dept',
        name: 'SystemDept',
        component: 'system/dept/index',
        meta: { title: '部门管理', icon: 'OfficeBuilding', keepAlive: true, roles: ['admin'] },
      },
      {
        path: 'dict',
        name: 'SystemDict',
        component: 'system/dict/index',
        meta: { title: '字典管理', icon: 'Notebook', keepAlive: true, roles: ['admin'] },
      },
      {
        path: 'log',
        name: 'SystemLog',
        component: 'system/log/index',
        meta: { title: '操作日志', icon: 'Document', roles: ['admin'] },
      },
    ],
  },
  {
    path: '/notice',
    name: 'Notice',
    component: 'notice/index',
    meta: { title: '通知公告', icon: 'Bell', roles: ['admin'] },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: 'profile/index',
    meta: { title: '个人中心', icon: 'Profile' },
  },
  {
    path: '/chat',
    name: 'DeepChat',
    component: 'deepChat/index',
    meta: { title: '智能聊天', icon: 'ChatDotRound' },
  },
]

export default [
  {
    url: '/api/routerList',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: menuList,
    }),
  },
] as MockMethod[]
