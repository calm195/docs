'use strict'
// 只修改本页内存里的演示记录。刷新页面即可恢复初始数据。
const $ = (id) => document.getElementById(id)
const root = document.documentElement
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const icons = {
  menu: 'M3 6h18M3 12h10M3 18h18m0-9-4 3 4 3',
  users: 'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21v-1q0-5 5-5h6q5 0 5 5v1M18 4q5 4 0 8m2 4q2 1 2 5',
  study: 'm2 9 10-5 10 5-10 5Zm4 2v6q6 5 12 0v-6m4-2v7',
  shield: 'M12 2q4 3 8 3v7q0 6-8 10-8-4-8-10V5q4 0 8-3ZM8 12l3 3 5-6',
  edits: 'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
  book: 'M12 6q-4-2.5-10-1v14q6-1.5 10 1 4-2.5 10-1V5q-6-1.5-10 1Zm0 0v14',
  comment: 'M21 11.5a9 8.5 0 0 1-13 7.6L3 21l1.4-5a9 8.5 0 1 1 16.6-4.5ZM8 12h.1M12 12h.1M16 12h.1',
  layers: 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  reset: 'M20 9a8.5 8.5 0 1 0 .2 5M20 4v5h-5',
  phone: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM11 18h2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  check: 'M4 12l5 5L20 6',
  x: 'M6 6l12 12M6 18 18 6',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v6m0 3v.2',
}
const icon = (key, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[key]}"/></svg>`
const btn = (id, label, style = '', ico = '') =>
  `<button class="btn ${style}" id="${id}">${ico ? icon(ico, 16) : ''}${label}</button>`
const closeButton = (id) => `<button class="round" id="${id}" aria-label="关闭">${icon('x', 20)}</button>`
const badge = (status) =>
  `<span class="chip ${/已通过|已公开|已完成|已发布|维持|已结案/.test(status) ? 'green' : /驳回|停用|下架|撤回/.test(status) ? 'red' : 'amber'}">${esc(status)}</span>`
const visual = (key, color = '') => `<span class="icon ${color}">${icon(key, 19)}</span>`
const facts = (pairs) =>
  `<dl>${pairs.map(([title, value]) => `<dt>${title}</dt><dd>${esc(value)}</dd>`).join('')}</dl>`
let toastTimer
function toast(message, err = false) {
  clearTimeout(toastTimer)
  const el = $('notice')
  el.innerHTML = `<span class="${err ? 'red' : 'green'}">${icon(err ? 'alert' : 'check')}</span>${esc(message)}${closeButton('hide-toast')}`
  ;($('drawer').open ? $('drawer') : document.body).append(el)
  el.showPopover()
  $('hide-toast').onclick = () => el.hidePopover()
  toastTimer = setTimeout(() => el.hidePopover(), err ? 6000 : 3000)
}
function heading(extra = '') {
  const icons = {
    applications: 'layers',
    credits: 'book',
    reviews: 'comment',
    reports: 'alert',
    reasons: 'shield',
    words: 'edits',
    receipts: 'users',
  }
  return `<div class="heading"><div class="stack">${visual(icons[page], 'accent')}<h1>${titles[page]}</h1></div>${extra}</div>`
}
const field = (label, id, html) => `<div class="field"><label for="${id}">${label}</label>${html}</div>`

