'use strict'
const $ = (id) => document.getElementById(id),
  page = $('page'),
  overlay = $('overlay')
const paths = {
  back: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  close: 'm6 6 12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  plus: 'M12 4v16M4 12h16',
  tune: 'M4 6h8m5 0h3M4 18h3m5 0h8M12 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M7 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0',
  reset: 'M4 11a8 8 0 1 1 2 6M4 5v6h6',
  search: 'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l5 5',
  lock: 'M7 10V7a5 5 0 1 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2M12 14v3',
  chat: 'M21 11.5a9 9 0 0 1-12.5 8.3L3 21l1.3-5A9 9 0 1 1 21 11.5M8 10h8m-8 4h5',
  send: 'm3 10 18-7-7 18-3.5-7.5ZM10.5 13.5 21 3',
  star: 'm12 2 3.1 6.25L22 9.3l-5 4.87L18.2 21 12 17.75 5.8 21 7 14.17 2 9.3l6.9-1.05Z',
  more: 'M4 12h.01M12 12h.01M20 12h.01',
  alert: 'M12 8v5m0 3v.01M21.5 12a9.5 9.5 0 1 0-19 0 9.5 9.5 0 1 0 19 0',
  pin: 'M4.5 10a7.5 7.5 0 1 1 15 0c0 5-7.5 12-7.5 12s-7.5-7-7.5-12M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  heart: 'M12 21 4 13c-6-7 3-14 8-8 5-6 14 1 8 8Z',
  inbox: 'M3 6h18v14H3zM3 6l9 7 9-7',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  book: 'M6 3h13v18H6q-3 0-3-3V6q0-3 3-3M3 18q0-3 3-3h13M8 8h6',
  edit: 'M15 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13q2 0 2-2v-8M9 15l1-4 9-9 3 3-9 9Z',
  settings: 'M4 4h16v16H4zM8 9h8M8 15h5',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4',
  opened: 'm2 9 4-5 6 3-4 5Zm20 0-4-5-6 3 4 5ZM5 11v7l7 3 7-3v-7M12 8v13',
  clock: 'M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  reply: 'M4 11h8q8 0 8 9M9 6l-5 5 5 5',
  home: 'M3 10 12 2l9 8v11h-6v-7H9v7H3z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
}
const icon = (k) =>
  `<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path ${k === 'more' ? 'stroke-width="3.8"' : ''} d="${paths[k]}"/></svg>`
const esc = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const btn = (cmd, label, cls = 'textlink', attr = '') =>
  `<button type="button" class="${cls}" data-cmd="${esc(cmd)}" ${attr}>${label}</button>`
const imageBox = (open = false) => `<img alt="" src="assets/${open ? 'open-' : ''}box.svg">`
const primary = (cmd, label) => btn(cmd, label, 'mainbtn')
const pressed = (b) => `aria-pressed="${!!b}"`
const name = '小鲤鱼00370126'
const sample = {
  newyear: festival.newWish,
  peer: festival.peer,
  winter: {
    event: '冬日企划',
    cat: '期末挑战',
    at: '12 月 26 日 20:00',
    date: '12 月 22 日',
    campus: '五山',
    author: name,
    avatar: 'profile-koi',
    title: '陪我在图书馆坚持七天',
    body: '期末周快到了，想试试连续七天早起自习。每天留一个小任务给我吧，开盒后我会逐个打卡！',
    likes: 18,
    views: 136,
    owner: false,
    count: 2,
  },
  ordinary: {
    date: '12 月 21 日',
    campus: '大学城',
    author: '阿圆',
    avatar: 'entry-buddy',
    title: '想找一个一起练口语的搭子',
    body: '准备下学期的英语考试，希望每周在湖边一起练两次口语。作为回礼，我可以陪你练习粤语。',
    type: '组队',
    likes: 9,
    views: 86,
    comments: 1,
  },
  alpine: {
    event: '秋日来信',
    cat: '求助',
    at: '10 月 25 日 20:00',
    date: '10 月 18 日',
    campus: '国际校区',
    author: '风铃',
    avatar: 'entry-whisper',
    title: '给未来的自己写封信',
    body: '想收集一些好问题，当作写给毕业时自己的信的开头。',
    likes: 8,
    views: 90,
    count: 0,
  },
  summer: {
    event: '夏日企划',
    cat: '期末挑战',
    at: '6 月 26 日 20:00',
    date: '6 月 22 日',
    campus: '大学城',
    author: '心愿友小满',
    avatar: 'entry-wish',
    title: '为期末周收集一点勇气',
    body: '考试周快到了，想收集一些轻松、能在校园里完成的小任务，给忙碌的复习生活加点勇气。',
    likes: 32,
    views: 281,
    count: 2,
  },
  help: {
    date: '6 月 19 日',
    campus: '五山',
    author: '慢半拍',
    avatar: 'entry-whisper',
    title: '求助，想借一本旧版植物图鉴',
    body: '希望完成校园植物观察作业，下周归还。',
    type: '求助',
    likes: 13,
    views: 48,
    comments: 0,
  },
  spring: {
    event: '春日回响',
    cat: '期末挑战',
    at: '5 月 8 日 20:00',
    date: '5 月 1 日',
    campus: '五山',
    author: '橙子味汽水',
    avatar: 'entry-buddy',
    title: '让复习计划有个好开头',
    body: '为期末的复习提前做准备，想从一件小事开始。',
    likes: 11,
    views: 56,
    count: 0,
  },
}
const groups = [
  [
    '我的 2027 任务盒',
    ['home', 'home', '首页 · 本人进度', '鲤愿池'],
    ['start', 'edit', '发起新年任务盒', '发起任务盒'],
    ['newyear', 'box', '详情 · 卡片与管理', '心愿详情'],
    ['hang', 'send', '挂一张新年任务卡', '挂新年任务卡'],
  ],
  [
    '心愿与任务盒',
    ['pond', 'search', '心愿池', '跨期筛选'],
    ['winter', 'box', '心愿详情 · 封存中', '心愿详情'],
    ['summer', 'opened', '心愿详情 · 已开盒', '心愿详情'],
    ['ordinary', 'book', '普通心愿', '心愿详情'],
    ['mine', 'inbox', '我的任务盒'],
  ],
  [
    '昵称与身份',
    ['profile', 'user', '新用户资料', '个人资料'],
    ['wish', 'edit', '发布心愿'],
    ['taskWish', 'box', '发起任务盒'],
    ['whisper', 'inbox', '发布悄悄话'],
    ['comment', 'chat', '评论与暖评', '发表评论'],
    ['task', 'send', '投递任务'],
    ['reply', 'reply', '回复任务'],
    ['settings', 'tune', '评论身份设置'],
  ],
]
const routes = groups.flatMap((g) => g.slice(1)),
  festivalScenes = groups[0].slice(1).map((t) => t[0]),
  identityScenes = groups[2].slice(1).map((r) => r[0])
