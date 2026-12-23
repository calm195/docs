'use strict'
const B = window.Box,
  db = B.db
const $ = (sel) => document.querySelector(sel)
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const paths = {
  home: 'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',
  box: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C0 8 7-3 12 8c5-11 12 0 0 0Z',
  square: 'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
  back: 'm15 5-7 7 7 7',
  next: 'm9 6 6 6-6 6',
  check: 'm4 12 5 5L20 6',
  plus: 'M4 12h16M12 4v16',
  close: 'M6 6l12 12M6 18 18 6',
  heart: 'M12 21C9 18 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-7 10-10 13Z',
  user: 'M5 21a7 7 0 0 1 14 0M12 12A4.5 4.5 0 1 0 12 3a4.5 4.5 0 0 0 0 9',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  note: 'M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h3',
  send: 'M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3',
  edit: 'M4 16 16 4l4 4L8 20l-5 1ZM13 7l4 4',
  chat: 'M21 11.5c0 4.5-4.1 8-9 8-1.2 0-2.3-.2-3.4-.6L3 21l1.6-5.2A7.4 7.4 0 0 1 3 11.5c0-4.6 4-8 9-8s9 3.4 9 8Z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  settings:
    'M3 7h7m5 0h6M3 17h12m5 0h1M10 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M15 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  refresh: 'M3 11a9 9 0 1 1 2 7M3 5v6h6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  pin: 'M19 10q0 4-7 11-7-7-7-11a7 7 0 1 1 14 0M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
}
const ico = (name, size = 18) =>
  `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`
const btn = (act, text, css = '', extra = '') =>
  `<button type="button" data-a="${esc(act)}" class="${css}" ${extra}>${text}</button>`
const imgRoot = '../prototypes-v2/assets/illustrations/'
const ava = (who) =>
  `<img class="avatar" alt="" src="../comment-experience-2026-12-15/avatars/${{ lin: 'me', zhou: 'sky', yu: 'peach', lu: 'leaf' }[who] || 'leaf'}.svg">`
const pill = (text, css = '') => `<span class="pill ${css}">${esc(text)}</span>`
const fmt = (v, year = false) =>
  v
    .slice(year ? 0 : 5)
    .replaceAll('-', '.')
    .replace('T', ' ')
const title = (t, r = '') => `<div class="between block-title"><h2>${esc(t)}</h2>${r}</div>`
const empty = (t) => `<div class="card sealed muted">${esc(t)}</div>`
const get = (rows, id) => rows.find((x) => x.id === id)
const wish = (id) => get(db.wishes, id)
const period = (id) => get(db.events, id)
const task = (id) => get(db.tasks, id)
const approved = (x) => x?.status === 'approved'
const collecting = (e) => B.phase(e) === 'collecting'
const opened = (e) => B.revealed(e)
const phases = {
  open: '已开盒',
  closed: '已开盒',
  collecting: '收集中',
  paused: '已停止收集',
  draft: '未开启',
  scheduled: '未开始',
}
const states = {
  pending: '待审核',
  ready: '已审待发布',
  approved: '已公开',
  withdrawn: '已撤回',
  rejected: '未通过',
  removed: '已下架',
}
const routes = {
  home: ['首页', 'home'],
  list: ['活动列表', 'box'],
  square: ['心愿池', 'heart'],
  detail: ['心愿详情', 'note'],
  compose: ['发起任务盒', 'edit'],
  profile: ['我的', 'user'],
  mine: ['我的任务盒', 'box'],
  history: ['我的评论', 'chat'],
}
const nowEvent = () =>
  db.events.find(collecting) || db.events.find((x) => B.phase(x) === 'open') || period('winter')
const userKey = 'task-box.actor.v1'
function unknownFor(actor) {
  try {
    const record = sessionStorage.getItem('task-box.unknown.' + actor)
    if (task(record)?.author === actor) return record
  } catch {}
  return ''
}
function rememberUnknown(ref) {
  unknown = ref
  try {
    sessionStorage.setItem('task-box.unknown.' + user, ref)
  } catch {}
}
let user = 'zhou',
  route = 'list',
  arg = '',
  mineTab = 'sent',
  filter = 'all',
  campus = '全部校区',
  focusTask = '',
  toastTimer,
  dialogReturn,
  confirmFn = null,
  reviewMode = 'admin',
  unknown = '',
  trail = []
try {
  user = sessionStorage.getItem(userKey) || user
} catch {}
unknown = unknownFor(user)
const me = () => B.people[user]
const viewEvent = () =>
  route === 'detail'
    ? period(wish(arg)?.event)
    : ['list', 'compose'].includes(route)
      ? period(arg)
      : nowEvent()
