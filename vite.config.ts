/*
 * @Author: azhao 2719649430@qq.com
 * @Date: 2026-11-15 14:40:35
 * @LastEditors: azhao 2719649430@qq.com
 * @LastEditTime: 2026-11-29 10:06:41
 * @FilePath: \Zhao-admin\vite.config.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons' // 引入 SVG 插件
import { viteMockServe } from 'vite-plugin-mock' // 引入 Mock 插件
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 项目站地址是 https://<用户>.github.io/zhao-admin/
  // 所以资源前缀必须是 /zhao-admin/，不能是 './' 或 '/'
  base: '/zhao-admin/',
  plugins: [
    vue(),
    tailwindcss(),
    AutoImport({
      dirs: [path.resolve(__dirname, 'src/hooks'), path.resolve(__dirname, 'src/utils')],
      imports: ['vue', 'vue-router', 'pinia'],
      dts: 'src/auto-imports.d.ts',
      resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
    }),
    Components({
      resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
    }),
    viteMockServe({
      mockPath: './src/mock',          // mock 文件存放目录
      enable: true,              // 开发环境启用
      watchFiles: true,          // 监听文件变化，热更新
    }),
    createSvgIconsPlugin({
      iconDirs: [path.resolve(__dirname, 'src/assets/icons')],
      symbolId: 'icon-[name]',
    }),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`, // 全局注入 SCSS 变量文件
      },
    },
  },
})
