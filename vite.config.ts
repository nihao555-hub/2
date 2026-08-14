import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

function lineApiDevStub() {
  return {
    name: 'line-api-dev-stub',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || ''
        if (!url.startsWith('/api/line')) return next()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (req.method === 'GET' && url.startsWith('/api/line/session')) {
          res.end(JSON.stringify({ configured: false, error: 'vite_dev' }))
          return
        }
        res.statusCode = 501
        res.end(
          JSON.stringify({
            error: 'use_vercel_dev',
            hint: 'LINE OAuth / webhook 需要 npx vercel dev 或已部署的 HTTPS 域名',
          }),
        )
      })
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    lineApiDevStub(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