function toast(message) {
  clearTimeout(toastTimer)
  $('#toast').innerHTML = esc(message) + btn('quiet', ico('close', 15), '', 'aria-label="关闭提示"')
  $('#toast').hidden = false
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 3000)
}
function closeSheet() {
  if ($('.shade').hidden) return
  $('.shade').hidden = true
  $('#sheet').replaceChildren()
  $('#page').inert = $('#actions').inert = $('.titlebar').inert = false
  dialogReturn?.focus({ preventScroll: true })
}
function sheet(label, body) {
  if ($('.shade').hidden) dialogReturn = document.activeElement
  $('.shade').hidden = false
  $('#page').inert = $('#actions').inert = $('.titlebar').inert = true
  $('#sheet').innerHTML =
    `<div class="between sheet-top"><h2 id="caption">${esc(label)}</h2>${btn('close', ico('close'), 'close', 'aria-label="关闭窗口"')}</div>${body}`
  $('#sheet').scrollTop = 0
  $('#sheet button').focus({ preventScroll: true })
}
function confirmAction(title, desc, button, fn) {
  confirmFn = fn
  sheet(
    title,
    `<p class="copy">${esc(desc)}</p><div class="buttons">${btn('close', '取消', 'secondary')}${btn('confirm', esc(button), 'primary')}</div>`,
  )
}
function go(page, id = '', replace = false) {
  closeSheet()
  if (!replace) trail.push([route, arg, $('#page').scrollTop])
  route = Object.hasOwn(routes, page) ? page : 'list'
  arg = id || (['list', 'compose'].includes(route) ? nowEvent().id : route === 'detail' ? 'weekend' : '')
  if (route === 'list') campus = '全部校区'
  if (route === 'mine') filter = 'all'
  history.replaceState(null, '', '#' + route + (arg ? '/' + encodeURIComponent(arg) : ''))
  render()
}
function back() {
  const [r, i, y] = trail.pop() || [route === 'home' ? 'list' : 'home', '', 0]
  go(r, i, true)
  $('#page').scrollTop = y
}
function navRows() {
  const link = (r, label, ref = '') =>
    btn(
      `go:${r}:${ref}`,
      ico(routes[r][1]) + `<span>${label || routes[r][0]}</span>` + (r === route ? ico('next', 16) : ''),
      'route' + (route === r ? ' chosen' : ''),
    )
  return `<div class="eyebrow">逛一逛</div>${link('home')}${link('list')}${link('square', '心愿广场')}<div class="eyebrow">参与活动</div>${link('detail', '查看与投递', 'weekend')}${link('compose')}${link('profile', '个人中心')}${link('mine')}${link('history')}`
}
function studio() {
  const e = viewEvent() || nowEvent()
  $('#menu').innerHTML = `<h2>任务盒</h2><p>小程序页面</p>${navRows()}`
  const persons = [
    ['zhou', '投递示例'],
    ['lin', '周末任务盒愿主'],
    ['guest', '仅浏览'],
  ]
    .map(([id, role]) =>
      btn(
        'person:' + id,
        ava(id) +
          `<span class="grow"><b>${B.people[id] || '游客'}</b><small>${role}</small></span>` +
          (user === id ? ico('check', 16) : ''),
        'person',
        `aria-pressed="${user === id}"`,
      ),
    )
    .join('')
  const fast = !opened(e) && e.locked
  $('#demo').innerHTML =
    `<div class="panel"><div class="panel-title"><h3>体验身份</h3>${btn('panel', ico('close'), 'compact', 'aria-label="关闭演示设置"')}</div>${persons}</div>
    <div class="panel"><div class="panel-title"><h3 class="slim">${esc(e.name)}</h3>${pill(phases[B.phase(e)])}</div>
    <div class="time">${fmt(db.now, true)}</div>
    <p>${fast ? fmt(e.reveal, true) + ' 统一开盒，提前关闭不改变开盒时间。' : '任务盒永久有效，愿主可以逐条反馈完成情况。'}</p>
    ${fast ? btn('advance:' + e.id, ico('clock', 16) + '模拟到达开盒时间', 'demo-btn') : btn('example', ico('box', 16) + '查看已开盒示例', 'demo-btn')}
    ${!opened(e) && e.locked ? btn('pause:' + e.id, e.enabled ? '模拟提前关闭' : '恢复收集', 'link') : ''}
    </div>
    <div class="panel"><h3>提交与审核</h3><select id="mode" aria-label="模拟提交结果">${[
      ['admin', '送交管理端审核'],
      ['approved', '模拟审核通过'],
      ['rejected', '模拟审核驳回'],
      ['unknown', '模拟投递回包丢失'],
    ]
      .map(([k, v]) => `<option value="${k}" ${k === reviewMode ? 'selected' : ''}>${v}</option>`)
      .join('')}</select>
    <a class="link" href="admin.html#reviews">去管理端审核 ${ico('arrow', 16)}</a></div>
    <div class="footnote">本地演示 · 请只使用虚构内容</div><div class="compact">${navRows()}</div>`
}

const publicWishes = () => db.wishes.filter(approved).sort((a, b) => b.time.localeCompare(a.time))
const myTasks = (w) => db.tasks.filter((t) => t.wish === w.id && t.author === user)
// 所有任务正文、类别和反馈都必须先通过开盒与当前可见性判断。
const visibleTask = (t) => t && approved(t) && approved(wish(t.wish)) && opened(period(wish(t.wish).event))
const mineButton = () => btn('go:mine', ico('box', 17) + '我的任务盒', 'secondary')
const when = (e) => (opened(e) ? '已开盒 · 永久有效' : fmt(e.reveal) + ' 开盒')
const head = (who, name, extra, side = '') =>
  `<div class="row">${ava(who)}<div class="grow"><div class="identity wrap">${esc(name)}</div><div class="byline">${esc(extra)}</div></div>${side}</div>`
