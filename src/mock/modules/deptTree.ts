import type { MockMethod } from 'vite-plugin-mock'

export interface DeptNode {
  id: number
  name: string
  leader: string
  phone: string
  sort: number
  status: number
  createTime: string
  children?: DeptNode[]
}

const deptTree: DeptNode[] = [
  {
    id: 1,
    name: '赵氏集团',
    leader: '赵总',
    phone: '13800000001',
    sort: 1,
    status: 1,
    createTime: '2026-01-01 09:00:00',
    children: [
      {
        id: 11,
        name: '技术中心',
        leader: '卢金钊',
        phone: '13800000011',
        sort: 1,
        status: 1,
        createTime: '2026-01-02 09:30:00',
        children: [
          { id: 111, name: '前端组', leader: '卢金钊', phone: '13800000111', sort: 1, status: 1, createTime: '2026-01-03 10:00:00' },
          { id: 112, name: '后端组', leader: '王工', phone: '13800000112', sort: 2, status: 1, createTime: '2026-01-03 10:05:00' },
          { id: 113, name: '测试组', leader: '李工', phone: '13800000113', sort: 3, status: 0, createTime: '2026-01-03 10:10:00' },
        ],
      },
      {
        id: 12,
        name: '运营中心',
        leader: '孙主管',
        phone: '13800000012',
        sort: 2,
        status: 1,
        createTime: '2026-01-02 11:00:00',
        children: [
          { id: 121, name: '内容组', leader: '张三', phone: '13800000121', sort: 1, status: 1, createTime: '2026-01-04 14:00:00' },
          { id: 122, name: '活动组', leader: '李四', phone: '13800000122', sort: 2, status: 1, createTime: '2026-01-04 14:20:00' },
        ],
      },
      { id: 13, name: '财务部', leader: '赵会计', phone: '13800000013', sort: 3, status: 1, createTime: '2026-01-02 15:00:00' },
    ],
  },
]

export default [
  {
    url: '/api/deptTree',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: { list: deptTree },
    }),
  },
] as MockMethod[]
