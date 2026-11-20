import type { MockMethod } from 'vite-plugin-mock'

export default [
  // 登录
  {
    url: '/api/login',
    method: 'post',
    response: ({ body }: { body: { username?: string; password?: string } }) => {
      const { username, password } = body || {}
      if (username !== 'admin' || password !== '123456') {
        return { code: 401, msg: '用户名或密码错误（admin / 123456）', data: null }
      }
      return {
        code: 200,
        msg: 'success',
        data: { token: 'mock-token-' + Date.now() },
      }
    },
  },
  // 退出登录
  {
    url: '/api/logout',
    method: 'post',
    response: () => ({ code: 200, msg: 'success', data: null }),
  },
  // 用户信息
  {
    url: '/api/user',
    method: 'get',
    response: () => ({
      code: 200,
      msg: 'success',
      data: {
        name: 'Admin',
        avatar: '',
        roles: ['admin'],
      },
    }),
  },
] as MockMethod[]