const photos = (images) =>
  images?.length
    ? `<div class="thumbs">${images.map((image) => btn('photo:' + B.photos.indexOf(image), `<img src="${esc(image)}" alt="查看配图">`)).join('')}</div>`
    : ''
const boxTitle = (w, e) =>
  `<div class="subheading"><h2>${esc(w.title)}</h2><p class="copy">${esc(w.body)}</p>${photos(w.images)}<div class="between card-end"><span class="tag">${esc(e.tag)}</span><span class="small muted">${esc(w.campus)} · 永久有效</span></div></div>`
function card(w) {
  const e = period(w.event),
    direct = collecting(e) && w.owner !== user
  return `<article class="card">${head(w.owner, w.identity, `${w.campus} · ${fmt(w.time, w.time.slice(0, 4) !== db.now.slice(0, 4))}`, w.owner === user ? pill('我发起的', 'warm') : pill(opened(e) ? '已开盒' : phases[B.phase(e)]))}
    ${btn('go:detail:' + w.id, `<h3>${esc(w.title)}</h3><p class="copy snippet">${esc(w.body)}</p>`, 'details')}
    <div class="between card-end"><span class="tag">${esc(e.tag)}</span>${direct ? btn('post:' + w.id, ico('send', 15) + '投个任务', 'quick') : btn('go:detail:' + w.id, '查看详情' + ico('next', 14), 'link')}</div></article>`
}
const listCards = (rows) => `<div class="stack">${rows.map(card).join('') || empty('暂无公开心愿')}</div>`
const action = (html) => ($('#actions').innerHTML = html)
function listing(e) {
  if (!e?.locked) return empty('活动尚未开始')
  const ws = publicWishes().filter((w) => w.event === e.id)
  action(
    mineButton() + (collecting(e) ? btn('go:compose:' + e.id, ico('plus') + '发起任务盒', 'primary') : ''),
  )
  return `<div class="hero">${pill(phases[B.phase(e)])}<h2>${esc(e.name)}</h2><p>${when(e)}</p>${btn('rules:' + e.id, '活动规则' + ico('next', 14), 'link')}<img src="${opened(e) ? 'open-' : ''}box.svg" alt=""></div>
    ${title('本期心愿', btn('campus', ico('pin', 15) + esc(campus) + ico('next', 14), 'link'))}
    ${listCards(ws.filter((w) => campus === '全部校区' || w.campus === campus))}`
}
function tabs() {
  action(
    ['home', 'square', 'whisper', 'book', 'profile']
      .map((r, i) =>
        btn(
          routes[r] ? 'go:' + r : 'other',
          ico(routes[r]?.[1] || ['', '', 'chat', 'book'][i], 21) +
            ['首页', '心愿池', '悄悄话', '资料', '我的'][i],
          'tab' + (route === r ? ' active' : ''),
        ),
      )
      .join(''),
  )
}
function home() {
  tabs()
  const live = db.events.filter((e) => e.enabled && e.locked)
  return `<div class="home-hero"><div><h2>嗨，${me() || '同学'}</h2><p>今天也有好运气</p></div></div>
  <div class="row entries">${['wish', 'whisper', 'buddy'].map((k, i) => btn(i ? 'other' : 'category', `<img alt="" src="${imgRoot}entry-${k}.png">${['许个心愿', '说说悄悄话', '找个搭子'][i]}`)).join('')}</div>
  <div class="stack">${live.map((e) => btn('go:list:' + e.id, `<img alt="" src="${opened(e) ? 'open-' : ''}box.svg"><span class="grow"><h3>${esc(e.name)}</h3><p>${opened(e) ? '任务已揭晓，看看大家的反馈' : '给同学出个任务 · ' + when(e)}</p></span>${ico('next')}`, 'card mini-box entry')).join('')}
  ${btn('other', ico('heart') + '<span class="grow"><h3>包分配活动</h3><small class="muted">填写期待，随活动认识一位新朋友</small></span>' + ico('next'), 'card entry')}</div>
  ${title('最新心愿', btn('go:square', '更多' + ico('next', 14), 'link'))}${listCards(publicWishes().slice(0, 2))}`
}
function square() {
  tabs()
  return `<div class="between"><h2>心愿广场</h2>${btn('category', ico('plus', 14) + '许个心愿', 'quick')}</div><div class="line"><span class="pill">全部心愿</span>${btn('go:list', '任务盒' + ico('next', 14), 'link')}</div>
  <div class="stack subheading">${publicWishes().slice(0, 1).map(card).join('')}<article class="card">${head('lu', '南风', '五山 · 12.22 12:40', pill('组队', 'light'))}<h3 class="subheading">周六下午有人一起打羽毛球吗？</h3><p class="copy snippet">已经订好了场地，还差一名双打搭档。</p><div class="between card-end"><span class="tag">#一起运动</span>${btn('other', '我来应愿', 'quick')}</div></article>${publicWishes().slice(1).map(card).join('')}</div>`
}
function profile() {
  tabs()
  const line = (act, icon, name, desc) =>
    btn(
      act,
      ico(icon, 22) +
        `<span class="grow"><h3>${name}</h3><small class="muted">${desc}</small></span>` +
        ico('next'),
      'entry card',
    )
  return `<div class="row myprofile">${ava(user)}<h2>${me() || '游客'}</h2></div><div class="stack">${line('go:mine', 'box', '我的任务盒', '我发起的、我投过的')}${line('go:history', 'chat', '我的评论', '查看投递状态与公开讨论')}${line('owned', 'heart', '我的心愿', '查看任务盒心愿')}${line('other', 'settings', '个人资料与隐私', '管理个人信息')}</div>`
}
const statusOf = (t) =>
  unknown === t.id
    ? '结果待核实'
    : t.status === 'approved' && !visibleTask(t)
      ? '已提交'
      : t.status === 'pending'
        ? '已提交'
        : states[t.status]