let route,
  stack = [],
  selection = '390',
  fontLarge = false,
  timers = {},
  state
function defaults() {
  return {
    peer: false,
    home: 'live',
    phase: 'collect',
    single: false,
    role: 'reader',
    winter: 'normal',
    summer: 'normal',
    favorite: 'normal',
    favs: {},
    liked: {},
    category: 'normal',
    current: 'winter',
    cat: '',
    keyword: '',
    campus: '',
    sort: '最新',
    batch: 1,
    tab: 'owner',
    term: '',
    mPage: 1,
    ident: 'normal',
    sent: 0,
    focus: '',
    ordinal: 1,
    hidden: false,
  }
}
state = defaults()
const identifier = () => location.hash.slice(1).split('/')[0]
const kv = (object, k) => Object.hasOwn(object, k)
const valid = (r) => routes.some((t) => t[0] === r) || kv(sample, r)
const isIdentity = () => identityScenes.includes(route)
const view = () => (route === 'newyear' ? festival.target() : kv(sample, route) ? route : 'winter')
const open = (k) =>
  ['newyear', 'peer'].includes(k)
    ? festival.opened()
    : !!sample[k]?.event && (k !== 'winter' || state.winter === 'open')
const available = (k) => k !== 'winter' || state.winter !== 'lost'
const stage = (k) => (open(k) ? '已开盒' : state.winter === 'paused' ? '提前停收' : '封存中')
const total = (k) =>
  ['newyear', 'peer'].includes(k)
    ? festival.rows(k).length
    : k === 'winter'
      ? {
          zero: 0,
          missing: null,
          fail: null,
          paused: 2,
          open: 2 + festival.winterCards().length,
          normal: 2 + festival.winterCards().length,
          one: 1,
        }[state.winter]
      : k === 'summer' && state.summer === 'withdrawn'
        ? 1
        : sample[k].count
const missing = (k) => k === 'winter' && total(k) == null
const commentCount = (k) =>
  ['newyear', 'peer'].includes(k)
    ? total(k)
    : sample[k].event
      ? total(k) === 0
        ? 0
        : k === 'summer' && state.summer === 'withdrawn'
          ? 3
          : 4
      : sample[k].comments
function notify(msg) {
  clearTimeout(timers.toast)
  $('notice').dataset.position = msg.startsWith('已提交') ? 'top' : 'bottom'
  $('notice').textContent = msg
  $('notice').hidden = false
  timers.toast = setTimeout(() => {
    $('notice').hidden = true
  }, 2600)
}
function navigate(target, focus = '') {
  if (!valid(target)) return
  document.body.classList.remove('customize')
  $('toggle').setAttribute('aria-expanded', 'false')
  stack.push({ route, top: page.scrollTop, role: state.role, focus: state.focus, peer: state.peer })
  state.focus = focus
  if (target === 'mine' && route === 'task') {
    state.tab = 'sender'
    state.term = ''
    state.mPage = 1
  }
  if (target === 'mine' && ['profile', 'home'].includes(route)) {
    state.tab = 'owner'
    state.term = ''
    state.mPage = 1
  }
  if (identityScenes.includes(target)) state.ident = 'normal'

  if (target === 'newyear' && focus === 'owner') state.peer = false
  if (focus === 'owner') state.role = 'owner'
  if (['receipt', 'location', 'plaza'].includes(focus)) state.role = 'reader'
  writeRoute(target)
}
function writeRoute(r, y = 0) {
  route = r
  if (r === 'pond' && state.winter === 'normal') state.winter = 'open'
  history.replaceState(null, '', `#${route}`)
  render()
  page.scrollTop = y
  if (state.focus && ['comments', 'receipt', 'location'].includes(state.focus)) jump(state.focus)
}
function jump(name) {
  const target = $('section-' + name)
  if (target) page.scrollTop += target.getBoundingClientRect().top - page.getBoundingClientRect().top - 8
}
function back() {
  if (!overlay.hidden) return closeSheet()
  const prev = stack.pop()
  state.role = prev?.role || 'reader'
  state.peer = prev?.peer || false
  state.focus = prev?.focus || ''
  writeRoute(prev?.route || (route === 'home' ? 'pond' : 'home'), prev?.top || 0)
}
function jumpRoute(r) {
  document.body.classList.remove('customize')
  $('toggle').setAttribute('aria-expanded', 'false')
  stack = []
  state.focus = ''
  state.role = 'reader'
  state.ident = 'normal'
  if (r === 'task' && state.winter !== 'normal') state.winter = 'normal'
  if (['home', 'start', 'pond', 'mine'].includes(r)) state.peer = false
  if (['newyear', 'hang'].includes(r))
    state.peer = ['draft', 'pending', 'ready', 'rejected', 'none', 'off', 'passed'].includes(state.home)
  if (r === 'event') {
    r = 'pond'
    state.single = true
    state.cat = ''
    state.batch = 1
  } else if (r === 'pond') state.single = false
  if (r === 'winter' && state.winter === 'open') state.winter = 'normal'
  if (r === 'hang' && !['collect', 'empty', 'legacy'].includes(state.phase)) state.phase = 'collect'
  if (r === 'start') {
    state.home = 'none'
    state.phase = 'collect'
  }
  if (r === 'reply' && state.summer === 'withdrawn') state.summer = 'normal'
  writeRoute(valid(r) ? r : 'home')
}
function optionList(items, value) {
  return Object.entries(items)
    .map(([k, v]) => `<option value="${esc(k)}" ${value === k ? 'selected' : ''}>${esc(v)}</option>`)
    .join('')
}
const select = (key, title, items) =>
  `<label>${title}<select data-set="${key}" aria-label="${title}">${optionList(items, state[key])}</select></label>`
