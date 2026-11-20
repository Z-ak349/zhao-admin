import request from '@/utils/request'

/* ---------------- 菜单 ---------------- */
export interface MenuRow {
  id: number
  parentId: number
  title: string
  name: string
  path: string
  icon: string
  type: 0 | 1 | 2
  sort: number
  hidden: 0 | 1
  keepAlive: 0 | 1
  createTime: string
  children?: MenuRow[]
}

export function getMenuTree() {
  return request<{ list: MenuRow[] }>({ url: '/menuTree', method: 'get' })
}

/* ---------------- 部门 ---------------- */
export interface DeptRow {
  id: number
  name: string
  leader: string
  phone: string
  sort: number
  status: number
  createTime: string
  children?: DeptRow[]
}

export function getDeptTree() {
  return request<{ list: DeptRow[] }>({ url: '/deptTree', method: 'get' })
}

/* ---------------- 字典 ---------------- */
export interface DictTypeRow {
  id: number
  name: string
  type: string
  status: number
  remark: string
  createTime: string
}

export interface DictItemRow {
  id: number
  dictType: string
  label: string
  value: string
  sort: number
  status: number
}

export function getDictTypeList(params: { keyword?: string }) {
  return request<{ list: DictTypeRow[]; total: number }>({
    url: '/dictTypeList',
    method: 'get',
    params,
  })
}

export function getDictItemList(params: { dictType: string }) {
  return request<{ list: DictItemRow[]; total: number }>({
    url: '/dictItemList',
    method: 'get',
    params,
  })
}

/* ---------------- 操作日志 ---------------- */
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

export function getLogList(params: {
  page: number
  size: number
  keyword?: string
  module?: string
  status?: number | ''
  range?: string
}) {
  return request<{ list: LogRow[]; total: number }>({
    url: '/logList',
    method: 'get',
    params,
  })
}
