'use strict'

const routes = {
  feedback: { group: '用户管理', title: '反馈建议', description: '查看用户反馈并回复。回复后，用户会在小程序通知中心收到通知。' },
  identity: { group: '用户管理', title: '身份审核', description: '核对待审核申请，或按姓名、学号和审核结果查找已处理记录。' },
  'whisper-review': { group: '内容治理', title: '树洞审核', description: '核对当前审核版本的悄悄话正文和配图。' },
}

const feedbackItems = [
  { id: 'FB-1208-032', author: '体验账号 A', text: '悄悄话选图时，希望能看到已经选择了几张。刚刚我点了两次，以为图片还没有选上。', created: '2026-12-08 10:36' },
  { id: 'FB-1208-029', author: '体验账号 B', text: '希望可以从课程详情返回原来的搜索结果，我刚才重新输入了一次关键词。', created: '2026-12-08 09:47' },
  { id: 'FB-1208-024', author: '体验账号 C', text: '通知中心的身份审核结果，建议保留提交时间，方便核对自己最近一次申请。', created: '2026-12-08 08:52' },
  { id: 'FB-1207-018', author: '体验账号 D', text: '有时看不到资料页面的空列表提示，想确认是没搜到还是网络不好。', created: '2026-12-07 17:06', reply: '谢谢反馈。我们已补充空结果的提示，读取失败时会提供重试入口。', repliedAt: '2026-12-08 09:10', operator: '演示运营乙' },
]

const pendingIdentity = [
  { id: 'ID-121', name: '陆晨', number: '209900007314', applied: '2026-12-08 10:17' },
  { id: 'ID-124', name: '何宁', number: '209900005619', applied: '2026-12-08 08:41' },
  { id: 'ID-119', name: '柳初', number: '209900005621', applied: '2026-12-08 09:08' },
]

const historyIdentity = [
  { id: 'ID-115', name: '林栖', number: '209900007321', applied: '2026-12-08 08:40', reviewed: '2026-12-08 09:40', result: 'approved', operator: '演示运营甲' },
  { id: 'ID-109', name: '周晚', number: '209900000824', applied: '2026-12-07 15:02', reviewed: '2026-12-08 10:00', result: 'rejected', operator: '演示运营乙', reason: '照片中的学号不清楚。', suggestion: '请在光线充足处重新拍摄，确保编号完整可见。' },
  { id: 'ID-108', name: '陈舒', number: '209900003203', applied: '2026-12-08 08:13', reviewed: '2026-12-08 10:24', result: 'approved', operator: '演示运营甲' },
  { id: 'ID-103', name: '宋然', number: '209900003271', applied: '2026-12-06 12:40', reviewed: '2026-12-08 09:16', result: 'approved', operator: '演示运营乙' },
  { id: 'ID-098', name: '林星', number: '209900002763', applied: '2026-12-07 15:12', reviewed: '2026-12-07 17:11', result: 'rejected', operator: '演示运营甲', reason: '照片边缘截断。', suggestion: '请重新上传完整材料。' },
  { id: 'ID-097', name: '沈言', number: '209900002714', applied: '2026-12-07 10:23', reviewed: '2026-12-07 17:11', result: 'approved', operator: '演示运营乙' },
  { id: 'ID-091', name: '陈澄', number: '209900007340', applied: '2026-12-06 09:37', reviewed: '2026-12-06 11:00', result: 'approved', operator: '演示运营甲' },
  { id: 'ID-052', name: '乔青', number: '209900000203', applied: '2026-12-04 08:04', reviewed: null, result: 'rejected', operator: null, reason: null, suggestion: null },
  { id: 'ID-050', name: '罗棠', number: '209900008204', applied: '2026-12-04 08:04', reviewed: '2026-12-05 16:37', result: 'approved', operator: '演示运营甲' },
]

