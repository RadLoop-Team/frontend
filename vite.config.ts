import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

function productionAssets(): Plugin {
  return {
    name: 'radloop-production-boundary',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (
          chunk.type === 'chunk' &&
          Object.keys(chunk.modules).some(
            (id) => id.includes('/src/mocks/') || id.includes('/node_modules/msw/'),
          )
        ) {
          this.error('Mock implementation in production chunk ' + chunk.fileName)
        }
      }
      for (const fileName of readdirSync('public', { recursive: true, encoding: 'utf8' })) {
        const path = join('public', fileName)
        if (!statSync(path).isFile()) continue
        this.emitFile({
          type: 'asset',
          fileName: fileName.replaceAll('\\', '/'),
          source: readFileSync(path),
        })
      }
    },
  }
}
export default defineConfig({
  plugins: [react(), productionAssets()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    host: '127.0.0.1',
    port: 15174,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.RADLOOP_DEV_API || 'http://127.0.0.1:18182',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 15174,
    strictPort: true,
    // 生产预览保持同源，不继承开发代理。
    proxy: {},
  },
  build: {
    copyPublicDir: false,
    license: { fileName: 'licenses/dependencies.json' },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/zrender')) return 'renderer'
          if (id.includes('node_modules/echarts')) return 'charts'
          if (/node_modules\/(zod|axios|@tanstack|zustand)\//.test(id)) return 'data'
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
  },
})
