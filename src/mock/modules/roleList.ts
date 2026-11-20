import type { MockMethod } from 'vite-plugin-mock'

const roleList = [
  {
    id: 1,
    name: '超级管理员',
    code: 'admin',
    desc: '拥有全部菜单与操作权限',
    status: 1,
    createTime: '2026-01-08 09:12:00',
  },
  {
    id: 2,
    name: '运营编辑',
    code: 'editor',
    desc: '可管理用户与内容，不可修改系统设置',
    status: 1,
    createTime: '2026-03-15 14:30:00',
  },
  {
    id: 3,
    name: '访客',
    code: 'guest',
    desc: '只读权限，仅可查看工作台',
    status: 1,
    createTime: '2026-05-02 10:05:00',
  },
  {
    id: 4,
    name: '财务专员',
    code: 'finance',
    desc: '查看订单与报表',
    status: 0,
    createTime: '2026-07-21 16:44:00',
  },
]

const permissionTree = [
  {
    id: 'dashboard',
    label: '工作台',
    children: [{ id: 'dashboard:view', label: '查看数据' }],
  },
  {
    id: 'system',
    label: '系统管理',
    children: [
      {
        id: 'system:user',
        label: '用户管理',
        children: [
          { id: 'system:user:query', label: '查询' },
          { id: 'system:user:add', label: '新增' },
          { id: 'system:user:edit', label: '编辑' },
          { id: 'system:user:delete', label: '删除' },
        ],
      },
      {
        id: 'system:role',
        label: '角色权限',
        children: [
          { id: 'system:role:query', label: '查询' },
          { id: 'system:role:assign', label: '分配权限' },
        ],
      },
    ],
  },
  {
    id: 'chat',
    label: '智能聊天',
    children: [{ id: 'chat:use', label: '使用对话' }],
  },
]

export default [
  {
    url: '/api/roleList',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: { list: roleList },
    }),
  },
  {
    url: '/api/permissionTree',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: { tree: permissionTree },
    }),
  },
] as MockMethod[]