const whisperCases = [
  {
    id: 'WH-024', title: '傍晚的风刚刚好', status: 'pending', version: 3, at: '2026-12-08 10:24',
    body: '今天绕了点路，沿着小池塘慢慢走回宿舍。落叶在石板路上擦出一点声音，风也刚刚好。最近有点忙，终于发现哪怕只留给自己十分钟，也能慢慢把今天放下。🍂',
    pictures: [
      { position: 'left top', label: '树影小路', state: 'approved' },
      { position: 'right top', label: '池塘倒影', state: 'approved' },
    ],
  },
  {
    id: 'WH-020', title: '食堂外的一小片晚霞', status: 'media-pending', version: 2, at: '2026-12-08 09:42',
    body: '吃完饭出来正好看到一阵晚霞，和朋友站在楼下多看了两分钟。',
    pictures: [{ position: 'right bottom', label: '黄昏的树梢', state: 'approved' }, { label: '配图 2', state: 'pending' }],
  },
  {
    id: 'WH-017', title: '图书馆关门前', status: 'media-failed', version: 1, at: '2026-12-08 09:17',
    body: '收拾书包时发现今天把拖了很久的一章读完了，记下来给自己打个气。',
    pictures: [{ label: '配图 1', state: 'failed' }],
  },
]

const sortOptions = {
  'reviewed-desc': '审核时间 · 从晚到早',
  'reviewed-asc': '审核时间 · 从早到晚',
  'applied-desc': '首次申请时间 · 从晚到早',
  'applied-asc': '首次申请时间 · 从早到晚',
}

const states = {
  approved: ['通过', 'pass'],
  rejected: ['驳回', 'fail'],
  pending: ['待审核', 'wait'],
  'media-pending': ['图片审核中', 'info'],
  'media-failed': ['图片核验失败', 'fail'],
}

const mediaStates = {
  approved: ['图片核验通过', 'pass'],
  pending: ['图片审核中', 'info'],
  failed: ['图片核验失败', 'fail'],
}

const page = document.querySelector('#page')
const role = document.querySelector('#demo-role')
const menuButton = document.querySelector('#menu-button')
const menu = document.querySelector('#admin-menu')
const drawer = document.querySelector('#drawer')
const drawerContent = document.querySelector('#drawer-content')
const imagePreview = document.querySelector('#image-preview')
const toast = document.querySelector('#toast')
const pageSize = 4

const defaultFilters = { name: '', number: '', result: 'all', sort: 'reviewed-desc' }
let filters = { ...defaultFilters }
let route = 'feedback'
let feedbackView = 'pending'
let identityView = 'pending'
let identityPage = 1
let drawerTarget = null
let lastFocus = null
let toastTimer = null

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])
}

function label(text, tone = '') {
  return `<span class="tag ${tone}">${escapeHtml(text)}</span>`
}

function action(text, type, value, itemLabel = text) {
  return `<button class="row-action" type="button" data-action="${type}" data-value="${value}" aria-label="${escapeHtml(itemLabel)}">${escapeHtml(text)}</button>`
}

function table(headers, rows, name, className = '') {
  return `
    <div class="table-scroll" tabindex="0" role="region" aria-label="${name}">
      <table class="${className}">
        <thead><tr>${headers.map((header) => `<th scope="col">${header}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((cells) => `<tr>${cells.map((value) => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`
}

function empty(title, detail) {
  return `<div class="empty" role="status"><strong>${title}</strong><p>${detail}</p></div>`
}

function tab(text, type, active, value, count) {
  const countLabel = count === undefined ? '' : `<span class="queue-count">${count}</span>`
  return `<button class="tab" type="button" data-action="${type}" data-value="${value}" aria-pressed="${active === value}">${text}${countLabel}</button>`
}

function brief(value) {
  const characters = Array.from(value)
  return characters.length > 35 ? `${characters.slice(0, 35).join('')}…` : value
}

function selectOption(value, text, current) {
  return `<option value="${value}" ${current === value ? 'selected' : ''}>${text}</option>`
}

function tableCell(text, className = '') {
  return `<span class="${className}">${escapeHtml(text)}</span>`
}

function notice(message) {
  toast.textContent = message
  toast.hidden = false
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toast.hidden = true }, 4700)
}

function feedbackWorkspace() {
  const pending = feedbackItems.filter((item) => !item.reply).sort(compareBy('created', 1))
  const handled = feedbackItems.filter((item) => item.reply).sort(compareBy('repliedAt', -1))
  const rows = (feedbackView === 'pending' ? pending : handled).map((item) => [
    `<div class="row-title">${escapeHtml(brief(item.text))}</div><div class="row-sub">${item.id}</div>`,
    tableCell(item.author),
    tableCell(item.created, 'nowrap'),
    item.reply ? label('已处理', 'pass') : label('待处理', 'wait'),
    item.reply
      ? action('查看回复', 'feedback-detail', item.id, `查看反馈 ${item.id} 的回复`)
      : action('查看并处理', 'feedback-detail', item.id, `查看并处理反馈 ${item.id}`),
  ])
  const list = rows.length
    ? table(['反馈内容', '提交者', '提交时间', '状态', '操作'], rows, '反馈列表')
    : empty('暂无反馈', '新提交或处理完毕的反馈会显示在对应列表。')
  return `
    <section class="surface" aria-label="反馈工作台">
      <div class="tabbar" role="group" aria-label="反馈状态">
        ${tab('待处理', 'feedback-queue', feedbackView, 'pending', pending.length)}
        ${tab('已处理', 'feedback-queue', feedbackView, 'handled', handled.length)}
      </div>
      <div class="panel-body">${list}</div>
    </section>`
}

