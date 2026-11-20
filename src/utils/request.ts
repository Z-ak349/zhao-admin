// src/utils/request.ts
// import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'
import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse, type AxiosError } from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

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
          window.location.href = '/login'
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

export default service