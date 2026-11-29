import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

// 注意：vite.config.ts 用的是对象式配置（defineConfig({ ... })），
// 所以这里可以直接把对象丢给 mergeConfig。
// 如果哪天把 vite.config.ts 改成函数式（defineConfig(({ mode }) => ({ ... }))），
// 这一行要改成：const cfg = viteConfig({ mode: 'test', command: 'serve' })
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
    },
  }),
)