// 封存期间只构建提交序号和状态，禁止把原文放入隐藏节点或无障碍标签。
function receipt(t, index) {
  const w = wish(t.wish)
  if (!approved(w)) return `<div class="receipt">对应心愿已不可用</div>`
  const isPublic = visibleTask(t) && unknown !== t.id
  return `<div class="receipt"><div class="between"><span>第 ${index + 1} 次投递　${statusOf(t)}</span>${unknown === t.id ? btn('resolve', '核实结果', 'link') : ['pending', 'approved'].includes(t.status) ? btn('withdraw:task:' + t.id, '撤回', 'link') : ''}</div>
    ${isPublic ? btn('locate:' + t.id, `<span class="grow">${esc(t.kind)} · ${esc(t.body)}</span>${ico('next', 16)}`, 'left full subheading') : ''}</div>`
}
function mine(historyOnly = false) {
  if (!me()) return loginEmpty()
  const sent = historyOnly || mineTab === 'sent'
  const own = db.wishes.filter((w) =>
    historyOnly ? myTasks(w).some(visibleTask) : sent ? myTasks(w).length : w.owner === user,
  )
  const groups = db.events.filter((e) => own.some((w) => w.event === e.id))
  const records = groups
    .filter((e) => historyOnly || filter === 'all' || e.id === filter)
    .map((e) => {
      const items = own
        .filter((w) => w.event === e.id)
        .map((w) => {
          const allowed = approved(w)
          const name =
            allowed || (!sent && ['ready', 'pending', 'rejected'].includes(w.status))
              ? w.title
              : '该心愿已不可用'
          return `<div class="card">${allowed ? btn('go:detail:' + w.id, `<h3 class="grow">${esc(name)}</h3>${ico('next', 16)}`, 'left full') : `<h3>${esc(name)}</h3>`}
        ${
          sent
            ? myTasks(w)
                .map((t, i) => (historyOnly && !visibleTask(t) ? '' : receipt(t, i)))
                .join('')
            : `<div class="between card-end">${pill(states[w.status])}${w.status === 'ready' && collecting(e) ? btn('publish:' + w.id, '确认发布', 'quick') : `<small class="muted">${allowed ? when(e) : w.status === 'ready' ? '已停止收集' : ''}</small>`}</div>
        ${w.status === 'rejected' ? `<p class="copy">${esc(w.reason)}</p>` : ''}`
        }</div>`
        })
      return (
        title(e.name, `<small class="muted">${e.start.slice(0, 4)} 年 · ${phases[B.phase(e)]}</small>`) +
        `<div class="stack">${items.join('')}</div>`
      )
    })
    .join('')
  if (historyOnly) {
    const comments = db.comments.filter(
      (c) => c.author === user && approved(wish(c.wish)) && (!c.task || visibleTask(task(c.task))),
    )
    return `<div class="note">开盒前只在“我的任务盒”查看提交状态。<br>${btn('go:mine', '查看我的任务盒', 'link')}</div>${records}${title('我的讨论')}<div class="stack">${comments.map((c) => btn('go:detail:' + c.wish, pill(states[c.status]) + esc(['approved', 'pending'].includes(c.status) ? c.body : '该评论不可见'), 'card left')).join('') || empty('暂未发表评论')}</div>`
  }
  return `<div class="tabs">${btn('tab:owned', '我发起的', sent ? '' : 'active')}${btn('tab:sent', '我投过的', sent ? 'active' : '')}</div>
  <select id="period" aria-label="按活动筛选"><option value="all">全部活动</option>${groups.map((e) => `<option value="${e.id}" ${filter === e.id ? 'selected' : ''}>${e.start.slice(0, 4)} · ${esc(e.name)}</option>`).join('')}</select>${records || empty('暂时没有记录')}`
}
function loginEmpty() {
  return empty('登录后可查看自己的任务盒') + btn('login', '登录', 'primary full subheading')
}