const options = {
  winter: {
    normal: '收集中 · 2 条',
    zero: '收集中 · 0 条',
    one: '撤回后 · 1 条',
    paused: '提前停收 · 2 条',
    open: '到点开盒 · 2 条',
    missing: '旧版未提供统计',
    fail: '统计读取失败',
    lost: '心愿不可见',
  },
  summer: { normal: '任务 2 · 评论 4', withdrawn: '首条撤回 · 评论 3', hidden: '半匿名用户开启隐藏' },
  role: { reader: '其他同学', owner: '愿主', guest: '游客', shared: '分享只读', manage: '仅允许愿主管理' },
  ident: {
    normal: '正常',
    long: '长称呼',
    error: '匿名署名读取失败',
    pending: '昵称待审 · 暂无生效名',
    renewing: '昵称待审 · 旧名有效',
    changed: '资料版本变化',
    unset: '未设置昵称',
    noTags: '无可用标签',
    hidden: '全局隐藏',
    locked: '编辑锁定',
    loading: '读取中',
    unknown: '上次提交待核实',
  },
}
function controls() {
  const scene = kv(sample, route) ? 'detail' : route
  const detail = scene === 'detail',
    k = view()
  const who = select('role', '查看身份', options.role)
  const winter = select('winter', '冬日企划', options.winter),
    summer = select('summer', '夏日企划', options.summer)
  const fav = select('favorite', '收藏操作', { normal: '正常响应', uncertain: '首次响应丢失' })
  let inputs = '',
    guide = '',
    links = []
  if (festivalScenes.includes(route)) {
    ;({ inputs, guide, links } = festival.setup())
  } else if (detail) {
    inputs = (k === 'winter' ? winter : k === 'summer' ? summer : '') + who + fav
    guide =
      k === 'winter'
        ? '投递后先看本人回执，公开数字保持不变。切换到「到点开盒」，再查看任务、回复和完成反馈。'
        : k === 'summer'
          ? '撤回第一条任务后，这一楼只保留公开回复。再切换到全局隐藏，核对半匿名称呼。'
          : '试试更多操作、收藏和分享。切换到「首次响应丢失」，收藏会变成「核实收藏」。'
    links = [
      [k === 'winter' ? 'summer' : 'winter', k === 'winter' ? '对照已开盒心愿' : '对照收集中心愿'],
      ['pond', '按类别查找心愿'],
    ]
  } else if (route === 'pond') {
    inputs =
      select('category', '类别服务', { normal: '正常', error: '类别读取失败', expired: '已选类别失效' }) +
      winter
    guide = '选择「全部分类」下的「期末挑战」，可跨期换批。再选「五山」或搜索「图书馆」，试试组合条件。'
    links = [
      ['event', '模拟旧单期链接'],
      ['home', '从首页查看进度'],
    ]
  } else if (route === 'mine') {
    inputs = winter + summer
    guide = '在「我发起的」点记录进入管理详情。切到「我投过的」，封存期间定位到回执，开盒后定位到任务。'
    links = [['profile', '从个人中心找草稿']]
  } else {
    const choices = { ...options.ident }
    if (route === 'profile') {
      inputs = select('ident', '资料状态', {
        normal: '首次登录',
        long: '长昵称',
        locked: '受限账号',
        error: '读取失败',
      })
      guide = '普通昵称的 8 位数字保留前导零。试着编辑资料，再对照公开署名和固定匿名署名。'
      links = [
        ['wish', '查看发帖署名'],
        ['settings', '查看评论身份'],
      ]
    } else {
      if (['wish', 'taskWish'].includes(route)) {
        choices.error = '资料昵称读取失败'
        choices.loading = '资料读取中'
      }
      if (['wish', 'taskWish'].includes(route))
        for (const t of ['pending', 'renewing', 'unset', 'noTags']) delete choices[t]
      if (['task', 'settings', 'whisper', 'reply'].includes(route)) delete choices.locked
      if (!['task', 'reply', 'comment'].includes(route)) delete choices.changed
      inputs = select('ident', '署名状态', choices)
      guide =
        route === 'task'
          ? '确认署名和任务后投递。成功回执会收起内容，只保留进度，任务数等审核通过后更新。'
          : '尝试切换身份、长称呼或资料异常。配置中途退出，原本选中的身份应保持不变。'
      links = [
        ['profile', '查看普通资料'],
        [route === 'task' ? 'winter' : 'task', route === 'task' ? '回到封存详情' : '对照任务署名'],
      ]
    }
  }
  $('rail').innerHTML = groups
    .map(
      ([title, ...rows]) =>
        `<h2>${title}</h2>` +
        rows
          .map(
            ([key, g, label]) =>
              `<a href="#${key}" ${key === (routes.some((x) => x[0] === route) ? route : 'pond') ? 'aria-current="page"' : ''}>${icon(g)}${label}</a>`,
          )
          .join(''),
    )
    .join('')
  $('setup').innerHTML =
    `<div class="setbox"><h2>${icon('tune')}预览条件${btn('reset', icon('reset') + '重置', 'reset')}</h2>${inputs}
 ${festival.sim()}<label class="dimensions">屏幕与字号</label><div class="sizebar">${['390', '320', '大字'].map((x) => btn('size:' + x, x === '大字' ? x : x + ' px', '', pressed(x === '大字' ? fontLarge : selection === x))).join('')}</div></div>
 <div class="guide"><h3>试一试</h3><p>${guide}</p><div class="shortcuts">${links.map(([id, label]) => `<a href="#${id}">${label}${icon('next')}</a>`).join('')}</div></div>`
}

