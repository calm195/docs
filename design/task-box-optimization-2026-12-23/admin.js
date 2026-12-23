// 数据和命令均为本页演示。未开盒的历史记录只持有聚合值。
'use strict'
const $ = (selector) => document.querySelector(selector)
const paths = {
  gift: 'M3 7h18v4H3z M5 11v10h14V11 M12 7v14 M12 7H8a2 2 0 1 1 2-2l2 2h4a2 2 0 1 0-2-2Z',
  search: 'M10.5 3a7.5 7.5 0 1 1 0 15 7.5 7.5 0 1 1 0-15 M16 16l5 5',
  close: 'M6 6l12 12 M18 6L6 18',
  tune: 'M4 7h4m4 0h8M4 17h8m4 0h4M8 5h4v4H8zM12 15h4v4h-4z',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 11v5 M12 7v.4',
  back: 'm14 6-6 6 6 6',
  next: 'm10 6 6 6-6 6',
}
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;')
    .replaceAll('>', '&gt;')
const button = (act, label, cls = '', extra = '') =>
  `<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`
const options = (map, selected) =>
  Object.entries(map)
    .map(([key, text]) => `<option value="${key}" ${selected === key ? 'selected' : ''}>${text}</option>`)
    .join('')
const tag = (s, kind = '') => `<span class="pill ${kind}">${s}</span>`
const empty = (s, h = '') => `<div class="empty">${icon('search')}<h3>${s}</h3>${h}</div>`
const main = $('#main'),
  drawer = $('#drawer'),
  modal = $('#modal'),
  zoom = $('#zoom')
const pages = {
  events: '活动列表',
  template: '活动配置',
  history: '操作历史',
  linked: '关联心愿盒',
  review: '任务盒审核',
}
const allowed = {
  super: ['events', 'template', 'history', 'linked', 'review'],
  both: ['history', 'linked', 'review'],
  history: ['history', 'linked'],
  review: ['review'],
  config: ['events', 'template'],
  none: [],
}
const periods = {
  winter: '冬日企划 · 12 月 26 日开盒',
  summer: '夏日企划 · 6 月 26 日已开盒',
  spring: '春日企划 · 3 月 15 日已开盒',
  old: '冬日企划 · 2025 年 12 月已开盒',
}
const winter = [
  '陪我在图书馆坚持七天',
  '给宿舍留下一张年末合影',
  '想在日落前跑完三公里',
  '一起完成今年的阅读清单',
  '给未来的自己写一封信',
  '收集一百句平凡又温柔的话',
  '把期末复习变成一场小小的冒险',
  '为新的一年学一首吉他曲',
  '找回晨读的习惯',
  '这学期最喜欢的一顿饭',
  '选一个周末去看展',
  '听一首从没听过的歌',
]
const summer = [
  '为期末周收集一点勇气',
  '把夏天装进漂流瓶',
  '用一天重新认识校园',
  '练习在早晨六点醒来',
  '在校道收集十种不同的树叶',
  '记录第一次独立完成的小组展示',
  '等一朵荷花开放',
  '给毕业的学长写一封明信片',
  '放下手机，享受一个完整的傍晚',
  '在湖边画画',
  '写一首关于雨的歌',
  '暑假想学会一道家常菜',
]
const authors = [
  '心愿友小满',
  '晚风吹过',
  '小鲤鱼07890652',
  '南方的树',
  '心愿友清和',
  '芋圆不加糖',
  '心愿友小满',
  '小鲤鱼08464718',
  '一杯青柠',
  '小鲤鱼00004580',
  '海盐薄荷',
  '风来信',
]
const taskCopy = [
  '写一张鼓励卡，夹进复习笔记里。',
  '走出图书馆，拍一张今天的晚霞。',
  '去操场走两圈，记下今天的天气。',
  '和朋友分享一件开心的小事。',
  '认真吃一次早餐。',
  '为明天列一份小清单。',
]
const wishBody = '考试周快到了，想收集一些轻松、能在校园里完成的小任务，给忙碌的复习生活加点勇气。'
const types = {
  wish: '心愿',
  comment: '讨论',
  task: '任务',
  reply: '任务回复',
  feedback: '完成反馈',
  report: '关联举报',
}
const content = (type) => type === 'wish' || type === 'comment'
const stateNames = {
  pending: '待人工',
  processing: '系统处理中',
  processed: '已处理',
  all: '全部人工审核状态',
  approved: '已通过',
  rejected: '已驳回',
  removed: '已下架',
}
const actions = { approve: '通过', reject: '驳回', remove: '下架' }
const pageSize = 6
let view = 'linked',
  role = ['#template', '#events'].includes(location.hash.split('?')[0]) ? 'config' : 'both',
  period = 'winter',
  type = 'wish',
  page = 1,
  q = '',
  complete = '',
  expanded = false,
  scene = '',
  result = '',
  pending = null,
  selected = null,
  decision = '',
  timer,
  loading
