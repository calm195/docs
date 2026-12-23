'use strict'

;(() => {
  const { events, wishes, now, phase, phases, time, escape, eventLabel } = BoxDemo
  const workspace = document.querySelector('#workspace')
  const drawer = document.querySelector('#drawer')
  const role = document.querySelector('#role')
  const reply = document.querySelector('#reply')
  const toast = document.querySelector('#toast')
  const menu = document.querySelector('#menu')
  const routes = {
    events: { title: '活动列表', permission: 'config' },
    history: { title: '操作历史', permission: 'history' },
    wishes: { title: '关联心愿盒', permission: 'history' },
    reviews: { title: '任务盒审核', permission: 'review' },
  }
  const logs = new Map()
  const log = (event, action, at, enabled = event.enabled) => ({
    action,
    at,
    config: { ...event, enabled, kinds: [...event.kinds] },
  })
  for (const event of events) {
    const entries = [log(event, '新建活动', event.created, false)]
    if (event.activated) entries.unshift(log(event, '开启活动', event.activated, true))
    if (event.deactivated) entries.unshift(log(event, '关闭入口', event.deactivated, false))
    logs.set(event.key, entries)
  }
  let selectedKey = events[0].key
  let wishQuery = ''
  let completion = ''
  let eventQuery = ''
  let eventPhase = ''
  let originalFocus
  let pending
  let operationTime = now
  let toastTimer
  let remaining = 0
  let start = 0
  let pointed = false
  let focused = false
  function stopTimer() {
    if (toastTimer !== undefined) {
      clearTimeout(toastTimer)
      remaining = Math.max(0, remaining - (performance.now() - start))
      toastTimer = undefined
    }
  }
  function hideNotice() {
    stopTimer()
    toast.hidden = true
    pointed = focused = false
  }
  function resume() {
    if (pointed || focused || toast.hidden || toastTimer !== undefined) return
    start = performance.now()
    toastTimer = setTimeout(hideNotice, remaining)
  }
  function notify(message, ms = 3000) {
    hideNotice()
    document.querySelector('#toast-text').textContent = message
    toast.hidden = false
    remaining = ms
    resume()
  }
  toast.querySelector('button').addEventListener('click', hideNotice)
  toast.addEventListener('focusin', () => {
    focused = true
    stopTimer()
  })
  toast.addEventListener('focusout', () => {
    focused = false
    resume()
  })
  function pointerInside(inside) {
    if (pointed === inside) return
    pointed = inside
    if (inside) stopTimer()
    else resume()
  }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch' || toast.hidden) return
      const b = toast.getBoundingClientRect()
      pointerInside(
        !drawer.open &&
          e.clientX >= b.left &&
          e.clientX <= b.right &&
          e.clientY >= b.top &&
          e.clientY <= b.bottom
      )
    },
    { passive: true }
  )
  window.addEventListener('pointerout', (e) => {
    if (!e.relatedTarget) pointerInside(false)
  })
  function allowed(view) {
    return role.value === 'all' || routes[view]?.permission === role.value
  }
  function opened(event) {
    return ['open', 'closed'].includes(phase(event))
  }
  function route() {
    const [view = '', key] = location.hash.slice(1).split('/')
    return { view: view || Object.keys(routes).find(allowed) || 'events', key }
  }
  function selected() {
    return events.find((e) => e.key === selectedKey)
  }
  function phaseBadge(event) {
    const value = phase(event)
    return '<span class="badge ' + value + '">' + phases[value] + '</span>'
  }
  function selectEvent() {
    return (
      '<label>活动期次<select id="period">' +
      events
        .map(
          (e) =>
            '<option value="' +
            escape(e.key) +
            '"' +
            (e.key === selectedKey ? ' selected' : '') +
            '>' +
            escape(eventLabel(e)) +
            '</option>'
        )
        .join('') +
      '</select></label>'
    )
  }
  function go(view, key) {
    location.hash = view + (key ? '/' + key : '')
  }
  function heading(view, action = '') {
    return (
      '<p class="crumb">任务盒 / ' +
      routes[view].title +
      '</p><div class="heading row-between"><h1>' +
      routes[view].title +
      '</h1>' +
      action +
      '</div>'
    )
  }
  function timeCell(value) {
    const [date, hour] = time(value).split(' ')
    return '<td class="time"><span>' + date + '</span><span>' + hour + '</span></td>'
  }
  function links(e) {
    const key = escape(e.key)
    return (
      '<div class="inline-actions"><button class="link" data-edit="' +
      key +
      '">编辑</button>' +
      (allowed('history')
        ? '<a href="#history/' + key + '">历史</a><a href="#wishes/' + key + '">心愿盒</a>'
        : '') +
      '</div>'
    )
  }
  function toggleButton(event) {
    const shown = pending?.key === event.key ? pending.before.enabled : event.enabled
    const disabled = pending || (phase(event) === 'draft' && now >= Date.parse(event.opens))
    return (
      '<button class="toggle" role="switch" aria-label="' +
      escape(eventLabel(event) + ' 活动开关') +
      '" aria-checked="' +
      shown +
      '" data-toggle="' +
      escape(event.key) +
      '"' +
      (disabled ? ' disabled' : '') +
      '><i aria-hidden="true"></i>' +
      (shown ? '已开启' : '已关闭') +
      '</button>'
    )
  }
  function eventList() {
    const confirmed = (e) => (pending?.key === e.key ? pending.before : e)
    const items = events.filter(
      (e) =>
        [e.name, e.category, e.tag].some((v) => v.includes(eventQuery)) &&
        (!eventPhase || phase(confirmed(e)) === eventPhase)
    )
    const phaseOptions = Object.entries(phases)
      .map(
        ([value, label]) =>
          '<option value="' +
          value +
          '"' +
          (value === eventPhase ? ' selected' : '') +
          '>' +
          (value === 'open' ? '已开盒 · 入口开' : value === 'closed' ? '已开盒 · 入口关' : label) +
          '</option>'
      )
      .join('')
    const table = items.length
      ? '<div class="scroll-table"><table><thead><tr>' +
        ['活动名称', '开始时间', '开盒时间', '类别', '标签', '阶段', '开关', '操作']
          .map((x) => '<th scope="col">' + x + '</th>')
          .join('') +
        '</tr></thead><tbody>' +
        items
          .map(
            (e) =>
              '<tr><th scope="row">' +
              escape(e.name) +
              '</th>' +
              timeCell(e.starts) +
              timeCell(e.opens) +
              '<td>' +
              escape(e.category) +
              '</td><td><span class="tag">' +
              escape(e.tag) +
              '</span></td><td>' +
              phaseBadge(confirmed(e)) +
              '</td><td>' +
              toggleButton(e) +
              '</td><td>' +
              links(e) +
              '</td></tr>'
          )
          .join('') +
        '</tbody></table></div>'
      : '<p class="empty">没有符合条件的活动。</p>'
    return (
      heading(
        'events',
        '<button class="primary" data-edit=""' + (pending ? ' disabled' : '') + '>新建活动</button>'
      ) +
      '<section class="panel"><form id="event-filter" class="toolbar"><label>搜索活动<input name="q" type="search" placeholder="活动名称、类别或标签" value="' +
      escape(eventQuery) +
      '"></label><label>阶段<select name="phase"><option value="">全部阶段</option>' +
      phaseOptions +
      '</select></label><button>查询</button></form>' +
      (pending
        ? '<div class="warn">开关结果待核实。 <button data-verify>核实本次切换</button></div>'
        : '') +
      table +
      '</section>'
    )
  }
  function configRows(e) {
    return (
      '<dl>' +
      [
        ['活动名称', e.name],
        ['活动内容', e.description],
        ['开始时间', time(e.starts)],
        ['开盒时间', time(e.opens)],
        ['类别', e.category],
        ['标签', e.tag],
        ['任务类别', e.kinds.join('、')],
        ['开关', e.enabled ? '已开启' : '已关闭'],
      ]
        .map(([k, v]) => '<dt>' + k + '</dt><dd>' + escape(v) + '</dd>')
        .join('') +
      '</dl>'
    )
  }
  function operationHistory(event) {
    const entries = logs.get(event.key) || []
    return (
      heading('history') +
      '<section class="panel">' +
      selectEvent() +
      (entries.length
        ? '<ol class="records">' +
          entries
            .map(
              (l) =>
                '<li><small>' +
                time(l.at) +
                '</small><h3>' +
                escape(l.action) +
                '</h3><details><summary>当时配置</summary>' +
                configRows(l.config) +
                '</details></li>'
            )
            .join('') +
          '</ol>'
        : '<p class="empty">暂无操作记录。</p>') +
      '</section>'
    )
  }
  function done(w) {
    return w.key === 'leaf'
  }
  function wishList(event) {
    const revealed = opened(event)
    const items = wishes.filter(
      (w) =>
        w.event === event.key &&
        (w.title + w.author).includes(wishQuery) &&
        (!revealed || !completion || (completion === 'done' ? done(w) : !done(w)))
    )
    return (
      heading('wishes') +
      '<section class="panel"><form id="wish-filter" class="toolbar">' +
      selectEvent() +
      '<label>搜索心愿<input name="q" type="search" placeholder="标题或愿主" value="' +
      escape(wishQuery) +
      '"></label>' +
      (revealed
        ? '<label>完成进度<select name="completion"><option value="">全部</option><option value="done"' +
          (completion === 'done' ? ' selected' : '') +
          '>含已完成任务</option><option value="todo"' +
          (completion === 'todo' ? ' selected' : '') +
          '>含未完成任务</option></select></label>'
        : '') +
      '<button>查询</button></form>' +
      (items.length
        ? '<div class="scroll-table"><table><thead><tr><th>心愿标题</th><th>愿主</th>' +
          (revealed ? '<th>已完成 / 公开任务</th>' : '') +
          '<th>操作</th></tr></thead><tbody>' +
          items
            .map(
              (w) =>
                '<tr><th scope="row">' +
                escape(w.title) +
                '</th><td>' +
                escape(w.author) +
                '</td>' +
                (revealed ? '<td>' + (done(w) ? '1 / 1' : '0 / 1') + '</td>' : '') +
                '<td><button data-wish="' +
                w.key +
                '">查看心愿</button></td></tr>'
            )
            .join('') +
          '</tbody></table></div>'
        : '<p class="empty">没有符合条件的公开心愿。</p>') +
      '</section>'
    )
  }
  function reviewList() {
    return (
      heading('reviews') +
      '<section class="panel"><div class="scroll-table"><table><thead><tr><th>关联心愿</th><th>审核对象</th><th>提交时间</th><th>操作</th></tr></thead>' +
      '<tbody><tr><th scope="row">' +
      escape(wishes[2].title) +
      '</th><td>完成反馈</td><td>' +
      time('2026-12-10T16:00:00+08:00') +
      '</td><td><button data-review>查看案件</button></td></tr></tbody></table></div></section>'
    )
  }
  function openDrawer(title, body) {
    hideNotice()
    originalFocus = document.activeElement
    drawer.innerHTML =
      '<div class="row-between"><h2 id="drawer-title">' +
      escape(title) +
      '</h2><button class="close" data-close aria-label="关闭">×</button></div>' +
      body
    drawer.showModal()
  }
  drawer.addEventListener('close', () => {
    drawer.replaceChildren()
    if (originalFocus?.isConnected) originalFocus.focus()
    originalFocus = undefined
  })
  function wishDetail(key) {
    const event = selected()
    const w = wishes.find((x) => x.key === key && x.event === event.key)
    if (!w || !allowed('wishes')) return
    const body = opened(event)
      ? '<section class="phone-panel"><h3>公开任务</h3><p>观察 · 找一片有独特纹路的叶子。</p><span class="tag">已完成</span><p>愿主反馈 · 在树下找到了银杏叶。</p></section>' +
        '<section class="phone-panel"><h3>普通讨论</h3><p>好喜欢初冬的校园。</p></section>'
      : '<p class="muted">任务尚未开盒。</p>'
    openDrawer(
      '心愿详情',
      '<small>' +
        escape(eventLabel(event)) +
        '</small><h3>' +
        escape(w.title) +
        '</h3><p>' +
        escape(w.author) +
        '</p><p>' +
        escape(w.body) +
        '</p>' +
        body
    )
  }
  function field(label, name, value, type = 'text', locked = false) {
    return (
      '<label>' +
      label +
      '<input type="' +
      type +
      '" name="' +
      name +
      '" value="' +
      escape(value) +
      '"' +
      (locked ? ' disabled' : '') +
      ' required></label>'
    )
  }
  function edit(key) {
    if (!allowed('events') || pending) return
    const e = events.find((item) => item.key === key)
    const locked = e?.started === true
    const localDate = (iso) => (iso ? time(iso).replace(' ', 'T') : '')
    openDrawer(
      e ? '编辑活动' : '新建活动',
      '<form id="event-form" data-key="' +
        escape(key) +
        '">' +
        field('活动名称', 'name', e?.name || '') +
        '<label>活动内容<textarea name="description">' +
        escape(e?.description || '') +
        '</textarea></label>' +
        field('开始时间', 'starts', localDate(e?.starts), 'datetime-local', locked) +
        field('开盒时间', 'opens', localDate(e?.opens), 'datetime-local', locked) +
        field('类别', 'category', e?.category || '', 'text', locked) +
        field('标签', 'tag', e?.tag || '', 'text', locked) +
        field('任务类别（用顿号分隔）', 'kinds', e?.kinds.join('、') || '', 'text', locked) +
        '<p class="muted" id="form-error" role="status">' +
        (locked ? '收集开始后，时段和分类设置已锁定。' : '') +
        '</p><button class="primary">保存活动</button></form>'
    )
  }
  function save(form) {
    if (!allowed('events') || pending) return
    const data = new FormData(form)
    const prev = events.find((e) => e.key === form.dataset.key)
    const stamp = new Date(++operationTime).toISOString()
    const next = prev
      ? { ...prev }
      : { key: 'sample-' + events.length, started: false, enabled: false, version: 0, created: stamp }
    next.name = String(data.get('name') || '').trim()
    next.description = String(data.get('description') || '').trim()
    if (!next.started) {
      for (const field of ['starts', 'opens']) next[field] = data.get(field) + ':00+08:00'
      next.category = String(data.get('category') || '').trim()
      next.tag = String(data.get('tag') || '').trim()
      next.kinds = String(data.get('kinds') || '')
        .split('、')
        .map((x) => x.trim())
        .filter(Boolean)
    }
    if (
      !next.name ||
      !next.category ||
      !/^#?[\p{L}\p{N}_]{1,20}$/u.test(next.tag) ||
      !next.kinds.length ||
      new Set(next.kinds).size !== next.kinds.length ||
      Date.parse(next.opens) <= Date.parse(next.starts)
    ) {
      document.querySelector('#form-error').textContent = '请核对名称、类别、标签和开盒时段。'
      return
    }
    next.version++
    if (prev) Object.assign(prev, next)
    else {
      events.unshift(next)
      logs.set(next.key, [])
    }
    logs.get(next.key).unshift(log(next, prev ? '更新配置' : '新建活动', stamp))
    drawer.close()
    render()
    notify('活动已保存')
  }
  function toggle(key) {
    const event = events.find((e) => e.key === key)
    if (!event || !allowed('events') || pending) return
    const mode = reply.value
    reply.value = 'ok'
    if (mode === 'conflict') {
      notify('版本已变化，已重读活动。请核对后重新操作。', 5000)
      return
    }
    const before = event.enabled
    const previousConfig = { ...event }
    if (!before && !event.started && now >= Date.parse(event.opens)) return
    if (
      !before &&
      now < Date.parse(event.opens) &&
      events.some(
        (e) =>
          e !== event &&
          (e.enabled || e.started) &&
          Date.parse(e.opens) > now &&
          Date.parse(e.starts) < Date.parse(event.opens) &&
          Date.parse(e.opens) > Date.parse(event.starts)
      )
    ) {
      notify('启用时段与其他活动重叠。', 5000)
      return
    }
    const previous = phase(event)
    event.enabled = !before
    if (event.enabled && now >= Date.parse(event.starts)) event.started = true
    event.version++
    const action = {
      collecting: '提前停收',
      paused: '恢复收集',
      open: '关闭入口',
      closed: '开启入口',
      scheduled: '取消预约',
      draft: '启用活动',
    }[previous]
    logs.get(key).unshift(log(event, action, new Date(++operationTime).toISOString()))
    if (mode === 'lost') pending = { key, before: previousConfig }
    render()
    workspace.querySelector(pending ? '[data-verify]' : '[data-toggle="' + key + '"]')?.focus()
    notify(mode === 'lost' ? '切换结果待核实。' : action + '成功', mode === 'lost' ? 8000 : 3000)
  }
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open))
    document.querySelector('#rail').classList.toggle('shown', open)
  }
  function render() {
    const { view, key } = route()
    if (key && events.some((e) => e.key === key) && key !== selectedKey) {
      selectedKey = key
      wishQuery = completion = ''
    }
    document.querySelector('#routes').innerHTML = Object.entries(routes)
      .filter(([name]) => allowed(name))
      .map(
        ([name, r]) =>
          '<a href="#' +
          name +
          '"' +
          (view === name ? ' aria-current="page"' : '') +
          '>' +
          r.title +
          '</a>'
      )
      .join('')
    document.querySelector('#reply-setting').hidden = !allowed('events')
    if (!routes[view] || !allowed(view)) {
      workspace.innerHTML = '<h1>暂无访问权限</h1>'
      return
    }
    if (key && (view === 'history' || view === 'wishes') && !events.some((e) => e.key === key)) {
      workspace.innerHTML =
        heading(view) + '<p class="empty">未找到该期活动。 <a href="#' + view + '">重新选择期次</a></p>'
      return
    }
    const event = selected()
    workspace.innerHTML =
      view === 'events'
        ? eventList()
        : view === 'history'
          ? operationHistory(event)
          : view === 'wishes'
            ? wishList(event)
            : reviewList()
  }
  function changePage() {
    if (pending && route().view !== 'events') {
      history.replaceState(null, '', '#events')
      notify('请先核实本次开关状态。', 5000)
    }
    if (drawer.open) drawer.close()
    setMenu(false)
    wishQuery = completion = ''
    render()
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'))
  document.querySelector('#login-demo').addEventListener('click', () => notify('登录成功'))
  document.querySelector('#routes').addEventListener('click', () => setMenu(false))
  role.addEventListener('change', () => {
    pending = undefined
    hideNotice()
    const next = Object.keys(routes).find(allowed) || 'events'
    go(next)
    changePage()
  })
  workspace.addEventListener('change', (e) => {
    if (e.target.id === 'period') go(route().view, e.target.value)
  })
  workspace.addEventListener('submit', (e) => {
    e.preventDefault()
    const form = e.target
    const data = new FormData(form)
    if (form.id === 'event-filter') {
      eventQuery = String(data.get('q') || '').trim()
      eventPhase = String(data.get('phase') || '')
    }
    if (form.id === 'wish-filter') {
      wishQuery = String(data.get('q') || '').trim()
      completion = String(data.get('completion') || '')
    }
    render()
  })
  workspace.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.hasAttribute('data-edit')) edit(b.dataset.edit)
    if (b.hasAttribute('data-toggle')) toggle(b.dataset.toggle)
    if (b.hasAttribute('data-wish')) wishDetail(b.dataset.wish)
    if (b.hasAttribute('data-review') && allowed('reviews'))
      openDrawer(
        '完成反馈审核',
        '<h3>' +
          escape(wishes[2].title) +
          '</h3><p>审核结果 · 已通过</p><p>愿主反馈 · 在树下找到了银杏叶。</p>'
      )
    if (b.hasAttribute('data-verify') && pending) {
      pending = undefined
      render()
      notify('已核实本次开关状态')
    }
  })
  drawer.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) drawer.close()
  })
  drawer.addEventListener('submit', (e) => {
    e.preventDefault()
    save(e.target)
  })
  window.addEventListener('hashchange', changePage)
  render()
})()
