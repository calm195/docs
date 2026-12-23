'use strict'
const B = window.Box
const $ = (id) => document.getElementById(id)
const main = $('main'),
  sheet = $('sheet'),
  question = $('question'),
  photo = $('photo')
const small = window.matchMedia('(max-width:1060px)')
const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const time = (v) => String(v).slice(0, 16).replace('T', ' ')
const icons = {
  menu: 'M3 6h18M3 12h12M3 18h18m0-9-3 3 3 3',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
  reset: 'M4 11a8.4 8.4 0 1 1 .4 4M4 5v6h6',
  phone: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2',
  right: 'M9 6l6 6-6 6',
  plus: 'M5 12h14M12 5v14',
  close: 'M6 6l12 12M6 18 18 6',
  check: 'M4 12l5 5L20 6',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v6m0 3v.2',
  box: 'M3 8h18v4H3ZM5 12v9h14v-9M12 8v13M12 8C3 9 5 1 9 3c1.5.7 3 5 3 5Zm0 0c9 1 7-7 3-5-1.5.7-3 5-3 5Z',
  history: 'M3 8h18v12H3ZM2 4h20v4H2ZM9 12h6',
  review: 'M12 2q4 3 8 3v7q0 6-8 10-8-4-8-10V5q4 0 8-3ZM8 12l3 3 5-6',
  daily: 'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4m-8 8 3 2 4-4',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6m-3-3v6',
  lock: 'M5 10h14v11H5Zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2',
  forward: 'M4 5v14l9-7ZM14 5l8 7-8 7',
}
const icon = (name, size = 17) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`
document
  .querySelectorAll('[data-icon]')
  .forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)))
const pages = {
  events: ['活动运营', '任务盒活动', 'box'],
  history: ['活动运营', '活动历史', 'history'],
  reviews: ['内容治理', '任务盒审核', 'review'],
  daily: ['包分配', '每日任务库', 'daily'],
}
const phases = {
  draft: ['未开启', ''],
  scheduled: ['未开始', 'blue'],
  collecting: ['收集中', 'green'],
  paused: ['已停收', 'amber'],
  open: ['已开盒', 'blue'],
  closed: ['已开盒', 'blue'],
}
const statuses = {
  ready: ['通过待确认', 'blue'],
  pending: ['待审核', 'amber'],
  approved: ['已通过', 'green'],
  rejected: ['已驳回', 'red'],
  removed: ['已下架', ''],
  withdrawn: ['已撤回', ''],
}
const button = (act, label, style = 'link', id = '', ico = '') =>
  `<button type="button" class="${style}" data-act="${act}" data-id="${esc(id)}">${ico ? icon(ico) : ''}${esc(label)}</button>`
const close = () =>
  `<button type="button" class="round" aria-label="关闭" data-act="close">${icon('close', 20)}</button>`
const chip = ([label, style]) => `<span class="chip ${style}">${esc(label)}</span>`
const note = (msg, style = '', ico = 'alert') =>
  `<div class="note ${style}">${icon(ico)}<span>${esc(msg)}</span></div>`
const table = (headers, rows) =>
  rows.length
    ? `<table><thead><tr>${headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<td class="${Array.isArray(cell) ? cell[1] : ''}" data-label="${headers[i]}">${Array.isArray(cell) ? cell[0] : cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : `<div class="empty">${icon('search', 28)}暂无符合条件的记录</div>`
const foot = (total, label = '', right = '时间均为北京时间') =>
  `<div class="foot"><span>共 ${total} ${label}</span><span>${esc(right)}</span></div>`
const field = (label, inner, help = '') =>
  `<label class="field">${esc(label)}${inner}${help ? `<small>${esc(help)}</small>` : ''}</label>`
const options = (pairs, current) =>
  pairs
    .map(
      ([key, label]) =>
        `<option value="${esc(key)}" ${key === current ? 'selected' : ''}>${esc(label)}</option>`,
    )
    .join('')
const facts = (rows) => `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`
const tabs = (groups) =>
  `<div class="tabs">${groups.map(([code, label, count]) => `<button data-act="tab" data-id="${code}" aria-pressed="${code === filter}">${label}<span class="count">${count}</span></button>`).join('')}</div>`
const search = (placeholder) =>
  `<label class="search">${icon('search')}<input id="search" type="search" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}" value="${esc(query)}"></label>`
const matches = (...words) => words.join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
const heading = (extra = '') =>
  `<div class="heading"><div class="row"><span class="glyph">${icon(pages[page][2], 21)}</span><h1>${pages[page][1]}</h1></div>${extra}</div>`
const submit = (id, label) =>
  `<button type="submit" class="btn primary" form="${id}">${esc(label)}</button>`
const cancel = button('close', '取消', 'btn')
const eventId = (id) => B.db.events.find((e) => e.id === id)
const wishes = (e) => B.db.wishes.filter((w) => w.event === e.id && w.status === 'approved')
const tasks = (w) => B.db.tasks.filter((t) => t.wish === w.id && t.status === 'approved')
const completed = (t) => t.feedback?.status === 'approved'
const imageList = (images) =>
  images?.length
    ? `<div class="photo-list">${images.map((url, i) => `<button type="button" data-act="zoom" aria-label="查看图片 ${i + 1}"><img src="${esc(url)}" alt="配图 ${i + 1}"><span>${icon('zoom', 15)}</span></button>`).join('')}</div>`
    : ''
const route = () => (Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'events')
let page = route(),
  role = page === 'reviews' ? 'review' : 'ops',
  period = '',
  query = '',
  filter = 'all',
  historyStatus = 'all',
  reviewStatus = 'pending',
  confirmAction,
  noticeTimer
const ops = () => role === 'ops'
function notify(msg, warn = false) {
  const target = $('notice')
  clearTimeout(noticeTimer)
  ;(sheet.open ? sheet : document.body).append(target)
  target.innerHTML = icon(warn ? 'alert' : 'check', 19) + `<span>${esc(msg)}</span>` + close()
  target.className = warn ? 'warn' : ''
  target.hidden = false
  noticeTimer = setTimeout(
    () => {
      target.hidden = true
    },
    warn ? 6000 : 3000,
  )
}
function dialog(target, title, body, actions, drawer = false) {
  $('notice').hidden = true
  target.className = drawer ? 'drawer' : ''
  target.innerHTML = `<div class="sheet-header"><h2 id="${target.id}-title">${esc(title)}</h2>${close()}</div><div class="sheet-body stack">${body}<p role="alert" class="error"></p></div><div class="sheet-foot">${actions}</div>`
  target.showModal()
}
function problem(target, msg) {
  const alert = target.querySelector('.error')
  alert.textContent = msg
  alert.scrollIntoView({ block: 'nearest' })
}
function dismiss(target) {
  if (target === $('notice')) {
    target.hidden = true
    return
  }
  if (target === sheet && pendingDaily) return problem(sheet, '本次保存结果未知，请先核实原请求。')
  if (target.contains($('notice'))) document.body.append($('notice'))
  if (target === sheet) currentCase = null
  if (target === question) confirmAction = null
  target.close()
  target.replaceChildren()
}
function ask(title, msg, yes, action, reason = false) {
  confirmAction = action
  dialog(
    question,
    title,
    `<p class="copy">${esc(msg)}</p>${reason ? field('处理原因', '<textarea id="reason" required rows="3" placeholder="请说明原因，不要引用封存原文"></textarea>') : ''}`,
    cancel + button('confirm', yes, reason ? 'btn danger' : 'btn primary'),
  )
}
function menu(show) {
  if (small.matches) {
    document.body.classList.toggle('expanded', show)
    $('veil').hidden = !show
  } else document.body.classList.toggle('collapsed', !show)
  $('menu').setAttribute('aria-expanded', String(show))
}
small.addEventListener('change', () => {
  $('veil').hidden = true
  document.body.classList.remove('expanded', 'collapsed')
  menu(!small.matches)
})
function renderClock() {
  $('clock').innerHTML =
    `<div class="row">${icon('clock', 15)}演示时间 · 北京时间</div>${esc(time(B.db.now))}`
}
function render() {
  $('role').value = role
  const [group, title] = pages[page]
  document.title = title + ' · 鲤源池管理端'
  $('crumb').innerHTML = group + icon('right', 14) + `<span>${title}</span>`
  renderClock()
  document.querySelector('nav').innerHTML = Object.entries(pages)
    .map(
      ([key, [section, label, ico]]) =>
        `${key !== 'history' ? `<h3>${section}</h3>` : ''}<a href="#${key}" ${page === key ? 'aria-current="page"' : ''}>${icon(ico, 19)}${label}${(key === 'reviews' && role !== 'review') || (key === 'history' && role === 'review') || (['daily', 'events'].includes(key) && !ops()) ? `<span class="end">${icon('lock', 14)}</span>` : ''}</a>`,
    )
    .join('')
  main.innerHTML = { events: eventsView, history: historyView, reviews: reviewsView, daily: dailyView }[
    page
  ]()
}
function go(next) {
  if (pendingDaily) {
    history.replaceState(null, '', '#daily')
    return
  }
  if (photo.open) dismiss(photo)
  if (question.open) dismiss(question)
  if (sheet.open) dismiss(sheet)
  if (small.matches) menu(false)
  page = next
  filter = 'all'
  query = ''
  historyStatus = 'all'
  reviewStatus = 'pending'
  if (location.hash !== '#' + next) history.pushState(null, '', '#' + next)
  render()
  window.scrollTo(0, 0)
}
function restricted(next) {
  const [name, desc] = {
    review: ['内容审核员', '仅承办审核员可以查阅分配给自己的稿件。'],
    ops: [
      '活动运营',
      page === 'daily' ? '仅限获授权的运营人员维护包分配任务。' : '当前岗位无权更改活动开关或配置。',
    ],
    reader: ['历史查阅员', '查阅历史需要单独授权，不涉及封存内容。'],
  }[next]
  return (
    heading() +
    `<section class="panel empty">${icon('lock', 32)}<h2>当前岗位无权访问</h2><p>${desc}</p>${button('role', '切换至' + name, 'btn primary', next)}</section>`
  )
}

function phaseLabel(e) {
  return chip(phases[B.phase(e)])
}
const settingLabel = (e) =>
  ({
    draft: '开启活动',
    scheduled: '取消预约',
    collecting: '提前关闭',
    paused: '恢复收集',
    open: '关闭入口',
    closed: '恢复入口',
  })[B.phase(e)]
const switchButton = (act, id, enabled, label) =>
  `<button class="switch" type="button" role="switch" aria-checked="${enabled}" aria-label="${esc(label)}" title="${esc(label)}" data-act="${act}" data-id="${esc(id)}">${enabled ? '已开启' : '已关闭'}</button>`
const activeEvents = () => B.db.events.filter((e) => e.locked || e.enabled)
function eventsView() {
  if (!ops()) return restricted('ops')
  const list = B.db.events,
    stages = ['collecting', 'paused', 'scheduled', 'open', 'closed']
  const e = stages.map((s) => list.find((e) => B.phase(e) === s)).find(Boolean)
  const groups = [
    ['all', '全部活动', list.length],
    ['active', '未开盒', activeEvents().filter((e) => !B.revealed(e)).length],
    ['open', '已开盒', list.filter(B.revealed).length],
    ['draft', '未开启', list.filter((e) => B.phase(e) === 'draft').length],
  ]
  const summary = e
    ? `<section class="panel summary">
    <img class="art" src="${B.revealed(e) ? 'open-box' : 'box'}.svg" alt="">
    <div class="hero-title"><div class="row"><h2>${esc(e.name)}</h2>${phaseLabel(e)}</div><p class="muted">${B.revealed(e) ? '任务盒永久有效，可继续讨论与反馈。' : B.phase(e) === 'paused' ? '已停止新增，原定开盒时间不变。' : B.phase(e) === 'scheduled' ? '到达开始时间后自动开放收集。' : '开盒前，投递内容仅限授权审核员查看。'}</p></div>
    <div class="stat"><small>公开心愿</small><div><b>${wishes(e).length}</b> 条</div></div>
    <div class="stat"><small>开盒时间</small><strong>${esc(time(e.reveal))}</strong></div>
    ${B.revealed(e) ? button('history', '查看结果', 'btn', e.id, 'history') : button('advance', B.phase(e) === 'scheduled' ? '演示开始收集' : '演示开盒', 'btn', e.id, 'forward')}
  </section>`
    : ''
  return (
    heading(button('edit-event', '新建活动', 'btn primary', '', 'plus')) +
    summary +
    `<section class="panel"><div class="toolbar">${tabs(groups)}${search('搜索活动名称、类别或标签')}</div><div id="results">${eventTable()}</div></section>`
  )
}
function eventTable() {
  const rows = B.db.events.filter((e) => {
    if (!matches(e.name, e.category, e.tag)) return false
    return (
      filter === 'all' ||
      (filter === 'open' && B.revealed(e)) ||
      (filter === 'draft' && B.phase(e) === 'draft') ||
      (filter === 'active' && !B.revealed(e) && B.phase(e) !== 'draft')
    )
  })
  return (
    table(
      ['活动名称', '收集开始 / 开盒时间', '阶段', '活动开关', '操作'],
      rows.map((e) => [
        [`<strong>${esc(e.name)}</strong><small>${esc(e.tag)}</small>`, 'medium'],
        `<div><time>${esc(time(e.start))}</time><time>${esc(time(e.reveal))}</time></div>`,
        phaseLabel(e),
        switchButton('toggle-event', e.id, e.enabled, settingLabel(e) + ' · ' + e.name),
        `<div class="actions">${button('edit-event', '编辑', 'link', e.id)}${button('inspect', '详情', 'link', e.id)}${B.phase(e) !== 'draft' ? button('history', '查看内容', 'link', e.id) : ''}</div>`,
      ]),
    ) + foot(rows.length, '期活动')
  )
}
function eventEditor(e) {
  if (!ops()) return
  const locked = e?.locked,
    draft = e ? { ...e } : { enabled: false, start: '', reveal: '' }
  const text = (key, label, placeholder, help = '') =>
    field(
      label,
      `<input name="${key}" required value="${esc(draft[key])}" placeholder="${esc(placeholder)}">`,
      help,
    )
  const date = (name, label) =>
    field(label, `<input name="${name}" required type="datetime-local" value="${esc(draft[name])}">`)
  const body = `<form id="event-form" class="stack">
    ${text('name', '活动名称', '例如，冬日任务盒')}
    ${field('活动说明', `<textarea name="intro" rows="3" required placeholder="介绍活动主题、投递方式和开盒规则">${esc(draft.intro)}</textarea>`)}
    ${locked ? note('本期已开始收集。时间、类别与默认标签已锁定。', '', 'lock') : note('使用北京时间。开盒后，已发布的任务盒永久有效。', '', 'clock')}
    <fieldset class="stack" ${locked ? 'disabled' : ''}>
      <div class="pair">${date('start', '开始时间')}${date('reveal', '开盒时间')}</div>
      <div class="pair">${text('category', '临时心愿类别', '例如，冬日任务盒')}${text('tag', '默认标签', '#冬日任务盒', '用户发布时自动带上，不可删改')}</div>
      ${text('kinds', '任务类别', '运动、记录、探索、善意', '至少填写一项，以顿号或逗号分隔，不可重复')}
    </fieldset>
    ${locked ? `<div class="spread"><strong>活动开关</strong>${chip([draft.enabled ? '已开启' : '已关闭', draft.enabled ? 'green' : ''])}</div><small>可在活动列表中单独调整开关，已收任务按原时间开盒。</small>` : `<label class="check"><input type="checkbox" name="enabled" ${draft.enabled ? 'checked' : ''}>开启活动</label><small>开启后按开始时间展示首页入口。未开启的活动仅保存配置。</small>`}
  </form>`
  dialog(sheet, e ? '编辑活动' : '新建活动', body, cancel + submit('event-form', '保存活动'), true)
  const form = $('event-form')
  form.elements.kinds.value = e ? e.kinds.join('、') : ''
  form.onsubmit = (ev) => {
    ev.preventDefault()
    if (!ops() || sheet.querySelector('button[type=submit]').disabled) return
    const data = Object.fromEntries(new FormData(form))
    if (!locked) {
      data.enabled = Boolean(data.enabled)
      data.kinds = data.kinds.split(/[,、，]/u)
    }
    try {
      B.saveEvent({ ...draft, ...data })
      dismiss(sheet)
      filter = 'all'
      query = ''
      render()
      notify('活动已保存。')
    } catch (err) {
      problem(sheet, err.message)
    }
  }
}
function toggleEvent(e) {
  if (!ops()) return
  const action = settingLabel(e),
    phase = B.phase(e)
  const info = {
    draft: '开启后将按配置时间收集，开始后不能更改时间、类别与默认标签。',
    scheduled: '停止本次预约。尚未开始收集，仍可修改设置后重新开启。',
    collecting: `首页入口将关闭，停止新增心愿和任务。已收任务继续审核，仍于 ${time(e.reveal)} 开盒。`,
    paused: `恢复首页入口与收集，${time(e.reveal)} 准时开盒，不延后。`,
    open: '首页将不再显示本期入口。已发布的任务盒永久有效，讨论与反馈继续开放。',
    closed: '重新显示本期首页入口。已开盒的任务不会再次封存，不能新增心愿或任务。',
  }
  const input = { ...e, enabled: !e.enabled }
  ask(action + '？', `「${e.name}」\n${info[phase]}`, action, () => {
    B.saveEvent(input)
    render()
    notify(input.enabled ? '活动已开启。' : '活动已关闭。')
  })
}
function advance(e) {
  if (!ops()) return
  if (B.phase(e) === 'scheduled') {
    ask(
      '演示开始收集',
      `将两端演示时间推进到 ${time(e.start)}。所有更早到达开盒时间的活动都会同时开盒。`,
      '推进至开始时间',
      () => {
        if (sheet.open) dismiss(sheet)
        B.advance(e, true)
        go('events')
        notify('已到开始时间，小程序首页已开放活动入口。')
      },
    )
    return
  }
  ask(
    '演示开盒',
    `将演示时间推进到 ${time(e.reveal)}。所有期次同步变化，已通过审核的合规任务可见。可重置演示恢复初始数据。`,
    '推进至开盒时间',
    () => {
      if (sheet.open) dismiss(sheet)
      B.advance(e)
      period = e.id
      go('history')
      notify('已到开盒时间，当前显示本期公开内容。')
    },
  )
}
function inspect(e) {
  if (role === 'review') return
  const data = facts([
    ['活动说明', e.intro],
    ['开始时间', time(e.start)],
    ['开盒时间', time(e.reveal)],
    ['活动开关', e.enabled ? '已开启' : '已关闭'],
    ['心愿类别', e.category],
    ['默认标签', e.tag],
    ['任务类别', e.kinds.join('、')],
    ['有效期', '任务盒永久有效'],
  ])
  const logs = `<section class="rule"><h3>操作记录</h3><ul class="timeline">${e.logs.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></section>`
  const actions =
    (ops() && B.phase(e) !== 'draft' && !B.revealed(e)
      ? button(
          'advance',
          B.phase(e) === 'scheduled' ? '演示开始收集' : '演示开盒',
          'btn left',
          e.id,
          'forward',
        )
      : '') +
    button('close', '关闭', 'btn') +
    (B.phase(e) !== 'draft' ? button('history', '查看内容', 'btn primary', e.id) : '')
  dialog(
    sheet,
    '活动详情',
    `<div class="spread"><h2>${esc(e.name)}</h2>${phaseLabel(e)}</div>${data}${logs}`,
    actions,
    true,
  )
}
// 历史页只取可公开内容。未揭晓时不读取任务，也不生成可由筛选、计数推断的线索。
function historyView() {
  if (role === 'review') return restricted('reader')
  const list = activeEvents()
  const e = list.find((v) => v.id === period) || list[0]
  if (!e) return heading() + '<section class="panel empty">尚无已开启的活动</section>'
  period = e.id
  const open = B.revealed(e)
  const dropdown = options(
    list.map((v) => [v.id, v.name + ' · ' + time(v.start)]),
    period,
  )
  const state = open
    ? `<select aria-label="按任务完成状态筛选" id="completion">${options(
        [
          ['all', '全部心愿'],
          ['done', '有已完成任务'],
          ['todo', '有未完成任务'],
        ],
        historyStatus,
      )}</select>`
    : ''
  const info = open
    ? note('仅展示合规的公开内容。活动关闭后，已发布的任务盒仍永久有效。', 'good', 'check')
    : note('开盒前，活动历史仅展示已公开的心愿。任务、参与情况和反馈均不可见。', '', 'lock')
  return (
    heading(button('inspect', '活动详情与记录', 'btn', e.id, 'history')) +
    `<section class="panel padded stack">
    <div class="spread"><div class="row"><select id="period" aria-label="选择活动期次">${dropdown}</select></div>${phaseLabel(e)}</div>
    <div class="row"><strong class="teal">${esc(e.tag)}</strong><span>${esc(e.intro)}</span></div>
    <div class="spread"><span class="muted">${esc(time(e.start))} 开始　${esc(time(e.reveal))} 开盒</span>
    ${!open && ops() ? button('advance', B.phase(e) === 'scheduled' ? '演示开始收集' : '演示开盒', 'link', e.id, 'forward') : ''}</div>
    ${info}
  </section><section class="panel"><div class="toolbar form">${search('搜索心愿标题或愿主')}${state}</div><div id="results">${historyTable()}</div></section>`
  )
}
function historyTable() {
  const e = eventId(period),
    open = B.revealed(e)
  const rows = wishes(e).filter(
    (w) =>
      matches(w.title, w.identity) &&
      (!open ||
        historyStatus === 'all' ||
        tasks(w).some((t) => completed(t) === (historyStatus === 'done'))),
  )
  return (
    table(
      ['心愿', '愿主', '校区', ...(open ? ['公开任务', '已完成'] : []), '操作'],
      rows.map((w) => [
        [`<strong>${esc(w.title)}</strong><small>${esc(time(w.time))}</small>`, 'wide'],
        esc(w.identity),
        esc(w.campus),
        ...(open ? [String(tasks(w).length), String(tasks(w).filter(completed).length)] : []),
        button('wish', '查看详情', 'link', w.id),
      ]),
    ) + foot(rows.length, '条公开心愿')
  )
}
function comments(w, task = '') {
  const rows = B.db.comments.filter((c) => c.status === 'approved' && c.wish === w.id && c.task === task)
  if (!rows.length) return ''
  return `<div class="stack rule"><h3>${task ? '任务回复' : '普通讨论'}</h3>${rows.map((c) => `<div><div class="spread"><strong>${esc(c.identity)}</strong><time>${esc(time(c.time))}</time></div><p class="copy">${esc(c.body)}</p></div>`).join('')}</div>`
}
function wishDetail(w) {
  if (role === 'review' || w?.status !== 'approved' || period !== w.event) return
  const e = eventId(w.event)
  const head = `<div class="stack"><div><h2>${esc(w.title)}</h2><small>${esc(w.identity)} · ${esc(w.campus)} · ${esc(time(w.time))}</small></div><p class="copy">${esc(w.body)}</p>${imageList(w.images)}<div class="row"><span class="mini">${esc(e.tag)}</span><span class="muted">永久有效</span></div></div>`
  const taskCard = (t, i) => `<article class="block">
    <div class="spread"><h3>${i + 1} · ${esc(t.kind)}</h3>${completed(t) ? chip(['已完成', 'green']) : chip(['未完成', ''])}</div>
    <small>${esc(t.identity)} · ${esc(time(t.visibleFrom || e.reveal))}</small><p class="copy">${esc(t.body)}</p>
    ${completed(t) ? `<section class="block"><strong class="teal">愿主反馈</strong><p class="copy">${esc(t.feedback.body)}</p>${imageList(t.feedback.images)}<time>${esc(time(t.feedback.time))}</time></section>` : ''}
    ${comments(w, t.id)}</article>`
  const body = B.revealed(e)
    ? `<h3 class="rule">公开任务 · ${tasks(w).length}</h3>${tasks(w).map(taskCard).join('') || note('暂无可见任务。')}${comments(w)}`
    : note(`本期将于 ${time(e.reveal)} 开盒。封存期间不展示任务。`, '', 'lock')
  dialog(sheet, '心愿详情', head + body, button('close', '关闭', 'btn'), true)
}

const typeLabel = { wish: '心愿', task: '任务', feedback: '完成反馈', comment: '普通讨论' }
// 案件侧只提供本次审核所需的上下文。封存中的已审任务不从审核历史回显。
function cases() {
  if (role !== 'review') return []
  const rows = []
  for (const w of B.db.wishes) {
    const e = eventId(w.event)
    if (!e) continue
    const add = (type, item, task = null) => {
      if (!item || !['pending', 'approved', 'ready'].includes(item.status)) return
      if (item.status === 'approved' && type === 'task' && !B.revealed(e)) return
      rows.push({ type, item, w, e, task })
    }
    add('wish', w)
    if (w.status !== 'approved') continue
    const all = B.db.tasks.filter((t) => t.wish === w.id)
    for (const t of all) {
      add('task', t)
      if (t.status === 'approved' && B.revealed(e)) add('feedback', t.feedback, t)
    }
    if (B.revealed(e)) {
      for (const c of B.db.comments.filter((c) => c.wish === w.id)) {
        const target = all.find((t) => t.id === c.task && t.status === 'approved')
        if (!c.task || target) add('comment', c, target)
      }
    }
  }
  return rows
    .filter((x) => x.item.status === reviewStatus)
    .sort((a, b) => b.item.time.localeCompare(a.item.time))
}
function reviewsView() {
  if (role !== 'review') return restricted('review')
  const rows = cases()
  const groups = [
    ['all', '全部', rows.length],
    ...Object.entries(typeLabel).map(([key, label]) => [
      key,
      label,
      rows.filter((x) => x.type === key).length,
    ]),
  ]
  const filtered = rows.filter((r) => filter === 'all' || filter === r.type)
  const status = `<select id="review-status" aria-label="审核状态">${options(
    [
      ['pending', '待审核'],
      ['approved', '已通过 · 可治理'],
      ['ready', '通过待确认'],
    ],
    reviewStatus,
  )}</select>`
  const list = table(
    ['类型', '关联心愿', '所属活动', '提交时间', '操作'],
    filtered.map(({ type, item, w, e }) => [
      `<span class="mini">${typeLabel[type]}</span>`,
      [
        `<div><strong>${esc(w.title)}</strong><small>${esc(w.campus)} · 愿主 ${esc(w.identity)}</small></div>`,
        'medium',
      ],
      `<div>${esc(e.name)}<small>${esc(e.start.slice(0, 10))} 开始</small></div>`,
      `<time>${esc(time(item.time))}</time>`,
      button('review', item.status === 'pending' ? '审核内容' : '查看详情', 'link', item.id),
    ]),
  )
  return (
    heading() +
    note('仅限查看本人承办的审核内容。开盒前，审核通过的任务仍会封存。', '', 'lock') +
    `<section class="panel"><div class="toolbar">${tabs(groups)}${status}</div>${list}${foot(filtered.length, '条记录')}</section>`
  )
}
let currentCase
function reviewDetail(id) {
  const row = cases().find((x) => x.item.id === id)
  if (!row) return
  currentCase = row
  const { type, item, w, e, task } = row
  const pending = item.status === 'pending'
  const desc = facts([
    ['活动名称', e.name],
    ['开盒时间', time(e.reveal)],
    ['所属心愿', w.title],
    ['愿主', w.identity],
  ])
  const original = task
    ? `<section class="block"><h3>对应任务 · ${esc(task.kind)}</h3><p class="copy">${esc(task.body)}</p><small>${esc(task.identity)} · ${esc(time(task.time))}</small></section>`
    : ''
  const tips = {
    wish: w.reconfirm
      ? '收集曾中断。审核通过后，须由愿主在收集期间重新确认发布。'
      : B.phase(e) === 'collecting'
        ? '经审核通过且仍符合本期收集条件，心愿方可公开。'
        : '本期已停止收集，审核通过也不会自动发布。',
    task: B.revealed(e)
      ? '本期已开盒。通过后合规任务将出现在原心愿下。'
      : '通过后仍将封存，须到开盒时间才可公开。',
    feedback: '反馈与完成标记同时公开。请一并核对文字和所有配图。',
    comment: '通过后作为普通讨论公开，不计入任务。',
  }
  const content = `<section class="block">
    <div class="spread"><h3>${typeLabel[type]}${item.kind ? ' · ' + esc(item.kind) : ''}</h3>${chip(statuses[item.status])}</div>
    <small>署名 ${esc(item.identity || w.identity)} · ${esc(time(item.time))}</small>
    <p class="copy">${esc(item.body)}</p>${imageList(item.images)}</section>`
  const actions = pending
    ? button('reject', '驳回', 'btn danger') + button('approve', '审核通过', 'btn primary')
    : button('close', '关闭', 'btn') +
      (item.status === 'approved' ? button('remove', '下架内容', 'btn danger') : '')
  dialog(
    sheet,
    typeLabel[type] + (pending ? '审核' : '详情'),
    desc + original + content + (pending ? note(tips[type], 'good', 'review') : ''),
    actions,
    true,
  )
  if (pending)
    sheet
      .querySelectorAll('img')
      .forEach((img) =>
        img.addEventListener('error', () => problem(sheet, '配图暂时无法读取，暂不能通过。')),
      )
}
function decide(status) {
  if (role !== 'review' || !currentCase) return
  const { type, item, e } = currentCase,
    approve = status === 'approved'
  if (
    approve &&
    Array.from(sheet.querySelectorAll('img')).some((img) => !img.complete || !img.naturalWidth)
  )
    return problem(sheet, '请等全部配图加载完成后再通过。')
  const label = approve ? '审核通过' : status === 'removed' ? '下架' : '驳回'
  let msg =
    status === 'removed'
      ? '内容及其关联反馈将不再公开。'
      : '原因仅用于审核记录，封存期间提交者仅能查看状态。'
  if (approve)
    msg =
      type === 'task' && !B.revealed(e)
        ? '任务通过后继续封存，按原期开盒。'
        : type === 'feedback'
          ? '确认反馈文字和全部配图均合规。通过后，该任务将标记为已完成。'
          : '确认已核对本次提交的全部内容。'
  ask(
    label + '该' + typeLabel[type] + '？',
    msg,
    '确认' + label,
    (reason) => {
      if (role !== 'review') return
      const result = B.review(type, item.id, status, reason)
      currentCase = null
      dismiss(sheet)
      render()
      notify(
        result.status === 'ready'
          ? '心愿已审过，未自动发布。'
          : result.status === 'approved' && type === 'task' && !B.revealed(e)
            ? '审核通过，任务仍封存。'
            : `${typeLabel[type]}${statuses[result.status][0]}。`,
      )
    },
    !approve,
  )
}

// 包分配使用本页独立的每日任务库，保存回执与列表回读分别演示。
function dailySeed() {
  return [
    { id: 'd1', body: '互相分享一首最近单曲循环的歌。', kind: 'online', day: 0, enabled: true },
    {
      id: 'd2',
      body: '晚饭后一起沿湖散步，聊聊校园里最喜欢的角落。',
      kind: 'offline',
      day: 2,
      enabled: true,
    },
    {
      id: 'd3',
      body: '用三个关键词介绍自己的家乡，看看对方能猜中几个。',
      kind: 'online',
      day: 1,
      enabled: true,
    },
    {
      id: 'd4',
      body: '约好时间一起去图书馆，挑一本书推荐给对方。',
      kind: 'offline',
      day: 3,
      enabled: false,
    },
  ]
}
let daily = dailySeed(),
  pendingDaily = null,
  staleDaily = null,
  first = ''
const eligible = (t) => t.enabled && t.day <= 1
function dailyView() {
  if (!ops()) return restricted('ops')
  const list = staleDaily || daily
  const chosen = list.find((t) => t.id === first)
  const banner = staleDaily
    ? `<div class="note warn">${icon('alert')}<div>任务已保存，但列表刷新失败。${button('refresh-daily', '重新读取列表')}</div></div>`
    : ''
  const rows = table(
    ['任务内容', '类型', '最早可分配日', '状态', '操作'],
    list.map((t) => [
      [esc(t.body), 'wide'],
      t.kind === 'online' ? '线上' : '线下',
      t.day ? '第 ' + t.day + ' 天起' : '无天数限制',
      switchButton('daily-toggle', t.id, t.enabled, (t.enabled ? '停用' : '启用') + t.body),
      button('daily-edit', '编辑任务', 'link', t.id),
    ]),
  )
  return (
    heading(button('daily-edit', '新建任务', 'btn primary', '', 'plus')) +
    banner +
    `<section class="panel">
    <div class="toolbar form"><div class="row"><strong>首日任务</strong><span class="muted">${chosen && eligible(chosen) ? esc(chosen.body) : '暂无固定任务'}</span></div>${button('choose-first', '选择固定首日任务', 'link')}</div>
    ${rows}${foot(list.length, '项任务', '最早可分配日为 0 时不限制天数')}
  </section>`
  )
}
function dailyEditor(t) {
  const draft = t || { kind: 'online', day: 0, body: '', enabled: true }
  const data = `<form id="daily-form" class="stack">
    <fieldset class="stack">
      <div class="pair">${field(
        '任务类型',
        `<select name="kind">${options(
          [
            ['online', '线上'],
            ['offline', '线下'],
          ],
          draft.kind,
        )}</select>`,
      )}${field('最早可分配日', `<input required type="number" name="day" min="0" max="30" step="1" value="${draft.day}">`)}</div>
      ${field('任务内容', `<textarea rows="4" name="body" required maxlength="1000" placeholder="填写每日任务内容">${esc(draft.body)}</textarea>`)}
      <label class="check"><input type="checkbox" name="enabled" ${draft.enabled ? 'checked' : ''}>启用任务</label>
      <div class="rule">${field(
        '演示保存结果',
        `<select name="scenario">${options(
          [
            ['ok', '正常保存'],
            ['fail', '服务端拒绝'],
            ['unknown', '断网，结果未知'],
            ['stale', '保存成功，列表刷新失败'],
          ],
          'ok',
        )}</select>`,
      )}</div>
    </fieldset>
  </form>`
  dialog(sheet, t ? '编辑任务' : '新建任务', data, cancel + submit('daily-form', '保存任务'))
  const form = $('daily-form')
  form.onsubmit = (ev) => {
    ev.preventDefault()
    if (pendingDaily || !ops()) return
    const { kind, day, body, enabled, scenario } = Object.fromEntries(new FormData(form))
    if (!body.trim()) return problem(sheet, '请填写任务内容。')
    if (scenario === 'fail') return problem(sheet, '服务端拒绝保存，输入已保留。可切换为正常保存后重试。')
    const cmd = {
      id: t?.id || B.id(),
      body: body.trim(),
      kind,
      day: Number(day),
      enabled: Boolean(enabled),
    }
    if (scenario === 'unknown') {
      pendingDaily = cmd
      form.querySelector('fieldset').disabled = true
      sheet.querySelector('.sheet-foot').innerHTML = button('verify', '核实本次操作', 'btn primary')
      sheet.querySelector('.sheet-header button').disabled = true
      return problem(sheet, '网络已断开，保存结果未知。核实将沿用本次请求。')
    }
    saveDaily(cmd, scenario === 'stale')
  }
}
function saveDaily(cmd, stale = false) {
  if (!cmd || !ops()) return
  const i = daily.findIndex((t) => t.id === cmd.id)
  staleDaily = stale ? [...daily] : null
  if (i < 0) daily.unshift(cmd)
  else daily[i] = cmd
  pendingDaily = null
  dismiss(sheet)
  render()
  notify(stale ? '任务已保存，列表刷新失败。' : '任务已保存。', stale)
}
function chooseFirst() {
  const rows = daily.filter(eligible)
  dialog(
    sheet,
    '选择固定首日任务',
    note('仅可选择已启用且首日可分配的任务。') +
      (rows
        .map(
          (t) =>
            `<div class="spread rule"><p>${esc(t.body)}</p>${button('first', '设为固定首日任务', 'link', t.id)}</div>`,
        )
        .join('') || '<p>暂无可用的首日任务</p>'),
    cancel,
  )
}

function switchRole(next) {
  if (pendingDaily) return
  role = next
  $('notice').hidden = true
  currentCase = null
  go({ review: 'reviews', reader: 'history', ops: page === 'daily' ? 'daily' : 'events' }[role])
}
function reset() {
  ask('重置演示？', '小程序与管理端的演示记录及时间将恢复初始状态。', '重置演示', () => {
    daily = dailySeed()
    first = ''
    staleDaily = null
    period = ''
    B.reset()
    go(page)
    notify('演示已重置。')
  })
}
const actions = {
  'hide-menu': () => menu(false),
  menu: () =>
    menu(
      small.matches
        ? !document.body.classList.contains('expanded')
        : document.body.classList.contains('collapsed'),
    ),
  close: (_, button) => dismiss(button.closest('dialog,#notice')),
  confirm: () => {
    const reason = $('reason')?.value.trim() || ''
    if ($('reason') && !reason) return problem(question, '请填写处理原因。')
    try {
      const confirm = confirmAction
      confirmAction = null
      confirm(reason)
      if (question.open) dismiss(question)
    } catch (err) {
      dismiss(question)
      if (sheet.open) problem(sheet, err.message)
      else notify(err.message, true)
    }
  },
  reset,
  role: switchRole,
  tab: (id) => {
    filter = id
    render()
  },
  'edit-event': (id) => eventEditor(eventId(id)),
  'toggle-event': (id) => toggleEvent(eventId(id)),
  inspect: (id) => inspect(eventId(id)),
  history: (id) => {
    period = id
    go('history')
  },
  advance: (id) => advance(eventId(id)),
  wish: (id) => wishDetail(B.db.wishes.find((w) => w.id === id)),
  review: reviewDetail,
  approve: () => decide('approved'),
  reject: () => decide('rejected'),
  remove: () => decide('removed'),
  zoom: (_, btn) => {
    const image = btn.querySelector('img').cloneNode()
    photo.innerHTML = `<div class="spread"><strong>${esc(image.alt)}</strong>${close()}</div>`
    photo.append(image)
    photo.showModal()
  },
  'refresh-daily': () => {
    staleDaily = null
    render()
    notify('已重新读取列表。')
  },
  'daily-edit': (id) => dailyEditor(daily.find((t) => t.id === id)),
  'daily-toggle': (id) => {
    const t = daily.find((t) => t.id === id)
    if (!t) return
    t.enabled = !t.enabled
    render()
    notify(t.enabled ? '任务已启用。' : '任务已停用。')
  },
  'choose-first': chooseFirst,
  first: (id) => {
    const t = daily.find((t) => t.id === id)
    if (!t || !eligible(t)) return
    first = id
    dismiss(sheet)
    render()
    notify('固定首日任务已更新。')
  },
  verify: () => saveDaily(pendingDaily),
}
document.addEventListener('click', (ev) => {
  const link = ev.target.closest('nav a')
  if (link) {
    ev.preventDefault()
    go(link.hash.slice(1))
    return
  }
  const trigger = ev.target.closest('button[data-act]')
  if (!trigger || trigger.disabled) return
  const { act, id } = trigger.dataset
  if (['daily-edit', 'daily-toggle', 'choose-first', 'first', 'verify'].includes(act)) {
    if (!ops()) return
    if (staleDaily) return notify('刚才的任务已保存，请先重新读取列表。', true)
  }
  actions[act]?.(id, trigger)
})
document.addEventListener('input', (ev) => {
  if (ev.target.id !== 'search') return
  query = ev.target.value
  $('results').innerHTML = page === 'events' ? eventTable() : historyTable()
})
document.addEventListener('change', (ev) => {
  const el = ev.target
  if (el.id === 'role') switchRole(el.value)
  if (el.id === 'period') {
    period = el.value
    historyStatus = 'all'
    query = ''
    render()
  }
  if (el.id === 'completion') {
    historyStatus = el.value
    render()
  }
  if (el.id === 'review-status') {
    reviewStatus = el.value
    filter = 'all'
    render()
  }
})
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && !$('veil').hidden) {
    ev.preventDefault()
    menu(false)
    $('menu').focus()
  }
})
for (const dlg of [sheet, photo, question]) {
  dlg.addEventListener('cancel', (ev) => {
    ev.preventDefault()
    dismiss(dlg)
  })
}
window.addEventListener('hashchange', () => go(route()))
B.onChange(() => {
  if (page === 'daily') {
    renderClock()
    return
  }
  if (photo.open) dismiss(photo)
  if (question.open) dismiss(question)
  if (sheet.open) {
    if ($('event-form')) {
      const submit = sheet.querySelector('button[type=submit]')
      submit.disabled = true
      problem(sheet, '演示数据已更新，请关闭后重新核对。')
    } else {
      dismiss(sheet)
      notify('内容已更新，请重新查看。')
    }
  }
  currentCase = null
  render()
})
menu(!small.matches)
render()
