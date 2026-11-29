// src/utils/request.ts
// import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import axios, { type AxiosInstance, type AxiosRequestConfig, type InternalAxiosRequestConfig, type AxiosResponse, type AxiosError } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { demoMockEnabled, matchMock } from '@/mock/local'

const service: AxiosInstance = axios.create({
  baseURL: '/api',
//   baseURL: import.meta.env.VITE_API_BASE_URL as string,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' }
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 添加 Token
    const token = localStorage.getItem('token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => {
    console.error('Request Error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data

    // 假设后端返回格式为 { code: number, msg: string, data: any }
    if (res.code !== 200) {
      ElMessage.error(res.msg || 'Request Failed')
      // 处理 token 失效
      if (res.code === 401) {
        ElMessageBox.confirm('Login expired, please login again', 'Confirm Logout', {
          confirmButtonText: 'Login Again',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(() => {
          localStorage.removeItem('token')
          // hash 模式下要跳到 #/login，直接跳 /login 在静态托管上会 404
          window.location.href = `${import.meta.env.BASE_URL}#/login`
        })
      }
      return Promise.reject(new Error(res.msg || 'Error'))
    } else {
      return res
    }
  },
  (error: AxiosError) => {
    console.error('Response Error:', error)
    ElMessage.error(error.message)
    return Promise.reject(error)
  }
)

/** 后端统一响应结构（拦截器里已经把 AxiosResponse 剥成这一层） */
export interface ApiResult<T> {
  code: number
  msg: string
  data: T
}

/**
 * 对外统一入口
 * 开了 VITE_DEMO_MOCK 时先查本地 mock（给 GitHub Pages 这种纯静态托管用），
 * 命中就直接返回，未命中再走真实 axios 请求。
 */
async function request<T = unknown>(config: AxiosRequestConfig): Promise<ApiResult<T>> {
  if (demoMockEnabled) {
    const mockRes = (await matchMock(config)) as ApiResult<T> | null

    if (mockRes) {
      if (mockRes.code !== 200) {
        ElMessage.error(mockRes.msg || 'Request Failed')
        throw new Error(mockRes.msg || 'Error')
      }
      return mockRes
    }
  }

  return service(config) as unknown as Promise<ApiResult<T>>
}

export default request