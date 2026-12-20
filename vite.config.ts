import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { chapters, docsPath } from './src/routes.ts'
import { releases } from './src/data/releases.ts'

// GitHub Pages serves directory indexes on a hard reload. The same React
// entry point handles each route, including links to individual releases.
function pagesRoutes():Plugin {
  return {
    name:'netreact-pages-routes',
    apply:'build',
    writeBundle({dir}){
      if(!dir) throw Error('Expected a static output directory')
      const entry=readFileSync(join(dir,'index.html'),'utf8')
      // A missing URL can have any depth, so its assets need a fixed site root.
      const repo=process.env.GITHUB_REPOSITORY?.split('/')[1]
      const prefix=repo && !repo.endsWith('.github.io')?'/'+encodeURIComponent(repo)+'/':'/'
      writeFileSync(join(dir,'404.html'),entry.replaceAll('="./','="'+prefix))
      const routes=[
        '/playground/', '/why/',
        ...chapters.map(([id])=>docsPath(id)),
        ...releases.map(({version})=>docsPath('release/'+version))
      ]
      for(const route of routes){
        const segments=route.split('/').filter(Boolean)
        const folder=join(dir,...segments)
        const base='../'.repeat(segments.length)
        const html=entry.replaceAll('="./','="'+base)
        mkdirSync(folder,{recursive:true})
        writeFileSync(join(folder,'index.html'),html)
      }
    }
  }
}

export default defineConfig({
  base: './',
  build: { rolldownOptions: { input: ['index.html','docs.html','playground.html'] } },
  plugins: [react(), tailwindcss(),pagesRoutes()],
})
