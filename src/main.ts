/*
 * @Author: 'zhao' '2719649430@qq.com'
 * @Date: 2026-11-15 14:40:35
 * @LastEditors: 'zhao' '2719649430@qq.com'
 * @LastEditTime: 2026-11-15 16:31:52
 * @FilePath: \Zhao-admin\src\main.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import 'virtual:svg-icons-register' // 引入 SVG 注册模块[reference:11]
import './styles/reset.css' // 引入重置样式[reference:12]
import './styles/page.scss' // 页面通用骨架（列表页共用）
// import ElementPlus from 'element-plus'
// import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
const app = createApp(App)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(createPinia())
app.use(router)

app.mount('#app')
