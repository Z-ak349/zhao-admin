import request from '@/utils/request'
import type { LoginParams, LoginResult, UserInfo } from '@/types/menu'

/** 登录 */
export function loginApi(data: LoginParams) {
  return request<LoginResult>({
    url: '/login',
    method: 'post',
    data,
  })
}

/** 退出登录 */
export function logoutApi() {
  return request({
    url: '/logout',
    method: 'post',
  })
}

/** 获取当前登录用户信息（含角色） */
export function getUserInfoApi() {
  return request<UserInfo>({
    url: '/user',
    method: 'get',
  })
}
