/**
 * 扩展 vue-router 的 RouteMeta 类型
 * 这样 route.meta.title / icon 等在代码里都有类型提示
 */
import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** 菜单、面包屑、标签栏标题 */
    title?: string
    /** Element Plus 图标组件名，如 'HomeFilled' */
    icon?: string
    /** 不在侧边栏显示 */
    hidden?: boolean
    /** 免登录访问 */
    public?: boolean
    /** keep-alive 缓存 */
    keepAlive?: boolean
    /** 固定在标签栏、不可关闭 */
    affix?: boolean
    /** 允许访问的角色 */
    roles?: string[]
  }
}