function compareBy(field, direction) {
  return (first, second) => {
    const left = first[field]
    const right = second[field]
    if (left === right) return first.id.localeCompare(second.id)
    if (left == null) return 1
    if (right == null) return -1
    return direction * left.localeCompare(right)
  }
}

function historyFilters() {
  return `
    <form class="filters" id="history-filters" aria-label="已处理身份审核筛选">
      <label>姓名<input class="control" name="name" type="search" placeholder="输入姓名片段" value="${escapeHtml(filters.name)}" autocomplete="off"></label>
      <label>学号<input class="control" name="number" type="search" inputmode="numeric" placeholder="输入学号片段" value="${escapeHtml(filters.number)}" autocomplete="off"></label>
      <label>审核结果<select class="control" name="result">
        ${selectOption('all', '全部结果', filters.result)}
        ${selectOption('approved', '通过', filters.result)}
        ${selectOption('rejected', '驳回', filters.result)}
      </select></label>
      <label>排序<select class="control" name="sort">${Object.entries(sortOptions).map(([value, text]) => selectOption(value, text, filters.sort)).join('')}</select></label>
      <div class="filter-actions">
        <button type="button" data-action="identity-reset">重置</button>
        <button class="primary" type="submit">查询</button>
      </div>
    </form>`
}

function pagination(current, count) {
  const pages = Math.max(1, Math.ceil(count / pageSize))
  if (pages === 1) return ''
  return `<nav class="pagination" aria-label="已处理分页">
    <button type="button" data-action="identity-prev" ${current <= 1 ? 'disabled' : ''}>上一页</button>
    <span aria-live="polite">${current} / ${pages}</span>
    <button type="button" data-action="identity-next" ${current >= pages ? 'disabled' : ''}>下一页</button>
  </nav>`
}

function identityWorkspace() {
  const history = identityView === 'history'
  const [field, direction] = filters.sort.split('-')
  const items = history
    ? historyIdentity.filter((item) =>
      item.name.includes(filters.name) && item.number.includes(filters.number) &&
      (filters.result === 'all' || filters.result === item.result),
    ).sort(compareBy(field, direction === 'desc' ? -1 : 1))
    : [...pendingIdentity].sort(compareBy('applied', 1))
  const visible = history ? items.slice((identityPage - 1) * pageSize, identityPage * pageSize) : items
  const headers = ['姓名', '学号', '首次申请时间']
  if (history) headers.push('审核结果', '审核时间')
  headers.push('操作')
  const rows = visible.map((item) => {
    const cells = [tableCell(item.name, 'row-title'), tableCell(item.number, 'nowrap'), tableCell(item.applied, 'nowrap')]
    if (history) cells.push(label(...states[item.result]), tableCell(item.reviewed ?? '未记录', 'nowrap'))
    cells.push(action(history ? '查看记录' : '查看申请', 'identity-detail', item.id, `查看${item.name}${history ? '的审核记录' : '的申请'}`))
    return cells
  })
  return `
    <section class="surface" aria-label="身份审核工作台">
      <div class="tabbar" role="group" aria-label="身份审核队列">
        ${tab('待审核', 'identity-queue', identityView, 'pending')}
        ${tab('已处理', 'identity-queue', identityView, 'history')}
      </div>
      <div class="panel-body">
        ${history ? historyFilters() : ''}
        <div class="toolbar">
          <h2>${history ? '已处理记录' : '待审核申请'} <span class="meta">· 共 ${items.length} 条</span></h2>
          <p class="meta">${history ? sortOptions[filters.sort] : '首次申请时间 · 从早到晚'}</p>
        </div>
        ${rows.length ? table(headers, rows, '身份审核列表', history ? 'identity-history' : '') : empty('未找到匹配记录', '可缩短搜索片段或清空筛选条件。')}
        ${history ? pagination(identityPage, items.length) : ''}
      </div>
    </section>`
}