const positions = Object.fromEntries(Object.keys(types).map((k) => [k, { page: 1, status: 'pending' }]))
let cases = []
function resetCases() {
  cases = []
  for (const k of Object.keys(types)) {
    const n = { wish: 8, comment: 5, task: 9, reply: 4, feedback: 3, report: 3 }[k]
    const stages = [
      ...Array(n).fill('pending'),
      ...(content(k) ? ['processing', 'processing'] : []),
      ...(k === 'report' ? [] : ['approved', 'approved']),
      'rejected',
      ...(content(k) ? [] : ['removed']),
    ]
    stages.forEach((status, i) => {
      const target = ['task', 'reply', 'feedback'][i % 3]
      const w = (k === 'wish' || k === 'task') && status !== 'approved'
      const index = k === 'report' ? 0 : status === 'approved' ? i - n : i % winter.length
      cases.push({
        k,
        status,
        version: 3,
        revision: 5,
        target,
        title:
          k === 'wish' && status === 'pending'
            ? [
                '找一个一起晨读的同学',
                '想在元旦前完成一次环湖跑',
                '在宿舍挑战七天不熬夜',
                '写一首给冬天的诗',
                '期末周的最后一次合奏',
                '寻找同样热爱植物的朋友',
                '和室友做一份新年日历',
                '认识一位不同专业的同学',
              ][i]
            : (w ? winter : summer)[index % 12],
        period: w ? '冬日企划' : '夏日企划',
        time: `12-${23 - Math.floor(i / 5)} ${String(15 - (i % 5)).padStart(2, '0')}:${String(45 - ((i * 3) % 45)).padStart(2, '0')}`,
        index,
      })
    })
  }
}
resetCases()
function closeAll() {
  modal.oninput = null
  for (const el of [zoom, modal, drawer]) {
    el.close()
    el.replaceChildren()
  }
  selected = null
  decision = ''
}
function show(el, title, html, buttons = '') {
  el.innerHTML = `<div class="head"><h2 id="${el.id}-title">${title}</h2>${button('close', icon('close'), 'text muted', 'aria-label="关闭"')}</div><div class="body">${html}</div>${buttons ? `<div class="foot">${buttons}</div>` : ''}`
  if (!el.open) el.showModal()
  el.querySelector('.body').scrollTop = 0
}
function toast(text) {
  clearTimeout(timer)
  const el = $('#toast')
  el.textContent = text
  el.hidden = false
  timer = setTimeout(() => (el.hidden = true), 4000)
}
$('#toast').onclick = () => ($('#toast').hidden = true)
function navigate() {
  const [route, args] = location.hash.slice(1).split('?')
  view = Object.hasOwn(pages, route) ? route : 'linked'
  const params = new URLSearchParams(args || location.search)
  const e = params.get('event'),
    t = params.get('type')
  if (view === 'template') {
    templatePeriod = e || 'newyear'
    render()
    return
  }
  if (e && Object.hasOwn(periods, e)) {
    period = e
    expanded = !['winter', 'summer'].includes(e)
    clearFilter()
  }
  if (t && Object.hasOwn(types, t)) type = t
  if (e && !Object.hasOwn(periods, e)) {
    period = ''
    clearFilter()
  }
  result = ''
  render()
}
function render() {
  clearTimeout(loading)
  closeAll()
  $('#toast').hidden = true
  $('#role').value = role
  $('#scene').innerHTML = icon('tune') + (scene ? '演示中 · ' + scenes[scene] : '演示场景')
  $('#nav').innerHTML =
    `<div class="group">${icon('gift')}任务盒<span>⌄</span></div>` +
    allowed[role]
      .filter((k) => k !== 'template')
      .map(
        (k) =>
          `<a href="#${k}" ${(view === 'template' ? 'events' : view) === k ? 'aria-current="page"' : ''}>${pages[k]}</a>`,
      )
      .join('')
  $('#current').textContent = pages[view]
  document.title = pages[view] + ' · 鲤源池管理端'
  main.innerHTML = `<div class="page-title"><h1>${pages[view]}</h1>${view === 'review' ? `<small>${icon('info')}页签数字为待人工数</small>` : ''}</div>`
  if (!allowed[role].includes(view)) {
    main.innerHTML += `<section class="panel">${empty('当前岗位没有访问权限', '<p>请切换到有权访问的岗位。</p>')}</section>`
    return
  }
  if (view === 'template') templatePage()
  else if (view === 'linked') linked()
  else if (view === 'review') review()
  else contextPage()
}
function contextPage() {
  const logs = view === 'history'
  if (!period) period = 'winter'
  main.innerHTML += `<section class="panel"><div class="tools">${logs ? periodControl() : '<strong>活动期次</strong>'}</div>${
    logs
      ? table(
          ['操作时间', '操作', '版本'],
          [
            ['2026-12-10 10:00', '启用活动', '2'],
            ['2026-12-09 09:00', '新建活动', '1'],
          ].map((r) => [
            { winter: '2026-12', summer: '2026-06', spring: '2026-03', old: '2025-12' }[period] +
              r[0].slice(7),
            r[1],
            r[2],
          ]),
        )
      : table(
          ['活动名称', '活动类别', '开盒时间', '阶段', '操作'],
          Object.entries(configEvents).map(([key, event]) => [
            event.name,
            event.category,
            event.time,
            tag(event.phase, event.readonly ? 'neutral' : ''),
            `<a href="#template${event.readonly ? '?event=' + key : ''}">${event.readonly ? '查看配置' : '编辑配置'}</a>`,
          ]),
        )
  }</section>${logs ? '<p class="note hint">这里仅演示导航和岗位范围。</p>' : ''}`
}
function table(labels, rows, classes = []) {
  return `<table><thead><tr>${labels.map((s, i) => `<th scope="col" class="${classes[i] || ''}">${s}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((s, i) => `<td class="${classes[i] || ''}" data-label="${labels[i]}">${s}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function pager(n, p, unit) {
  const last = Math.ceil(n / pageSize)
  return `<div class="pages"><span>共 ${n} ${unit}</span>${button('page-' + (p - 1), icon('back'), '', `aria-label="上一页" ${p === 1 ? 'disabled' : ''}`)}${Array.from({ length: last }, (_, i) => button('page-' + (i + 1), i + 1, '', p === i + 1 ? 'aria-current="page"' : '')).join('')}${button('page-' + (p + 1), icon('next'), '', `aria-label="下一页" ${p === last ? 'disabled' : ''}`)}</div>`
}
function periodControl() {
  const list = !period
    ? { '': '请选择有效期次', ...periods }
    : expanded
      ? periods
      : { winter: periods.winter, summer: periods.summer, more: '查看更早期次…' }
  return `<label>活动期次<select id="period">${options(list, period)}</select></label>`
}
function clearFilter() {
  q = ''
  complete = ''
  page = 1
}
function opened() {
  return period !== 'winter' || scene === 'open'
}
function wishes() {
  const titles =
    period === 'winter'
      ? winter
      : period === 'summer'
        ? summer
        : period === 'old'
          ? ['去听一场冬季音乐会']
          : ['寻找春天的第一朵花', '把樱花画进日记本']
  return titles.map((title, i) => {
    const author = period === 'winter' && !i ? '小鲤鱼00370126' : authors[i]
    const count = [2, 0, 3, 1, 4, 2, 5, 1, 3, 2, 0, 4][i]
    const base = { title, author, count, i }
    if (scene === 'missing' && i === 0) base.count = null
    if (!opened()) return base
    const withdrawn = scene === 'withdraw' && i === 0
    const tasks = taskCopy.slice(0, count).map((body, j) => ({
      body: !i ? body : taskCopy[(i + j) % 6],
      done: !i ? j === 1 : i % 3 === 2 || j === 1,
      reply: !i && !j ? '这个主意好，我也去写一张！' : '',
    }))
    if (withdrawn) {
      tasks[0] = { withdrawn: true, reply: tasks[0].reply }
      base.count--
    }
    const comments = i === 1 ? [] : ['慢慢来，你已经做得很好啦。']
    return {
      ...base,
      tasks,
      comments,
      done: tasks.filter((t) => t.done).length,
      total: base.count === null ? null : base.count + tasks.filter((t) => t.reply).length + comments.length,
    }
  })
}
function linked() {
  if (!period) {
    main.innerHTML += `<section class="panel"><div class="tools">${periodControl()}</div>${empty('该期次不可用，请重新选择')}</section>`
    return
  }
  const rows = wishes().filter(
    (w) =>
      (w.title.includes(q) || w.author.includes(q)) &&
      (!complete || (complete === 'done' ? w.done > 0 : w.count > w.done)),
  )
  let html = empty('没有符合条件的公开心愿', '请调整关键词或筛选条件。')
  if (rows.length) {
    const current = rows.slice((page - 1) * pageSize, page * pageSize)
    html =
      table(
        ['标题', '任务数', '评论数', '作者', '操作'],
        current.map((w) => [
          w.title,
          w.count ?? tag('暂无数据', 'neutral'),
          opened() ? (w.total ?? tag('暂无数据', 'neutral')) : tag('未开盒', 'neutral'),
          w.author,
          button('wish-' + w.i, '查看 ' + icon('next'), 'text'),
        ]),
        ['', 'num', 'num', 'author'],
      ) + pager(rows.length, page, '条心愿')
  }
  if (scene === 'error' || scene === 'loading') {
    html =
      scene === 'error' ? empty('读取失败，当前结果不可用', button('retry', '重试')) : empty('正在读取心愿…')
    if (scene === 'loading')
      loading = setTimeout(() => {
        scene = ''
        render()
      }, 1500)
  }
  main.innerHTML += `<section class="panel"><form class="tools" id="filters">${periodControl()}<label class="find">搜索心愿<span class="search">${icon('search')}<input type="search" value="${esc(q)}" id="query" maxlength="80" placeholder="标题或公开作者称呼"></span></label>${opened() ? `<label>完成进度<select id="complete">${options({ '': '全部心愿', done: '含已完成任务', todo: '含未完成任务' }, complete)}</select></label>` : ''}<div class="actions"><button class="primary">查询</button>${button('reset', '重置')}</div></form>${html}</section>`
}
function wishDetail(i) {
  const w = wishes()[i]
  const label = period === 'summer' && !i && scene !== 'hidden' ? '小鲤鱼00370126' : '小鲤鱼'
  const content = `<div><small>${periods[period]} · ${w.author}</small><h2>${w.title}</h2><p>${!i && period === 'summer' ? wishBody : !i && period === 'winter' ? '期末周快到了，想试试连续七天早起自习。每天留一个小任务给我吧，开盒后我会逐个打卡！' : '给我出一个与“' + w.title + '”相关的小挑战吧。'}</p></div><div class="metrics note"><span>任务数<b>${w.count ?? '暂无数据'}</b></span>${opened() ? `<span>评论数<b>${w.total ?? '暂无数据'}</b></span><span>已完成<b>${w.done}</b></span>` : tag('未开盒', 'neutral')}</div>`
  let detail = `<div class="row">${icon('lock')}任务仍在封存，12 月 26 日 20:00 开盒。</div>`
  if (opened()) {
    detail = `<h3>任务与回复</h3>${w.tasks.map((t, j) => `<article class="card">${t.withdrawn ? '<small>原任务已撤回</small>' : `<small>${j === 0 ? label : '小鲤鱼aB1234'}</small><div class="spread"><b>${t.body}</b>${tag(t.done ? '已完成' : '未完成', t.done ? '' : 'neutral')}</div>`}${t.done ? `<div class="note"><small>愿主反馈</small><p>${!i ? '今天的天空很美，分享给大家。' : '今天完成了，谢谢你的鼓励！'}</p>${!i ? photos(1) : ''}</div>` : ''}${t.reply ? `<div class="reply"><small>任务回复 · ${label}</small>${t.reply}</div>` : ''}</article>`).join('') || '<small>暂无可见任务</small>'}<div><h3>普通讨论</h3><p>${w.comments.join('\n') || '暂无公开讨论'}</p></div>${!i ? '<div><h3>作者补充</h3><p>谢谢大家，我会把完成的任务记录下来。</p></div>' : ''}`
  }
  show(drawer, '心愿详情', content + detail, button('close', '关闭'))
}
function landscape(i) {
  const [top, sky, lake] = [
    ['#4a76ab', '#f6b6a8', '#495577'],
    ['#ee7464', '#ffd078', '#604760'],
    ['#5d5f92', '#f5a898', '#42476d'],
  ][i]
  const x = [175, 110, 65][i],
    y = [73, 90, 99][i]
  const src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 164"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".72" stop-color="${sky}"/><stop offset="1" stop-color="${lake}"/></linearGradient></defs><rect width="256" height="164" fill="url(#g)"/><circle fill="#fff5c3" cx="${x}" cy="${y}" r="17"/><path fill="${lake}" opacity=".55" d="M0 90Q46 70 98 101T256 79V115H0Z"/><path fill="${lake}" d="M0 88Q44 85 102 113H0Z M190 114L256 88V114Z"/><path stroke="#ffe5c1" stroke-width="2" d="M${x - 14} 121h31m-27 5h20m-22 4h25m-18 6h12" /><path fill="#253347" d="M0 125q15 0 58 39H0Z M181 164Q235 134 256 139V164Z"/><path fill="none" stroke="#32365a" d="M50 59q5-1 9 4q5-8 10-7m7-7q4 0 7 3q5-6 9-5"/></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
}
function photos(n, bad = false) {
  return `<div class="pics">${Array.from({ length: n }, (_, i) => (i === 2 && bad ? '<button disabled>配图不可用</button>' : button('zoom-' + i, `<img alt="查看晚霞配图 ${i + 1}" src="${landscape(i)}">`))).join('')}</div>`
}
const itemCount = (k, status) =>
  cases.filter(
    (c) =>
      c.k === k &&
      (status === 'all'
        ? ['pending', 'approved', 'rejected'].includes(c.status)
        : status === 'processed'
          ? ['approved', 'rejected'].includes(c.status)
          : c.status === status),
  ).length
const subject = (c) => (c.k === 'report' ? '举报 · ' + types[c.target] : types[c.k])
const info = (c) =>
  `${c.period} · ${subject(c)} · 案件版本 ${c.version}${content(c.k) ? ' · 正文版本 ' + c.revision : ''}`
function review() {
  const { page: p, status } = positions[type]
  const inProgress = status === 'processing'
  const states = content(type)
    ? ['pending', 'processing', 'processed', 'all', 'approved', 'rejected']
    : type === 'report'
      ? ['pending', 'rejected', 'removed']
      : ['pending', 'approved', 'rejected', 'removed']
  const rows = cases.filter(
    (c) =>
      c.k === type &&
      (status === 'all'
        ? ['pending', 'approved', 'rejected'].includes(c.status)
        : status === 'processed'
          ? ['approved', 'rejected'].includes(c.status)
          : c.status === status),
  )
  const current = rows.slice((p - 1) * pageSize, p * pageSize)
  const labels = inProgress
    ? ['序号', '所属期次', '提交时间', '处理进度']
    : [
        '序号',
        '所属期次',
        '审核对象',
        '提交时间',
        '状态',
        '案件版本',
        ...(content(type) ? ['正文版本'] : []),
        '操作',
      ]
  const entries = current.map((c, i) => {
    const common = [(p - 1) * pageSize + i + 1, c.period]
    if (inProgress) return [...common, c.time, tag(i ? '处理延迟' : '等待图片检测', i ? 'amber' : 'blue')]
    return [
      ...common,
      `${subject(c)}<small>${content(type) ? '' : c.title}</small>`,
      c.time,
      tag(
        stateNames[c.status],
        { pending: 'amber', approved: '', rejected: 'red', removed: 'neutral' }[c.status],
      ),
      c.version,
      ...(content(type) ? [c.revision] : []),
      button(
        'case-' + cases.indexOf(c),
        c.status === 'pending' ? '处理案件' : '查看案件',
        'text',
        pending ? 'disabled' : '',
      ),
    ]
  })
  const restored = pending
    ? `<div class="banner amber spread"><div><b>审核结果待核实</b><p>${pending.c.title} · ${info(pending.c)} · ${pending.label}</p></div>${button('verify', '核实原决定')}</div>`
    : ''
  main.innerHTML +=
    restored +
    (result
      ? `<div class="banner ${result.includes('冲突') ? 'amber' : 'note'} spread" role="status"><div>${result}</div>${button('dismiss', '知道了', 'text')}</div>`
      : '') +
    `<section class="panel"><div class="tabs" role="group" aria-label="审核对象">${Object.entries(types)
      .map(([k, v]) =>
        button(
          'tab-' + k,
          `${v}<b>${itemCount(k, 'pending')}</b>`,
          '',
          `aria-label="${v}，待人工 ${itemCount(k, 'pending')} 条" ${type === k ? 'aria-current="page"' : ''}`,
        ),
      )
      .join('')}</div>
 <div class="tools review-tools"><label>处理状态<select id="status">${options(Object.fromEntries(states.map((s) => [s, stateNames[s]])), status)}</select></label>${content(type) ? button('processing', '系统处理中 ' + itemCount(type, 'processing'), 'text', inProgress ? 'disabled' : '') : ''}<span class="summary">当前条件共 <b>${rows.length}</b> 条</span></div>
 ${inProgress ? '<div class="banner blue">仅展示检测进度。处理延迟 1 条，请联系运维核查。</div>' : ''}${rows.length ? table(labels, entries) + pager(rows.length, p, '条案件') : empty('当前条件下暂无案件')}</section>`
}
function caseDetail(c) {
  if (!c || pending || c.status === 'processing' || !allowed[role].includes('review')) return
  if (c.status === 'removed') {
    show(
      drawer,
      types[c.k] + '审核',
      `<small>${info(c)}</small><div class="note">目标已下架，不再展示原文和配图。</div>`,
      button('close', '关闭'),
    )
    return
  }
  selected = c
  const k = c.k,
    target = k === 'report' ? c.target : k,
    active = c.status === 'pending'
  const bad = scene === 'bad' && target === 'feedback'
  const body = {
    wish:
      c.index === 0
        ? '期末周快到了，想试试连续七天早起自习。每天留一个小任务给我吧，开盒后我会逐个打卡！'
        : '想给自己定个小目标，邀请大家提供一些容易坚持的建议。',
    comment: '我们可以一起复习，每天晚上互相打卡。',
    task: c.period === '冬日企划' ? '和同伴一起整理今天的错题，给彼此讲一遍。' : taskCopy[c.index % 2],
    reply: '这个主意好，我也去写一张！',
    feedback: '傍晚绕着湖边走了一圈，把今天的晚霞带给大家。',
  }
  const attached = target === 'feedback' || target === 'reply'
  const details = `<div class="spread"><small>${info(c)}</small>${tag(stateNames[c.status], active ? 'amber' : 'neutral')}</div>
 <div><small>${k === 'wish' ? '心愿标题' : '关联心愿'}</small><h2>${c.title}</h2></div>
 ${attached ? `<div class="note"><small>关联任务 · 版本 2</small><p>${taskCopy[target === 'reply' ? 0 : 1]}</p></div>` : ''}
 <div class="card"><h3>${k === 'report' ? '被举报的' : ''}${types[target]}${target === 'task' ? ' · 学习' : ''}</h3>${target === 'comment' ? '<small>本版送审昵称 · 五月晴</small>' : target === 'task' ? '<small>本版公开称呼 · 南风同学</small>' : ''}<p>${body[target]}</p>${target === 'feedback' ? (active || c.status === 'approved' ? photos(3, bad) : '<small>原图已不可用</small>') : ''}
 ${bad ? '<div class="error">有一张图不可用，暂不能通过或下架。请先核查图片。</div>' + button('restore', '模拟图片恢复') : ''}</div>
 ${k === 'report' ? '<div><h3>举报原因</h3><p>这条内容疑似包含不当引导，请帮忙核查。</p></div>' : ''}
 ${active && k === 'feedback' ? '<div class="hint">请核对本版文字和全部配图。反馈通过后只标记对应任务已完成。</div>' : ''}
 ${active && k === 'task' ? '<div class="hint">审核通过后计入任务数，新卡的类别和称呼立即展示。正文最早于开盒时公开。</div>' : ''}`
  let tools = button('close', '关闭')
  if (active) {
    if (content(k) && role === 'super') tools += button('escalate', '升级危机', 'danger')
    tools += button('reject', k === 'report' ? '驳回举报' : '驳回', 'danger')
    tools +=
      k === 'report'
        ? button('remove', '下架目标', 'solid', bad ? 'disabled' : '')
        : button('approve', '通过', 'primary', bad ? 'disabled' : '')
  } else if (c.status === 'approved' && !content(k))
    tools += button('remove', '下架', 'danger', bad ? 'disabled' : '')
  show(drawer, types[k] + '审核', details, tools)
}
function actionLabel(c, act) {
  if (act === 'escalate') return '升级危机'
  if (c.k === 'report') return act === 'reject' ? '驳回举报' : '下架被举报的' + types[c.target]
  return actions[act] + types[c.k]
}
function confirmDecision(act) {
  const c = selected
  decision = act
  const why = act !== 'approve',
    both = act === 'reject' && content(c.k)
  const target = c.k === 'report' ? c.target : c.k
  const effect = {
    task: '根任务、楼内回复与本版完成反馈将停止展示，任务数与评论数随之更新。',
    reply: '只下架这条任务回复。任务和对应的完成反馈保持原状。',
    feedback: '这份反馈和配图将停止展示，仅取消对应任务的完成标记。',
  }
  let notice =
    act === 'remove'
      ? effect[target]
      : act === 'approve'
        ? '请确认已核对当前版本与全部配图。通过后的发布状态以回执为准。'
        : act === 'escalate'
          ? '该案件将移交危机专岗，从普通待办中移除。'
          : c.k === 'feedback'
            ? '愿主会看到驳回原因。请勿填写内部审核记录或个人隐私。'
            : c.k === 'report'
              ? '举报将被驳回，被举报内容保持原状。'
              : '本次提交将被驳回。'
  const field = (id, label) =>
    `<label class="field">${label}<textarea id="${id}" rows="3" required placeholder="必填，最多 ${both ? '2000 字节' : '500 字'}"></textarea><small id="${id}-count"></small></label>`
  show(
    modal,
    '确认' + actionLabel(c, act),
    `<div><small>${info(c)}</small><h3>${c.title}</h3></div><div class="banner ${act === 'approve' ? 'note' : 'amber'}">${notice}</div>${why ? field('reason', act === 'escalate' ? '升级原因' : actions[act] + '原因') : ''}${both ? field('suggest', '修改建议') : ''}`,
    button('close', '返回核对') +
      button(
        'commit',
        '确认' + (actions[act] || '升级'),
        act === 'approve' ? 'primary' : 'solid',
        why ? 'disabled' : '',
      ),
  )
  function validate() {
    let ok = true
    for (const field of modal.querySelectorAll('textarea')) {
      const raw = field.value.trim()
      const n = both ? new TextEncoder().encode(raw).length : [...raw].length,
        limit = both ? 2000 : 500
      const count = $('#' + field.id + '-count')
      count.textContent = `${n} / ${limit} ${both ? '字节' : '字'}`
      count.classList.toggle('error', n > limit)
      ok &&= !!n && n <= limit
    }
    modal.querySelector('[data-act="commit"]').disabled = !ok
  }
  if (why) {
    modal.oninput = validate
    validate()
    $('#reason').focus()
  }
}
function finish(cmd, verified = false) {
  const { c, act, label } = cmd
  if (c.version !== cmd.version || scene === 'conflict') {
    c.version++
    scene = ''
    result = `<b>版本冲突 · ${subject(c)}</b><p>其他审核员已更新案件，原决定未覆盖。列表已更新，请重新核对。</p>`
  } else {
    c.status = { approve: 'approved', reject: 'rejected', remove: 'removed', escalate: 'isolated' }[act]
    c.version++
    const effect = {
      wish: c.index === 1 ? '内容已通过，收集已结束，心愿未发布。' : '内容已通过，心愿已发布。',
      comment: '内容已通过，讨论已发布。',
      task:
        c.period === '冬日企划'
          ? '任务数增加 1，新卡展示类别和称呼，任务正文仍封存。'
          : '任务已通过，按当前可见性展示。',
      feedback: '关联任务已标记完成。',
      reply: '任务回复已公开。',
    }
    const msg = act === 'approve' ? effect[c.k] : act === 'escalate' ? '已移交危机专岗。' : '操作已生效。'
    result = `<b>${verified ? '原决定已核实' : '审核回执'} · ${label}</b><p>${c.period} · ${msg}</p>`
    positions[c.k].page = 1
  }
  pending = null
  render()
  main.focus()
  window.scrollTo(0, 0)
}
function commit() {
  if (!selected || pending || !decision || !allowed[role].includes('review')) return
  const cmd = {
    c: selected,
    act: decision,
    version: selected.version,
    label: actionLabel(selected, decision),
    reason: $('#reason')?.value.trim(),
    suggest: $('#suggest')?.value.trim(),
  }
  if (scene === 'revoke') {
    changeRole('none')
    return
  }
  if (scene === 'offline') {
    pending = cmd
    scene = ''
    result = ''
    render()
    show(
      modal,
      '审核结果待核实',
      `<div><small>${info(cmd.c)}</small><h3>${cmd.label}</h3><p>${cmd.c.title}</p></div><p>确认时网络中断。已保留原决定，关闭窗口后仍可核实。</p>`,
      button('close', '稍后核实') + button('verify', '核实原决定', 'primary'),
    )
    return
  }
  finish(cmd)
}
const scenes = {
  newyear: '新年模板 · 可编辑',
  winter: '已开始 · 只读',
  withdraw: '撤回带回复的任务',
  hidden: '半匿名用户开启隐藏',
  open: '到达开盒时间',
  missing: '未返回计数',
  error: '读取失败',
  loading: '加载中',
  bad: '第三张图不可用',
  conflict: '并发版本冲突',
  offline: '确认后断网',
  revoke: '确认时撤岗',
}
function scenePanel() {
  const choices = (items) =>
    items.map((k) => button('scene-' + k, scenes[k], scene === k ? 'primary' : '')).join('')
  const section = (route, desc, items) =>
    allowed[role].includes(route)
      ? `<div><h3>${pages[route]}</h3><small>${desc}</small></div><div class="row">${choices(items)}</div>`
      : ''
  const sections = [
    section('template', '对比活动开始前后可修改的内容。', ['newyear', 'winter']),
    section('linked', '撤回场景可对比夏日企划首条心愿的两列计数。', [
      'withdraw',
      'hidden',
      'open',
      'missing',
      'error',
      'loading',
    ]),
    section('review', '选择异常场景后，打开案件并确认决定。', ['bad', 'conflict', 'offline', 'revoke']),
  ].join('')
  show(
    modal,
    '演示场景',
    (sections || '<p>当前岗位没有可用场景，请切换岗位。</p>') +
      '<small>仅演示交互，各场景使用独立样本。重新载入页面会清除本次演示。</small>',
    button('close', '取消') + button('normal', '恢复标准样本', 'primary'),
  )
}
function changeRole(next) {
  draftKinds = [...configEvents.newyear.kinds]
  previewPick = -1
  role = next
  period = period || 'winter'
  scene = ''
  result = ''
  pending = null
  clearFilter()
  Object.values(positions).forEach((p) => {
    p.page = 1
    p.status = 'pending'
  })
  render()
}
function setScene(k) {
  const linkedScene = ['withdraw', 'hidden', 'open', 'missing', 'error', 'loading'].includes(k)
  const route = Object.hasOwn(configEvents, k) ? 'template' : linkedScene ? 'linked' : 'review'
  if (!allowed[role].includes(route)) {
    modal.close()
    toast('当前岗位无权查看，请先切换岗位。')
    return
  }
  if (pending) {
    modal.close()
    toast('请先核实原审核决定。')
    return
  }
  if (route === 'template') {
    scene = ''
    history.replaceState(null, '', k === 'newyear' ? '#template' : '#template?event=' + k)
    navigate()
    return
  }
  clearFilter()
  result = ''
  scene = k
  if (linkedScene) {
    period = ['withdraw', 'hidden'].includes(k) ? 'summer' : 'winter'
  } else if (k === 'bad') {
    type = 'feedback'
    positions.feedback = { page: 1, status: 'pending' }
    resetCases()
  } else {
    positions[type] = { page: 1, status: 'pending' }
  }
  view = route
  history.replaceState(null, '', '#' + route)
  render()
}
function changeStatus(s) {
  positions[type] = { page: 1, status: s }
  result = ''
  render()
  $('#status').focus()
}
$('#role').onchange = (e) => changeRole(e.target.value)
main.onchange = (e) => {
  if (e.target.id === 'period') {
    if (e.target.value === 'more') {
      expanded = true
      render()
      $('#period').focus()
      toast('已载入更早期次，请选择。')
      return
    }
    period = e.target.value
    clearFilter()
    scene = ''
    render()
    $('#period').focus()
  } else if (e.target.id === 'status') changeStatus(e.target.value)
}
main.onsubmit = (e) => {
  e.preventDefault()
  q = $('#query').value.trim()
  complete = $('#complete')?.value || ''
  page = 1
  render()
  $('#query').focus()
}
document.addEventListener('click', (e) => {
  const action = e.target.closest('[data-act]')?.dataset.act
  if (!action) return
  const [a, b] = action.split('-')
  if (a === 'close') {
    e.target.closest('dialog').close()
    return
  }
  if (a === 'scene') return b ? setScene(b) : scenePanel()
  if (a === 'normal') {
    configEvents.newyear.kinds = [...initialKinds]
    draftKinds = [...initialKinds]
    previewPick = -1
    period = 'winter'
    scene = ''
    pending = null
    result = ''
    resetCases()
    clearFilter()
    Object.values(positions).forEach((p) => {
      p.page = 1
      p.status = 'pending'
    })
    render()
    return
  }
  if (!allowed[role].includes(view)) return
  if (view === 'template') return editKinds(a, Number(b))
  if (a === 'page') {
    if (view === 'review') positions[type].page = Number(b)
    else page = Number(b)
    render()
    main.focus()
    window.scrollTo(0, 0)
  } else if (a === 'reset') {
    clearFilter()
    render()
    $('#query').focus()
  } else if (a === 'wish') wishDetail(Number(b))
  else if (a === 'retry') {
    scene = 'loading'
    render()
  } else if (a === 'zoom')
    show(zoom, '晚霞配图 ' + (Number(b) + 1), `<img src="${landscape(Number(b))}" alt="晚霞示意图">`)
  else if (a === 'tab') {
    type = b
    result = ''
    render()
    document.querySelector(`[data-act="tab-${type}"]`).focus()
  } else if (a === 'case') caseDetail(cases[Number(b)])
  else if (a === 'processing') changeStatus('processing')
  else if (a === 'restore') {
    scene = ''
    caseDetail(selected)
    $('#scene').innerHTML = icon('tune') + '演示场景'
  } else if (['approve', 'reject', 'remove', 'escalate'].includes(a)) confirmDecision(a)
  else if (a === 'commit') commit()
  else if (a === 'verify' && pending) finish(pending, true)
  else if (a === 'dismiss') {
    result = ''
    render()
  }
})

// 模板只给出建议名称与顺序。颜色由客户端查完整名称，保存时只提交字符串数组。
const palette = new Map([
  ['好好照顾自己', '#528663'],
  ['给你一点好运', '#bd8b2e'],
  ['去看点新的', '#d57839'],
  ['学点新东西', '#507bc1'],
  ['试一次没试过的', '#8866b8'],
])
const templateKinds = [...palette.keys()]
const initialKinds = ['学习', '生活']
const configEvents = {
  newyear: {
    name: '我的 2027 任务盒',
    phase: '未开始',
    time: '2027.01.01 00:00',
    category: '新年限定',
    tag: '我的2027任务盒',
    kinds: [...initialKinds],
    readonly: false,
  },
  winter: {
    name: '冬日企划',
    phase: '收集中',
    time: '2026.12.26 20:00',
    category: '期末挑战',
    tag: '冬日企划',
    kinds: ['学习', '生活', '运动'],
    readonly: true,
  },
  summer: {
    name: '夏日企划',
    phase: '已开盒',
    time: '2026.06.26 20:00',
    category: '期末挑战',
    tag: '夏日企划',
    kinds: ['学习', '生活', '运动'],
    readonly: true,
  },
}
let templatePeriod = 'newyear',
  draftKinds = [...initialKinds],
  previewPick = -1
function templatePage() {
  if (!Object.hasOwn(configEvents, templatePeriod)) {
    main.innerHTML += empty('无法读取该期配置', '<a href="#events">返回活动列表</a>')
    return
  }
  const event = configEvents[templatePeriod]
  previewPick = -1
  main.append($('#kind-template').content.cloneNode(true))
  $('#kind-name').textContent = event.name
  $('#kind-phase').innerHTML = tag(event.phase, event.readonly ? 'neutral' : '')
  $('#kind-meta').innerHTML = [
    ['活动类别', event.category],
    ['默认标签（话题）', '#' + event.tag],
    ['开盒时间（北京时间）', event.time],
  ]
    .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
    .join('')
  if (event.readonly) {
    $('#kind-help').textContent = '活动已开始，投递任务类别和顺序已锁定。'
    for (const key of ['use', 'add', 'actions']) $('#kind-' + key).remove()
  }
  drawKinds()
}
function drawKinds(focusIndex) {
  const event = configEvents[templatePeriod],
    items = event.readonly ? event.kinds : draftKinds
  $('#kind-count').textContent = `${items.length} / 50`
  $('#kind-list').innerHTML = items
    .map((item, i) => {
      const n = i + 1
      const op = (key, name, mark, disabled = false) =>
        button(
          key + '-' + i,
          mark,
          'text ' + (key === 'dropKind' ? 'danger' : 'muted'),
          `aria-label="${name}第 ${n} 个类别" title="${name}" ${disabled ? 'disabled' : ''}`,
        )
      return `<div class="kind-row"><small>${String(n).padStart(2, '0')}</small><input data-kind="${i}" aria-label="任务类别 ${n}" value="${esc(item)}" placeholder="输入类别名" ${event.readonly ? 'readonly' : ''} />${event.readonly ? '' : `<div class="kind-order">${op('upKind', '上移', '↑', i === 0)}${op('downKind', '下移', '↓', n === items.length)}${op('dropKind', '删除', '删除')}</div>`}</div>`
    })
    .join('')
  if (!event.readonly) $('#kind-add').disabled = items.length >= 50
  updateKinds()
  if (focusIndex !== undefined) ($('input[data-kind="' + focusIndex + '"]') || $('#kind-add')).focus()
}
function chips(names, enabled) {
  return names
    .map((name, i) => {
      const color = palette.get(name) || '#678080'
      const attrs = `style="--kind:${color}"`
      const label = esc(name || '待填写')
      return enabled
        ? button(
            'pickKind-' + i,
            label,
            'kind-chip',
            `${attrs} aria-pressed="${previewPick === i}" ${!name ? 'disabled' : ''}`,
          )
        : `<span class="kind-chip" ${attrs}>${label}</span>`
    })
    .join('')
}
function updateKinds() {
  const event = configEvents[templatePeriod]
  const items = event.readonly ? event.kinds : draftKinds.map((k) => k.trim())
  $('#kind-preview').innerHTML = chips(items, true) || '<small>请先添加类别</small>'
  if (event.readonly) return
  let error = items.length ? '' : '请至少添加一个类别。'
  const seen = new Map()
  items.forEach((name, i) => {
    const key = name.normalize('NFKC').toLowerCase()
    const issue = !name
      ? '名称不能为空。'
      : [...name].length > 40
        ? '名称不能超过 40 字。'
        : seen.has(key)
          ? `与第 ${seen.get(key)} 个类别重复。`
          : ''
    if (!seen.has(key)) seen.set(key, i + 1)
    $('input[data-kind="' + i + '"]').setAttribute('aria-invalid', String(!!issue))
    if (issue && !error) error = `第 ${i + 1} 个类别${issue}`
  })
  const dirty = JSON.stringify(draftKinds) !== JSON.stringify(event.kinds)
  $('#kind-status').classList.toggle('error', !!error)
  $('#kind-status').textContent =
    error || (dirty ? '有未保存的修改。' : '仅在当前离线页面保存，不会发布活动。')
  $('[data-act="saveKinds"]').disabled = !!error || !dirty
  $('[data-act="undoKinds"]').disabled = !dirty
}
main.addEventListener('input', (e) => {
  if (
    view !== 'template' ||
    !allowed[role].includes(view) ||
    configEvents[templatePeriod]?.readonly !== false ||
    !e.target.matches('[data-kind]')
  )
    return
  draftKinds[Number(e.target.dataset.kind)] = e.target.value
  updateKinds()
})
function editKinds(action, i) {
  if (!Object.hasOwn(configEvents, templatePeriod)) return
  const event = configEvents[templatePeriod]
  if (action === 'pickKind') {
    previewPick = i
    for (const [j, el] of $('#kind-preview').querySelectorAll('button').entries())
      el.setAttribute('aria-pressed', String(i === j))
    return
  }
  if (event.readonly) return
  if (action === 'useTemplate' && draftKinds.length) {
    show(
      modal,
      '替换现有任务类别？',
      `<p>下方 5 个建议类别将替换当前 ${draftKinds.length} 项。套用后仍可编辑，活动类别、默认标签和开盒时间保持不变。</p><div class="kind-chips">${chips(templateKinds, false)}</div>`,
      button('close', '取消') + button('replaceKinds', '确认替换', 'primary'),
    )
    return
  }
  let focus
  if (action === 'useTemplate' || action === 'replaceKinds') {
    modal.close()
    draftKinds = [...templateKinds]
    focus = 0
  } else if (action === 'addKind' && draftKinds.length < 50) {
    draftKinds.push('')
    focus = draftKinds.length - 1
  } else if (action === 'dropKind') {
    draftKinds.splice(i, 1)
    focus = Math.min(i, draftKinds.length - 1)
  } else if (action === 'upKind' || action === 'downKind') {
    focus = i + (action === 'upKind' ? -1 : 1)
    if (focus < 0 || focus >= draftKinds.length) return
    ;[draftKinds[i], draftKinds[focus]] = [draftKinds[focus], draftKinds[i]]
  } else if (action === 'undoKinds') {
    draftKinds = [...event.kinds]
  } else if (action === 'saveKinds' && !$('[data-act="saveKinds"]').disabled) {
    draftKinds = draftKinds.map((name) => name.trim())
    event.kinds = [...draftKinds]
    toast('任务类别已保存在本页，活动未发布。')
  } else return
  previewPick = -1
  drawKinds(focus)
}
window.addEventListener('hashchange', navigate)
navigate()