// 下拉框以选中值和临时键盘位置两个状态工作。弹出层跟随触发点翻转，避免被抽屉裁掉。
let picker = null
const choices = new Map()
function combo(id, label, items, value, change, { empty, clear = false, disabled = [], wide = false } = {}) {
  const spec = { id, label, items, value, change, empty, clear, disabled, wide }
  choices.set(id, spec)
  const html = `<div class="choice" id="field-${id}">${trigger(spec)}</div>`
  return wide ? field(label, id, html) : html
}
function trigger(spec) {
  const { id, label, items, value, empty, clear } = spec
  const caption = items[value] || empty
  return `<button id="${id}" role="combobox" aria-expanded="false" aria-label="${label}" aria-haspopup="listbox" title="${esc(caption)}"><span class="${items[value] ? '' : 'placeholder'}">${esc(caption)}</span>${icon('down', 16)}</button>${clear && value ? `<button class="clear" aria-label="清空${label}" data-clear="${id}">${icon('x', 13)}</button>` : ''}`
}
function selectChoice(spec, i) {
  closeChoice()
  if (spec.disabled.includes(i) || spec.value === i) return
  spec.value = i
  $('field-' + spec.id).innerHTML = trigger(spec)
  spec.change(i)
  $(spec.id)?.focus({ preventScroll: true })
}
function position() {
  if (!picker) return
  const { pop, el } = picker
  const r = el.getBoundingClientRect(),
    w = innerWidth,
    h = innerHeight
  const width = Math.min(w - 20, Math.max(r.width, 168, Math.min(335, picker.width)))
  const above = r.top - 14,
    below = h - r.bottom - 14
  const up = below < Math.min(282, pop.scrollHeight) && above > below
  Object.assign(pop.style, {
    width: `${width}px`,
    left: `${Math.max(10, Math.min(w - width - 10, r.left))}px`,
    top: up ? 'auto' : `${r.bottom + 5}px`,
    bottom: up ? `${h - r.top + 5}px` : 'auto',
    maxHeight: `${Math.min(282, Math.max(above, below) > 0 ? (up ? above : below) : 52)}px`,
  })
}
function closeChoice() {
  if (!picker) return
  const { pop, el } = picker
  pop.remove()
  el.parentElement?.classList.remove('open')
  el.setAttribute('aria-expanded', 'false')
  el.removeAttribute('aria-controls')
  el.removeAttribute('aria-activedescendant')
  picker = null
}
function highlight(i) {
  const { pop, el } = picker
  picker.at = i
  for (const row of pop.children) row.toggleAttribute('data-current', Number(row.dataset.n) === i)
  const item = pop.children[i]
  el.setAttribute('aria-activedescendant', item.id)
  if (item.offsetTop < pop.scrollTop + 4) pop.scrollTop = item.offsetTop - 4
  if (item.offsetTop + item.offsetHeight > pop.scrollTop + pop.clientHeight - 4)
    pop.scrollTop = item.offsetTop + item.offsetHeight - pop.clientHeight + 4
}
function openChoice(el, keyboard = false) {
  if (el === picker?.el) {
    closeChoice()
    return
  }
  closeChoice()
  const spec = choices.get(el.id),
    pop = document.createElement('div')
  const valid = spec.items.map((_, i) => i).filter((i) => !spec.disabled.includes(i))
  pop.className = 'pop'
  pop.id = 'list-' + el.id
  pop.popover = 'manual'
  pop.setAttribute('role', 'listbox')
  pop.setAttribute('aria-label', spec.label)
  pop.innerHTML = spec.items
    .map(
      (v, i) =>
        `<div class="option" role="option" id="opt-${i}" data-n="${i}" aria-selected="${i === spec.value}" aria-disabled="${spec.disabled.includes(i)}">${esc(v)}${i === spec.value ? icon('check', 16) : ''}</div>`,
    )
    .join('')
  el.parentElement.append(pop)
  el.parentElement.classList.add('open')
  el.setAttribute('aria-expanded', 'true')
  el.setAttribute('aria-controls', pop.id)
  pop.showPopover()
  picker = {
    el,
    pop,
    spec,
    valid,
    at: valid.includes(spec.value) ? spec.value : valid[0],
    width: pop.scrollWidth + 18,
  }
  position()
  highlight(picker.at)
  if (!keyboard) pop.children[picker.at].removeAttribute('data-current')
  pop.onmousedown = (e) => e.preventDefault()
  pop.onclick = (e) => {
    const item = e.target.closest('.option')
    if (item && item.getAttribute('aria-disabled') !== 'true') selectChoice(spec, +item.dataset.n)
  }
}
document.addEventListener(
  'pointerdown',
  (e) => {
    root.removeAttribute('data-keys')
    if (picker && !picker.el.parentElement.contains(e.target)) closeChoice()
  },
  true,
)
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.clear) selectChoice(choices.get(b.dataset.clear), 0)
  else if (b.getAttribute('role') === 'combobox') openChoice(b, e.detail === 0)
})
document.addEventListener(
  'keydown',
  (e) => {
    const k = e.key
    if (/^(Tab|Arrow|Home|End)/.test(k)) root.setAttribute('data-keys', '')
    if (k === 'Tab' && promptBox.open) {
      const first = $('keep-x'),
        last = $('accept')
      if (e.shiftKey && e.target === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault()
        first.focus()
      }
      return
    }
    if (!picker) {
      if (
        e.target.getAttribute('role') === 'combobox' &&
        ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(k)
      ) {
        e.preventDefault()
        openChoice(e.target, true)
        if (k === 'Home' || k === 'End') highlight(picker.valid.at(k === 'Home' ? 0 : -1))
      }
      return
    }
    if (k === 'Tab') {
      closeChoice()
      return
    }
    const { valid, at, spec } = picker
    if (!['Escape', 'Enter', ' ', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(k)) return
    e.preventDefault()
    e.stopPropagation()
    if (k === 'Escape') closeChoice()
    else if (k === 'Enter' || k === ' ') selectChoice(spec, at)
    else
      highlight(
        valid[
          k === 'Home'
            ? 0
            : k === 'End'
              ? valid.length - 1
              : Math.max(0, Math.min(valid.length - 1, valid.indexOf(at) + (k === 'ArrowDown' ? 1 : -1)))
        ],
      )
  },
  true,
)
addEventListener('resize', position)
document.addEventListener(
  'scroll',
  (e) => {
    if (!picker || e.target === picker.pop) return
    const bounds = picker.el.getBoundingClientRect()
    const area = picker.el.closest('.sheet')?.getBoundingClientRect()
    if (bounds.bottom < (area?.top || 0) || bounds.top > (area?.bottom || innerHeight)) closeChoice()
    else position()
  },
  true,
)

const drawer = $('drawer'),
  promptBox = $('prompt')
let dirty = null,
  locked = false
function unguard() {
  dirty = null
  locked = false
}
function editing() {
  if (!dirty || !dirty.changed()) return false
  return true
}
function confirmAction(title, summary, label, accept, discard = false) {
  if (promptBox.open) return
  closeChoice()
  const restore = dirty?.input || document.activeElement
  promptBox.innerHTML = `<div class="dialog-head"><div class="stack">${visual(discard ? 'edits' : 'alert', 'amber')}<h2 id="confirm-title">${title}</h2></div>${closeButton('keep-x')}</div>
    <div id="consequence" class="bodycopy">${summary}</div>
    <div class="dialog-actions">${btn('keep', discard ? '继续编辑' : '取消', discard ? 'primary' : '')}${btn('accept', label, discard ? 'danger' : 'primary')}</div>`
  const cancel = () => {
    promptBox.close()
    restore?.focus({ preventScroll: true })
  }
  promptBox.oncancel = (e) => {
    e.preventDefault()
    cancel()
  }
  $('keep-x').onclick = $('keep').onclick = cancel
  $('accept').onclick = () => {
    promptBox.close()
    if (discard) unguard()
    accept()
  }
  promptBox.showModal()
  $('keep').focus()
}
function guard(action) {
  if (locked) {
    toast('请先核实本次提交结果。', true)
    return
  }
  if (!editing()) {
    action()
    return
  }
  confirmAction(
    '未保存的修改',
    `<strong>${esc(dirty.name)}</strong><br>放弃后，这次修改将无法恢复。已保存的内容不受影响。`,
    '放弃修改',
    action,
    true,
  )
}
addEventListener('beforeunload', (e) => {
  if (locked || editing()) {
    e.preventDefault()
    e.returnValue = ''
  }
})
function closeSheet() {
  closeChoice()
  document.body.append($('notice'))
  drawer.close()
  drawer.innerHTML = ''
  unguard()
}
function sheet(title, body, footer, center = false) {
  drawer.classList.toggle('center', center)
  closeChoice()
  document.body.append($('notice'))
  drawer.innerHTML = `<div class="dialog-head"><h2 id="sheet-title">${title}</h2>${closeButton('close-sheet')}</div><div class="sheet">${body}</div><div class="dialog-actions">${footer}</div>`
  $('close-sheet').onclick = () => guard(closeSheet)
  drawer.oncancel = (e) => {
    e.preventDefault()
    guard(closeSheet)
  }
  if (!drawer.open) drawer.showModal()
  $('close-sheet').focus()
}

const applicationTypes = ['完善课程学分', '新增课程', '新增教师', '任课关系']
const sources = ['课程短评', '授课体验']
const records = {
  applications: [
    ['数据结构', 0, '专业必修课', '待审核', '课程大纲更新，实验课时一并计入总学分。'],
    ['城市与建筑美学', 1, '通选课', '待审核', '课程归入艺术类，申请新增课程。'],
    ['林老师', 2, '计算机科学与工程学院', '待审核', '本学期开始讲授数据结构。'],
    ['离散数学', 1, '专业必修课', '待审核', '新开课程，暂未公布任课老师。'],
    ['概率论与数理统计', 3, '数学学院 · 陈老师', '待审核', '理论教学共 16 周，另有 2 周实验。'],
    ['材料科学与工程导论', 0, '专业选修课', '待审核', '请核对培养方案中的最新学分。'],
    ['岭南文化与城市发展', 1, '通选课', '待审核', '课程归入人文类。'],
    ['高等数学', 3, '数学学院 · 叶老师', '待审核', '补充任课安排。'],
    ['周老师', 2, '电子与信息学院', '已通过', '已核对教师名录。'],
    ['软件工程', 0, '专业必修课', '已驳回', '申请学分与最新大纲不符，请核实。'],
    ['计算机网络', 1, '专业必修课', '已通过', '课程已收录。'],
  ],
  reviews: [
    ['数据结构', 0, '最好先熟悉递归，后半段会轻松很多。', '待复核'],
    ['数据结构', 1, '每周讲评一次练习。', '待复核', '林老师'],
    ['离散数学', 0, '可以提前复习集合和命题逻辑。', '待复核'],
    ['数据结构', 1, '会在实验课安排分组讨论。', '已公开', '周老师'],
    ['城市与建筑美学', 0, '期末作业适合提前准备。', '已公开'],
    ['软件工程', 1, '请联系我了解其他课程。', '已驳回', '陈老师', '与授课内容无关'],
  ],
  reports: [
    ['数据结构', 0, '期末资料群招新，欢迎来咨询。', '待处理', '与课程无关', '', '正文在招揽群成员。'],
    ['数据结构', 1, '课程已经停开。', '待处理', '内容不实', '林老师', '教学平台上还有授课安排。'],
    ['离散数学', 0, '复习笔记互换，私信详聊。', '待处理', '与课程无关', '', '内容偏离课程评价。'],
    [
      '软件工程',
      1,
      '开课时间有变动。',
      '已结案',
      '内容不实',
      '陈老师',
      '旧学期的举报。',
      '维持公开，已核实开课安排。',
    ],
  ],
  reasons: [
    ['与课程无关', 0, '整门课程', '已发布'],
    ['人身攻击', 0, '整门课程', '已发布'],
    ['泄露个人信息', 0, '整门课程', '已发布'],
    ['内容不实', 1, '具体教师与课程', '已发布'],
    ['非议学校', 1, '具体教师与课程', '已发布'],
    ['非议老师', 1, '具体教师与课程', '已发布'],
    ['意图引战', 1, '具体教师与课程', '已发布'],
    ['旧版示例原因', 1, '具体教师与课程', '已停用'],
  ],
}
const statuses = {
  applications: ['待审核', '已通过', '已驳回'],
  reviews: ['待复核', '已公开', '已驳回', '已撤回'],
  reports: ['待处理', '已结案'],
  reasons: ['已发布', '已停用'],
}
const groups = [
  ['学习平台', 'study', { applications: '课程信息补充审核', credits: '课程列表', reviews: '课程评论复核' }],
  ['安全管理', 'shield', { reports: '举报列表', reasons: '举报类型', words: '敏感词库' }],
  ['用户管理', 'users', { receipts: '注销回执查询' }],
  ['交互示例', 'layers', { discard: '未保存的修改', 'word-discard': '词库内部切换' }],
]
const titles = Object.assign({}, ...groups.map((g) => g[2]))
const examples = { discard: 'applications', 'word-discard': 'words', application: 'applications' }
let page, route, status, category, query, size, current
function queue() {
  const types = page === 'applications' ? applicationTypes : sources
  const rows = records[page]
  const statusNames = [...statuses[page], '全部']
  const filters = combo(
    'type',
    page === 'applications' ? '申请类型' : '适用对象',
    [page === 'applications' ? '全部类型' : '全部对象', ...types],
    category,
    (i) => {
      category = i
      current = 1
      list()
    },
    { clear: true, wide: true },
  )
  const extra =
    page === 'reasons'
      ? btn('add-reason', '新增举报类型', 'primary', 'edits')
      : page === 'reviews'
        ? '<a class="link" href="#reports">查看举报 →</a>'
        : page === 'reports'
          ? '<a class="link" href="#reasons">举报类型 →</a>'
          : page === 'applications'
            ? '<a class="link" href="#credits">课程列表 →</a>'
            : ''
  const labels =
    page === 'applications'
      ? ['申请内容', '申请类型', '提交时间', '审核状态']
      : page === 'reasons'
        ? ['原因名称', '适用对象', '显示顺序', '发布状态']
        : page === 'reviews'
          ? ['课程与评论摘要', '评论对象', '提交时间', '复核状态']
          : ['举报内容', '举报对象', '举报时间', '处理状态']
  $('content').innerHTML = `${heading(extra)}<section class="panel">
    <div class="tabs">${statusNames.map((s) => `<button data-status="${s}" aria-pressed="${s === status}">${s}<small>${rows.filter((r) => r[3] === s || s === '全部').length}</small></button>`).join('')}</div>
    <div class="filters">
      <div class="field search"><label for="search">关键词</label><input type="search" id="search" value="${esc(query)}" placeholder="${page === 'applications' ? '教师或课程名称' : page === 'reasons' ? '请输入原因名称' : '课程、老师或正文'}"></div>
      ${filters}<div class="stack">${btn('search-now', '查询', 'primary', 'search')}${btn('clear', '重置')}</div>
    </div>
    <div class="tablewrap"><table><thead><tr>${labels.map((l, i) => `<th style="width:${[36, 18, 22, 15][i]}%">${l}</th>`).join('')}<th>操作</th></tr></thead><tbody id="rows"></tbody></table></div>
    <div class="pagination" id="pagination"></div></section>`
  if ($('add-reason')) $('add-reason').onclick = () => editReason(null)
  document.querySelectorAll('[data-status]').forEach(
    (el) =>
      (el.onclick = () => {
        status = el.dataset.status
        current = 1
        queue()
      }),
  )
  $('search-now').onclick = $('search').oninput = () => {
    query = $('search').value
    current = 1
    list()
  }
  $('clear').onclick = () => {
    category = 0
    current = 1
    status = '全部'
    query = ''
    queue()
  }
  list()
}
function when(i) {
  return `12-16 ${String(19 - i).padStart(2, '0')}:${String(48 - i * 3).padStart(2, '0')}`
}
function object(row) {
  if (!row[1]) return '整门课'
  return `${page === 'reviews' ? row[4] : row[5]} · 计算机科学与工程学院`
}
function list() {
  const rows = records[page]
  const app = page === 'applications',
    reason = page === 'reasons'
  const filtered = rows.filter(
    (r) =>
      (status === '全部' || r[3] === status) &&
      (!category || category === r[1] + 1) &&
      [r[0], r[2], r[4], r[5]].join(' ').includes(query.trim()),
  )
  $('rows').innerHTML =
    filtered
      .slice((current - 1) * size, current * size)
      .map((r) => {
        const i = rows.indexOf(r),
          kind = r[1]
        const name = app
          ? r[2]
          : reason
            ? r[2]
            : page === 'reports'
              ? r[4] + ' · ' + object(r)
              : r[3] === '已撤回'
                ? '作者已撤回'
                : r[2]
        const color = app ? ['', 'blue', 'green', 'amber'][kind] : kind ? 'blue' : ''
        const type = app ? applicationTypes[kind] : sources[kind]
        const action = reason
          ? '编辑'
          : r[3] === statuses[page][0]
            ? { applications: '审核', reports: '处理', reviews: '复核' }[page]
            : '查看'
        return `<tr><td><div class="cell">${visual(app ? ['layers', 'book', 'users', 'study'][kind] : reason ? 'shield' : kind ? 'study' : 'comment', color)}<div><strong>${esc(r[0])}</strong><small>${esc(name)}</small></div></div></td><td>${type}${page === 'reviews' && kind ? ' · ' + r[4] : ''}</td><td>${reason ? '第 ' + rows.slice(0, i + 1).filter((x) => x[1] === kind).length + ' 项' : `<time>2026-${when(i)}</time>`}</td><td>${badge(r[3])}</td><td><button class="link" data-index="${i}">${action}${icon('right', 14)}</button></td></tr>`
      })
      .join('') || '<tr><td colspan="5" class="empty">当前筛选下暂无记录</td></tr>'
  document.querySelectorAll('[data-index]').forEach((el) => (el.onclick = () => detail(+el.dataset.index)))
  const max = Math.max(1, Math.ceil(filtered.length / size))
  $('pagination').innerHTML = `<span>共 ${filtered.length} 条</span><div class="pages">每页数量 ${combo(
    'size',
    '每页数量',
    [10, 20, 50],
    [10, 20, 50].indexOf(size),
    (i) => {
      size = [10, 20, 50][i]
      current = 1
      list()
    },
  )}<button class="page" aria-label="上一页" id="prev" ${current === 1 ? 'disabled' : ''}>${icon('left', 16)}</button>${Array.from({ length: max }, (_, i) => `<button class="page ${i + 1 === current ? 'current' : ''}" data-p="${i + 1}">${i + 1}</button>`).join('')}<button class="page" aria-label="下一页" id="next" ${current === max ? 'disabled' : ''}>${icon('right', 16)}</button></div>`
  $('prev').onclick = () => {
    current--
    list()
  }
  $('next').onclick = () => {
    current++
    list()
  }
  document.querySelectorAll('[data-p]').forEach(
    (el) =>
      (el.onclick = () => {
        current = +el.dataset.p
        list()
      }),
  )
}
function historyText(r, i) {
  const events = [
    [when(i), page === 'reports' ? '收到举报，原评论仍公开' : '已提交，等待审核'],
    ...(r.log || []),
  ]
  return `<section class="divided"><h3>处理记录</h3><div class="timeline">${events.map(([stamp, event]) => `<p>${esc(event)}<time class="caption">${stamp}</time></p>`).join('')}</div></section>`
}
const reasonInput = () =>
  field(
    '处理说明 <em>' + (page === 'reports' ? '下架时必填' : '驳回时必填') + '</em>',
    'reason',
    '<textarea id="reason" placeholder="填写具体原因，避免包含个人信息"></textarea>',
  )
function detail(i) {
  unguard()
  const rows = records[page],
    r = rows[i],
    app = page === 'applications',
    report = page === 'reports'
  if (page === 'reasons') {
    editReason(r)
    return
  }
  const active = r[3] === statuses[page][0]
  const type = app ? applicationTypes[r[1]] : sources[r[1]]
  const label = app ? '课程信息补充详情' : report ? '举报详情' : '评论复核详情'
  const left = report ? '下架评论' : '驳回',
    right = report ? '维持公开' : '通过'
  const intro = `<div class="spread"><div><h2>${r[0]}</h2><span class="caption">${type} · 2026-${when(i)}</span></div>${badge(r[3])}</div>`
  let content
  const changedCredit = app && !r[1] && active && courses[0] === r[0] && credits[0] !== '3'
  if (app) {
    content = facts([
      ['申请编号', `SQ-261216-${327 - i}`],
      [['课程类型', '课程类型', '所属学院', '任课关系'][r[1]], r[2]],
      ['核对说明', r[4]],
    ])
    content += [
      `<div class="compare"><div><small>提交时学分</small><strong>3 学分</strong></div>→<div class="accent"><small>申请调整为</small><strong>4 学分</strong></div></div>${changedCredit ? '<div class="tip">提交后学分已变化，当前为 ' + credits[0] + ' 学分。请先核实课程信息，暂不可直接通过。</div>' : ''}`,
      '<div class="note">申请学分 2 学分<br>当前没有同名课程。通过后将新增课程。</div>',
      '<div class="note">当前学院没有同名教师。</div>',
      '<div class="note">当前无此任课关系。通过后将建立任课记录。</div>',
    ][r[1]]
  } else {
    const courseNo = { 数据结构: 'CS-101', 离散数学: 'CS-116', 软件工程: 'CS-120', 城市与建筑美学: 'AR-110' }[
      r[0]
    ]
    const version = report ? (r.offline ? 3 : 2) : active ? 1 : 2
    content = facts([
      ['课程编号', courseNo],
      ['评价对象', object(r)],
      ['评论正文', r[3] === '已撤回' || r.offline ? '当前内容已不可见' : r[2]],
      ['评论状态', report ? (r.offline ? '已下架' : '已公开') : r[3]],
      ['评论版本', version],
    ])
    if (report)
      content +=
        '<div class="stack caption">举报单 JB-261216-' +
        (48 - i) +
        ' · 案件版本 ' +
        (active ? 1 : 2) +
        '</div>'
    if (report)
      content += `<div class="note">${facts([
        ['举报原因', r[4]],
        ['补充说明', r[6]],
      ])}</div>`
    if (!report && active) content += '<button class="link" id="withdraw">模拟作者在复核时撤回</button>'
  }
  const older = r[3] === '已结案' ? r[7] : r[3] === '已驳回' ? (app ? r[4] : r[5]) : ''
  if (!active && !r.log) r.log = [['12-16 20:21', `${r[3]}${older ? ' · ' + older : ''}`]]
  sheet(
    label,
    intro + content + (active ? reasonInput() : '') + historyText(r, i),
    `${btn('another', '下一条')}${active ? btn('deny', left, 'danger') + btn('approve', right, 'primary') : btn('done', '关闭', 'primary')}`,
  )
  $('another').style.marginRight = 'auto'
  const available = Array.from(document.querySelectorAll('[data-index]'), (el) => +el.dataset.index)
  $('another').disabled = available.length < 2
  $('another').onclick = () => guard(() => detail(available[(available.indexOf(i) + 1) % available.length]))
  if (!active) {
    $('done').onclick = closeSheet
    return
  }
  const input = $('reason')
  dirty = { name: `${r[0]} · ${type}的处理说明`, input, changed: () => input.value !== '' }
  const commit = (state, text) => {
    r[3] = state
    if (app && i === 0 && state === '已通过') credits[0] = '4'
    r.log = [['12-17 09:30', text]]
    closeSheet()
    status = '全部'
    queue()
    detail(i)
    toast(text)
  }
  if ($('withdraw'))
    $('withdraw').onclick = () => {
      commit('已撤回', '作者已撤回，原复核决定失效。')
    }
  const decide = (approve) => {
    const note = input.value.trim()
    if (!approve && !note) {
      input.focus()
      toast('请填写处理说明。', true)
      return
    }
    const choice = approve ? right : left
    confirmAction(
      `确认${choice}？`,
      `<strong>${r[0]} · ${type}</strong><br>${report ? (approve ? '将结案，公开数量不变。' : '将下架这条评论并结案，公开数量减少一条。') : app ? (approve ? '通过后更新课程信息。' : '申请人可查看原因并重新提交。') : approve ? '通过后公开这条评论。' : '驳回后不公开这条评论。'}${note ? `<br>${esc(note)}` : ''}`,
      `确认${choice}`,
      () => {
        if (report) r.offline = !approve
        const state = report ? '已结案' : approve ? (app ? '已通过' : '已公开') : '已驳回'
        commit(state, `${report ? choice + '，' : ''}${state}${note ? ' · ' + note : ''}`)
      },
    )
  }
  $('approve').disabled = changedCredit
  $('approve').onclick = () => decide(true)
  $('deny').onclick = () => decide(false)
}
function editReason(existing) {
  const r = existing || ['', -1, '', '已停用']
  const status = ['已发布', '已停用']
  let selected = status.indexOf(r[3]),
    scope = r[1]
  const range = existing
    ? `<div class="note">适用对象　<b>${sources[r[1]]}</b><br>更名和停用只影响后续选择，历史案件保留。</div>`
    : combo('scope', '适用对象', sources, -1, (i) => (scope = i), { wide: true, empty: '请选择适用对象' })
  const select = combo('enabled', '发布状态', status, selected, (v) => (selected = v), { wide: true })
  sheet(
    existing ? '编辑举报类型' : '新增举报类型',
    `${range}${field('原因名称', 'name', `<input id="name" value="${esc(r[0])}">`)}${select}`,
    btn('save', '保存', 'primary'),
    true,
  )
  const input = $('name')
  const modified = () => scope !== r[1] || r[0] !== input.value.trim() || r[3] !== status[selected]
  dirty = { name: existing ? `举报类型「${r[0]}」` : '新增举报类型', input, changed: modified }
  $('save').onclick = () => {
    if (scope < 0) {
      toast('请选择适用对象。', true)
      $('scope').focus()
      return
    }
    if (!modified()) {
      toast('没有修改。')
      return
    }
    if (
      !input.value.trim() ||
      records.reasons.some((other) => other !== r && other[0] === input.value.trim())
    ) {
      toast('请填写不重复的原因名称。', true)
      input.focus()
      return
    }
    r[0] = input.value.trim()
    r[3] = status[selected]
    if (!existing) {
      r[1] = scope
      r[2] = scope ? '具体教师与课程' : '整门课程'
      records.reasons.push(r)
    }
    closeSheet()
    queue()
    toast('举报类型已保存。')
  }
}

const libraries = ['涉校', '普通违规', '危机']
const drafts = ['虚构校区\n示例院系', '虚构促销\n演示广告', '演示关怀词']
function wordEditor(index = 0) {
  unguard()
  const kind = libraries[index]
  $('content').innerHTML =
    heading() +
    `<div class="word-grid">
    <div class="panel word-tabs">${libraries.map((x, i) => `<button data-word="${i}" aria-pressed="${i === index}">${x}词库${icon('right', 16)}</button>`).join('')}</div>
    <div class="panel padded editor">
      <div class="spread"><h2>${kind}词库</h2>${badge('编辑草稿')}</div>
      ${field('词条文本 · 每行一条', 'words-text', `<textarea id="words-text" spellcheck="false">${esc(drafts[index])}</textarea>`)}
      <div class="spread"><small id="result">保存草稿后，当前生效版本保持不变。</small>
        <div class="stack">${btn('revert', '还原')}${btn('save', '保存草稿', 'primary')}</div></div>
      <label class="stack muted divided"><input type="checkbox" id="lost">模拟提交后未收到回执</label>
    </div></div>`
  const input = $('words-text')
  const changed = () => input.value !== drafts[index]
  dirty = { name: `${kind}词库草稿`, input, changed }
  const refresh = () => {
    $('save').disabled = $('revert').disabled = !changed()
  }
  input.oninput = refresh
  refresh()
  for (const b of document.querySelectorAll('[data-word]'))
    b.onclick = () => {
      if (+b.dataset.word !== index) guard(() => wordEditor(+b.dataset.word))
    }
  $('revert').onclick = () => guard(() => wordEditor(index))
  $('save').onclick = () => {
    if (!input.value.trim()) {
      toast('请填写词条文本。', true)
      return
    }
    const save = () => {
      drafts[index] = input.value
      wordEditor(index)
      toast('词库草稿已保存，尚未发布。')
    }
    if (locked) {
      save()
      return
    }
    confirmAction(
      '保存词库草稿？',
      `确认保存${kind}词库的 ${input.value.split('\n').filter((x) => x.trim()).length} 条草稿词条。生效版本保持不变。`,
      '保存草稿',
      () => {
        locked = true
        const lost = $('lost').checked
        input.disabled = $('lost').disabled = $('save').disabled = $('revert').disabled = true
        $('save').textContent = '正在提交…'
        setTimeout(() => {
          if (!lost) {
            save()
            return
          }
          $('save').disabled = false
          $('save').textContent = '核实原操作'
          $('result').textContent = '结果尚未确认，请核实同一次提交。'
        }, 500)
      },
    )
  }
}
const courses = [
  '数据结构',
  '城市与建筑美学',
  '现代信息技术与计算机科学在跨学科研究中的应用及案例分析',
  '高等数学（已停用）',
]
const credits = ['3', '2', '4', '3']
function coursesPage() {
  $('content').innerHTML =
    heading() +
    `<section class="panel padded editor">
    <h2>课程学分</h2><table><thead><tr><th>课程名称</th><th>课程类型</th><th>课程学分</th><th>操作</th></tr></thead>
    <tbody>${courses.map((name, i) => `<tr><td>${name}</td><td>${['专业必修课', '通选课', '专业选修课', '专业必修课'][i]}</td><td>${credits[i]} 学分</td><td><button class="link" data-course="${i}" ${i === 3 ? 'disabled' : ''}>编辑</button></td></tr>`).join('')}</tbody></table>
    <div class="spread"><small>合成数据 · 可试用超长选项和其他学分</small>${btn('edit', '调整课程学分', 'primary')}</div>
  </section>`
  $('edit').onclick = () => creditEditor(0)
  for (const b of document.querySelectorAll('[data-course]'))
    b.onclick = () => creditEditor(+b.dataset.course)
}
function creditEditor(index) {
  unguard()
  let value = credits[index]
  const items = ['请选择学分', ...Array.from({ length: 15 }, (_, i) => `${i + 1} 学分`), '其他学分']
  const selector = combo(
    'course',
    '目标课程',
    courses,
    index,
    (i) => {
      choices.get('course').value = index
      $('field-course').innerHTML = trigger(choices.get('course'))
      guard(() => creditEditor(i))
    },
    { wide: true, disabled: [3] },
  )
  const options = combo(
    'credit',
    '课程学分',
    items,
    +value > 15 ? 16 : +value,
    (i) => {
      if (i !== 16) value = i === 0 ? '' : String(i)
      $('custom-field').hidden = i !== 16
      $('custom').value = value
      refresh()
    },
    { wide: true },
  )
  sheet(
    '调整课程学分',
    `${selector}${options}<div id="custom-field" ${+value <= 15 ? 'hidden' : ''}>${field('其他学分', 'custom', `<input id="custom" inputmode="numeric" placeholder="输入正整数" value="${esc(value)}">`)}</div>
    <div class="note">当前学分　<b>${credits[index]} 学分</b><br>调整前请核对正式培养方案。</div>
    <div class="stack">${btn('fail', '模拟选项加载失败')}${btn('retire', '模拟当前课程停用')}</div><div id="retry" hidden class="tip"></div>`,
    btn('cancel-credit', '取消') + btn('save', '保存', 'primary'),
  )
  const changed = () => credits[index] !== value
  const refresh = () => {
    $('save').disabled = !changed() || !$('retry').hidden
  }
  refresh()
  dirty = { name: `${courses[index]}的课程学分`, changed, input: $('credit') }
  $('custom').oninput = () => {
    value = $('custom').value.trim()
    refresh()
  }
  $('cancel-credit').onclick = () => guard(closeSheet)
  $('save').onclick = () => {
    if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) {
      toast('请输入有效的正整数学分。', true)
      return
    }
    credits[index] = value
    closeSheet()
    coursesPage()
    toast('课程信息已更新。')
  }
  const failed = (text) => {
    $('retry').hidden = false
    $('retry').innerHTML = text + ' <button id="reload" class="link">重新读取</button>'
    $('course').disabled = true
    refresh()
    $('reload').onclick = () => {
      $('retry').hidden = true
      $('course').disabled = false
      refresh()
      toast('已恢复演示课程，编辑值已保留。')
    }
  }
  $('fail').onclick = () => failed('读取课程选项失败，已保留原选择。')
  $('retire').onclick = () => failed('当前课程已停用，无法保存。')
}
function receipts() {
  const labels = ['处理中', '历史回执', '已完成']
  const codes = ['DEMO-1', 'DEMO-2', 'DEMO-3']
  const details = [
    [
      '系统将继续清理',
      '账号已停用，旧会话失效。外部文件尚未清理完毕，无需用户再次提交。',
      '已核验',
      '等待重试',
      '待核验',
    ],
    [
      '历史回执 · 已核验部分范围',
      '旧版完成标记仅覆盖普通数据库记录与恢复日志。无法据此确认外部文件已全部删除。',
      '已核验',
      '未记录',
      '范围有限',
    ],
    [
      '注销清理完成',
      '已完成应删普通数据与外部文件清理。涉案证据及 90 天备份按原有规则单独管理。',
      '已核验',
      '已核验',
      '已完成',
    ],
  ]
  $('content').innerHTML =
    heading() +
    `<div class="receipt-grid">
    <section class="panel padded editor"><h2>匿名回执</h2>
      <div class="stack">${labels.map((label, i) => `<button class="btn" data-demo="${i}">${label}</button>`).join('')}</div>
      ${field('完整回执', 'code', '<input type="password" id="code" autocomplete="off" placeholder="选择上方演示回执">')}
      <small>本页仅接受合成回执。请勿输入真实内容。</small>
      <div class="stack">${btn('check', '查询', 'primary')}${btn('clean', '清空')}</div>
    </section>
    <section class="panel padded editor" id="result" aria-live="polite"></section></div>`
  function show(i) {
    const d = details[i]
    $('result').innerHTML = d
      ? `<div class="spread"><h2>${d[0]}</h2>${badge(labels[i])}</div>${facts([
          ['数据库与日志', d[2]],
          ['外部文件', d[3]],
          ['最终核查', d[4]],
        ])}<div class="note">${d[1]}</div>`
      : '<p class="muted">选择演示回执后可查看清理范围。</p>'
  }
  const choose = (i) => {
    $('code').value = codes[i] || ''
    show(i)
  }
  document.querySelectorAll('[data-demo]').forEach((b) => (b.onclick = () => choose(+b.dataset.demo)))
  $('check').onclick = () => {
    const i = codes.indexOf($('code').value)
    show(i)
    if (i < 0) toast('请选择上方合成回执。', true)
  }
  $('code').oninput = () => show(-1)
  $('clean').onclick = () => choose(-1)
  choose(0)
}
function theme() {
  $('theme').innerHTML = icon(root.hasAttribute('data-dark') ? 'moon' : 'sun')
  $('theme').title = root.hasAttribute('data-dark') ? '切换浅色' : '切换深色'
  $('theme').setAttribute('aria-label', $('theme').title)
}
function menu() {
  if (innerWidth <= 970) document.body.classList.remove('fold')
}
function render(next) {
  if (promptBox.open) promptBox.close()
  closeSheet()
  $('notice').hidePopover()
  menu()
  choices.clear()
  route = next
  page = examples[route] || route
  if (!Object.hasOwn(titles, page)) page = 'applications'
  const group = groups.find((g) => Object.hasOwn(g[2], page))
  $('crumb').innerHTML = `${group[0]}${icon('right', 15)}<span>${titles[page]}</span>`
  document.title = titles[page] + ' · 鲤源池管理端'
  $('nav').innerHTML = groups
    .map(
      ([name, ico, entries]) =>
        `<h3>${icon(ico, 17)}${name}</h3>${Object.entries(entries)
          .map(([id, title]) => `<a href="#${id}" ${page === id ? 'aria-current="page"' : ''}>${title}</a>`)
          .join('')}`,
    )
    .join('')
  if (records[page]) {
    current = 1
    size = 10
    query = ''
    category = 0
    status = page === 'applications' ? '待审核' : '全部'
    queue()
  } else if (page === 'words') wordEditor()
  else if (page === 'credits') coursesPage()
  else receipts()
  window.scrollTo(0, 0)
  if (route === 'application' || route === 'discard') detail(0)
  if (route === 'discard') {
    $('reason').value = '请补充本学期的课程大纲。'
    $('reason').focus()
    guard(closeSheet)
  }
  if (route === 'word-discard') {
    $('words-text').value += '\n新增示例词'
    $('words-text').dispatchEvent(new Event('input'))
    $('words-text').focus()
    guard(() => wordEditor(1))
  }
}
$('toggle').innerHTML = icon('menu')
$('toggle').onclick = () => document.body.classList.toggle('fold')
$('veil').onclick = menu
$('reset').insertAdjacentHTML('afterbegin', icon('reset', 16))
$('mini').insertAdjacentHTML('afterbegin', icon('phone', 16))
$('reset').onclick = () =>
  guard(() => {
    unguard()
    location.replace('admin.html?reset=1')
  })
$('theme').onclick = () => {
  root.toggleAttribute('data-dark')
  theme()
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a')
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  guard(() => {
    if (a.hash) {
      history.pushState(null, '', a.hash)
      render(a.hash.slice(1))
    } else location.href = a.href
  })
})
window.addEventListener('popstate', () => {
  const target = location.hash.slice(1)
  if (editing() || locked) {
    history.replaceState(null, '', '#' + route)
    guard(() => {
      history.replaceState(null, '', '#' + target)
      render(target)
    })
  } else render(target)
})
theme()
render(location.hash.slice(1) || 'applications')
