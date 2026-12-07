import { defineConfig, type Plugin } from 'vite'
import path from 'path'
import fs from 'fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

const ALLOWED_SECTIONS = new Set([
  'hero',
  'about',
  'skills',
  'projects',
  'experience',
  'contact',
  'footer',
])

function readRequestBody(req: NodeJS.ReadableStream): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function portfolioAdminPlugin(): Plugin {
  return {
    name: 'portfolio-admin-dev-persistence',
    configureServer(server) {
      server.middlewares.use('/__admin/save-json', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        try {
          const body = JSON.parse(await readRequestBody(req))
          const section = String(body.section || '')
          if (!ALLOWED_SECTIONS.has(section) || !body.data || typeof body.data !== 'object') {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Invalid section or payload' }))
            return
          }
          const targetPath = path.resolve(__dirname, 'src/data', `${section}.json`)
          fs.writeFileSync(targetPath, JSON.stringify(body.data, null, 2) + '\n', 'utf8')
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, path: `src/data/${section}.json` }))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: String(err) }))
        }
      })

      server.middlewares.use('/__admin/upload-cv', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        try {
          const body = JSON.parse(await readRequestBody(req))
          const rawName = String(body.fileName || 'cv.pdf')
          const base64 = String(body.base64 || '')
          if (!base64) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Missing file data' }))
            return
          }

          const safeBase = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_') || 'cv.pdf'
          const fileName = safeBase.toLowerCase().endsWith('.pdf') ? safeBase : `${safeBase}.pdf`
          const publicDir = path.resolve(__dirname, 'public')
          if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true })
          }

          const buffer = Buffer.from(base64, 'base64')
          fs.writeFileSync(path.join(publicDir, fileName), buffer)
          // Also keep /cv.pdf updated as the default CV path
          if (fileName !== 'cv.pdf') {
            fs.writeFileSync(path.join(publicDir, 'cv.pdf'), buffer)
          }

          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, url: `/${fileName}`, fileName }))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: String(err) }))
        }
      })

      server.middlewares.use('/__admin/upload-image', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        try {
          const body = JSON.parse(await readRequestBody(req))
          const rawName = String(body.fileName || 'image.png')
          const base64 = String(body.base64 || '')
          if (!base64) {
            res.statusCode = 400
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Missing image data' }))
            return
          }

          const safeBase = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, '_') || 'image.png'
          const fileName = `${Date.now()}-${safeBase}`
          const uploadsDir = path.resolve(__dirname, 'public', 'uploads')
          if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true })
          }

          const buffer = Buffer.from(base64, 'base64')
          fs.writeFileSync(path.join(uploadsDir, fileName), buffer)

          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true, url: `/uploads/${fileName}`, fileName }))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: String(err) }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    portfolioAdminPlugin(),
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
