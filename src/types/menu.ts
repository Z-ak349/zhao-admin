/**
 * 后端下发的菜单结构
 * 注意：component 是「视图相对路径字符串」，例如 'dashboard/index'
 * 不能是 () => import(...) 这种函数，因为函数无法通过 JSON 接口传输
 */
export interface AppMenuItem {
  path: string
  name: string
  /** 视图路径，如 'system/user/index'；目录级菜单可以为空 */
  component?: string
  redirect?: string
  meta: {
    title: string
    icon?: string
    /** 不在侧边栏显示 */
    hidden?: boolean
    /** 是否 keep-alive 缓存 */
    keepAlive?: boolean
    /** 是否固定在标签栏，不可关闭 */
    affix?: boolean
    /** 允许访问的角色 */
    roles?: string[]
  }
  children?: AppMenuItem[]
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
}

export interface UserInfo {
  name: string
  avatar?: string
  roles: string[]
}

export interface TagsItem {
  path: string
  title: string
  affix?: boolean
}
