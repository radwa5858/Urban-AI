import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const backend = 'http://localhost:8080'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // origin header is removed so the backend treats these as non-CORS requests
    proxy: Object.fromEntries(['/api', '/uploads'].map((path) => [path, {
      target: backend,
      changeOrigin: true,
      configure: (proxy) => proxy.on('proxyReq', (req) => req.removeHeader('origin')),
    }])),
  },
})
