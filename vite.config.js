import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import mkcert from 'vite-plugin-mkcert'
import viteRemove from 'unplugin-remove/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss(), mkcert(), viteRemove({
    consoleType: ['log'],  // 只移除 log，保留 warn/error
  })],
  server: {
    https: true,
    port: 10511,
    proxy: {
      '/api': {
        target: 'https://localhost:7048',
        changeOrigin: true,
        secure: false, // 後端使用自簽證書，需設為 false
        // cookieDomainRewrite: 'localhost', // 重寫 Cookie 的 domain
        // cookiePathRewrite: '/', // 重寫 Cookie 的 path
        // configure: (proxy, options) => {
        //   proxy.on('proxyReq', (proxyReq, req, res) => {
        //     // 確保 Cookie 被轉發
        //     if (req.headers.cookie) {
        //       proxyReq.setHeader('Cookie', req.headers.cookie)
        //     }
        //   })
        // },
      },
      '/Images': {
        target: 'https://localhost:7048',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