function reply(c) {
  return `<div class="reply"><b>${esc(c.identity)}</b>　${esc(c.body)} ${c.author === user ? btn('withdraw:comment:' + c.id, '撤回', 'link') : btn('report', '举报', 'link')}</div>`
}
function taskRow(t, w) {
  const f = t.feedback,
    owner = w.owner === user
  const ok = f && approved(f)
  const comments = db.comments.filter((c) => c.task === t.id && approved(c))
  const content = ok || (owner && f && ['pending', 'rejected'].includes(f.status))
  return `<article class="card" id="row-${t.id}">
    ${head(t.author, t.identity, t.kind + ' · ' + fmt(t.visibleFrom || period(w.event).reveal), ok ? pill('已完成') : pill('任务', 'warm'))}
    <p class="copy subheading">${esc(t.body)}</p>
    ${
      content
        ? `<div class="response"><div class="between"><b>愿主反馈</b>${ok ? '' : pill(states[f.status] + ' · 仅自己可见', 'warm')}</div><p>${esc(f.body)}</p>${photos(f.images)}${f.status === 'rejected' ? `<p class="warn">原因　${esc(f.reason)}</p>` : ''}
      ${owner && f.status !== 'rejected' ? btn('withdraw:feedback:' + t.id, '撤回反馈', 'link subheading') : !owner ? btn('report', '举报反馈', 'link subheading') : ''}</div>`
        : ''
    }
    ${comments.length ? `<div class="responses">${comments.map(reply).join('')}</div>` : ''}
    <div class="between"><div class="line">${w.commentsOpen ? btn('comment:' + t.id, ico('chat', 15) + '回复') : ''}
    ${t.author === user ? (w.commentsOpen ? btn('edit:' + t.id, '修改') : '') + btn('withdraw:task:' + t.id, '撤回') : btn('report', '举报')}</div>
    ${owner && !ok && f?.status !== 'pending' ? btn('feedback:' + t.id, f?.status === 'rejected' ? '重新反馈' : '反馈完成', 'quick subheading') : ''}</div></article>`
}
function detail(w) {
  if (!w || !approved(w)) return empty('该心愿暂不可用')
  const e = period(w.event),
    owner = w.owner === user
  let html = `<article class="card">${head(w.owner, w.identity, fmt(w.time, true), btn('go:list:' + e.id, esc(e.category) + ico('next', 14), 'link slim'))}${boxTitle(w, e)}
    <div class="line divider">${btn('share', '分享')}${owner ? btn('withdraw:wish:' + w.id, '撤下心愿', 'warn') : btn('report', '举报心愿')}${opened(e) && owner ? btn('toggle', w.commentsOpen ? '关闭评论' : '开启评论') : ''}</div></article>`
  if (!opened(e)) {
    const own = myTasks(w)
    if (own.some((t) => t.id === unknown)) action(btn('resolve', '核实上次投递', 'primary'))
    else if (collecting(e) && !owner)
      action(btn('post:' + w.id, ico('send') + (own.length ? '再投一个任务' : '投个任务'), 'primary'))
    else action(mineButton())
    return (
      html +
      `<div class="card sealed subheading"><img src="box.svg" alt=""><h2>${collecting(e) ? '任务封存中' : '已停止收集'}</h2>
    <p>${fmt(e.reveal, true)} 统一开盒</p><p>${owner ? '开盒后就能查看任务，逐条反馈完成情况。' : collecting(e) ? '可以多次投递。开盒前只显示你的提交状态。' : '已投任务会按原定时间开盒。'}</p></div>` +
      (own.length ? title('我的投递') + own.map(receipt).join('') : '')
    )
  }
  const rows = db.tasks.filter((t) => t.wish === w.id && visibleTask(t))
  const tombstones = db.tasks
    .filter((t) => t.wish === w.id && t.status === 'withdrawn' && t.wasPublic)
    .map((t) => db.comments.filter((c) => c.task === t.id && approved(c)))
    .filter((replies) => replies.length)
    .map(
      (replies) =>
        `<article class="card"><p class="muted">该评论已删除</p><div class="responses">${replies.map((c) => `<div class="reply"><b>${esc(c.identity)}</b>　${esc(c.body)}</div>`).join('')}</div></article>`,
    )
    .join('')
  const discussion = db.comments.filter((c) => c.wish === w.id && !c.task && approved(c))
  action(
    w.commentsOpen
      ? btn('comment', ico('chat') + '写评论', 'primary')
      : '<p class="muted small">愿主已关闭评论，仍可查看完成反馈。</p>',
  )
  return (
    html +
    title(
      `已开盒 · ${rows.length} 条任务`,
      pill(`已完成 ${rows.filter((t) => t.feedback && approved(t.feedback)).length} 条`),
    ) +
    `<div class="stack">${rows.map((t) => taskRow(t, w)).join('') || empty('暂无可见任务')}${tombstones}</div>` +
    title('普通讨论') +
    `<div class="card">${discussion.map(reply).join('') || '<p class="muted">还没有人参与讨论</p>'}</div>` +
    `<p class="small muted subheading">开盒后发表的评论和回复不会成为新任务。</p>`
  )
}
function render(keep = false) {
  const page = $('#page'),
    y = keep ? page.scrollTop : 0
  action('')
  studio()
  $('#title').textContent = route === 'home' ? '鲤愿池' : route === 'list' ? '任务盒' : routes[route][0]
  $('#back').innerHTML = ['home', 'square', 'profile'].includes(route)
    ? ''
    : btn('back', ico('back', 22), '', 'aria-label="返回"')
  page.innerHTML = {
    list: () => listing(period(arg)),
    detail: () => detail(wish(arg)),
    compose: () => compose(period(arg)),
    home,
    profile,
    square,
    mine,
    history: () => mine(true),
  }[route]()
  page.scrollTop = y
  if (focusTask) {
    document.getElementById('row-' + focusTask)?.scrollIntoView({ block: 'nearest' })
    focusTask = ''
  }
}
function field(label, placeholder, value = '') {
  return `<label>${label}<textarea name="body" rows="4" placeholder="${esc(placeholder)}" maxlength="500" required>${esc(value)}</textarea><small class="count">${[...value].length} / 500</small></label>`
}
function choose(label, name, values, sel) {
  return `<div><div class="label">${label}</div><div class="pick">${values.map((k) => `<label><input type="radio" name="${name}" value="${esc(k)}" ${k === sel ? 'checked' : ''}><span>${esc(k)}</span></label>`).join('')}</div></div>`
}
function images(selected = []) {
  return `<div><div class="label">配图 <span class="muted small">（选填，最多 3 张）</span></div><div class="picker">
  ${B.photos.map((src, i) => btn('pick:' + i, `<img alt="样图 ${i + 1}" src="${src}">`, selected.includes(src) ? 'selected' : '', `aria-pressed="${selected.includes(src)}"`)).join('')}</div><small>点选样图，再点一次取消。演示不上传文件。</small></div>`
}
function compose(e) {
  if (!me()) return loginEmpty()
  if (!e || !collecting(e))
    return empty('当前没有正在收集的任务盒') + btn('go:mine', '查看我的任务盒', 'secondary full subheading')
  action('<button type="submit" form="compose" class="primary">提交审核</button>')
  return `<form class="card" id="compose" data-type="wish" data-ref="${e.id}">
    <div><div class="between"><h3>${esc(e.category)}</h3>${pill('永久有效')}</div><div class="line"><span class="pill">${ico('lock', 13)}${esc(e.tag)}</span><span class="muted small">活动标签不可修改</span></div></div>
    <label>心愿标题<input name="title" type="text" maxlength="40" placeholder="想收到什么样的任务？" required></label>
    ${field('心愿内容', '告诉大家你的兴趣、时间或想尝试的事')}
    ${choose('所在校区', 'campus', ['五山', '大学城', '国际校区', '不限'], '五山')}
    ${choose('心愿署名', 'identity', [me(), '半匿名'], me())}${images()}
    <div class="note">审核通过后同步展示在心愿广场，公开后题面锁定。${fmt(e.reveal)} 开盒，不参与应愿匹配。</div><p class="error" role="alert"></p>
  </form>`
}
function editor(type, id) {
  if (!me()) return login()
  const w = wish(type === 'task' ? id : arg)
  const e = period(w.event)
  const t = type === 'task' ? null : task(id)
  const feedback = type === 'feedback',
    isTask = type === 'task',
    editing = type === 'edit'
  if (isTask && (!collecting(e) || w.owner === user)) return toast('当前不可投递')
  if (!isTask && (!opened(e) || (t && !visibleTask(t)))) return toast('当前任务不可用')
  if (feedback && w.owner !== user) return toast('只有愿主可以反馈')
  if (isTask && unknown) {
    mineTab = 'sent'
    go('mine')
    return toast('请核实上次投递')
  }
  const old = feedback && t.feedback?.status === 'rejected' ? t.feedback : null
  const hint = isTask
    ? `${fmt(e.reveal, true)} 开盒。提交后仅可查看状态，可再投其他任务。`
    : feedback
      ? '全部图文审核通过后，该任务才公开显示“已完成”。'
      : editing
        ? '改稿需重审。已有完成反馈不会转到新题面。'
        : '审核通过后公开，普通讨论不会生成新任务。'
  sheet(
    isTask ? '投个任务' : feedback ? '反馈完成' : editing ? '修改任务' : t ? '回复任务' : '写评论',
    `<form data-type="${type}" data-ref="${w.id}" data-task="${t?.id || ''}">
  <div class="note">${esc(t ? t.body : w.title)}</div>
  ${isTask ? choose('任务类别', 'kind', e.kinds, '') : ''}
  ${field(isTask || editing ? '任务内容' : feedback ? '完成反馈 · 文字必填' : '评论内容', isTask ? '一条投递只写一个小任务' : feedback ? '分享你是怎么完成的…' : '写下想说的话', editing ? t.body : old?.body || '')}
  ${feedback ? images(old?.images) : ''}
  ${feedback || editing ? `<small>署名 · ${esc(feedback ? w.identity : t.identity)}</small>` : choose('公开署名', 'identity', [me(), '半匿名', '完全匿名'], me())}
  <small>${hint}</small><p class="error" role="alert"></p>
  <button class="primary">${isTask ? '确认投递' : feedback ? '提交完成反馈' : editing ? '修改并送审' : '提交评论'}</button></form>`,
  )
}

