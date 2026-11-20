import type { MockMethod } from 'vite-plugin-mock'

export interface LogRow {
  id: number
  username: string
  module: string
  action: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  ip: string
  location: string
  cost: number
  status: number
  createTime: string
}

const modules = ['用户管理', '角色权限', '菜单管理', '部门管理', '字典管理', '登录认证']
const actions = ['新增', '修改', '删除', '查询', '导出', '登录']
const methods: LogRow['method'][] = ['GET', 'POST', 'PUT', 'DELETE']
const cities = ['广东佛山', '广东广州', '广东深圳', '北京', '浙江杭州', '江苏南京']

/** 32 条稳定日志：刷新页面顺序不变，方便对照分页 */
const logList: LogRow[] = Array.from({ length: 32 }, (_, i) => {
  const n = i + 1
  const month = String((i % 11) + 1).padStart(2, '0')
  const day = String((i % 27) + 1).padStart(2, '0')
  return {
    id: 1000 + n,
    username: i % 5 === 0 ? 'admin' : `user${String(n).padStart(3, '0')}`,
    module: modules[i % modules.length]!,
    action: actions[i % actions.length]!,
    method: methods[i % methods.length]!,
    ip: `192.168.${(i % 8) + 1}.${(i % 200) + 10}`,
    location: cities[i % cities.length]!,
    cost: 30 + ((i * 17) % 260),
    status: i % 9 === 3 ? 1 : 0,
    createTime: `2026-${month}-${day} ${String(9 + (i % 10)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`,
  }
})

export default [
  {
    url: '/api/logList',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const page = Number(query.page || 1)
      const size = Number(query.size || 10)
      const keyword = (query.keyword || '').trim()
      const module = query.module || ''
      const status = query.status
      const range = query.range || ''

      let list = logList

      if (keyword) {
        list = list.filter(
          (l) => l.username.includes(keyword) || l.action.includes(keyword) || l.ip.includes(keyword),
        )
      }
      if (module) list = list.filter((l) => l.module === module)
      if (status !== undefined && status !== '') {
        list = list.filter((l) => String(l.status) === String(status))
      }
      if (range) {
        const [start, end] = range.split(',')
        if (start && end) {
          const startTime = start.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1-$2-$3 00:00:00')
          const endTime = end.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$1-$2-$3 23:59:59')
          list = list.filter((l) => l.createTime >= startTime && l.createTime <= endTime)
        }
      }

      const total = list.length
      const start = (page - 1) * size
      return {
        code: 200,
        msg: 'success',
        data: { list: list.slice(start, start + size), total },
      }
    },
  },
] as MockMethod[]
