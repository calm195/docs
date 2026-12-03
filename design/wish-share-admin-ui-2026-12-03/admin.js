const pages = {
  home: { title: '数据总览', nav: '首页', description: '查看平台近期数据及待处理事项。' },
  wordlists: { title: '词库管理', description: '选择词库，查看生效词条、草稿及匹配规则。' },
  builtin: { title: '内置词库', description: '查看当前生效版本的内置词条。' },
  history: { title: '发布记录', description: '按版本查看历史词条快照。' },
  version: { title: '普通违规词库 · v14', description: '版本快照 · 2026-12-02 发布。' },
  courses: { title: '课程管理', description: '按课程、类别或学分查询学习目录。', headers: ['课程名称', '开课单位', '类别', '学分', '状态'], rows: [
    ['大学计算机', '计算机科学与工程学院', '自然科学', '2', '已启用'],
    ['线性代数', '数学学院', '数学和逻辑', '3', '已启用'],
    ['艺术与生活', '艺术学院', '艺术实践', '2', '待核对'],
    ['现代建筑概论', '建筑学院', '社会科学', '2', '已启用'],
  ] },
  resources: { title: '资料列表', description: '查看资料归属、来源及上下架状态。', headers: ['资料标题', '分类', '关联课程', '状态'], rows: [
    ['线性代数复习提纲', '期末复习', '线性代数', '已上架'],
    ['建筑导论课堂笔记', '课程笔记', '现代建筑概论', '已上架'],
    ['实验报告模板', '学习工具', '大学计算机', '已上架'],
    ['艺术鉴赏阅读单', '参考资料', '艺术与生活', '已下架'],
  ] },
  users: { title: '平台用户', description: '按昵称、认证或限制状态查询。', headers: ['昵称', '校区', '认证状态', '账号状态'], rows: [
    ['清池小鱼', '五山', '已认证', '正常'],
    ['午后自习桌', '大学城', '已认证', '正常'],
    ['橘色风铃', '五山', '待认证', '正常'],
    ['图书馆一角', '大学城', '已认证', '正常'],
  ] },
}

const types = ['普通违规', '涉校内容', '危机线索']
const terms = Array.from({ length: 48 }, (_, index) => ({
  text: `示例词条-${String(index + 1).padStart(2, '0')}`,
  enabled: index % 6 !== 5,
  mode: index % 3 === 0 ? '完整词' : '包含匹配',
  group: index % 3 === 0 ? '语境规则示例' : '通用规则示例',
}))
const records = [
  { version: 'v15', category: '普通违规', state: '草稿', date: '2026-12-03 09:20' },
  { version: 'v14', category: '普通违规', state: '生效中', date: '2026-12-02 14:05' },
  { version: 'v13', category: '普通违规', state: '已归档', date: '2026-11-28 16:40' },
]

const root = document.documentElement
const workspace = document.querySelector('#workspace')
const output = document.querySelector('#page-output')
const actions = document.querySelector('#page-actions')
const menu = document.querySelector('#menu-toggle')
const sidebar = document.querySelector('#admin-sidebar')
const theme = document.querySelector('#theme')
const systemTheme = matchMedia('(prefers-color-scheme: dark)')
const modal = document.querySelector('#import-dialog')
const entries = document.querySelector('#import-entries')
let key
let importTrigger
let importRows = []
const views = new Map()

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])

function currentView() {
  if (!views.has(key)) views.set(key, { query: '', filter: '', type: 0, page: 1, size: 25, draft: [] })
  return views.get(key)
}

function readRoute() {
  const next = new URL(location.href).searchParams.get('page')
  return Object.hasOwn(pages, next) ? next : 'wordlists'
}