// 模拟原型的提交过程。实际鉴权、审核和回执核实由服务端完成。
function submit(form) {
  const { type, ref, task: tid } = form.dataset
  const input = Object.fromEntries(new FormData(form))
  input.body = input.body.trim()
  if (!input.body || [...input.body].length > 500) throw Error('请填写 1–500 字正文')
  if (type === 'wish') input.title = input.title.trim()
  if (input.identity === '完全匿名') input.identity = '匿名同学'
  if (input.identity === '半匿名') input.identity = '五山校区同学'
  if (type === 'wish' || type === 'feedback')
    input.images = [...form.querySelectorAll('.selected img')].map((el) => el.getAttribute('src'))
  if (type === 'wish') input.event = ref
  else input.wish = ref
  if (tid || type === 'comment') input.task = tid || ''
  let saved
  if (type === 'edit') {
    const t = task(tid)
    if (t.author !== user || !visibleTask(t) || !wish(t.wish).commentsOpen) throw Error('当前任务无法修改')
    t.status = 'pending'
    t.body = input.body
    t.feedback = null
    saved = t.id
    B.save()
  } else saved = B.send(type, input, user)
  if (['approved', 'rejected'].includes(reviewMode))
    B.review(
      type === 'edit' ? 'task' : type,
      saved,
      reviewMode,
      reviewMode === 'rejected' ? '请调整描述后再提交' : '',
    )
  closeSheet()
  if (type === 'wish') {
    mineTab = 'owned'
    go('mine')
  } else if (type === 'task') {
    if (reviewMode === 'unknown') rememberUnknown(saved)
    go('detail', ref, route === 'detail')
    $('#page').scrollTop = $('#page').scrollHeight
  } else {
    focusTask = tid
    render(true)
  }
  toast(
    unknown === saved
      ? '结果待核实，请勿重复提交'
      : type === 'task'
        ? '已提交，开盒前仅显示状态'
        : reviewMode === 'approved'
          ? '审核已通过'
          : reviewMode === 'rejected'
            ? '审核未通过'
            : '已提交审核',
  )
}
function login() {
  sheet(
    '登录后继续',
    '<p class="copy">登录后可以投递任务、参与讨论和查看个人记录。</p><div class="buttons">' +
      btn('person:zhou', '以小周体验', 'primary') +
      btn('person:lin', '以小林体验', 'secondary') +
      '</div>',
  )
}
function withdraw(type, id) {
  const obj =
    type === 'wish'
      ? wish(id)
      : type === 'task'
        ? task(id)
        : type === 'comment'
          ? get(db.comments, id)
          : task(id).feedback
  const isWish = type === 'wish'
  const label = isWish
    ? '撤下心愿'
    : type === 'feedback'
      ? '撤回反馈'
      : type === 'task'
        ? '撤回任务'
        : '撤回评论'
  confirmAction(
    label,
    isWish
      ? '撤下后整盒的任务、讨论和反馈都将停止展示。'
      : type === 'feedback'
        ? '反馈和对应的完成标记将一同撤下。'
        : '撤回后，内容和关联反馈将不再公开。',
    label,
    () => {
      if (type === 'task') obj.wasPublic = visibleTask(obj)
      obj.status = 'withdrawn'
      B.save()
      render(true)
      toast(isWish ? '心愿已撤下' : '已撤回')
    },
  )
}
function panel(open) {
  document.body.classList.toggle('open', open)
  $('#veil').hidden = !open
}
function handle(a, k, v, el) {
  if (a !== 'panel') panel(false)
  const e = period(k)
  switch (a) {
    case 'panel':
      panel(!document.body.classList.contains('open'))
      break
    case 'go':
      go(k, v)
      break
    case 'back':
      back()
      break
    case 'quiet':
      $('#toast').hidden = true
      break
    case 'close':
      closeSheet()
      break
    case 'confirm':
      closeSheet()
      confirmFn?.()
      break
    case 'other':
      toast('此入口沿用现有功能，演示聚焦任务盒')
      break
    case 'reset':
      confirmAction('重置演示', '恢复两端初始示例，清除本次演示填入的内容。', '重置', () => {
        user = 'zhou'
        mineTab = 'sent'
        reviewMode = 'admin'
        unknown = ''
        trail = []
        try {
          sessionStorage.removeItem(userKey)
        } catch {}
        B.reset()
        go('list', 'winter', true)
        toast('已恢复初始演示')
      })
      break
    case 'person':
      user = k
      mineTab = k === 'lin' ? 'owned' : 'sent'
      filter = 'all'
      unknown = unknownFor(user)
      trail = []
      try {
        sessionStorage.setItem(userKey, user)
      } catch {}
      closeSheet()
      render()
      toast('当前身份 · ' + (me() || '游客'))
      break
    case 'pause':
      confirmAction(
        e.enabled ? '提前关闭活动' : '恢复收集',
        e.enabled ? '停止发起新心愿和投递任务，已收到的任务仍在原时间开盒。' : '原定开盒时间保持不变。',
        '确认',
        () => {
          B.saveEvent({ ...e, enabled: !e.enabled })
          render(true)
          toast(e.enabled ? '已恢复收集' : '已停止收集')
        },
      )
      break
    case 'advance':
      B.advance(e)
      if (route !== 'detail' && route !== 'list') go('list', e.id)
      toast('已到开盒时间，合规任务已公开')
      break
    case 'example':
      go('detail', 'leaves')
      break
    case 'rules':
      sheet(
        '活动规则',
        `<div class="stack"><h3>${esc(e.name)}</h3><p class="copy">${esc(e.intro)}</p><p>${fmt(e.start, true)} 开始<br>${fmt(e.reveal, true)} 开盒</p><div class="note">每次投递一条，可多次参与。开盒前只显示自己的提交状态。${opened(e) ? '现在可参与普通讨论。' : '到点后公开审核通过的任务。'}</div><p>愿主可逐条提交图文反馈，审核通过后标记已完成。心愿永久有效，不参与应愿匹配。</p>${btn('close', '知道了', 'primary')}</div>`,
      )
      break
    case 'category': {
      const live = db.events.find(collecting)
      const ordinary = ['求助', '组队', '物品', '脱单', '技能交换', '其他']
        .map((typ) => btn('other', typ, 'bordered'))
        .join('')
      sheet(
        '选择心愿类别',
        `<div class="stack">${live ? btn('go:compose:' + live.id, `<img src="box.svg" alt=""><span class="grow"><h3>${esc(live.category)}</h3><p>限时类别 · 已发布的任务盒永久有效</p></span>${ico('next')}`, 'entry card mini-box') : ''}<h3>普通心愿</h3><div class="pick">${ordinary}</div></div>`,
      )
      break
    }
    case 'campus':
      sheet(
        '选择校区',
        ['全部校区', '五山', '大学城', '国际校区']
          .map((s) =>
            btn(
              'filter:' + s,
              s + (s === campus ? ico('check') : ''),
              'full ' + (s === campus ? 'secondary' : 'bordered'),
            ),
          )
          .join(''),
      )
      break
    case 'filter':
      campus = k
      closeSheet()
      render()
      break
    case 'post':
      editor('task', k)
      break
    case 'comment':
    case 'feedback':
    case 'edit':
      editor(a, k)
      break
    case 'withdraw':
      withdraw(k, v)
      break
    case 'owned':
      mineTab = 'owned'
      go('mine')
      break
    case 'tab':
      mineTab = k
      filter = 'all'
      render()
      break
    case 'locate':
      focusTask = k
      go('detail', task(k).wish)
      break
    case 'resolve':
      rememberUnknown('')
      render(true)
      toast('核实成功，只投递了一次')
      break
    case 'login':
      login()
      break
    case 'publish': {
      const row = wish(k)
      if (row.owner === user && row.status === 'ready' && collecting(period(row.event))) {
        row.status = 'approved'
        B.save()
        render()
        toast('任务盒已公开')
      }
      break
    }
    case 'photo':
      sheet('查看图片', `<img class="preview" src="${B.photos[Number(k)]}" alt="配图预览">`)
      break
    case 'pick': {
      if (!el.classList.contains('selected') && el.parentElement.querySelectorAll('.selected').length >= 3)
        return toast('最多添加 3 张图片')
      el.setAttribute('aria-pressed', String(el.classList.toggle('selected')))
      break
    }
    case 'share':
      sheet(
        '分享心愿',
        `<div class="stack"><article class="card">${boxTitle(wish(arg), period(wish(arg).event))}</article><p class="muted">分享卡片仅含公开心愿信息。</p>${btn('person:guest', '预览游客视角', 'secondary')}</div>`,
      )
      break
    case 'report':
      if (!me()) return login()
      sheet(
        '举报内容',
        `<p>请选择举报原因</p><select aria-label="举报原因"><option>不当内容</option><option>骚扰或广告</option><option>泄露隐私</option></select>${btn('reported', '提交举报', 'primary full subheading')}`,
      )
      break
    case 'reported':
      closeSheet()
      toast('已模拟提交举报')
      break
    case 'toggle': {
      const w = wish(arg)
      if (w.owner !== user || !opened(period(w.event))) return
      confirmAction(
        w.commentsOpen ? '关闭评论' : '开启评论',
        '仅影响普通讨论，已收任务和完成反馈不受影响。',
        '确认',
        () => {
          w.commentsOpen = !w.commentsOpen
          B.save()
          render(true)
        },
      )
      break
    }
  }
}
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]')
  if (ev.target.matches('.shade')) closeSheet()
  if (!el) return
  const [act, k, v] = el.dataset.a.split(':')
  try {
    handle(act, k, v, el)
  } catch (err) {
    toast(err.message)
  }
})
document.addEventListener('submit', (ev) => {
  ev.preventDefault()
  try {
    submit(ev.target)
  } catch (err) {
    const notice = ev.target.querySelector('.error')
    notice.textContent = err.message
    notice.scrollIntoView({ block: 'nearest' })
  }
})
document.addEventListener('input', (ev) => {
  if (ev.target.matches('textarea'))
    ev.target.nextElementSibling.textContent = [...ev.target.value].length + ' / 500'
})
document.addEventListener('change', (ev) => {
  if (ev.target.id === 'mode') reviewMode = ev.target.value
  if (ev.target.id === 'period') {
    filter = ev.target.value
    render()
  }
})
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeSheet()
    panel(false)
  }
  if (ev.key === 'Tab' && !$('.shade').hidden) {
    const nodes = $('#sheet').querySelectorAll(
      'button:not([disabled]),textarea,input:not([disabled]),select',
    )
    const first = nodes[0],
      last = nodes[nodes.length - 1]
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault()
      last.focus()
    }
    if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault()
      first.focus()
    }
  }
})
B.onChange(() => {
  unknown = unknownFor(user)
  const editing = !!$('#sheet form, #compose')
  closeSheet()
  render(true)
  if (editing) toast('演示状态已变化，刚才的输入未提交')
})
function start() {
  const [path, ref] = location.hash.slice(1).split('/')
  go(path, ref && /^[\w-]+$/.test(ref) ? ref : undefined, true)
}
start()
window.addEventListener('hashchange', start)
