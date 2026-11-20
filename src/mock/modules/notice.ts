import type { MockMethod } from 'vite-plugin-mock'

export interface NoticeRow {
  id: number
  title: string
  type: 1 | 2 // 1 通知 2 公告
  status: 0 | 1 // 0 草稿 1 已发布
  author: string
  views: number
  content: string
  createTime: string
}

const noticeList: NoticeRow[] = [
  {
    id: 1,
    title: '系统 V1.2 版本上线通知',
    type: 2,
    status: 1,
    author: 'admin',
    views: 1280,
    content:
      '本次版本新增菜单管理、部门管理、字典管理与操作日志四个模块，并统一了列表页的视觉规范。请大家及时清理浏览器缓存后使用。',
    createTime: '2026-11-18 10:00:00',
  },
  {
    id: 2,
    title: '关于每周五下午例行维护的公告',
    type: 2,
    status: 1,
    author: 'admin',
    views: 866,
    content: '每周五 18:00 - 19:00 为例行维护窗口，期间可能出现短暂无法访问，请提前保存工作内容。',
    createTime: '2026-11-15 15:30:00',
  },
  {
    id: 3,
    title: '请各业务线补充三季度数据报表',
    type: 1,
    status: 1,
    author: '孙主管',
    views: 512,
    content: '请各业务线负责人在 11 月 25 日前提交三季度数据报表，模板见共享盘 / 报表 / 2026Q3。',
    createTime: '2026-11-12 09:20:00',
  },
  {
    id: 4,
    title: '新版权限模型说明',
    type: 1,
    status: 0,
    author: 'admin',
    views: 0,
    content: '草稿：角色 -> 菜单 -> 按钮三级权限模型说明，待补充截图后发布。',
    createTime: '2026-11-10 17:40:00',
  },
  {
    id: 5,
    title: '国庆假期值班安排',
    type: 1,
    status: 1,
    author: '赵会计',
    views: 430,
    content: '假期期间技术中心每天安排 1 人值班，值班表见附件。',
    createTime: '2026-09-28 14:10:00',
  },
  {
    id: 6,
    title: '办公网 VPN 升级通知',
    type: 1,
    status: 1,
    author: 'admin',
    views: 705,
    content: 'VPN 客户端已升级到新版本，旧版本将于本月底停止服务，请尽快更新。',
    createTime: '2026-09-05 11:00:00',
  },
  {
    id: 7,
    title: '员工手册 2026 版发布',
    type: 2,
    status: 1,
    author: 'admin',
    views: 1520,
    content: '2026 版员工手册已发布，主要更新了考勤与远程办公相关条款。',
    createTime: '2026-07-01 09:00:00',
  },
  {
    id: 8,
    title: '关于账号安全整改的公告',
    type: 2,
    status: 0,
    author: 'admin',
    views: 0,
    content: '草稿：要求全员修改初始密码并开启二次验证。',
    createTime: '2026-06-18 16:00:00',
  },
]

export default [
  {
    url: '/api/noticeList',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const page = Number(query.page || 1)
      const size = Number(query.size || 10)
      const keyword = (query.keyword || '').trim()
      const type = query.type || ''
      const status = query.status

      let list = noticeList
      if (keyword) list = list.filter((n) => n.title.includes(keyword))
      if (type) list = list.filter((n) => String(n.type) === String(type))
      if (status !== undefined && status !== '') {
        list = list.filter((n) => String(n.status) === String(status))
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