function byline(k) {
  if (['newyear', 'peer'].includes(k))
    return `<div class="row">${sample[k].semi ? '' : '<img class="who" src="assets/' + sample[k].avatar + '.png" alt="">'}<div class="author"><b>${esc(sample[k].author)}</b><div class="sub">12 月 27 日 · 五山</div></div><span class="ny-label">新年限定</span></div>`
  const w = sample[k]
  return `<div class="row"><img class="who" src="assets/${w.avatar}.png" alt=""><div class="author"><div class="strong">${w.author}</div><div class="sub">${w.date} · ${w.event || w.campus}</div></div><span class="tag ${w.event ? (open(k) ? 'open' : '') : 'regular'}">${w.event ? icon(open(k) ? 'opened' : 'box') + '任务盒' : w.type}</span></div>`
}
function metric(k) {
  if (missing(k))
    return state.winter === 'fail' ? btn('retry', icon('reset') + ' 重试统计', 'stat em') : '任务数暂不可用'
  return `投递任务 ${total(k)}`
}
function stats(k, summary = true) {
  const w = sample[k],
    liked = !!state.liked[k]
  return `<div class="statline">${btn('like:' + k, icon('heart') + (w.likes + Number(liked)), `stat ${liked ? 'active' : ''}`, pressed(liked) + ' aria-label="支持"')}
 ${!w.event || open(k) ? btn('comments:' + k, icon('chat') + '评论 ' + commentCount(k), 'stat') : ''}
 <span class="stat">${icon('eye')}${w.views}</span>
 ${summary && w.event ? `<span class="stat em end">${metric(k)}</span>` : ''}</div>`
}
function card(k) {
  const w = sample[k]
  const ny = ['newyear', 'peer'].includes(k)
  const box = w.event && !ny
  const hint = box
    ? missing(k)
      ? metric(k)
      : metric(k) +
        (open(k) ? (total(k) ? ' · 已完成 1 / ' + total(k) : ' · 暂无任务') : ' · ' + w.at + ' 开盒')
    : ''
  return `<article class="surface preview"><button class="previewlink" data-cmd="${k === 'peer' ? 'ny:peer' : 'go:' + k}">${byline(k)}<div class="title">${esc(w.title)}</div><div class="copy">${esc(w.body)}</div>
  ${ny ? festival.summary(true, k) : '<div class="meta">' + icon('pin') + w.campus + ' · ' + (box ? w.cat + ' · ' + stage(k) : '请帮忙 · 一句真诚感谢') + '</div>'}
  ${hint ? '<div class="ny-progress">' + hint + '</div>' : ''}</button>
  ${stats(k, false)}${k === 'winter' && !open(k) && state.winter !== 'paused' ? btn('go:task', '投个任务 ' + icon('next'), 'textlink') : ''}</article>`
}
const campuses = ['', '五山', '大学城', '国际校区', '不限']
const normalCats = ['求助', '组队', '物品', '脱单', '技能交换', '其他']
const empty = (label, action, text) =>
  `<div class="empty">${imageBox(true)}${label}${action ? btn(action, text) : ''}</div>`
