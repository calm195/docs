// 演示数据仅驻留内存。页面切换与演示开关分离，手机内按真实权限展示。
const $ = (s) => document.querySelector(s)
const asset = '../prototypes-v2/assets/'
const face = (name) => '../comment-experience-2026-12-15/avatars/' + name + '.svg'
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const paths = {
  'arrow-left': 'M20 12H4m7-7-7 7 7 7',
  edit: 'M5 14 16 3a2 2 0 0 1 3 4L8 18l-5 2z M14 5l5 5 M12 20h9',
  x: 'M6 6l12 12M18 6 6 18',
  'chevron-down': 'M5 9l7 7 7-7',
  reset: 'M4 4v6h6M4 10a8.5 8.5 0 1 1 .7 6',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  shieldcheck: 'M12 2 3.5 5v7Q4 18 12 22q8-4 8.5-10V5ZM8.5 12l2.4 2.5 4.7-5',
  ban: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M6 6l12 12',
  logout: 'M11 4H4v16h7m-2-8h12m-5-5 5 5-5 5',
  layers: 'M2 7l10-5 10 5-10 5zM3 12l9 5 9-5M3 17l9 5 9-5',
  card: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M6 15q2-3 5 0m-1-5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 1 0 3 0M14 10h4m-4 4h3',
  reply: 'M9 5 2 11l7 6v-4q9 0 12 7 0-12-12-12z',
  tune: 'M4 7h3m4 0h9M4 17h9m4 0h3M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  arrowup: 'M5 19 19 5H7m12 0v12',
}
// 离线文件不依赖跨目录 SVG 蒙版，图形沿用本仓库 prototypes-v2 图标。
const glyphs = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  'thumb-up':
    '\n  <path transform="translate(0 24) scale(1 -1)" d="M7 4h11a2 2 0 0 1 2 1.6l1 5.8a2 2 0 0 1-2 2.4h-5l.6 4.1a2.6 2.6 0 0 1-2.6 3l-5-7.1M3 4h4v10H3z"/>\n',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 5 0 0 1 16 0v3"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  home: '<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
  lock: '<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3"/>',
  settings:
    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  shield: '<path d="m12 2 9 4c0 8-3 13-9 16C6 19 3 14 3 6Z"/><path d="m8 12 3 3 5-6"/>',
  pin: '<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  book: '<path d="M12 5v16M3 4c3-1 6 0 9 2 3-2 6-3 9-2v15c-3-1-6 0-9 2-3-2-6-3-9-2Z"/>',
  bell: '<path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4Zm5 3a3 3 0 0 0 6 0"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',
  fish: '<path d="M3 12s4-7 9-7 7 7 7 7-2 7-7 7-9-7-9-7Z"/><path d="m19 12 3-5v10Z"/><circle cx="8" cy="11" r="1"/>',
  'thumb-down':
    '\n  <path d="M7 4h11a2 2 0 0 1 2 1.6l1 5.8a2 2 0 0 1-2 2.4h-5l.6 4.1a2.6 2.6 0 0 1-2.6 3l-5-7.1M3 4h4v10H3z"/>\n',
  chat: '<path d="M21 11a9 8 0 0 1-9 8H6l-4 3 1-7a8 8 0 0 1 0-8 9 8 0 0 1 18 4Z"/><path d="M7 10h10M7 14h6"/>',
  send: '<path d="m3 10 18-7-7 18-4-7Zm7 4L21 3"/>',
  more: '\n  <circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/>\n',
  notice: '<path d="M3 10v5h5l10 5V4L8 10Zm5 5 2 7h4l-2-5M21 9v6"/>',
  leaf: '<path d="M4 20C3 9 9 4 21 3c-1 12-6 18-17 17Zm0 0L16 8"/>',
  star: '<path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L2.9 9.6l6.3-.9L12 3Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  gift: '<path d="M3 8h18v4H3zm2 4v9h14v-9M12 8v13"/><path d="M12 8C0 8 7-3 12 8c5-11 12 0 0 0Z"/>',
  heart: '<path d="M20 4a5 5 0 0 0-8 2 5 5 0 0 0-8-2c-5 5 3 11 8 16 5-5 13-11 8-16Z"/>',
}
function icon(name, size = 20) {
  const attr = `class="ico" aria-hidden="true" style="--sz:${size}px;`
  if (paths[name])
    return `<svg ${attr}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`
  return `<svg ${attr}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">${glyphs[name.replace('-active', '')] || glyphs.more}</svg>`
}
const state = { role: 'unverified', dark: false, route: 'mine', stack: [], appearance: 'light' }
const colorPreference = matchMedia('(prefers-color-scheme: dark)')
let tick
function resetTime() {
  tick = Date.parse('2026-12-17T09:40:00+08:00')
}
resetTime()
const nextTime = () => (tick += 1000)
function clearMessage() {
  clearTimeout(hideToast)
  $('#toast').textContent = ''
}
const roles = {
  unverified: '未认证',
  verified: '已认证',
  pending: '认证审核中',
  rejected: '认证被驳回',
  checking: '资格待校验',
  guest: '游客',
  muted: '禁言 · 已认证',
  banned: '封禁 · 保留申诉与关怀',
}
const verified = () => ['verified', 'muted'].includes(state.role)
const scenes = {
  mine: [
    '我的',
    'user',
    '切换认证状态，查看「功能使用说明」和「我的心愿」之间的入口如何变化。',
    '向下滚动，可进入评论身份、投稿和账号注销。',
  ],
  verify: [
    '身份认证',
    'shieldcheck',
    '未认证时可以开始办理，审核中只查进度，驳回后可修改重提。',
    '通过后返回「我的」，办理入口自动收起。',
  ],
  course: [
    '课程详情',
    'book',
    '写一条针对整门课程的短评，切换老师后再看。',
    '比较课程短评和授课体验各自的数量、署名和处理状态。',
  ],
  supplements: [
    '我补充的课程信息',
    'edit',
    '查看本人提交的教师、课程、学分和任课关系。',
    '打开驳回记录，查看原因并重新提交。',
  ],
  submissions: [
    '我的资料投稿',
    'send',
    '资料投稿与活动投稿分开。二维码只提供联系渠道。',
    '查看同名活动的原稿、回执和各自的处理进度。',
  ],
  history: [
    '我的评论',
    'chat',
    '将五类本人记录放在一起，按来源筛选，点进原内容。',
    '切换到未认证或模拟部分来源失败，其余内容仍可查看。',
  ],
  identity: [
    '评论身份',
    'card',
    '选择署名后直接生效。心愿评论和暖评共用这份偏好。',
    '攻略、课程短评、授课体验仍使用自己的署名规则。',
  ],
  thread: [
    '评论与回复',
    'reply',
    '发一条一级评论，再点「回复」写一条楼内回复。',
    '撤回最后一条回复，观察展开入口是否随之收起。',
  ],
  blacklist: ['黑名单', 'ban', '列表只展示屏蔽记录和解除操作。', '确认解除后，过去的申请和消息不会恢复。'],
  safety: [
    '警告与申诉',
    'shield',
    '打开警告启动阅读计时，再切换页面，计时不会重置。',
    '可以直接对本人警告申诉，或从处罚通知进入。',
  ],
  help: [
    '有些烦恼？来这看看',
    'leaf',
    '一处查看公共援助和本人的关怀卡。',
    '切到游客，公共目录仍可读，私人卡片不会显示。',
  ],
  deletion: [
    '账号注销',
    'logout',
    '确认前可随时取消。受理后立即退出，手机无需查询进度。',
    '在这里模拟清理中断和恢复，核对后台的完成条件。',
  ],
}
const extra = {
  learning: '学习平台',
  settings: '个人资料与隐私',
  inbox: '通知中心',
  home: '首页',
  whispers: '悄悄话',
  wishes: '我的心愿',
  fav: '我的收藏',
  feedback: '反馈建议',
  guides: '我的攻略',
  answers: '我的应愿',
  match: '包分配资料',
  capsules: '时光胶囊',
  pond: '心愿池',
  posts: '我的悄悄话',
  events: '包分配活动',
}
const edu = (r) => ['learning', 'course', 'supplements'].includes(r)
const community = (r) => ['history', 'thread', 'identity'].includes(r)
const screenTitle = (r) => scenes[r]?.[0] || extra[r]
let hideToast
function toast(msg) {
  $('#toast').textContent = msg
  clearTimeout(hideToast)
  hideToast = setTimeout(() => ($('#toast').textContent = ''), 2800)
}
let opener
function showSheet(title, html) {
  if ($('.shade').hidden) opener = document.activeElement
  $('.shade').hidden = false
  $('.sheet').innerHTML =
    `<header class="between"><h2 id="sheet-title">${esc(title)}</h2><button data-act="close" aria-label="关闭">${icon('x')}</button></header>${html}`
  $('.sheet').scrollTop = 0
  $('.sheet button').focus({ preventScroll: true })
  $('#content').inert = true
  $('.mini-nav').inert = true
  $('.tabbar').inert = true
}
function closeSheet() {
  const wasOpen = !$('.shade').hidden
  $('.shade').hidden = true
  $('.sheet').innerHTML = ''
  $('#content').inert = $('.mini-nav').inert = $('.tabbar').inert = false
  if (wasOpen && opener?.isConnected) opener.focus({ preventScroll: true })
}
function selectControl(label, act, opts, value) {
  return `<label>${label}<select data-act="${act}">${Object.entries(opts)
    .map(([k, v]) => `<option value="${k}" ${k === value ? 'selected' : ''}>${v}</option>`)
    .join('')}</select></label>`
}
function panelClose() {
  document.querySelectorAll('aside').forEach((a) => a.classList.remove('visible'))
  $('.backdrop').hidden = true
}
function go(route, replace = false, offset = 0) {
  if (!screenTitle(route)) route = 'mine'
  closeSheet()
  panelClose()
  person.leave()
  clearMessage()
  if (!replace && route !== state.route)
    state.stack.push({ route: state.route, y: $('#content').scrollTop })
  state.route = route
  history.replaceState(null, '', '#' + route)
  render(offset)
}
function back() {
  const last = state.stack.pop()
  go(last?.route || 'mine', true, last?.y || 0)
}
function demo(r) {
  state.stack = []
  if ((edu(r) || r === 'history') && !verified() && !person.closed()) state.role = 'verified'
  if (r === 'thread') chatDemo.resetFocus()
  go(r, true)
}
function reset() {
  resetTime()
  person.reset()
  chatDemo.reset()
  learning.reset()
  state.appearance = 'light'
  state.role = 'unverified'
  state.dark = false
  demo('mine')
  toast('演示已重置')
}
function sidebar() {
  const current = state.route
  const focused = person.closed()
    ? 'deletion'
    : current === 'learning'
      ? 'course'
      : scenes[current]
        ? current
        : 'mine'
  const group = (heading, list) =>
    `<h4>${heading}</h4>${list.map((r) => `<button data-act="demo:${r}" class="route ${r === focused ? 'active' : ''}" ${r === focused ? 'aria-current="page"' : ''}>${icon(scenes[r][1], 18)}${scenes[r][0]}</button>`).join('')}`
  const close = `<button class="compact" aria-label="关闭面板" data-act="panel-close">${icon('x')}</button>`
  $('#navigator').innerHTML =
    `<header><h1>小程序页面</h1>${close}</header>${group('个人中心', ['mine', 'verify', 'submissions'])}${group('课程与评论', ['course', 'supplements', 'history', 'identity', 'thread'])}${group('安全与关怀', ['blacklist', 'safety', 'help', 'deletion'])}`
  const jump = {
    course: ['reviews', '课程评论复核'],
    supplements: ['applications', '课程信息补充审核'],
    deletion: ['receipts', '注销回执查询'],
  }[focused]
  const scene = scenes[focused]
  const settings = person.closed()
    ? person.settings('deletion')
    : edu(current)
      ? learning.settings(current)
      : community(current)
        ? chatDemo.settings(current)
        : person.settings(current)
  $('#inspector').innerHTML = `<header><h1>演示设置</h1>${close}</header><div class="ins-card">
 ${!person.closed() ? selectControl('账号状态', 'role', roles, state.role) : ''}
 <div class="settings">${settings || ''}</div>
 <div class="muted" style="font-size:13px;margin-bottom:7px">小程序外观</div>
 <div class="segment"><button class="chip ${state.dark ? '' : 'on'}" data-act="light">${icon('sun', 16)} 浅色</button><button class="chip ${state.dark ? 'on' : ''}" data-act="dark">${icon('moon', 16)} 深色</button></div></div>
 <div class="guide"><h3 class="row">${icon('eye', 18)} 体验提示</h3><p>${scene[2]}</p><p>${scene[3]}</p>
 ${jump ? `<a href="admin.html#${jump[0]}">管理端 · ${jump[1]} ${icon('arrowup', 14)}</a>` : ''}</div>
 <div class="hint">仅演示数据 · 刷新后重置</div>`
}
function render(y = $('#content').scrollTop) {
  const r = state.route
  const mainTabs = { home: 'home', pond: 'fish', whispers: 'chat', learning: 'book', mine: 'user' }
  const isMain = r in mainTabs
  $('.mini-nav strong').textContent = screenTitle(r)
  $('.mini-nav button').hidden = r === 'mine'
  $('.tabbar').hidden = !isMain
  $('.tabbar').innerHTML = Object.entries(mainTabs)
    .map(
      ([k, i]) =>
        `<button data-act="tab:${k}" class="${r === k ? 'on' : ''}">${icon(i + (k === r ? '-active' : ''), 22)}${k === 'learning' ? '资料' : screenTitle(k)}</button>`,
    )
    .join('')
  $('.screen').classList.toggle('dark', state.dark)
  $('.screen').classList.toggle('profile', r === 'mine')
  $('#content').innerHTML = edu(r) ? learning.view(r) : community(r) ? chatDemo.view(r) : person.view(r)
  $('#content').scrollTop = y
  sidebar()
}
function act(cmd, el) {
  const [action, id] = cmd.split(':')
  if (action === 'go') return go(id)
  if (action === 'demo') return demo(id)
  if (action === 'reset') return reset()
  if (action === 'tab') {
    state.stack = []
    return go(id, true)
  }
  if (action === 'close') return closeSheet()
  if (action === 'back') return back()
  if (action === 'panel-close') return panelClose()
  if (action === 'nav' || action === 'settings') {
    panelClose()
    $(action === 'nav' ? '#navigator' : '#inspector').classList.add('visible')
    $('.backdrop').hidden = false
    return
  }
  if (person.closed() && ['login', 'role'].includes(action)) return toast('此演示账号已注销，请重置演示')
  if (action === 'role' || action === 'login') {
    closeSheet()
    person.leave()
    clearMessage()
    state.role = action === 'login' ? 'verified' : el.value
    if (state.role === 'guest') {
      state.stack = []
      chatDemo.clearDraft()
      person.clearDraft()
    }
    render(0)
    return
  }
  if (action === 'theme')
    return showSheet(
      '外观',
      Object.entries({ system: '跟随系统', light: '浅色', dark: '深色' })
        .map(([key, label]) =>
          btn(
            'appearance:' + key,
            label + '<i class="radio ' + (state.appearance === key ? 'yes' : '') + '"></i>',
            'full between cm-option',
          ),
        )
        .join(''),
    )
  if (action === 'light' || action === 'dark' || action === 'appearance') {
    if (action === 'appearance') closeSheet()
    state.appearance = id || action
    state.dark = state.appearance === 'system' ? colorPreference.matches : state.appearance === 'dark'
    $('.screen').classList.toggle('dark', state.dark)
    sidebar()
    if (state.route === 'mine') render()
    return
  }
  if (cmd.startsWith('edu-')) return learning.action(cmd, el)
  if (cmd.startsWith('cm-')) return chatDemo.action(cmd, el)
  return person.action(cmd, el)
}
addEventListener('DOMContentLoaded', () => {
  colorPreference.addEventListener('change', (e) => {
    if (state.appearance !== 'system') return
    state.dark = e.matches
    $('.screen').classList.toggle('dark', state.dark)
    sidebar()
    if (state.route === 'mine') render()
  })
  $('.actions [data-act=reset]').insertAdjacentHTML('afterbegin', icon('reset', 17))
  $('.mini-nav button').innerHTML = icon('arrow-left', 21)
  document.addEventListener('click', (e) => {
    if (e.target === $('.shade')) return closeSheet()
    if (e.target === $('.backdrop')) return panelClose()
    const el = e.target.closest('button[data-act],a[data-act]')
    if (el && !el.disabled) act(el.dataset.act, el)
  })
  document.addEventListener('change', (e) => {
    const el = e.target
    if (el.dataset.act) act(el.dataset.act, el)
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('.backdrop').hidden) panelClose()
      else closeSheet()
    }
  })
  addEventListener('resize', () => {
    if (innerWidth > 850) panelClose()
  })
  addEventListener('hashchange', () => demo(location.hash.slice(1)))
  demo(location.hash.slice(1) || 'mine')
})
