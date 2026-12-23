'use strict'
// 当前页的合成数据。预览条件模拟服务回读，刷新重置，不联网或存入浏览器。
const festival = (() => {
  const kinds = ['好好照顾自己', '给你一点好运', '去看点新的', '学点新东西', '试一次没试过的']
  const palette = ['#528663', '#bd8b2e', '#d57839', '#507bc1', '#8866b8']
  const colors = (k) => palette[kinds.indexOf(k)] || '#82958f'
  const at = '2027.01.01 00:00'
  const kindsOfHome = {
    live: '已发布 · 有卡',
    blank: '已发布 · 空盒',
    none: '尚未发起',
    draft: '草稿',
    pending: '审核中',
    rejected: '未通过',
    ready: '待发布',
    off: '已撤回或下架',
    opened: '已开盒 · 有盒',
    passed: '已开盒 · 未发起',
    guest: '未登录',
    error: '状态读取失败',
    absent: '无启用活动',
  }
  const phases = {
    collect: '封存中',
    empty: '空盒',
    legacy: '含旧卡',
    paused: '提前停收',
    sync: '到点 · 读取失败',
    open: '到点 · 已开盒',
  }
  const stages = { reader: '投递同学', owner: '愿主', guest: '游客', shared: '分享只读' }
  const newWish = {
    title: '给 2027 的我出一道题',
    body: '想多走出舒适区，又不想花太多钱。写下一个小挑战吧，元旦我会认真拆开每一张卡。',
    cat: '新年限定',
    campus: '五山',
    event: '我的 2027 任务盒',
    at,
    date: '12 月 27 日',
    avatar: 'profile-koi',
    author: '小鲤鱼00370126',
    views: 162,
    likes: 18,
  }
  const peer = {
    ...newWish,
    author: '小满',
    avatar: 'entry-whisper',
    title: '请送我一件校园里的小事',
    body: '明年想更认真地看看校园，哪条小路、哪家小店值得特意绕过去？',
    views: 116,
    likes: 12,
  }
  const target = () => (state.peer && ['newyear', 'hang'].includes(route) ? 'peer' : 'newyear')
  const seed = [
    [2, '橘子汽水', '去一座从没去过的校区，找到最喜欢的一棵树。'],
    [0, '小鲤鱼19aF72', '早睡一天，第二天去吃一顿热早餐。'],
    [1, '风铃', '祝你有说走就走的勇气，也有随时回家的底气。'],
    [3, '木棉花', '和朋友学一句家乡话。'],
    [4, '小鲤鱼3k5B27', '参加一次从没尝试过的社团活动。'],
    [2, '云朵', '寻找校园里最适合看落日的长椅。'],
  ].map(([i, name, text], n) => ({ kind: kinds[i], name, text, status: 'ok', done: n < 2 }))
  const winterSeed = [
    { kind: '学习', name: '南风同学', text: '进图书馆前，写下最想完成的一件事。', status: 'ok' },
    { kind: '生活', name: '小鲤鱼aB1234', text: '完成自习后，在校园散步十分钟。', status: 'ok', done: true },
  ]
  let personal = { newyear: [], winter: [], peer: [] },
    base = seed,
    timer,
    zero = performance.now() + 11 * 86400000,
    savedTitle = newWish.title,
    savedText = newWish.body
  const active = (c) => ['ok', 'wait'].includes(c.status)
  const free = (box = target()) => Math.max(0, 2 - personal[box].filter(active).length)
  const rows = (box = target()) =>
    (box === 'peer' ? [] : base).concat(personal[box].filter((c) => c.status === 'ok'))
  const label = (c) => (c.mode === 'semi' && state.hidden ? '小鲤鱼' : c.name)
  const validHome = () => ['live', 'blank', 'opened'].includes(state.home)
  const reviewing = () => ['pending', 'ready', 'draft', 'rejected'].includes(state.home)
  const opened = () => state.phase === 'open'
  const collecting = () => ['collect', 'empty', 'legacy'].includes(state.phase)
  const stars = (list, max = 5) => {
    if (!list.length) return '<span class="ny-cards" aria-label="暂无卡片"><i></i><i></i><i></i></span>'
    const visible = list.filter((c) => !c.legacy).slice(0, max)
    const more = list.length - visible.length
    return (
      '<span class="ny-cards">' +
      visible
        .map(
          (c) => `<i style="--hue:${colors(c.kind)}" aria-label="${esc(c.kind)}" title="${esc(c.kind)}"></i>`,
        )
        .join('') +
      (more ? `<em>+${more}</em>` : '') +
      '</span>'
    )
  }
  const red = (a, txt) => btn('ny:' + a, txt, 'ny-red')
  const link = (a, txt) => btn('ny:' + a, txt, 'ny-link')
  const phaseText = () =>
    opened()
      ? '已开盒'
      : state.phase === 'paused'
        ? '已停收'
        : state.phase === 'sync'
          ? '开盒待核实'
          : '封存中'
  function progress(box = target()) {
    let cards = rows(box)
    return opened()
      ? cards.length
        ? '已完成 ' + cards.filter((c) => c.done).length + ' / ' + cards.length + ' 张'
        : '已开盒 · 暂无任务卡'
      : '已挂 ' + cards.length + ' 张卡'
  }
  function summary(compact = false, box = target()) {
    let line = opened()
      ? '已开盒'
      : (state.phase === 'paused' ? '已停收 · ' : '') + (compact ? '1 月 1 日开启' : at + ' 开启')
    return `<div class="ny-mini ${compact ? 'compact' : ''}"><div class="line"><b>${icon(opened() ? 'opened' : 'lock')} 我的 2027 任务盒</b>${compact ? '' : '<span>' + progress(box) + '</span>'}</div><div class="line">${compact ? '<span>' + progress(box) + '<small>' + line + '</small></span>' : ''}${stars(rows(box), compact ? 4 : 5)}${compact ? '' : '<small>' + line + '</small>'}</div></div>`
  }
  function cover() {
    const h = state.home
    if (state.phase === 'paused' || h === 'absent') return ''

    if (h === 'error')
      return '<div class="noticebar">暂时无法核实你的进度。' + link('retry', '重新读取') + '</div>'
    const own = validHome()
    if (!own && opened())
      return (
        '<section class="ny-cover"><div class="ny-enter"><span class="ny-label">✦ 新年限定</span><h1>2027 任务盒已开启</h1><p>本期已结束，看看同学们收到了什么任务。</p>' +
        btn('go:pond', '去心愿广场 ' + icon('next'), 'ny-cta') +
        '</div></section>'
      )
    const action = {
      pending: '查看进度',
      ready: '确认发布',
      draft: '继续写',
      rejected: '修改原稿',
      off: '重新发起',
      guest: '登录参与',
    }
    const title = own || reviewing() ? '我的 2027 任务盒' : '发起我的 2027 任务盒'
    const body = own
      ? opened()
        ? progress()
        : rows().length
          ? `已经挂上 ${rows().length} 张卡，写了什么要等到 2027.01.01 才能看到`
          : '还没有任务卡，快邀请朋友挂上第一张吧。'
      : reviewing()
        ? `<strong>${esc(savedTitle)}</strong><div>${kindsOfHome[h]} · 仅你可见</div>`
        : '让同学给 2027 的你出一道题，1 月 1 日零点一起拆开。'
    const cta = own
      ? opened()
        ? '去拆盒'
        : '距开启 ' + Math.max(1, Math.ceil((zero - performance.now()) / 86400000)) + ' 天'
      : action[h] || '去发起'
    const footer = own
      ? (opened() ? '' : '内容对你也是保密的　·　') + '我发起的任务盒'
      : reviewing() ? '仅自己可见' : '每人每期一个盒子　·　2027.01.01 开启'
    return `<section class="ny-cover"><button class="ny-enter" data-cmd="ny:enter"><span class="line"><span class="ny-label">✦ 新年限定</span><span class="ny-dates">${own ? icon(opened() ? 'opened' : 'lock') + ' ' + phaseText() : '12.21 – 1.1'}</span></span><h1>${title}</h1><div class="ny-intro">${body}</div><span class="line">${own ? stars(rows()) : reviewing() ? '<span class="ny-label">' + kindsOfHome[h] + '</span>' : stars([])}<span class="ny-cta">${cta} ${icon('next')}</span></span><span class="ny-bottom">${footer}</span></button></section>`
  }
  function home() {
    return `<section class="ny-hero"><div>鲤愿池 · 把善意交给彼此</div><b>小小心愿，<br>也值得被看见。</b><span>许愿有人应，悄悄话有人听。</span></section>
   <div class="ny-quick">${[
     ['wish', '许个心愿', '让善意发生'],
     ['whisper', '说说悄悄话', '有人在听'],
     ['buddy', '找个搭子', '遇见同路人'],
   ]
     .map(([img, t, d]) =>
       btn(
         'go:' + (img === 'buddy' ? 'pond' : img),
         `<img src="assets/shortcut-${img}.svg" alt=""><b>${t}</b><small>${d}</small>`,
         '',
       ),
     )
     .join('')}</div>
   ${cover()}`
  }
  function clock() {
    if (state.phase === 'sync')
      return '<div class="noticebar">正在核实开盒状态，正文仍封存。' + link('verify', '重试') + '</div>'
    return `<div class="ny-clock"><span>距统一开启<small>${at}</small></span><div>${['天', '时', '分', '秒'].map((u) => '<span><b data-ny-time>00</b>' + u + '</span>').join('')}</div></div>`
  }
  function tick() {
    clearInterval(timer)
    if (route !== 'newyear' || opened() || state.phase === 'sync') return
    const update = () => {
      const sec = Math.ceil((zero - performance.now()) / 1000)
      if (sec <= 0) {
        state.phase = 'sync'
        redraw()
        return
      }
      const parts = [
        Math.floor(sec / 86400),
        Math.floor(sec / 3600) % 24,
        Math.floor(sec / 60) % 60,
        sec % 60,
      ]
      page
        .querySelectorAll('[data-ny-time]')
        .forEach((n, i) => (n.textContent = String(parts[i]).padStart(2, '0')))
    }
    timer = setInterval(update, 1000)
    update()
  }
  function publicList(cards, unlocked = false) {
    const legacy = cards.filter((c) => c.legacy && !unlocked).length
    return `<div class="ny-list">${cards
      .filter((c) => !c.legacy || unlocked)
      .map(
        (c) =>
          `<div class="ny-row"><i style="--hue:${colors(c.kind)}">${icon(unlocked ? (c.done ? 'check' : 'opened') : 'lock')}</i><div><b>${esc(c.kind)}</b><small>${esc(label(c))} · ${unlocked ? (c.done ? '已完成' : '未完成') : '正文暂不公开'}</small>${unlocked ? '<p>' + esc(c.text) + '</p>' : ''}</div></div>`,
      )
      .join(
        '',
      )}${legacy ? '<div class="foot">另有 ' + legacy + ' 张按原规则封存</div>' : ''}${cards.length ? '' : '<div class="foot">还没有通过审核的任务卡</div>'}</div>`
  }
  function mine(box) {
    const list = personal[box]
    if (state.role !== 'reader' || !list.length) return ''
    return `<section id="section-receipt" class="surface ny-own"><div class="line"><b>我的投递</b><small>仅自己可管理</small></div>${list.map((c, i) => `<div class="line"><span>第 ${i + 1} 次投递 · ${{ wait: '已提交', ok: '已提交', back: '已撤回', no: '未通过', removed: '已下架' }[c.status]}</span>${active(c) ? link('read:' + i, '查看我的卡 ' + icon('next')) : ''}</div>`).join('')}</section>`
  }
  function detail() {
    const wish = sample[target()]
    const own = state.role === 'owner',
      shared = state.role === 'shared',
      num = free()
    let call = ''
    if (shared) call = red('friend', '前往小程序查看')
    else if (!opened()) {
      if (own)
        call =
          '<p>这是你自己的任务盒，正文到开盒时才能看。不能给自己挂卡。</p>' +
          link('plaza', (collecting() ? '去广场给别人挂一张 ' : '去广场看看 ') + icon('next'))
      else if (collecting())
        call =
          num || state.role === 'guest'
            ? red('send', icon('send') + ' 挂一张新年任务卡') +
              '<small>' +
              (state.role === 'guest' ? '登录后可以投递' : '每人最多 2 张 · 还可投 ' + num + ' 张') +
              '</small>'
            : '<p>这个盒子已投满 2 张。撤回、驳回或下架后可再投。</p>'
      else
        call =
          '<p>' +
          (state.phase === 'paused' ? '本期已停止收集，仍按原定时间开启。' : '核实开盒状态后再继续。') +
          '</p>'
    }
    const emptyHint =
      own && !rows().length && collecting()
        ? '<p class="ny-hint">盒子还是空的。' + link('share', '分享给朋友') + '，请他们挂第一张卡吧。</p>'
        : ''
    return `<article class="surface ny-detail">${byline(target())}<h1 class="title">${esc(wish.title)}</h1><p class="copy">${esc(wish.body)}</p><p class="ny-topic">#我的2027任务盒</p>${summary()}${emptyHint}
    <div class="line ny-meta"><span>五山 · ${phaseText()}</span>${link('rules', '活动规则')}</div>${stats(target(), false)}${toolbar(target())}
    ${call ? '<div class="ny-call">' + call + '</div>' : ''}</article>
    ${mine(target())}<section class="surface ny-box"><div class="line"><h2>任务卡 · ${rows().length}</h2><small>${opened() ? '已开启' : '审核通过后展示'}</small></div>${opened() ? '' : clock()}${publicList(rows(), opened())}</section>
    ${opened() ? '<div class="surface" id="section-comments"><b>普通讨论</b><p class="sub">查看回复与反馈请切换到夏日企划示例</p>' + btn('go:summer', '查看已开盒互动 ' + icon('next')) + '</div>' : ''}`
  }
  function change(key, value) {
    if (key === 'home') {
      state.phase = ['opened', 'passed'].includes(value) ? 'open' : value === 'blank' ? 'empty' : 'collect'
      base = value === 'blank' ? [] : seed
      personal.newyear = []
    }
    if (key === 'phase') {
      base =
        value === 'empty'
          ? []
          : value === 'legacy'
            ? [seed[0], seed[1], { ...seed[2], legacy: true }]
            : value === 'open' || value === 'paused' || value === 'sync'
              ? base
              : seed
      if (value === 'empty') personal[target()] = []
      state.phase = value
      if (validHome()) state.home = opened() ? 'opened' : rows('newyear').length ? 'live' : 'blank'
    }
    if (key === 'role' && route === 'newyear' && value === 'owner' && target() !== 'peer')
      state.home = opened() ? 'opened' : rows().length ? 'live' : 'blank'
  }
  function setup() {
    let inputs = '',
      guide = '',
      links = []
    if (route === 'home') {
      inputs = select('home', '首页 · 本人状态', kindsOfHome)
      guide = '先试「尚未发起」，从首页提交，再模拟审核通过。分享空盒后，可切换到朋友视角挂卡。'
      links = [
        ['pond', '查看广场混流'],
        ['newyear', '查看公开任务卡'],
      ]
    } else if (route === 'newyear') {
      inputs =
        select(
          'role',
          '查看身份',
          target() === 'peer' ? { reader: '投递同学', guest: '游客', shared: '分享只读' } : stages,
        ) + select('phase', '活动与卡片', phases)
      guide = '投两张卡，点「查看我的卡」修改或撤回。用下方按钮模拟审核结果，再切换愿主或到点开盒。'
      links = [
        ['home', '返回首页'],
        ['pond', '去心愿广场'],
      ]
    } else {
      guide =
        route === 'hang'
          ? '改选类别和公开署名。确认后返回本人记录，公开数要等通过审核才变化。'
          : '同一期只有一个发起名额。提交后进入审核进度，公开后才能邀请朋友挂卡。'
      links = [['home', '查看首页进度']]
    }
    return { inputs, guide, links }
  }
  function sim() {
    if (route === 'home' && state.home === 'pending') return red('publish', '模拟审核通过')
    if (!['winter', 'newyear'].includes(route) || state.role !== 'reader') return ''
    const waiting = personal[route === 'newyear' ? target() : route].findIndex((c) => c.status === 'wait'),
      latest = personal[route === 'newyear' ? target() : route].findLastIndex((c) => c.status === 'ok')
    return (
      '<div class="ny-sim">' +
      (waiting >= 0
        ? red('approve:' + waiting, '通过第 ' + (waiting + 1) + ' 张') +
          link('reject:' + waiting, '驳回第 ' + (waiting + 1) + ' 张')
        : '') +
      (latest >= 0 ? link('remove:' + latest, '下架第 ' + (latest + 1) + ' 张') : '') +
      '</div>'
    )
  }
  function manage(action, i) {
    const c = personal[route === 'newyear' ? target() : route]?.[i]
    if (!c || !active(c) || state.role !== 'reader') return
    const canEdit =
      route === 'winter'
        ? state.winter !== 'paused' && (!open(route) || c.status === 'ok')
        : collecting() || (opened() && c.status === 'ok')
    if (action === 'read')
      return sheet(
        '我的第 ' + (i + 1) + ' 张卡',
        `<p>${esc(c.kind)} · ${esc(label(c))}</p><div class="ny-body">${esc(c.text)}</div><p class="help">仅本人可管理。修改后会重新审核，仍占用原名额。</p><div class="line">${link('withdraw:' + i, '撤回这张卡')}${canEdit ? red('edit:' + i, '编辑正文') : ''}</div>`,
      )
    if (action === 'withdraw')
      return sheet(
        '确认撤回这张卡？',
        '<p>撤回后腾出一个名额。已经停收的盒子不能补投。</p>' + red('release:' + i, '确认撤回'),
      )
    if (action === 'edit' && canEdit)
      return sheet(
        '修改我的任务卡',
        `<p>${esc(c.kind)} · ${esc(label(c))}</p><textarea aria-label="修改任务正文" id="ny-edit" rows="5">${esc(c.text)}</textarea><p>提交后旧版停止展示，新版需重新审核。</p>${red('save:' + i, '重新送审')}`,
      )
    if (action === 'save' && canEdit) {
      const t = $('ny-edit').value.trim()
      if (!t || Array.from(t).length > 500) return notify('请填写 1 至 500 字正文')
      c.text = t
      c.status = 'wait'
    } else if (action === 'release') {
      c.status = 'back'
      c.text = ''
    } else return
    redraw()
    jump('receipt')
    notify(action === 'save' ? '已提交修改，等待审核' : '已撤回，名额已退还')
  }
  function action(a, n) {
    const i = Number(n),
      c = personal[route === 'newyear' ? target() : route]?.[i]
    if (['read', 'edit', 'save', 'withdraw', 'release'].includes(a)) return manage(a, i)
    switch (a) {
      case 'peer':
        state.peer = true
        state.role = 'reader'
        return navigate('newyear')
      case 'enter':
        state.peer = false
        if (state.home === 'guest')
          return sheet('登录后继续', '<p>将重新核实本期是否已有任务盒。</p>' + red('retry', '模拟登录并返回'))
        if (validHome()) return navigate('newyear', 'owner')
        if (['pending', 'ready'].includes(state.home))
          return sheet(
            '我的任务盒 · ' + kindsOfHome[state.home],
            '<p>' +
              esc(savedTitle) +
              '</p><p>当前仅本人可见。</p>' +
              red('publish', state.home === 'pending' ? '模拟审核通过并发布' : '确认发布'),
          )
        return navigate('start')
      case 'retry':
        state.home = 'live'
        change('home', 'live')
        redraw()
        return
      case 'publish':
        state.peer = false
        state.home = 'blank'
        change('home', 'blank')
        return navigate('newyear', 'owner')
      case 'plaza':
        state.cat = 'box/新年限定'
        state.category = 'normal'
        state.single = false
        state.batch = 1
        return navigate('pond', 'plaza')
      case 'send':
        if (!promptLogin() && state.role === 'reader' && free() && collecting()) navigate('hang')
        return
      case 'share':
        if (promptLogin()) return
        return sheet(
          '分享给朋友',
          `<div class="ny-share"><small>✦ 新年限定</small><h2>${esc(sample[target()].title)}</h2><p>${collecting() ? '给我的 2027 挂一张卡吧。' : ''}${at} 开启</p></div><p class="help">朋友只会打开公开心愿，操作前会重新核实权限。这里不会实际发送。</p>${red('preview', '模拟朋友打开')}`,
        )
      case 'preview':
        state.role = 'shared'
        redraw(false)
        return
      case 'friend':
        state.role = 'reader'
        redraw(false)
        return
      case 'rules':
        return sheet(
          '新年限定 · 参与规则',
          '<p>每人每期一个任务盒，不能给自己挂卡。每人每盒最多两张，待审核也占名额。撤回、驳回或下架后退还。</p><p>过审后公开类别和称呼。开盒前仅投递人可以在本人记录中回看自己的正文，审核人员按授权审核。修改后重新送审。</p>' +
            red('close', '知道了'),
        )
      case 'close':
        return closeSheet()
      case 'verify':
        state.phase = 'open'
        change('phase', 'open')
        redraw()
        return
      case 'retire':
        return sheet(
          '撤回这个任务盒？',
          '<p>旧链接和原卡片不会转移。仍在收集期时，你可以重新发起。</p>' + red('gone', '确认撤回整盒'),
        )
      case 'gone':
        state.home = 'off'
        change('home', 'off')
        stack = []
        jumpRoute('home')
        return
      case 'approve':
      case 'reject':
      case 'remove':
        if (!c) return
        c.status = a === 'approve' ? 'ok' : a === 'reject' ? 'no' : 'removed'
        if (c.status !== 'ok') c.text = ''
        if (route === 'newyear' && target() === 'newyear' && validHome())
          state.home = opened() ? 'opened' : rows().length ? 'live' : 'blank'
        redraw(false)
        notify(a === 'approve' ? '已通过，公开卡数已更新' : '已退还一个投递名额')
        return
    }
  }
  function mount() {
    const creating = route === 'start'
    page.innerHTML = '<div id="identity"></div>'
    window.identityUI.mount($('identity'), creating ? 'taskWish' : 'task', {
      newYear: true,
      taskBody: creating && reviewing() ? savedText : undefined,
      targetTitle: creating ? (reviewing() ? savedTitle : undefined) : sample[target()].title,
      remaining: free(),
      onBack: back,
      onSeal: (d) => accept(target(), d),
      onSubmit: (data) => {
        stack = []
        if (creating) {
          savedTitle = data.title
          savedText = data.text
          newWish.title = savedTitle
          newWish.body = savedText
          newWish.author = data.mode === 'semi' ? '心愿友小满' : data.name
          newWish.semi = data.mode === 'semi'
          state.home = 'pending'
          change('home', 'pending')
          jumpRoute('home')
        } else {
          state.role = 'reader'
          state.focus = 'receipt'
          writeRoute('newyear')
          notify('已提交，通过审核才计入公开数')
        }
      },
    })
  }
  function accept(k, d) {
    personal[k].push({ ...d, status: 'wait' })
  }
  return {
    newWish,
    peer,
    target,
    home,
    detail,
    summary,
    change,
    setup,
    sim,
    mount,
    tick,
    action,
    free,
    accept,
    opened,
    progress,
    mine,
    rows,
    personal,
    winterCards: () => personal.winter.filter((c) => c.status === 'ok'),
    winterPublic: () => publicList(winterSeed.concat(personal.winter.filter((c) => c.status === 'ok'))),
  }
})()
