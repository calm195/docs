// 从小程序的同一份 Vue 组件生成离线演示，浏览器适配只处理标签、尺寸和本地资源。
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const dir = fileURLToPath(new URL('.', import.meta.url))
const mini = resolve(dir, '../../../liyuanci-miniprogram-uniapp')
const require = createRequire(resolve(mini, 'package.json'))
const { build } = await import(pathToFileURL(resolve(mini, 'node_modules/vite/dist/node/index.js')))
const { default: vue } = await import(
  pathToFileURL(resolve(mini, 'node_modules/@vitejs/plugin-vue/dist/index.mjs'))
)
const asset = (path) => {
  const ext = path.split('.').pop()
  const type = ext === 'svg' ? 'svg+xml' : ext === 'jpg' ? 'jpeg' : ext
  return (
    'data:image/' +
    type +
    ';base64,' +
    readFileSync(resolve(mini, 'src/' + path)).toString('base64')
  )
}
const images = Object.fromEntries(
  [
    'entry-wish',
    'entry-whisper',
    'entry-buddy',
    'heart',
    'heart-active',
    'star',
    'star-active',
    'eye',
    'pin',
    'clock',
    'search',
  ].map((k) => ['/static/icons/' + k + '.svg', asset('static/icons/' + k + '.svg')]),
)
const web = {
  name: 'prototype-web',
  enforce: 'pre',
  transform(source, id) {
    if (!id.endsWith('.vue')) return
    return source
      .replace(/<(\/?)view\b/g, '<$1div')
      .replace(/<(\/?)scroll-view\b/g, '<$1div')
      .replace(/<(\/?)text\b/g, '<$1span')
      .replace(/<image\b/g, '<img')
      .replace(
        / src="\/(static\/illustrations\/[^"]+)"/g,
        (_, path) => ' src="' + asset(path) + '"',
      )
      .replace(/:src="([^"]+)"/g, ':src="icon($1)"')
      .replace(/height: [^,}]*\$\{size\}rpx./g, "height: size / 7.5 + 'vw'")
      .replace(/width: [^,}]*\$\{size\}rpx./g, "width: size / 7.5 + 'vw'")
      .replace(/@confirm=/g, '@keyup.enter=')
  },
}
const result = await build({
  root: mini,
  configFile: false,
  envFile: false,
  logLevel: 'error',
  plugins: [web, vue({ template: { transformAssetUrls: false } })],
  resolve: {
    alias: {
      '@': resolve(mini, 'src'),
      vue: require.resolve('vue/dist/vue.runtime.esm-bundler.js'),
    },
  },
  define: {
    'process.env.NODE_ENV': '"production"',
    __ICONS__: JSON.stringify(images),
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  build: {
    write: false,
    minify: 'esbuild',
    cssMinify: false,
    lib: {
      entry: resolve(dir, 'web.js'),
      name: 'TaskPreview',
      formats: ['iife'],
      fileName: 'task-box',
    },
  },
})
const { output } = Array.isArray(result) ? result[0] : result
const js = output.find((o) => o.type === 'chunk').code
const css = output.find((o) => o.fileName.endsWith('.css')).source
const frame =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:#fefdf9}body:has(.app-sheet){overflow:hidden}::-webkit-scrollbar{display:none}input,button,textarea{border:0;background:none;color:inherit;font:inherit;padding:0}input,textarea{outline-color:#d06951}button,[role=button]{cursor:pointer}button:disabled{cursor:default}img[mode=aspectFill]{object-fit:cover}img[mode=aspectFit]{object-fit:contain}input::placeholder{color:#b8c0c7}textarea{resize:none}button:active{opacity:.75}.app-sheet-content{overflow-y:auto}.app-sheet-heading span{font-size:18px;font-weight:700}.app-sheet-close{cursor:pointer}' +
  css +
  '</style><div id="app"></div><script>' +
  js +
  '</script></html>'
// 仅当用户提供原文档时，离线副本才包含原图，插图不作为页面背景或交互层。
const originals = process.argv[3]
  ? Array.from(
      { length: 7 },
      (_, i) =>
        'data:image/png;base64,' +
        execFileSync(
          'unzip',
          ['-p', resolve(process.argv[3]), 'word/media/image' + (i + 1) + '.png'],
          { maxBuffer: 5 * 1024 * 1024 },
        ).toString('base64'),
    )
  : []
const studio = readFileSync(resolve(dir, 'studio.template.html'), 'utf8')
  .replace('__BRAND__', asset('static/illustrations/profile-koi.png'))
  .replace('__ORIGINALS__', () => JSON.stringify(originals))
  .replace('__FRAME__', () => JSON.stringify(frame).replace(/</g, '\\u003c'))
writeFileSync(resolve(process.argv[2] || 'index.html'), studio)
