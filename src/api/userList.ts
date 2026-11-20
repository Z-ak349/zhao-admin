import request from '@/utils/request'

export interface UserRow {
  id: number
  username: string
  nickname: string
  role: string
  phone: string
  status: number
  createTime: string
}

export interface UserListResult {
  list: UserRow[]
  total: number
}

/** 用户列表：后端做筛选 + 分页 */
export function getUserList(params: {
  page: number
  size: number
  keyword?: string
  status?: number | ''
}) {
  return request<UserListResult>({
    url: '/userList',
    method: 'get',
    params,
  })
}
