import request from '@/utils/request'
import type { AppMenuItem } from '@/types/menu'

/** 获取后端下发的菜单树 */
export function getRouterList() {
  return request<AppMenuItem[]>({
    url: '/routerList',
    method: 'get',
  })
}