function pond() {
  const active = state.cat.startsWith('box/')
  const stale = active && state.category === 'expired'
  const rows = Object.keys(sample).filter((k) => {
    const w = sample[k]
    return (
      available(k) &&
      (!state.single || k === 'winter') &&
      (k !== 'newyear' ||
        !['pending', 'off', 'draft', 'ready', 'rejected', 'none', 'passed'].includes(state.home)) &&
      (!state.cat || (active ? w.cat === state.cat.slice(4) : w.type === state.cat)) &&
      (!state.campus || state.campus === w.campus) &&
      [w.title, w.body].some((t) => t.includes(state.keyword))
    )
  })
  if (state.sort === '最热') rows.sort((a, b) => sample[b].views - sample[a].views)
  const limit = 2
  if ((state.batch - 1) * limit >= rows.length) state.batch = 1
  if (state.sort === '最新' && rows.includes('ordinary') && rows.length > 1 && !active && !state.single) {
    rows.splice(rows.indexOf('ordinary'), 1)
    rows.splice(1, 0, 'ordinary')
  }
  const shown = rows.slice((state.batch - 1) * limit, state.batch * limit)
  return `<form class="search" id="search">${icon('search')}<input type="search" aria-label="搜索标题或正文" placeholder="搜索标题或正文" value="${esc(state.keyword)}" maxlength="80">
 ${state.keyword ? btn('clear', icon('close'), 'clear', 'aria-label="清空关键词"') : ''}<button>搜索</button></form>
 <div class="ny-tabs">${btn('choose:', '全部', '', pressed(!state.cat && !state.single))}${btn('choose:box/新年限定', '新年限定', '', pressed(state.cat === 'box/新年限定'))}${state.single ? btn('choose:', '仅冬日企划 ×', '', pressed(true)) : ''}</div>
 <div class="filterbar">${btn('cats', (active ? '任务盒 · ' + esc(state.cat.slice(4)) : state.cat || '全部分类') + ' ' + icon('down'), 'current')}
 <div class="row"><select aria-label="校区" data-set="campus">${optionList(Object.fromEntries(campuses.map((s) => [s, s || '全部校区'])), state.campus)}</select>
 <select aria-label="排序" data-set="sort">${optionList({ 最新: '最新', 最热: '最热' }, state.sort)}</select></div></div>
 ${
   stale
     ? empty('所选类别已失效，请重选或清空。', 'cats', '重新选择') + btn('choose:', '清空分类', 'mainbtn')
     : shown.length
       ? shown.map((k) => card(k)).join('') +
         (rows.length > limit
           ? primary(
               state.batch * limit < rows.length ? 'moreRows' : 'firstRows',
               state.batch * limit < rows.length ? '换一批 ' + icon('reset') : '从头查看 ' + icon('reset'),
             )
           : '<div class="foot">已经到底了</div>')
       : empty('暂时没有符合条件的心愿', 'cats', '换个分类')
 }`
}
function categorySheet() {
  const list = () => [
    ...new Set(
      Object.keys(sample)
        .filter(available)
        .map((k) => sample[k].cat)
        .filter((t) => t && !(state.category === 'expired' && t === '期末挑战')),
    ),
  ]
  const fill = (q) => {
    const matches = list().filter((t) => t.includes(q.trim()))
    $('matches').innerHTML =
      state.category === 'error'
        ? `<p>类别加载失败，请重试。</p>` + btn('retryCats', '重新读取', 'm-btn')
        : matches
            .map((t) =>
              btn(
                'choose:box/' + t,
                icon('box') + t + (state.cat === 'box/' + t ? icon('check') : ''),
                'option',
                pressed(state.cat === 'box/' + t),
              ),
            )
            .join('') || '<p>没有找到这个类别</p>'
  }
  sheet(
    '选择分类',
    btn('choose:', '全部' + (!state.cat ? icon('check') : ''), 'all', pressed(!state.cat)) +
      `<div class="group">普通心愿</div><div class="chips">${normalCats.map((t) => btn('choose:' + t, t, 'chip', pressed(state.cat === t))).join('')}</div>
 <div class="group">任务盒类别 · 包含往期</div><label class="find">${icon('search')}<input aria-label="查找活动类别" placeholder="查找活动类别" id="categoryQuery"></label><div id="matches"></div>`,
  )
  fill('')
  $('categoryQuery').oninput = (e) => fill(e.target.value)
}
function toolbar(k) {
  if (state.role === 'shared') return `<div class="noticebar">只读分享 · 前往小程序后可继续操作</div>`
  const f = state.favs[k]
  return `<div class="actions" aria-label="心愿操作">${btn('more', icon('more') + '更多操作', 'act')}
 ${btn('fav', icon(f === 'pending' ? 'reset' : 'star') + (f === 'pending' ? '核实收藏' : f ? '已收藏' : '收藏'), 'act ' + (f === 'pending' ? 'verify' : f ? 'save' : ''), pressed(f === true))}
 ${btn('share', icon('send') + '分享心愿', 'act share')}</div>`
}
function receipt() {
  if (!['reader'].includes(state.role)) return ''
  if (festival.personal.winter.length) return festival.mine('winter')
  const count = state.sent || Number(state.focus === 'receipt')
  if (!count) return ''
  return (
    `<div class="section-title" id="section-receipt"><h2>我的投递</h2></div>` +
    Array.from(
      { length: count },
      (_, i) =>
        `<div class="surface ${state.focus === 'receipt' && count - i === state.ordinal ? 'target' : ''}"><div class="line"><span>第 ${count - i} 次投递</span><span class="tag">已提交</span></div><div class="sub">开盒前，任务内容保持封存。</div></div>`,
    ).join('')
  )
}
function boxDetail(k) {
  const w = sample[k],
    isOwner = state.role === 'owner',
    canSubmit = !isOwner && !open(k) && state.winter !== 'paused' && state.role !== 'shared'
  const block = `<section class="boxcard">${imageBox(open(k))}<div class="stage">
 <div class="eyebrow">${icon(open(k) ? 'opened' : 'lock')}${stage(k)} · ${w.cat}</div>
 <div class="count">${missing(k) ? metric(k) : `投递任务 <b>${total(k)}</b> 条`}</div>
 <div class="sub">${open(k) ? (total(k) ? `已完成 1 / ${total(k)} 条` : '暂无可完成的任务') : w.at + ' 开盒'}</div></div>
 ${canSubmit ? (festival.free('winter') ? primary('submitTask', icon('send') + '投个任务') : '<div class="statusmsg">本盒已投满 2 张</div>') : !open(k) ? `<div class="statusmsg">${state.winter === 'paused' ? '本期已停止收集，仍将按时开盒。' : isOwner ? '等待开盒后，就能逐条查看任务。' : '任务内容将在开盒时公开。'}</div>` : ''}</section>`
  if (!open(k))
    return (
      block +
      `<div class="tip">${icon('alert')}只统计审核通过且未撤回、未下架的任务。</div>` +
      receipt() +
      (total(k)
        ? '<section class="surface"><b>封存任务卡</b>' +
          (state.winter === 'normal'
            ? festival.winterPublic()
            : '<p class="sub">另有 ' + total(k) + ' 张按原规则封存</p>') +
          '</section>'
        : '')
    )
  if (!total(k)) return block
  const removed = k === 'summer' && state.summer === 'withdrawn'
  const anon = k === 'summer' ? (state.summer === 'hidden' || state.hidden ? '小鲤鱼' : name) : '南风同学'
  const a = k === 'summer' ? '写一张鼓励卡，夹进复习笔记里。' : '进图书馆前，写下最想完成的一件事。'
  const b = k === 'summer' ? '走出图书馆，拍一张今天的晚霞。' : '完成自习后，在校园散步十分钟。'
  const allow = state.role !== 'shared'
  return (
    block +
    festival.mine('winter') +
    festival
      .winterCards()
      .map(
        (c) =>
          '<section class="surface"><b>' +
          esc(c.name) +
          ' · ' +
          esc(c.kind) +
          '</b><p>' +
          esc(c.text) +
          '</p></section>',
      )
      .join('') +
    (!state.sent && state.focus === 'receipt' && (k === 'summer' || state.sent)
      ? `<div class="surface target" id="section-receipt">${k === 'summer' ? '该条任务已撤回' : '第 ' + state.ordinal + ' 次投递 · 已提交，等待审核'}</div>`
      : '') +
    `<div class="section-title"><h2>开盒任务</h2><span class="sub">按公开时间排列</span></div>
 <article class="surface task ${state.focus === 'location' && !removed ? 'target' : ''}" id="section-location">
 ${removed ? '<p class="meta">这条任务已撤回</p>' : `<div class="row"><span class="badge">1</span><span class="strong">${anon}</span><span class="stamp">学习</span></div><h3>${a}</h3>`}
 <div class="response"><b>${k === 'summer' ? anon : '梧桐'}</b>　这个主意好，我也去写一张！</div>
 ${!removed && allow ? btn('respond', '回复任务') + (isOwner ? btn('finish', '提交完成反馈', 'm-btn') : '') : ''}</article>
 <article class="surface task"><div class="row"><span class="badge">2</span><span class="strong">小鲤鱼aB1234</span><span class="tag end">已完成</span></div>
 <h3>${b}</h3><div class="response"><b>愿主反馈</b><p>${k === 'summer' ? '今天的天空很美，分享给大家。' : '吹吹晚风，状态好多了。'}</p>${k === 'summer' ? btn('picture', '<img class="pic" alt="校园晚霞" src="assets/evening.svg">', '') : ''}</div></article>`
  )
}
function detail(k) {
  if (state.role === 'manage')
    return (
      '<div class="surface"><p class="copy">当前没有可展示的正文。</p>' +
      btn('more', icon('more') + '管理心愿', 'act') +
      '</div>'
    )
  if (!available(k)) return empty('这条心愿已不可查看', 'go:pond', '返回心愿池')
  const w = sample[k],
    isOwner = state.role === 'owner',
    canAct = state.role !== 'shared'
  return `<article class="surface">${byline(k)}<h1 class="title">${w.title}</h1><p class="copy">${w.body}</p>
 <div class="meta">${icon('pin')} ${w.campus}　·　${w.event ? '永久有效' : '有效期 30 天'}</div>
 ${stats(k, false)}
 ${!w.event && canAct ? primary('application', isOwner ? '查看应愿申请' : '我来应愿') : ''}${toolbar(k)}</article>
 ${w.event ? boxDetail(k) : ''}
 ${
   !w.event || open(k)
     ? `<section id="section-comments"><div class="section-title"><h2>普通讨论</h2>${canAct ? btn('compose', icon('edit') + ' 写评论') : ''}</div>
 ${k === 'summer' ? '<div class="surface task"><span class="tag">作者补充</span><p>谢谢大家，我会把完成的任务记录下来。</p></div>' : ''}
 ${commentCount(k) ? `<div class="surface task"><div class="row"><img class="who small" src="assets/entry-buddy.png" alt=""><b>如期而至</b></div><p>${w.event ? '慢慢来，你已经做得很好啦。' : '周三晚上可以吗？'}</p></div>` : '<div class="foot">暂时没有普通讨论</div>'}</section>`
     : ''
 }`
}

