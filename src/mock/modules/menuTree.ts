import type { MockMethod } from 'vite-plugin-mock'

interface MenuRow {
  id: number
  parentId: number
  title: string
  name: string
  path: string
  icon: string
  type: 0 | 1 | 2 // 0 目录 1 菜单 2 按钮
  sort: number
  hidden: 0 | 1
  keepAlive: 0 | 1
  createTime: string
  children?: MenuRow[]
}

const flatMenu: Omit<MenuRow, 'children'>[] = [
  { id: 1, parentId: 0, title: '工作台', name: 'Dashboard', path: '/dashboard', icon: 'HomeFilled', type: 1, sort: 1, hidden: 0, keepAlive: 1, createTime: '2026-01-05 10:00:00' },
  { id: 2, parentId: 0, title: '系统管理', name: 'System', path: '/system', icon: 'Setting', type: 0, sort: 2, hidden: 0, keepAlive: 0, createTime: '2026-01-05 10:02:00' },

  { id: 21, parentId: 2, title: '用户管理', name: 'SystemUser', path: 'user', icon: 'User', type: 1, sort: 1, hidden: 0, keepAlive: 1, createTime: '2026-01-06 09:10:00' },
  { id: 211, parentId: 21, title: '新增用户', name: 'SystemUserAdd', path: '', icon: '', type: 2, sort: 1, hidden: 0, keepAlive: 0, createTime: '2026-01-06 09:11:00' },
  { id: 212, parentId: 21, title: '编辑用户', name: 'SystemUserEdit', path: '', icon: '', type: 2, sort: 2, hidden: 0, keepAlive: 0, createTime: '2026-01-06 09:12:00' },
  { id: 213, parentId: 21, title: '删除用户', name: 'SystemUserDelete', path: '', icon: '', type: 2, sort: 3, hidden: 0, keepAlive: 0, createTime: '2026-01-06 09:13:00' },

  { id: 22, parentId: 2, title: '角色权限', name: 'SystemRole', path: 'role', icon: 'Avatar', type: 1, sort: 2, hidden: 0, keepAlive: 0, createTime: '2026-01-06 09:20:00' },
  { id: 23, parentId: 2, title: '菜单管理', name: 'SystemMenu', path: 'menu', icon: 'Menu', type: 1, sort: 3, hidden: 0, keepAlive: 1, createTime: '2026-01-06 09:30:00' },
  { id: 24, parentId: 2, title: '部门管理', name: 'SystemDept', path: 'dept', icon: 'OfficeBuilding', type: 1, sort: 4, hidden: 0, keepAlive: 1, createTime: '2026-01-06 09:40:00' },
  { id: 25, parentId: 2, title: '字典管理', name: 'SystemDict', path: 'dict', icon: 'Notebook', type: 1, sort: 5, hidden: 0, keepAlive: 1, createTime: '2026-01-06 09:50:00' },
  { id: 26, parentId: 2, title: '操作日志', name: 'SystemLog', path: 'log', icon: 'Document', type: 1, sort: 6, hidden: 0, keepAlive: 0, createTime: '2026-01-06 10:00:00' },

  { id: 3, parentId: 0, title: '通知公告', name: 'Notice', path: '/notice', icon: 'Bell', type: 1, sort: 3, hidden: 0, keepAlive: 0, createTime: '2026-01-07 11:00:00' },
  { id: 4, parentId: 0, title: '智能聊天', name: 'DeepChat', path: '/chat', icon: 'ChatDotRound', type: 1, sort: 4, hidden: 0, keepAlive: 0, createTime: '2026-01-08 14:00:00' },
]

/** 平铺列表转树（真实项目里菜单通常就是平铺存库、前端转树） */
function buildTree(list: Omit<MenuRow, 'children'>[]): MenuRow[] {
  const map = new Map<number, MenuRow>()
  list.forEach((item) => map.set(item.id, { ...item }))

  const roots: MenuRow[] = []
  list.forEach((item) => {
    const node = map.get(item.id)!
    if (item.parentId === 0) {
      roots.push(node)
      return
    }
    const parent = map.get(item.parentId)
    if (parent) {
      parent.children = parent.children || []
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })
  return roots
}

export default [
  {
    url: '/api/menuTree',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: { list: buildTree(flatMenu) },
    }),
  },
] as MockMethod[]
