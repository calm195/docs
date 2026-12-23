'use strict'

;(() => {
  const { events, wishes, ordinary, pictures, assets, now, day, escape, icon, phase, time } = BoxDemo
  const event = events[0]
  const screen = document.querySelector('#screen')
  const sheet = document.querySelector('#sheet')
  const scene = document.querySelector('#scene')
  const identity = document.querySelector('#identity')
  const favorites = new Set()
  const submissions = []
  let noticeTimer
  let sheetReturn
  let detailOrigin
  function route() {
    return location.hash.slice(1).split('/')
  }
  function clock() {
    if (scene.value === 'open') return Date.parse(event.opens) + 1000
    if (scene.value === 'last') return Date.parse(event.opens) - 2 * 3600000
    return now
  }
  function status() {
    return phase({ ...event, enabled: scene.value !== 'paused' }, clock())
  }
  function chip() {
    const opened = status() === 'open'
    return (
      '<span class="badge ' + (opened ? 'open' : '') + '">' + (opened ? '已开盒' : '封存中') + '</span>'
    )
  }
  function notice(message) {
    const el = document.querySelector('#mini-notice')
    clearTimeout(noticeTimer)
    el.textContent = message
    el.hidden = false
    noticeTimer = setTimeout(() => {
      el.hidden = true
    }, 1800)
  }
  function openSheet(title, body) {
    if (!sheet.open) sheetReturn = document.activeElement
    sheet.innerHTML =
      '<div class="row-between"><h2 id="sheet-title">' +
      escape(title) +
      '</h2><button class="close" aria-label="关闭" data-close>×</button></div>' +
      body
    if (!sheet.open) sheet.showModal()
  }
  sheet.addEventListener('close', () => {
    sheet.replaceChildren()
    if (sheetReturn?.isConnected) sheetReturn.focus()
    sheetReturn = undefined
  })
  function card(wish, quick = false) {
    const box = Boolean(wish.event)
    const entry = quick && status() === 'collecting' && identity.value !== 'owner'
    return (
      '<article class="wish-card"><a href="#detail/' +
      wish.key +
      '"><small>' +
      escape(wish.author) +
      '</small><h3>' +
      escape(wish.title) +
      '</h3><p>' +
      escape(wish.body) +
      '</p></a><div class="row-between">' +
      (box ? '<span class="tag">' + escape(event.tag) + '</span>' + chip() : '<small>结伴心愿</small>') +
      (entry ? '<a class="quick" href="#submit/' + wish.key + '">投个任务 ›</a>' : '') +
      '</div></article>'
    )
  }
  function home() {
    const remaining = Math.ceil((Date.parse(event.opens) - clock()) / day)
    const jump = status() === 'open' ? '查看已开盒心愿' : '距开启' + remaining + '天'
    const banner =
      status() === 'paused'
        ? ''
        : '<a class="box-banner" href="#list">' +
          '<div class="corners"><span class="tag">' +
          escape(event.tag) +
          '</span>' +
          chip() +
          '</div>' +
          '<img class="art" src="' +
          pictures +
          (status() === 'open' ? 'open-box.svg' : 'box.svg') +
          '" alt="">' +
          '<div class="caption"><h2 class="clamp">' +
          escape(event.name) +
          '</h2><p id="summary"></p>' +
          '<span class="jump">' +
          jump +
          ' &gt;</span></div></a>'
    return (
      '<img class="home-landscape" src="' +
      assets +
      'illustrations/pond.jpg" alt="校园湖景">' +
      (banner ? '<h2 class="section-title">任务盒</h2>' + banner : '') +
      '<h2 class="section-title">心愿广场</h2>' +
      card(ordinary) +
      (scene.value === 'empty' ? '' : card(wishes[0]))
    )
  }
  function fitSummary() {
    const summary = document.querySelector('#summary')
    if (!summary) return
    const description = scene.value === 'short' ? '给冬日散步留个小任务。' : event.description
    summary.textContent = description
    const max = parseFloat(getComputedStyle(summary).lineHeight) * 2 + 0.5
    if (summary.getBoundingClientRect().height <= max) return
    const letters =
      typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(description)].map(
            (x) => x.segment
          )
        : Array.from(description)
    let start = 0
    let end = letters.length
    while (start < end) {
      const mid = Math.ceil((start + end) / 2)
      summary.textContent = letters.slice(0, mid).join('') + '……'
      if (summary.getBoundingClientRect().height <= max) start = mid
      else end = mid - 1
    }
    summary.textContent = letters.slice(0, start).join('') + '……'
  }
  function list() {
    if (status() === 'paused')
      return '<p class="empty">本期已停收。可从心愿广场继续查看公开心愿。</p><a class="quiet-action" href="#home">返回首页</a>'
    const rows = scene.value === 'empty' ? [] : wishes.filter((w) => w.event === event.key)
    return (
      '<div class="box-banner compact-hero"><div><span class="tag">' +
      escape(event.tag) +
      '</span><h2>' +
      escape(event.name) +
      '</h2>' +
      chip() +
      '</div><img src="' +
      pictures +
      (status() === 'open' ? 'open-box.svg' : 'box.svg') +
      '" alt=""></div><h2 class="section-title">本期心愿</h2>' +
      (rows.length
        ? rows.map((w) => card(w, true)).join('')
        : '<p class="empty">本期还没有公开心愿。</p>') +
      '<div class="phone-panel row-between"><button data-action="mine">我的任务盒</button>' +
      (status() === 'collecting'
        ? '<button class="primary" data-action="compose">发起任务盒</button>'
        : '') +
      '</div>'
    )
  }
  function detail(wish) {
    const isBox = Boolean(wish.event)
    const owner = identity.value === 'owner'
    const guest = identity.value === 'guest'
    const favKey = identity.value + '/' + wish.key
    const favored = favorites.has(favKey)
    const tag = isBox
      ? '<span class="tag">' + escape(event.tag) + '</span>'
      : '<span class="tag">结伴心愿</span>'
    const primary =
      isBox || identity.value === 'ineligible'
        ? ''
        : '<button class="primary block" data-action="' +
          (owner
            ? 'applications">查看应愿申请'
            : identity.value === 'applying'
              ? 'progress">查看应愿进度'
              : 'apply">我来应愿') +
          '</button>'
    const pending = submissions.some((s) => s === wish.key)
    let thread = ''
    if (isBox) {
      const opened = status() === 'open'
      thread =
        '<section class="phone-panel"><div class="row-between"><h3>任务盒</h3>' +
        chip() +
        '</div>' +
        (opened
          ? '<p>观察 · 在湖边找一处冬天的颜色。</p><span class="tag">已完成</span><p>愿主反馈 · 找到了芦苇上的一抹金色。</p>'
          : '<p>' +
            (status() === 'paused' ? '本期已停收。' : '') +
            time(event.opens) +
            ' 开盒。</p>' +
            (!owner && !guest && pending ? '<p>我的投递 · 已提交</p>' : '') +
            (status() === 'collecting' && !owner
              ? '<button class="primary block" data-action="submit">投个任务</button>'
              : '')) +
        '</section>'
    }
    const comments =
      !isBox || status() === 'open'
        ? '<section class="phone-panel" id="comments"><h3>评论</h3><p>小禾 · ' +
          (isBox ? '下次想去湖边一起走走。' : '我也想读这本书！') +
          '</p></section>'
        : ''
    return (
      '<article class="detail-card"><div class="row-between"><small>' +
      escape(wish.author) +
      '</small>' +
      tag +
      '</div><h2 class="section-title">' +
      escape(wish.title) +
      '</h2><p>' +
      escape(wish.body) +
      '</p>' +
      primary +
      '<div class="phone-tools"><button data-action="more">' +
      icon('more') +
      '更多操作</button><button data-action="favorite" aria-pressed="' +
      favored +
      '">' +
      icon(favored ? 'star-active' : 'star') +
      (favored ? '已收藏' : '收藏') +
      '</button><button class="share" data-action="share">' +
      icon('send') +
      '分享心愿</button></div></article>' +
      thread +
      comments
    )
  }
  function selectedWish(key) {
    return (
      wishes.find((w) => w.key === key && w.event === event.key) ||
      (key === ordinary.key ? ordinary : null)
    )
  }
  function render(resetScroll = true) {
    const [name = 'home', key] = route()
    const wish = selectedWish(key)
    const isDetail = (name === 'detail' || name === 'submit') && wish
    const page = isDetail ? 'detail' : name === 'list' ? 'list' : 'home'
    document.querySelector('#page-title').textContent = {
      home: '鲤愿池',
      list: '任务盒',
      detail: '心愿详情',
    }[page]
    document.querySelector('#back').disabled = page === 'home'
    document.querySelectorAll('.page-links a').forEach((a) => {
      const current = isDetail ? (wish.event ? '#detail/walk' : '#detail/book') : '#' + page
      if (a.hash === current) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
    screen.innerHTML = page === 'home' ? home() : page === 'list' ? list() : detail(wish)
    fitSummary()
    if (resetScroll) screen.scrollTop = 0
    if (name === 'submit' && isDetail) {
      history.replaceState(null, '', '#detail/' + wish.key)
      if (status() === 'collecting' && identity.value !== 'owner') action('submit')
    }
  }
  function action(name) {
    const wish = selectedWish(route()[1])
    if (
      identity.value === 'guest' &&
      ['apply', 'submit', 'favorite', 'mine', 'compose'].includes(name)
    ) {
      return openSheet(
        '请先登录',
        '<p>登录后可继续这项操作。</p><button class="primary block" data-close>知道了</button>'
      )
    }
    if (name === 'favorite' && wish) {
      const key = identity.value + '/' + wish.key
      if (favorites.has(key)) favorites.delete(key)
      else favorites.add(key)
      render(false)
    } else if (name === 'share')
      openSheet(
        '分享心愿',
        '<p>' +
          escape(wish.title) +
          '</p><button class="block" data-demo="转发给好友">转发给好友</button><button class="block" data-demo="分享带码卡片">分享带码卡片</button>'
      )
    else if (name === 'more')
      openSheet(
        '更多操作',
        (identity.value === 'owner' ? ['管理心愿'] : ['不看此内容', '举报'])
          .map((s) => '<button class="block" data-demo="' + s + '">' + s + '</button>')
          .join('')
      )
    else if (['apply', 'applications', 'progress'].includes(name))
      openSheet(
        name === 'apply' ? '应愿申请' : '应愿记录',
        '<p>' +
          (name === 'apply'
            ? '申请将对应这条普通心愿。'
            : name === 'progress'
              ? '申请已提交，等待愿主回应。'
              : '这条心愿暂时没有新的申请。') +
          '</p><button class="block" data-close>返回详情</button>'
      )
    else if (
      name === 'submit' &&
      wish?.event &&
      status() === 'collecting' &&
      identity.value !== 'owner'
    ) {
      openSheet(
        '投个任务',
        '<form id="submit-form"><label>任务类别<select>' +
          event.kinds.map((k) => '<option>' + escape(k) + '</option>').join('') +
          '</select></label><label>任务内容<textarea required maxlength="500"></textarea></label><p class="muted">提交后封存，到开盒时揭晓。</p><button class="primary">确认投递</button></form>'
      )
    } else if (name === 'mine')
      openSheet(
        '我的任务盒',
        '<p>' +
          (submissions.length && identity.value === 'reader' ? '我的投递 · 已提交' : '暂无本人记录。') +
          '</p>'
      )
    else if (name === 'compose')
      openSheet(
        '发起任务盒',
        '<p>本期活动 · ' +
          escape(event.name) +
          '</p><p>心愿将使用活动标签 ' +
          escape(event.tag) +
          '。</p><button class="block" data-close>返回本期心愿</button>'
      )
  }
  screen.addEventListener('click', (e) => {
    const link = e.target.closest('a')
    if (link && /^#(?:detail|submit)\//.test(link.hash)) detailOrigin = route()[0] || 'home'
    const button = e.target.closest('[data-action]')
    if (button) action(button.dataset.action)
  })
  sheet.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) sheet.close()
    const demo = e.target.closest('[data-demo]')
    if (demo) {
      sheet.close()
      notice('原型预览 · ' + demo.dataset.demo)
    }
  })
  sheet.addEventListener('submit', (e) => {
    e.preventDefault()
    const text = sheet.querySelector('textarea')
    if (!text.value.trim()) {
      text.setCustomValidity('请填写任务内容')
      text.reportValidity()
      return
    }
    submissions.push(route()[1])
    sheet.close()
    render(false)
    notice('已提交')
  })
  sheet.addEventListener('input', (e) => {
    if (e.target.tagName === 'TEXTAREA') e.target.setCustomValidity('')
  })
  document.querySelector('#back').addEventListener('click', () => {
    const [page, key] = route()
    location.hash =
      page === 'detail' && detailOrigin
        ? detailOrigin
        : page === 'detail' && key !== 'book' && status() !== 'paused'
          ? 'list'
          : 'home'
  })
  function switchScene() {
    if (sheet.open) sheet.close()
    render()
  }
  scene.addEventListener('change', switchScene)
  identity.addEventListener('change', switchScene)
  window.addEventListener('resize', fitSummary)
  window.addEventListener('hashchange', switchScene)
  render()
})()
