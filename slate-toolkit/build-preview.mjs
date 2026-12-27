// Run from the project's root after changing the gallery. Uses the existing Vite toolchain.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const dir = resolve('src/motion/preview')
const [bundle] = await build({
  configFile: false,
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    write: false,
    cssCodeSplit: false,
    lib: { entry: resolve(dir, 'main.tsx'), formats: ['iife'], name: 'SlateGallery' },
  },
})
const js = bundle.output.find((f) => f.type === 'chunk').code
const css = bundle.output.find((f) => f.fileName.endsWith('.css')).source
const licenses = ['react', 'react-dom', 'scheduler']
  .map((name) => name + '\n' + readFileSync(resolve('node_modules', name, 'LICENSE'), 'utf8'))
  .join('\n')
const html = readFileSync(resolve(dir, 'index.html'), 'utf8')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '<script type="module" src="./main.tsx"></script>',
    () =>
      '<script>' + js.replaceAll('</script', '<\\/script') + '</script>\n<!--\n' + licenses + '\n-->',
  )
writeFileSync(new URL('examples/motion.html', import.meta.url), html)
