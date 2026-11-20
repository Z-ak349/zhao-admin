/*
 * @Author: 'zhao' '2719649430@qq.com'
 * @Date: 2026-11-15 14:40:35
 * @LastEditors: 'zhao' '2719649430@qq.com'
 * @LastEditTime: 2026-11-20 13:06:39
 * @FilePath: \Zhao-admin\src\mock\modules\user.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// mock/user.ts
import type { MockMethod } from 'vite-plugin-mock'

export default [
  {
    url: '/api/user', // 拦截的请求 URL
    method: 'get',         // 请求方法
    response: () => {      // 返回数据的函数
      return {
        code: 200,
        data: {
          name: 'John Doe',
          age: 30,
        },
        message: 'success',
      }
    },
  },
] as MockMethod[]