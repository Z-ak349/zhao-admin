import type { MockMethod } from 'vite-plugin-mock'

/**
 * 演示模式下的本地 mock（给 GitHub Pages 这种没有后端的静态托管用）
 *
 * 原理：把 src/mock 下的同一批 mock 定义在浏览器里直接执行，
 * 请求发出前先匹配一遍，命中就直接返回，不走 axios。
 * 开发环境仍然由 vite-plugin-mock 在 dev server 里接管，两边用的是同一份数据定义。
 *
 * 是否启用由 .env 里的 VITE_DEMO_MOCK 控制，关掉后就真的去请求后端。
 */

const mockFiles = import.meta.glob<{ default: MockMethod[] }>(
  ['./index.ts', './modules/*.ts'],
  { eager: true },
)

const mockList: MockMethod[] = Object.values(mockFiles)
  .flatMap((file) => file.default ?? [])
  // 带参数匹配的路径（如 /api/userList?page=1）统一按 ? 前面的部分匹配
  .filter((item) => typeof item.url === 'string')

/** 把 axios 的 config 转成 mock 定义里期望的 { url, method, body, query } */
function normalize(config: {
  url?: string
  method?: string
  params?: Record<string, unknown>
  data?: unknown
}) {
  const fullUrl = `/api${config.url ?? ''}`
  const method = (config.method ?? 'get').toLowerCase()

  let body: Record<string, unknown> = {}
  if (typeof config.data === 'string') {
    try {
      body = JSON.parse(config.data)
    } catch {
      body = {}
    }
  } else if (config.data && typeof config.data === 'object') {
    body = config.data as Record<string, unknown>
  }

  // 统一把 query 值转成字符串，和真实 URL 上的表现一致
  const query: Record<string, string> = {}
  Object.entries(config.params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query[key] = String(value)
    }
  })

  return { fullUrl, method, body, query }
}

/** 命中则返回完整的响应包（{ code, msg, data }），未命中返回 null */
export async function matchMock(config: {
  url?: string
  method?: string
  params?: Record<string, unknown>
  data?: unknown
}) {
  const { fullUrl, method, body, query } = normalize(config)

  const target = mockList.find((item) => {
    const itemMethod = (item.method ?? 'get').toLowerCase()
    return item.url.split('?')[0] === fullUrl && itemMethod === method
  })

  if (!target) return null

  if (typeof target.response === 'function') {
    const handler = target.response as (opt: {
      url: Record<string, unknown>
      body: Record<string, unknown>
      query: Record<string, unknown>
      headers: Record<string, unknown>
    }) => unknown
    return await handler({ url: {}, body, query, headers: {} })
  }
  return target.response
}

/** 演示模式开关：.env 里 VITE_DEMO_MOCK=true 且是生产构建时才启用 */
export const demoMockEnabled = import.meta.env.VITE_DEMO_MOCK === 'true'
