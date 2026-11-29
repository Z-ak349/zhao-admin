/// <reference types="vite/client" />
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
declare module 'virtual:svg-icons-register' {
  const content: any
  export default content
}

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  /** 'true' 时启用浏览器端本地 mock（给没有后端的静态托管演示用） */
  readonly VITE_DEMO_MOCK?: string
}