function updateMenu(open) {
  sidebar.classList.toggle('is-open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? '收起菜单' : '展开菜单'
}

function applyTheme() {
  root.dataset.theme = theme.value === 'system' ? (systemTheme.matches ? 'dark' : 'light') : theme.value
  try {
    localStorage.setItem('liyuanci-admin-ui-prototype-theme', theme.value)
  } catch {
    // 文件预览禁用存储时仍可即时切换。
  }
}

function badge(value, muted = false) {
  return `<span class="admin-badge${muted ? ' off' : ''}">${value}</span>`
}

function table(headers, rows, caption) {
  if (!rows.length) return '<div class="admin-empty" role="status">暂无匹配记录</div>'
  return `<div class="admin-table" tabindex="0" role="region" aria-label="${caption}">
    <table aria-label="${caption}"><thead><tr>${headers.map((item) => `<th scope="col">${item}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>
  </div>`
}

function pager(view, count) {
  const pageCount = Math.ceil(count / view.size)
  return `<form id="pagination" class="admin-paging" aria-label="分页">
    <span role="status">共 ${count} 条 · ${pageCount ? `第 ${view.page} / ${pageCount} 页` : '0 页'}</span>
    <label>每页 <select id="page-size" aria-label="每页条数">${[10, 25, 50].map((size) =>
      `<option value="${size}" ${view.size === size ? 'selected' : ''}>${size} 条</option>`).join('')}</select></label>
    <button type="button" data-step="-1" ${view.page <= 1 ? 'disabled' : ''}>上一页</button>
    <button type="button" data-step="1" ${view.page >= pageCount ? 'disabled' : ''}>下一页</button>
    <label>跳至 <input type="number" id="jump-page" aria-label="目标页码" ${pageCount ? '' : 'disabled'} min="1" max="${Math.max(pageCount, 1)}" required></label>
    <button type="submit" ${pageCount ? '' : 'disabled'}>跳转</button>
  </form>`
}

function wordlistRows(view) {
  const pool = key === 'wordlists'
    ? [...terms.filter((term, index) => view.type === 0 || index % (view.type + 2) === 0), ...(view.type === 0 ? view.draft : [])]
    : key === 'builtin' ? terms : terms.slice(0, 30)
  return pool.filter((term) => term.text.toLowerCase().includes(view.query.trim().toLowerCase()))
}

function renderRows() {
  const region = document.querySelector('#results')
  if (!region) return
  const config = pages[key]
  const view = currentView()
  if (key === 'history') {
    const rows = records.filter((record) => Object.values(record).join(' ').includes(view.query.trim()))
    region.innerHTML = table(['版本', '词库', '版本状态', '更新时间', '操作'], rows.map((row) => [
      row.version, row.category, badge(row.state, row.state !== '生效中'), row.date,
      row.version === 'v14' ? '<a data-page="version" href="?page=version">查看版本</a>' : '—',
    ]), '发布记录')
    return
  }
  if (config.rows) {
    const query = view.query.trim().toLowerCase()
    const rows = config.rows.filter((row) =>
      row.join(' ').toLowerCase().includes(query) && (!view.filter || row.at(-1) === view.filter),
    )
    region.innerHTML = table(config.headers, rows.map((row) => [
      ...row.slice(0, -1).map(escapeHtml), badge(row.at(-1), row.at(-1).startsWith('待') || row.at(-1) === '已下架'),
    ]), config.title)
    return
  }
  const rows = wordlistRows(view)
  view.page = Math.max(1, Math.min(view.page, Math.ceil(rows.length / view.size)))
  const start = (view.page - 1) * view.size
  const visible = rows.slice(start, start + view.size).map((term) => [
    escapeHtml(term.text), badge(term.enabled ? '启用' : '停用', !term.enabled), term.mode, term.group,
  ])
  region.innerHTML = table(['词条', '状态', '匹配方式', '运营分类'], visible, '词条明细') + pager(view, rows.length)
}

function filters(view, placeholder, choices = []) {
  const status = choices.map((value) =>
    `<option value="${value}" ${view.filter === value ? 'selected' : ''}>${value}</option>`).join('')
  return `<div class="admin-filters">
    <label>关键词 <input type="search" id="search" placeholder="${placeholder}" value="${escapeHtml(view.query)}"></label>
    ${status ? `<label>状态 <select id="filter"><option value="">全部状态</option>${status}</select></label>` : ''}
    <button type="button" data-command="clear">重置</button>
  </div>`
}

function renderPage() {
  const view = currentView()
  const config = pages[key]
  document.title = `${config.title} · 鲤源池管理端原型`
  document.querySelector('#breadcrumb').textContent = config.nav || config.title
  document.querySelector('#page-title').textContent = config.title
  document.querySelector('#page-description').textContent = config.description
  for (const link of sidebar.querySelectorAll('nav a[data-page]')) {
    if (link.dataset.page === key || (key === 'version' && link.dataset.page === 'history')) {
      link.setAttribute('aria-current', 'page')
    } else link.removeAttribute('aria-current')
  }
  actions.hidden = key !== 'wordlists' && key !== 'version'
  actions.innerHTML = key === 'wordlists' && view.type === 0
    ? '<button class="admin-primary" type="button" data-command="import">批量导入</button>'
    : key === 'version' ? '<a data-page="history" href="?page=history">返回发布记录</a>' : ''
  if (!actions.firstElementChild) actions.hidden = true
  if (key === 'home') {
    output.innerHTML = `<div class="admin-metrics">${[['公开心愿', 24], ['待审核内容', 5], ['已上架资料', 18]].map(([label, value]) =>
      `<section class="admin-panel">${label}<strong>${value}</strong></section>`).join('')}</div>`
    return
  }
  if (key === 'wordlists') {
    output.innerHTML = `<div class="admin-grid">
      <section class="admin-panel"><h2>选择词库</h2><div class="admin-tabs">
        ${types.map((type, index) => `<button type="button" data-type="${index}" aria-pressed="${index === view.type}">${type}</button>`).join('')}
      </div></section>
      <section class="admin-panel"><h2>${types[view.type]}词库详情</h2>${filters(view, '输入词条关键词')}
        <div id="results"></div>
        <details class="admin-rules"><summary>高级匹配与处置规则</summary>
          <p>按完整词或包含匹配配置，也可录入缩写和变体。</p>
          <p>运营分类用于维护和检索。匹配结果随具体词条和处置规则展示。</p>
          <p>在保存草稿后试跑样例，再核对准备发布的版本。</p>
        </details>
      </section>
    </div>`
  } else if (config.rows) {
    const statuses = [...new Set(config.rows.map((row) => row.at(-1)))]
    output.innerHTML = `<section class="admin-panel">${filters(view, '输入关键词', statuses)}<div id="results"></div></section>`
  } else {
    output.innerHTML = `<section class="admin-panel">${filters(view, key === 'history' ? '输入版本或词库名称' : '输入词条关键词')}<div id="results"></div></section>`
  }
  renderRows()
}

function navigate(next, url) {
  if (!Object.hasOwn(pages, next)) return
  if (next !== key) {
    history.replaceState({ position: scrollY }, '')
    history.pushState({ position: 0 }, '', url)
    key = next
    renderPage()
  }
  updateMenu(false)
  window.scrollTo(0, 0)
  workspace.focus({ preventScroll: true })
}

function updateImport() {
  const draft = currentView().draft
  const existing = new Set([...terms, ...draft].map((item) => item.text))
  importRows = [...new Set(entries.value.split('\n').map((item) => item.trim()).filter(Boolean))]
    .filter((item) => !existing.has(item))
  document.querySelector('#import-summary').textContent = importRows.length
    ? `可加入 ${importRows.length} 条词条。` : '暂无可加入的词条。'
  const preview = document.querySelector('#import-preview')
  preview.replaceChildren(...importRows.map((item) => {
    const line = document.createElement('li')
    line.textContent = item
    return line
  }))
  preview.hidden = !importRows.length
  document.querySelector('#import-submit').disabled = !importRows.length
}

menu.addEventListener('click', (event) => {
  const open = !sidebar.classList.contains('is-open')
  updateMenu(open)
  if (open && event.detail === 0) sidebar.querySelector('nav a').focus()
})
sidebar.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
    updateMenu(false)
    menu.focus({ preventScroll: true })
  }
})
matchMedia('(max-width: 760px)').addEventListener('change', () => updateMenu(false))
const header = document.querySelector('.admin-header')
new ResizeObserver(() => root.style.setProperty('--admin-measured-header', `${header.offsetHeight}px`)).observe(header)
theme.addEventListener('change', applyTheme)
systemTheme.addEventListener('change', applyTheme)
try {
  const stored = localStorage.getItem('liyuanci-admin-ui-prototype-theme')
  if (['light', 'dark', 'system'].includes(stored)) theme.value = stored
} catch {
  // 无持久化时使用跟随系统。
}
applyTheme()

document.addEventListener('click', (event) => {
  const nav = event.target.closest('a[data-page]')
  if (nav && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault()
    navigate(nav.dataset.page, nav.href)
    return
  }
  const target = event.target.closest('button')
  if (!target) return
  const view = currentView()
  if (target.dataset.type !== undefined) {
    view.type = Number(target.dataset.type)
    view.query = ''
    view.page = 1
    renderPage()
    output.querySelector(`[data-type="${view.type}"]`).focus({ preventScroll: true })
  } else if (target.dataset.step) {
    view.page += Number(target.dataset.step)
    renderRows()
    document.querySelector('#jump-page').focus({ preventScroll: true })
  } else if (target.dataset.command === 'clear') {
    view.query = ''
    view.filter = ''
    view.page = 1
    renderPage()
    document.querySelector('#search').focus({ preventScroll: true })
  } else if (target.dataset.command === 'import') {
    importTrigger = target
    entries.value = Array.from({ length: 22 }, (_, index) => `批量导入样例-${index + 1}`).join('\n')
    updateImport()
    modal.returnValue = ''
    modal.showModal()
  }
})
output.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return
  const view = currentView()
  view.query = event.target.value
  view.page = 1
  renderRows()
})
output.addEventListener('change', (event) => {
  const view = currentView()
  if (event.target.id === 'page-size') {
    view.size = Number(event.target.value)
    view.page = 1
    renderRows()
    document.querySelector('#page-size').focus({ preventScroll: true })
  } else if (event.target.id === 'filter') {
    view.filter = event.target.value
    renderRows()
  }
})
output.addEventListener('submit', (event) => {
  if (event.target.id !== 'pagination') return
  event.preventDefault()
  currentView().page = document.querySelector('#jump-page').valueAsNumber
  renderRows()
  document.querySelector('#jump-page').focus({ preventScroll: true })
})
entries.addEventListener('input', updateImport)
modal.addEventListener('close', () => {
  if (modal.returnValue === 'import') {
    currentView().draft.push(...importRows.map((item) => ({
      text: item, enabled: true, mode: '包含匹配', group: '待分类',
    })))
    renderRows()
  }
  importTrigger?.focus({ preventScroll: true })
})
window.addEventListener('popstate', (event) => {
  if (modal.open) modal.close('cancel')
  key = readRoute()
  updateMenu(false)
  renderPage()
  window.scrollTo(0, event.state?.position || 0)
})
history.scrollRestoration = 'manual'
key = readRoute()
renderPage()
