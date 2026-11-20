import { defineStore } from 'pinia'
import { loginApi, logoutApi, getUserInfoApi } from '@/api/auth'
import type { LoginParams, UserInfo } from '@/types/menu'

const TOKEN_KEY = 'token'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    name: '',
    avatar: '',
    roles: [] as string[],
  }),
  actions: {
    setToken(token: string) {
      this.token = token
      localStorage.setItem(TOKEN_KEY, token)
    },

    /** 登录：拿到 token 存起来 */
    async login(params: LoginParams) {
      const { data } = await loginApi(params)
      this.setToken(data.token)
      return data
    },

    /** 获取用户信息（含角色），角色用来做权限过滤 */
    async fetchUserInfo() {
      const { data } = await getUserInfoApi()
      this.name = data.name
      this.avatar = data.avatar || ''
      this.roles = data.roles || []
      return data as UserInfo
    },

    /** 退出登录：清 token、清信息，接口失败也不阻断本地清理 */
    async logout() {
      try {
        await logoutApi()
      } catch {
        // mock 环境下失败不影响登出
      }
      this.reset()
    },

    reset() {
      this.token = ''
      this.name = ''
      this.avatar = ''
      this.roles = []
      localStorage.removeItem(TOKEN_KEY)
    },
  },
})