function whisperWorkspace() {
  const rows = whisperCases.map((item) => [
    `<div class="row-title">${escapeHtml(item.title)}</div><div class="row-sub">${item.id}</div>`,
    label(...states[item.status]),
    tableCell(`正文 v${item.version} · ${item.pictures.length} 张配图`, 'nowrap'),
    tableCell(item.at, 'nowrap'),
    action('查看详情', 'whisper-detail', item.id, `查看「${item.title}」的审核详情`),
  ])
  return `
    <section class="surface" aria-label="树洞审核工作台">
      <div class="panel-body">
        <div class="toolbar"><h2>审核案件 <span class="meta">· 共 ${whisperCases.length} 条</span></h2></div>
        ${table(['帖子', '状态', '审核材料', '提交时间', '操作'], rows, '树洞审核案件')}
      </div>
    </section>`
}

const workspaces = { feedback: feedbackWorkspace, identity: identityWorkspace, 'whisper-review': whisperWorkspace }

function render(focusSelector) {
  const context = routes[route]
  document.querySelector('#current-group').textContent = context.group
  document.querySelector('#current-route').textContent = context.title
  document.querySelectorAll('[data-route]').forEach((link) => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  const content = role.value === 'operator'
    ? workspaces[route]()
    : `<section class="surface">${empty('当前账号没有访问权限', '请在右上方切换为审核运营账号。')}</section>`
  page.innerHTML = `<header class="page-heading"><h1 tabindex="-1">${context.title}</h1><p>${context.description}</p></header>${content}`
  if (focusSelector) page.querySelector(focusSelector)?.focus({ preventScroll: true })
}

function closeButton(text = '关闭') {
  return `<button type="button" data-close-drawer>${text}</button>`
}

function drawerHead(title, description) {
  return `<header class="dialog-head">
    <div><h2 id="drawer-title">${title}</h2><p>${description}</p></div>
    <button class="icon-button" type="button" data-close-drawer aria-label="关闭详情" autofocus>×</button>
  </header>`
}

function fact(title, text) {
  return `<div><dt>${title}</dt><dd>${escapeHtml(text)}</dd></div>`
}

function paragraph(title, text) {
  return `<section><h3>${title}</h3><p class="prose">${escapeHtml(text)}</p></section>`
}

function showDrawer(content, target, trigger) {
  drawerTarget = target
  lastFocus = trigger
  drawerContent.innerHTML = content
  drawer.showModal()
}

function showFeedback(id, trigger) {
  const item = feedbackItems.find((feedback) => feedback.id === id)
  const content = `<div class="dialog-main">
    <dl class="facts">
      ${fact('提交者', item.author)}
      ${fact('提交时间', item.created)}
      ${item.reply ? fact('处理人', item.operator) + fact('处理时间', item.repliedAt) : ''}
    </dl>
    ${paragraph('反馈正文', item.text)}
    ${item.reply
      ? paragraph('已发送回复', item.reply)
      : `<div class="editor"><label for="feedback-reply">回复内容</label>
          <textarea id="feedback-reply" name="reply" rows="4" placeholder="输入给这位用户的回复" required></textarea>
          <span class="meta">通过小程序通知中心发送给提交者。</span></div>
          <p class="notice warn" data-form-notice role="alert" hidden></p>`}
  </div>`
  const heading = drawerHead(item.reply ? '已处理反馈' : '处理反馈', item.id)
  if (item.reply) {
    showDrawer(`${heading}${content}<footer class="dialog-foot">${closeButton()}</footer>`, item, trigger)
    return
  }
  showDrawer(`<form class="drawer-form" id="feedback-reply-form">
    ${heading}${content}
    <footer class="dialog-foot">
      ${closeButton('取消')}
      <button class="primary" type="submit">回复并办结</button>
    </footer>
  </form>`, item, trigger)
}

function showIdentity(id, trigger) {
  const pending = pendingIdentity.find((item) => item.id === id)
  const item = pending ?? historyIdentity.find((entry) => entry.id === id)
  const heading = drawerHead(pending ? '身份申请详情' : '身份审核记录', item.id)
  const content = `<div class="dialog-main">
    <dl class="facts">
      ${fact('姓名', item.name)}
      ${fact('学号', item.number)}
      ${fact('首次申请时间', item.applied)}
      ${pending ? fact('状态', '待审核') : fact('审核结果', states[item.result][0]) + fact('审核时间', item.reviewed ?? '未记录') + fact('审核人', item.operator ?? '未记录')}
    </dl>
    ${pending ? '<p class="notice">学生卡与提交审核沿用现有身份审核流程。</p>' : ''}
    ${item.result === 'rejected' ? paragraph('驳回原因', item.reason ?? '未记录') + paragraph('修改建议', item.suggestion ?? '未记录') : ''}
  </div>`
  showDrawer(`${heading}${content}<footer class="dialog-foot">${closeButton()}</footer>`, item, trigger)
}

function pictureList(pictures) {
  return `<ul class="media-list">
    ${pictures.map((picture, index) => `<li>
      ${picture.position
        ? `<button class="thumb" type="button" data-media-index="${index}" aria-label="预览配图 ${index + 1}">
            <span class="campus-picture" style="background-position:${picture.position}" role="img" aria-label="${escapeHtml(picture.label)}"></span>
            <span class="thumb-label" aria-hidden="true">放大</span>
          </button>`
        : `<div class="thumb no-image">配图 ${index + 1}</div>`}
      <span>${label(...mediaStates[picture.state])}</span>
    </li>`).join('')}
  </ul>`
}

function showWhisper(id, trigger) {
  const item = whisperCases.find((entry) => entry.id === id)
  const canDecide = item.status === 'pending'
  const waiting = item.status === 'media-pending'
  const failed = item.status === 'media-failed'
  const heading = drawerHead('树洞案件详情', `${item.id} · 正文 v${item.version}`)
  const content = `<div class="dialog-main">
    <dl class="facts">
      ${fact('内容类型', '悄悄话帖子')}
      ${fact('状态', states[item.status][0])}
    </dl>
    ${paragraph('标题', item.title)}
    ${paragraph('正文', item.body)}
    <section><h3>配图（${item.pictures.length} 张）</h3>${pictureList(item.pictures)}</section>
    ${waiting ? '<p class="notice warn">图片审核仍在进行，暂不能通过此版本。</p>' : ''}
    ${failed ? '<p class="notice warn">图片核验失败，此版本无法通过。</p>' : ''}
    ${item.reason ? paragraph('驳回原因', item.reason) : ''}
    ${canDecide ? `<fieldset>
      <legend>审核决定</legend>
      <label><input type="radio" name="decision" value="approved" required>通过</label>
      <label><input type="radio" name="decision" value="rejected">驳回</label>
    </fieldset>
    <div class="editor" id="rejection-editor" hidden>
      <label for="rejection-reason">驳回原因</label><textarea id="rejection-reason" name="reason" rows="2"></textarea>
    </div>` : ''}
  </div>`
  if (canDecide) {
    showDrawer(`<form class="drawer-form" id="whisper-decision-form">${heading}${content}
      <footer class="dialog-foot">${closeButton('取消')}<button type="submit" class="primary">确认决定</button></footer>
    </form>`, item, trigger)
    return
  }
  showDrawer(`${heading}${content}<footer class="dialog-foot">${closeButton()}</footer>`, item, trigger)
}

function setMenu(expanded) {
  menu.classList.toggle('open', expanded)
  menuButton.setAttribute('aria-expanded', String(expanded))
  menuButton.textContent = expanded ? '收起菜单' : '展开菜单'
}

function navigate(focus = false) {
  const next = window.location.hash.slice(1)
  route = Object.hasOwn(routes, next) ? next : 'feedback'
  setMenu(false)
  render(focus ? 'h1' : undefined)
  if (focus) window.scrollTo({ top: 0 })
}

function applyFilters(form, focusSelector = '#history-filters button[type="submit"]') {
  const data = new FormData(form)
  filters = {
    name: String(data.get('name') ?? '').trim(),
    number: String(data.get('number') ?? '').trim(),
    result: String(data.get('result')),
    sort: String(data.get('sort')),
  }
  identityPage = 1
  render(focusSelector)
}

function moveIdentityPage(offset, preferred, fallback) {
  identityPage += offset
  render()
  const available = (actionName) => page.querySelector(`[data-action="${actionName}"]:not(:disabled)`)
  const button = available(preferred) ?? available(fallback)
  button?.focus({ preventScroll: true })
}

const actions = {
  'feedback-queue': (value) => {
    feedbackView = value
    render(`[data-action="feedback-queue"][data-value="${value}"]`)
  },
  'identity-queue': (value) => {
    identityView = value
    identityPage = 1
    render(`[data-action="identity-queue"][data-value="${value}"]`)
  },
  'identity-prev': () => moveIdentityPage(-1, 'identity-prev', 'identity-next'),
  'identity-next': () => moveIdentityPage(1, 'identity-next', 'identity-prev'),
  'identity-reset': () => {
    filters = { ...defaultFilters }
    identityPage = 1
    render('[name="name"]')
  },
  'feedback-detail': showFeedback,
  'identity-detail': showIdentity,
  'whisper-detail': showWhisper,
}

page.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]')
  if (button && !button.disabled && role.value === 'operator') actions[button.dataset.action](button.dataset.value, button)
})

