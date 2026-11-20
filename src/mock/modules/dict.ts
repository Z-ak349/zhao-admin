import type { MockMethod } from 'vite-plugin-mock'

export interface DictType {
  id: number
  name: string
  type: string
  status: number
  remark: string
  createTime: string
}

export interface DictItem {
  id: number
  dictType: string
  label: string
  value: string
  sort: number
  status: number
}

const dictTypes: DictType[] = [
  { id: 1, name: '用户性别', type: 'sys_user_sex', status: 1, remark: '用户性别列表', createTime: '2026-01-10 10:00:00' },
  { id: 2, name: '通用状态', type: 'sys_common_status', status: 1, remark: '启用 / 停用', createTime: '2026-01-10 10:05:00' },
  { id: 3, name: '公告类型', type: 'sys_notice_type', status: 1, remark: '通知 / 公告', createTime: '2026-01-11 09:00:00' },
  { id: 4, name: '订单状态', type: 'biz_order_status', status: 1, remark: '待付款 / 已付款 / 已发货 / 已完成', createTime: '2026-02-01 16:20:00' },
  { id: 5, name: '支付方式', type: 'biz_pay_type', status: 0, remark: '暂时停用，等支付模块接入', createTime: '2026-02-02 11:00:00' },
]

const dictItems: DictItem[] = [
  { id: 101, dictType: 'sys_user_sex', label: '男', value: '1', sort: 1, status: 1 },
  { id: 102, dictType: 'sys_user_sex', label: '女', value: '2', sort: 2, status: 1 },
  { id: 103, dictType: 'sys_user_sex', label: '未知', value: '0', sort: 3, status: 1 },

  { id: 201, dictType: 'sys_common_status', label: '正常', value: '1', sort: 1, status: 1 },
  { id: 202, dictType: 'sys_common_status', label: '停用', value: '0', sort: 2, status: 1 },

  { id: 301, dictType: 'sys_notice_type', label: '通知', value: '1', sort: 1, status: 1 },
  { id: 302, dictType: 'sys_notice_type', label: '公告', value: '2', sort: 2, status: 1 },

  { id: 401, dictType: 'biz_order_status', label: '待付款', value: 'pending', sort: 1, status: 1 },
  { id: 402, dictType: 'biz_order_status', label: '已付款', value: 'paid', sort: 2, status: 1 },
  { id: 403, dictType: 'biz_order_status', label: '已发货', value: 'shipped', sort: 3, status: 1 },
  { id: 404, dictType: 'biz_order_status', label: '已完成', value: 'finished', sort: 4, status: 1 },

  { id: 501, dictType: 'biz_pay_type', label: '微信支付', value: 'wechat', sort: 1, status: 1 },
  { id: 502, dictType: 'biz_pay_type', label: '支付宝', value: 'alipay', sort: 2, status: 1 },
]

export default [
  {
    url: '/api/dictTypeList',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const keyword = (query.keyword || '').trim()
      let list = dictTypes
      if (keyword) {
        list = list.filter((d) => d.name.includes(keyword) || d.type.includes(keyword))
      }
      return { code: 200, msg: 'success', data: { list, total: list.length } }
    },
  },
  {
    url: '/api/dictItemList',
    method: 'get',
    response: ({ query }: { query: Record<string, string> }) => {
      const dictType = query.dictType || ''
      const list = dictItems.filter((d) => d.dictType === dictType)
      return { code: 200, msg: 'success', data: { list, total: list.length } }
    },
  },
] as MockMethod[]
