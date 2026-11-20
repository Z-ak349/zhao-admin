import type { MockMethod } from 'vite-plugin-mock'

const roleNames = ['管理员', '编辑', '访客']
const nickNames = ['张三', '李四', '王五', '赵六', '孙七']

/** 造一份稳定的假数据（不用随机，刷新不变） */
const userList = Array.from({ length: 42 }, (_, i) => {
  const n = i + 1
  return {
    id: n,
    username: `user${String(n).padStart(3, '0')}`,
    nickname: `${nickNames[i % nickNames.length]}${n}`,
    role: roleNames[i % roleNames.length],
    phone: `138${String(10000000 + i * 137).padStart(8, '0')}`,
    status: i % 7 === 0 ? 0 : 1,
    createTime: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')} 10:24:00`,
  }
})

interface Query {
  page?: string
  size?: string
  keyword?: string
  status?: string
}

export default [
  {
    url: '/api/userList',
    method: 'get',
    response: ({ query }: { query: Query }) => {
      const page = Number(query.page || 1)
      const size = Number(query.size || 10)
      const keyword = (query.keyword || '').trim()
      const status = query.status

      let filtered = userList
      if (keyword) {
        filtered = filtered.filter(
          (u) => u.username.includes(keyword) || u.nickname.includes(keyword),
        )
      }
      if (status !== undefined && status !== '') {
        filtered = filtered.filter((u) => String(u.status) === String(status))
      }

      const total = filtered.length
      const start = (page - 1) * size
      const rows = filtered.slice(start, start + size)

      return {
        code: 200,
        msg: 'success',
        data: { list: rows, total },
      }
    },
  },
] as MockMethod[]