page.addEventListener('submit', (event) => {
  if (event.target.id !== 'history-filters') return
  event.preventDefault()
  applyFilters(event.target)
})

page.addEventListener('change', (event) => {
  const field = event.target
  const form = field.closest('#history-filters')
  if (form && field.tagName === 'SELECT') applyFilters(form, `[name="${field.name}"]`)
})

drawer.addEventListener('click', (event) => {
  if (event.target.closest('[data-close-drawer]')) drawer.close()
  const button = event.target.closest('[data-media-index]')
  if (!button) return
  const { position, label: description } = drawerTarget.pictures[Number(button.dataset.mediaIndex)]
  const image = document.querySelector('#large-image')
  document.querySelector('#image-title').textContent = description
  image.style.backgroundPosition = position
  image.setAttribute('aria-label', description)
  imagePreview.showModal()
})

drawer.addEventListener('close', () => {
  if (drawer.open) return
  if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true })
  else if (document.activeElement === document.body || drawer.contains(document.activeElement)) {
    page.querySelector('h1')?.focus({ preventScroll: true })
  }
  lastFocus = null
  drawerTarget = null
})

drawer.addEventListener('change', (event) => {
  if (event.target.name !== 'decision') return
  const rejected = event.target.value === 'rejected'
  document.querySelector('#rejection-editor').hidden = !rejected
  document.querySelector('#rejection-reason').required = rejected
})

