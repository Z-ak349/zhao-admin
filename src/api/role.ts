import request from '@/utils/request'

export interface RoleRow {
  id: number
  name: string
  code: string
  desc: string
  status: number
  createTime: string
}

export interface PermissionNode {
  id: string
  label: string
  children?: PermissionNode[]
}

export function getRoleList() {
  return request<{ list: RoleRow[] }>({
    url: '/roleList',
    method: 'get',
  })
}

export function getPermissionTree() {
  return request<{ tree: PermissionNode[] }>({
    url: '/permissionTree',
    method: 'get',
  })
}