function mine() {
  const own = state.tab === 'owner',
    list = own
      ? ['winter', 'summer', 'spring']
      : Array.from({ length: state.sent || 1 }, () => 'winter').concat(['summer'])
  if (!own) {
    for (const k of ['peer', 'newyear']) list.unshift(...festival.personal[k].map(() => k))
  } else if (own && ['live', 'blank', 'opened'].includes(state.home)) list.unshift('newyear')
  const terms = {
    ...Object.fromEntries([...new Set(list)].map((k) => [k === 'peer' ? 'newyear' : k, sample[k].event])),
  }
  const filtered = list
    .map((k, i) => ({ k, i: own ? i : k === 'summer' ? 1 : list.slice(0, i).filter((x) => x === k).length }))
    .filter(({ k }) => !state.term || state.term === (k === 'peer' ? 'newyear' : k))
  const rows = filtered.slice((state.mPage - 1) * 2, state.mPage * 2)
  return `<div class="tabs">${btn('tab:owner', '我发起的', '', pressed(own))}${btn('tab:sender', '我投过的', '', pressed(!own))}</div>
 <div class="filterbar"><select aria-label="筛选期次" data-set="term">${optionList({ '': '全部期次', ...terms }, state.term)}</select>${state.term ? btn('filter:', '清除筛选 ' + icon('close')) : ''}</div>
 ${rows
   .map(({ k, i }) => {
     const w = sample[k],
       revealed = open(k) && (k === 'summer' ? state.summer !== 'withdrawn' : state.sent === 0)
     if (['peer', 'newyear'].includes(k))
       return `<article class="surface">${btn('filter:newyear', '我的 2027 任务盒 ' + icon('next'))}${btn(own ? 'owner:newyear' : 'receipt:' + k + ':' + i, '<span><b>' + esc(w.title) + '</b><span class="sub">' + (own ? festival.progress() : '第 ' + (i + 1) + ' 次投递 · ' + { ok: '已提交', wait: '已提交', back: '已撤回', no: '未通过', removed: '已下架' }[festival.personal[k][i].status]) + '</span></span>' + icon('next'), 'history-row')}</article>`
     if (!available(k)) return '<div class="surface">心愿暂不可查看</div>'
     return `<article class="surface">${btn('filter:' + k, `${w.event} · ${stage(k)} ${icon('next')}`)}
  ${btn(
    (own ? 'owner:' : revealed ? 'locate:' : 'receipt:') + k + ':' + i,
    `<span><strong>${w.title}</strong>
  <span class="sub">${w.at} 开盒</span>
  <span class="row">${own ? '已发布' : revealed ? '已公开' : k === 'summer' ? '已撤回' : `第 ${(state.sent || 1) - i} 次投递 · 已提交`}</span>${revealed && !own ? `<span class="sub">${k === 'summer' ? '写一张鼓励卡，夹进复习笔记里。' : '进图书馆前，写下最想完成的一件事。'}</span>` : ''}</span>${icon('next')}`,
    'history-row',
  )}
  ${own ? `<div class="stat em">${metric(k)}${open(k) && total(k) ? ' · 已完成 1 / ' + total(k) : ''}</div>` : ''}</article>`
   })
   .join('')}
 ${filtered.length > 2 ? `<div class="line">${btn('prev', '上一页', 'm-btn', state.mPage === 1 ? 'disabled' : '')}<span>${state.mPage} / ${Math.ceil(filtered.length / 2)}</span>${btn('next', '下一页', 'm-btn', state.mPage * 2 >= filtered.length ? 'disabled' : '')}</div>` : ''}`
}
let trigger
function closeSheet() {
  overlay.hidden = true
  overlay.innerHTML = ''
  page.inert = false
  if (trigger?.isConnected) trigger.focus({ preventScroll: true })
}
function sheet(title, body) {
  if (overlay.hidden) trigger = document.activeElement
  overlay.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="sheet-top"><h2 id="sheet-title">${title}</h2>${btn('close', icon('close'), 'roundbtn', 'aria-label="关闭"')}</div>${body}</section>`
  page.inert = true
  overlay.hidden = false
  overlay.querySelector('button').focus({ preventScroll: true })
}
function promptLogin() {
  if (state.role === 'shared') {
    notify('请先在微信中前往小程序')
    return true
  }
  if (state.role !== 'guest') return false
  sheet('登录后继续', `<p>登录后返回当前心愿，已浏览的位置会保留。</p>` + primary('login', '模拟登录'))
  return true
}
function menu(title, opts) {
  sheet(
    title,
    opts.map(([cmd, label, symbol]) => btn(cmd, icon(symbol) + label + icon('next'), 'option')).join(''),
  )
}
function confirmExample(title, body = '') {
  sheet(
    title,
    `<p>${body || sample[view()].title}</p><p class="help">此处演示原功能入口，不会发起真实操作。</p>` +
      primary('close', '返回心愿'),
  )
}
function redraw(keep = true) {
  const y = page.scrollTop
  render()
  page.scrollTop = keep ? y : 0
}
function changeFilter() {
  state.batch = 1
  redraw(false)
}
function handle(cmd) {
  const [a, b, c] = cmd.split(':')
  const k = view(),
    own = ['owner', 'manage'].includes(state.role)
  if (a === 'ny') return festival.action(b, c)
  if (route === 'newyear' && a === 'share') return festival.action('share')
  if (route === 'newyear' && a === 'more' && own)
    return menu('管理心愿', [
      ['ny:rules', '活动规则', 'book'],
      ['ny:retire', '撤回任务盒', 'reply'],
    ])
  switch (a) {
    case 'reset':
      location.reload()
      break
    case 'size':
      if (b === '大字') fontLarge = !fontLarge
      else selection = b
      document.querySelector('.phone').classList.toggle('large', fontLarge)
      document.querySelector('.phone').classList.toggle('narrow', selection === '320')
      controls()
      break
    case 'close':
      closeSheet()
      break
    case 'login':
      state.role = 'reader'
      redraw()
      notify('已登录，请继续操作')
      break
    case 'go':
      if (b === 'newyear' && state.focus === 'plaza' && ['live', 'blank', 'opened'].includes(state.home))
        return navigate('newyear', 'owner')
      if (b === 'newyear') state.peer = false
      navigate(b)
      break
    case 'retry':
      state.winter = 'normal'
      redraw()
      break
    case 'moreRows':
      state.batch++
      redraw(false)
      break
    case 'firstRows':
      changeFilter()
      break
    case 'clear':
      state.keyword = ''
      changeFilter()
      break
    case 'cats':
      categorySheet()
      break
    case 'retryCats':
      state.category = 'normal'
      controls()
      categorySheet()
      break
    case 'choose':
      state.single = false
      state.cat = b
      if (state.category === 'expired') state.category = 'normal'
      changeFilter()
      break
    case 'like':
      if (promptLogin()) return
      state.liked[b] = !state.liked[b]
      redraw()
      break
    case 'comments':
      if (['peer', 'newyear'].includes(b) && route !== 'newyear') {
        state.peer = b === 'peer'
        return navigate('newyear', 'comments')
      }
      if (route === 'newyear') return jump('comments')
      if (b === route) jump('comments')
      else navigate(b, 'comments')
      break
    case 'application':
      if (!promptLogin()) confirmExample(own ? '查看应愿申请' : '我来应愿')
      break
    case 'submitTask':
      if (!promptLogin()) navigate('task')
      break
    case 'compose':
      if (!promptLogin()) navigate('comment')
      break
    case 'respond':
      if (!promptLogin()) {
        if (own) confirmExample('以愿主身份回复', '本次回复沿用心愿署名。')
        else navigate('reply')
      }
      break
    case 'finish':
      confirmExample('提交完成反馈', '以愿主身份提交，审核通过后再更新完成状态。')
      break
    case 'tab':
      state.tab = b
      state.term = ''
      state.mPage = 1
      redraw(false)
      break
    case 'filter':
      state.term = b
      state.mPage = 1
      redraw(false)
      break
    case 'prev':
      state.mPage--
      redraw(false)
      break
    case 'next':
      state.mPage++
      redraw(false)
      break
    case 'owner':
      navigate(b, 'owner')
      break
    case 'receipt':
      if (['newyear', 'peer'].includes(b)) {
        state.peer = b === 'peer'
        return navigate('newyear', 'receipt')
      }
      state.ordinal = (state.sent || 1) - Number(c)
      navigate(b, 'receipt')
      break
    case 'locate':
      navigate(b, 'location')
      break
    case 'fav': {
      if (promptLogin()) return
      const last = state.favs[k]
      const verify = last === 'pending'
      if (state.favorite === 'uncertain' && !verify) {
        state.pending = state.pending || {}
        state.pending[k] = !last
        state.favs[k] = 'pending'
      } else state.favs[k] = verify ? state.pending[k] : !last
      redraw()
      notify(
        state.favs[k] === 'pending' ? '结果未知，请核实原收藏操作' : state.favs[k] ? '已收藏' : '已取消收藏',
      )
      break
    }
    case 'more':
      menu(
        own ? '管理心愿' : '更多操作',
        own
          ? [
              ['example:管理心愿', '管理心愿', 'edit'],
              ['example:撤回心愿', '撤回心愿', 'reply'],
            ]
          : [
              ['example:不看此内容', '不看此内容', 'eye'],
              ['example:举报', '举报', 'alert'],
              ['example:屏蔽此用户', '屏蔽此用户', 'user'],
            ],
      )
      break
    case 'share':
      if (!promptLogin())
        menu('分享心愿', [
          ['example:转发给朋友', '转发给朋友', 'send'],
          ['example:生成分享卡片', '生成分享卡片', 'grid'],
        ])
      break
    case 'example':
      if (!promptLogin()) confirmExample(b)
      break
    case 'picture':
      sheet('完成反馈', `<img width="100%" src="assets/evening.svg" alt="校园晚霞">`)
      break
  }
}
function identitySubmit(data) {
  if (data.scene === 'profile' || data.scene === 'settings') {
    state.hidden = window.identityUI.visibleName() === '小鲤鱼'
    notify('已保存')
    return
  }
  if (data.scene === 'task') {
    state.sent += 1
    if (stack.at(-1)?.route === 'winter') back()
    else writeRoute('winter')
    state.role = 'reader'
    state.ordinal = state.sent
    state.focus = 'receipt'
    redraw(false)
    jump('receipt')
    notify('已提交，任务数只统计审核通过的任务')
    return
  }
  sheet('已提交', `<p>模拟提交已受理。通过审核后才会公开。</p>` + primary('close', '知道了'))
}
function render() {
  closeSheet()
  $('notice').hidden = true
  controls()
  const match = routes.find((a) => a[0] === route)
  $('title').textContent = route === 'pond' ? '心愿池' : match?.[3] || match?.[2] || '心愿详情'
  $('back').innerHTML = route === 'pond' && !stack.length ? icon('user') : icon('back')
  $('back').setAttribute('aria-label', route === 'pond' && !stack.length ? '个人资料' : '返回')
  if (['start', 'hang'].includes(route)) festival.mount()
  else if (festivalScenes.includes(route))
    page.innerHTML =
      '<div class="mini ny">' + (route === 'home' ? festival.home() : festival.detail()) + '</div>'
  else if (isIdentity()) {
    const target = sample[stack.at(-1)?.route]
    page.innerHTML = '<div id="identity"></div>'
    window.identityUI.mount($('identity'), route, {
      onBack: back,
      onSubmit: identitySubmit,
      remaining: festival.free('winter'),
      onSeal: (d) => festival.accept('winter', d),
      targetTitle: target?.title,
      eventName: target?.event,
      taskBody: target === sample.winter ? '进图书馆前，写下最想完成的一件事。' : undefined,
      onNavigate: (s) =>
        s === 'myWishes'
          ? sheet(
              '我的心愿',
              '<p>草稿箱 · 1 条</p><p>待发布 · 0 条</p>' + primary('go:wish', '继续编辑普通心愿'),
            )
          : navigate(s),
    })
    if (state.ident !== 'normal') window.identityUI.setState(state.ident)
  } else {
    page.innerHTML = `<div class="mini">${route === 'mine' ? mine() : route === 'pond' ? pond() : detail(view())}</div>`
  }
  festival.tick()
}
$('signals').innerHTML =
  `<svg viewBox="0 0 63 14" aria-hidden="true"><path stroke="currentColor" stroke-width="3.5" d="M2 13V9m5 4V7m5 6V4m5 9V1"/><path d="M23 5Q31-1 39 5M26 8Q31 4 36 8M29 11Q31 9 33 11" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="43" y="2" width="18" height="10" rx="2" fill="none" stroke="currentColor"/><rect x="45" y="4" width="14" height="6" rx="1"/><path d="M63 6v3" stroke="currentColor"/></svg>`
$('back').onclick = () => (route === 'pond' && !stack.length ? navigate('profile') : back())
$('toggle').onclick = () => {
  const raised = document.body.classList.toggle('customize')
  $('toggle').setAttribute('aria-expanded', String(raised))
  $('toggle').textContent = raised ? '返回预览' : '切换场景'
  window.scrollTo(0, 0)
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (link && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    jumpRoute(link.hash.slice(1))
    $('toggle').textContent = '切换场景'
    window.scrollTo(0, 0)
    return
  }
  if (e.target === overlay) {
    closeSheet()
    return
  }
  const t = e.target.closest('[data-cmd]')
  if (t) handle(t.dataset.cmd)
})
document.addEventListener('change', (e) => {
  const key = e.target.dataset.set
  if (!key) return
  state[key] = e.target.value
  if (key === 'ident') {
    window.identityUI.setState(state.ident)
    return
  }
  if (key === 'category' && state.category === 'expired') state.cat = 'box/期末挑战'
  if (key === 'term') state.mPage = 1
  if (['campus', 'sort'].includes(key)) return changeFilter()
  if (key === 'category') state.batch = 1
  if (key === 'role') {
    state.focus = ''
    state.favs = {}
    state.liked = {}
  }
  if (key === 'favorite') state.favs = {}
  if (['phase', 'role', 'home'].includes(key)) festival.change(key, e.target.value)
  if (key === 'winter' && state.winter === 'open' && !state.sent && state.focus === 'receipt')
    state.focus = 'location'
  redraw(false)
  if (key === 'category' && state.category === 'error') categorySheet()
})
document.addEventListener('submit', (e) => {
  if (e.target.id !== 'search') return
  e.preventDefault()
  state.keyword = e.target.querySelector('input').value.trim()
  changeFilter()
})
document.addEventListener('keydown', (e) => {
  if (overlay.hidden) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeSheet()
    return
  }
  if (e.key !== 'Tab') return
  const tabbable = overlay.querySelectorAll('input,button:not(:disabled),select')
  const first = tabbable[0],
    last = tabbable[tabbable.length - 1]
  if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
    e.preventDefault()
    ;(e.shiftKey ? last : first).focus()
  }
})
window.addEventListener('hashchange', () => jumpRoute(identifier()))
jumpRoute(identifier())