drawer.addEventListener('submit', (event) => {
  event.preventDefault()
  if (role.value !== 'operator' || !drawerTarget) return
  const form = event.target
  const data = new FormData(form)
  if (form.id === 'feedback-reply-form') {
    if (drawerTarget.reply) return
    const reply = String(data.get('reply') ?? '').trim()
    if (!reply) {
      const error = form.querySelector('[data-form-notice]')
      error.textContent = '请输入回复内容。'
      error.hidden = false
      form.elements.reply.focus()
      return
    }
    drawerTarget.reply = reply
    drawerTarget.repliedAt = '2026-12-08 10:48'
    drawerTarget.operator = '演示运营甲'
    drawer.close()
    render('[data-action="feedback-queue"][aria-pressed="true"]')
    notice('已办结，站内回复已生成。')
  } else if (form.id === 'whisper-decision-form' && drawerTarget.status === 'pending') {
    const decision = data.get('decision')
    if (!['approved', 'rejected'].includes(decision)) return
    const reason = String(data.get('reason') ?? '').trim()
    if (decision === 'rejected' && !reason) {
      form.elements.reason.setCustomValidity('请输入驳回原因。')
      form.elements.reason.reportValidity()
      form.elements.reason.setCustomValidity('')
      return
    }
    drawerTarget.status = decision
    drawerTarget.reason = decision === 'rejected' ? reason : null
    drawer.close()
    render('h1')
    notice(decision === 'approved' ? '审核决定已记录。' : '已驳回此版本。')
  }
})

menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')))
menu.querySelectorAll('[data-route]').forEach((link) => link.addEventListener('click', () => {
  if (link.hash === window.location.hash) {
    setMenu(false)
    page.querySelector('h1')?.focus({ preventScroll: true })
  }
}))
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false)
    menuButton.focus()
  }
})

role.addEventListener('change', () => {
  if (drawer.open) drawer.close()
  filters = { ...defaultFilters }
  identityPage = 1
  render()
})

window.addEventListener('hashchange', () => navigate(true))
const topbar = document.querySelector('.topbar')
new ResizeObserver(() => document.documentElement.style.setProperty('--head', `${topbar.offsetHeight}px`)).observe(topbar)
navigate()
