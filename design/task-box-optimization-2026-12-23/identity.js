// 独立合成账号。所有草稿和偏好都只在当前原型页面内有效。
;(() => {
  'use strict'
  const firstName = '小鲤鱼00370126'
  const anonymous = '小鲤鱼aB1234'
  const alias = '心愿友63c90bd1ea85b709'
  const profile = {
    name: firstName,
    hidden: false,
    nickname: '榕树下的风',
    mode: 'anonymous',
    tags: ['五山'],
    photo: 'profile-koi',
  }
  const modes = { public: '公开署名', anonymous: '完全匿名', semi: '半匿名', named: '悄悄话昵称' }
  const fields = ['五山', '大三', '女生']
  const newYearKinds = [
    ['好好照顾自己', '#528663', '新年第一天，给自己做一顿热乎乎的早餐。'],
    ['给你一点好运', '#bd8b2e', '给新年第一次遇到的朋友送一句祝福。'],
    ['去看点新的', '#d57839', '元旦走一条没走过的小路，拍下沿途第一朵花。'],
    ['学点新东西', '#507bc1', '学会用一种新语言说“新年快乐”。'],
    ['试一次没试过的', '#8866b8', '新年选一天，去听一场从未听过的音乐会。'],
  ]
  const newYearTitle = '给我的 2027 年送一个小挑战'
  const newYearWish = '元旦零点，我想拆开大家写下的新年任务。你希望我在新的一年里尝试什么？'
  const actions = {
    profile: '保存资料',
    wish: '提交审核',
    taskWish: '提交审核',
    whisper: '提交审核',
    task: '确认投递',
    reply: '发送回复',
    comment: '发送评论',
    settings: '保存设置',
  }
  const fillers = {
    wish: ['找一位一起晨跑的搭子', '想在周末去西湖边慢跑两圈，不限配速，有同学一起吗？'],
    taskWish: ['想给冬天留一点小惊喜', '新的一年快到了，想在放假前试试大家给我的小挑战。'],
    whisper: ['傍晚的五山', '今天从图书馆出来，刚好赶上了落日。希望备考的大家都能拥有好心情。'],
    task: ['', '每天离开图书馆前，在便利贴上写下今天最有收获的一件事。'],
    reply: ['', '我也想试试，把写好的卡片留给考试那天的自己。'],
    comment: ['', '早上的湖边很舒服，我也想一起去！'],
  }
  const paths = {
    check: 'M5 12l4 4L19 6',
    tick: 'M3 12l6 6L21 6',
    lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
    down: 'M5 9l7 7 7-7',
    next: 'M9 5l7 7-7 7',
    info: 'M12 3a9 9 0 1 0 .01 0M12 11v5M12 7.5v.2',
    eye: 'M2 12c5-10 15-10 20 0-5 10-15 10-20 0ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
    eyeOff:
      'M3 3l18 18M9 5.5C14 4 19 7 22 12c-.6 1-1.3 2-2.2 2.9M6 6.5A16 16 0 0 0 2 12c4 6.7 10 9.1 15 5.4M10 10a3 3 0 0 0 4 4',
    dice: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM8 8h.2M12 12h.2M16 16h.2',
    clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',
    user: 'M16 8a4 4 0 1 0-8 0 4 4 0 1 0 8 0M4 21a8 7 0 0 1 16 0',
    help: 'M12 3a9 9 0 1 0 .01 0M9 9a3 3 0 1 1 5 2c-1 .8-2 1-2 2.5M12 17h.01',
    pen: 'M5 14 16 3l5 5L10 19l-6 1zM13 6l5 5',
    close: 'M6 6l12 12M6 18 18 6',
  }
  const icon = (key, size = 17) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const size = (v) => Array.from(v).length
  const b = (action, content, cls = 'id-text', attr = '') =>
    `<button type="button" class="${cls}" data-id-action="${action}" ${attr}>${content}</button>`
  const warn = (text) => `<div class="id-alert" role="alert">${icon('info')}<span>${esc(text)}</span></div>`
  const acknowledged = new Set()
  let root, state, api, observer
  const isWish = () => ['wish', 'taskWish'].includes(state.scene)
  const isEditor = () => isWish() || state.scene === 'whisper'
  const isTask = () => ['task', 'reply'].includes(state.scene)
  const full = () => state.scene === 'task' && state.remaining === 0
  const revealAt = () => (api.newYear ? '2027.01.01 00:00' : '12 月 26 日 20:00')
  const isProfile = () => state.scene === 'profile'
  const isSettings = () => state.scene === 'settings'
  const locked = () => state.variant === 'locked' && !isSettings()
  const unavailable = () => ['loading', 'error'].includes(state.variant)
  const status = () => (state.variant === 'loading' ? '读取中' : '暂不可用')
  const fixed = () => (isWish() ? 'public' : 'anonymous')
  const invalid = () =>
    (unavailable() && state.mode === fixed()) ||
    (state.mode === 'semi' && !state.tags.length) ||
    (state.mode === 'named' && !state.nickname)
  const group = () =>
    isTask() ? 'task' : isWish() ? 'wish' : state.scene === 'whisper' ? 'whisper' : 'comment'
  const name = (mode = state.mode) => {
    if (mode === fixed() && unavailable()) return status()
    if (mode === 'public') return state.account
    if (mode === 'anonymous') return anonymous
    if (mode === 'named') return state.nickname || (state.pending ? '审核中' : '去设置')
    if (isWish()) return locked() ? alias : '发布后生成'
    if (state.variant === 'noTags') return '暂无可用资料'
    if (state.hidden) return '小鲤鱼'
    if (state.scene !== 'whisper' && state.account) return state.account
    return state.tags.join('') || '选择标签'
  }
  function disclosure() {
    if (state.scene === 'task')
      return '仅你可在开盒前回看、编辑或撤回，改稿须重审。其他读者只能看到通过审核的类别与称呼，不展示头像。审核人员可按权限核对原文。'
    if (isTask())
      return '任务与任务回复只显示称呼，不展示个人头像。完全匿名使用固定署名，其他人可能跨帖认出你。'
    if (isWish())
      return state.mode === 'public'
        ? '公开后可查看你的个人头像、资料昵称、展示编号与公开主页。首次公开后不能切换身份。'
        : '公开后使用这条心愿专属的别名，不展示个人头像和公开主页。首次公开后不能切换身份。'
    if (state.scene === 'whisper')
      return '悄悄话主帖不展示个人头像。完全匿名使用固定署名，其他人可能跨帖认出你。'
    return '三种评论身份都会展示个人头像。完全匿名使用固定署名，其他人可能在心愿和悄悄话中认出你。'
  }
  function categoryPicker() {
    if (state.scene !== 'task') return ''
    const quota = `<div class="id-quota"><span>每人每盒最多 2 张</span>${b('quota', icon('help', 16), 'id-help', 'aria-label="查看投递额度规则"')}<strong>还可投 ${state.remaining} 张</strong></div>`
    if (full())
      return `${quota}<div class="id-exhausted">${icon('lock', 20)}<strong>本盒投递已满</strong><small>撤回、驳回或下架后可再次投递。</small></div>`
    const options = api.newYear
      ? newYearKinds
          .map(([kind, color]) => {
            const selected = state.kind === kind
            return b(
              'category' + kind,
              `<span class="id-color">${selected ? icon('tick', 11) : ''}</span>${kind}`,
              'id-kind',
              `aria-pressed="${selected}" style="--kind:${color}"`,
            )
          })
          .join('')
      : ['学习', '生活', '运动']
          .map((x) => b('category' + x, x, 'id-chip', `aria-pressed="${state.kind === x}"`))
          .join('')
    return `${quota}<div class="id-category"><span>任务类别</span>
      <div role="group" aria-label="任务类别" class="${api.newYear ? 'id-kinds' : 'id-options'}">${options}</div></div>`
  }
  function editor() {
    let heading = ''
    if (isTask() || state.scene === 'taskWish') {
      const reply = state.scene === 'reply'
      const event = api.newYear ? '新年限定' : api.eventName || (reply ? '夏日企划' : '冬日企划')
      const subject = api.newYear
        ? isWish()
          ? '我的新年任务盒'
          : api.targetTitle || newYearTitle
        : isWish()
          ? '期末挑战'
          : api.targetTitle || (reply ? '为期末周收集一点勇气' : '陪我在图书馆坚持七天')
      heading = `<div class="id-context ${api.newYear ? 'id-festive' : ''}"><div><div class="id-kicker">${esc(event)} · ${reply ? '已开盒' : '收集中'}</div>
        <strong>${esc(subject)}</strong>
        ${reply ? '' : `<div class="id-meta">${icon('clock', 14)}${revealAt()} 开盒</div>`}</div>
        <img src="assets/${reply ? 'open-box' : 'box'}.svg" alt=""></div>
        ${reply ? '<div class="id-quote">' + esc(api.taskBody || '写一张鼓励卡，夹进复习笔记里。') + '</div>' : ''}`
    } else if (state.scene === 'comment') {
      heading = `<div class="id-types">${['心愿评论', '悄悄话暖评']
        .map((label, n) => b('type' + n, label, 'id-type', `aria-pressed="${state.type === n}"`))
        .join('')}</div>
        <div class="id-quote">${state.type ? '傍晚的五山' : esc(api.targetTitle || '找一位一起晨跑的搭子')}</div>`
    }
    const kind = categoryPicker()
    if (full()) return `<section class="id-card">${heading}${kind}</section>`
    const title = isEditor()
      ? `<input class="id-title" data-id-field="title" aria-label="标题" value="${esc(state.title)}" placeholder="写下标题">`
      : `<div class="id-label">${state.scene === 'task' ? '任务内容' : state.scene === 'reply' ? '回复任务' : state.type ? '写暖评' : '写评论'}</div>`
    const example =
      api.newYear && state.scene === 'task' ? newYearKinds.find(([x]) => x === state.kind)?.[2] : ''
    return `<section class="id-card">${heading}${kind}${title}
      <textarea class="id-body" rows="${example ? 2 : 3}" data-id-field="text" aria-label="正文" placeholder="${example ? '例如，' + esc(example) : '写下想说的话…'}">${esc(state.text)}</textarea>
      <div class="id-length" data-id-length>${size(state.text)} / 500</div></section>`
  }
  function selector() {
    const choices = isWish() ? ['public', 'semi'] : ['anonymous', 'semi', 'named']
    const title =
      {
        task: '公开署名',
        reply: '回复署名',
        settings: '评论身份',
        comment: state.type ? '本条暖评身份' : '本条评论身份',
      }[state.scene] || '身份展示'
    const toggle = !isEditor() && !isSettings() && !locked()
    const label = locked()
      ? `<span class="id-status">${icon('lock', 14)}身份已锁定</span>`
      : state.hidden
        ? `<span class="id-status">${icon('eyeOff', 14)}标签已隐藏</span>`
        : ''
    const trigger = toggle
      ? b(
          'expand',
          `${state.expanded ? '收起' : '切换'}${icon('down', 15)}`,
          'id-text id-fold',
          `aria-expanded="${state.expanded}"`,
        )
      : ''
    const head = `<div class="id-head"><strong>${title}</strong>${label}${b('help', icon('help', 17), 'id-help', 'aria-label="了解署名范围"')}${trigger}</div>`
    const grid = choices
      .map((mode) => {
        const selected = state.mode === mode
        const blocked =
          locked() || (mode === 'semi' && state.variant === 'noTags') || (mode === fixed() && unavailable())
        const caption = name(mode)
        return b(
          'mode' + mode,
          `<span class="id-option-name">${modes[mode]}</span>
          <span class="id-name" data-full="${esc(caption)}">${esc(caption)}</span>
          ${selected ? `<span class="id-mark">${icon('tick', 11)}</span>` : ''}`,
          'id-option',
          `aria-label="${modes[mode]}，${esc(caption)}" title="${esc(caption)}" aria-pressed="${selected}" ${blocked ? 'disabled' : ''}`,
        )
      })
      .join('')
    let more = ''
    if (state.mode === 'semi' || state.picking) {
      more = `<div class="id-tags"><div class="id-options">${fields
        .map((x, i) =>
          b(
            'tag' + i,
            `${state.tags.includes(x) ? icon('check', 13) : '＋'}${x}`,
            'id-chip',
            `aria-pressed="${state.tags.includes(x)}" ${locked() && !isWish() ? 'disabled' : ''}`,
          ),
        )
        .join('')}</div>
        ${state.picking ? b('cancelTags', '取消') : ''}</div>`
    }
    if (state.pending && state.nickname && !isSettings()) {
      more += '<div class="id-note">' + b('configure', '查看新昵称审核进度' + icon('next', 15)) + '</div>'
    }
    if (unavailable()) {
      more += `<div class="id-note" role="status">${icon('info')}<span>${isWish() ? '资料昵称' : '匿名署名'}${state.variant === 'error' ? '读取失败' : '读取中…'}</span>${b('retry', state.variant === 'error' ? '重试' : '重新读取')}</div>`
    }
    const summary = `<div class="id-summary"><strong>${modes[state.mode]}</strong><span>${esc(name())}</span></div>`
    return `<section class="id-card">${head}${
      state.expanded
        ? `<div role="group" aria-label="${title}" class="id-grid">${grid}</div>${more}`
        : summary
    }</section>`
  }
  function account() {
    const restricted = locked() || unavailable()
    return `<section class="id-card id-account"><img src="assets/${state.photo}.png" alt="个人头像">
      <strong>${restricted ? (locked() ? '资料修改受限' : status()) : esc(state.account)}</strong>
      ${unavailable() ? b('retry', '重新读取资料') : ''}</section>
      <section class="id-card">
      <div class="id-line"><strong>个人昵称</strong>${b('random', icon('dice') + '随机资料', 'id-text', restricted ? 'disabled' : '')}</div>
      <input data-id-field="draft" class="id-input" aria-label="个人昵称" placeholder="填写昵称" value="${restricted ? '' : esc(state.draft)}" ${restricted ? 'disabled' : ''}>
      <div class="id-length" data-id-length>${restricted ? '' : size(state.draft) + ' / 40'}</div>
      <div class="id-line id-divider"><div><strong>全局隐藏身份标签</strong><small>隐藏校区、年级和性别</small></div>
      ${b('hide', '', 'id-switch', `role="switch" aria-label="全局隐藏身份标签" aria-checked="${state.hidden}" ${restricted ? 'disabled' : ''}`)}</div></section>`
  }
  function settings() {
    return `<section class="id-card">
      <div class="id-line"><strong>悄悄话昵称</strong>
      ${b('configure', `${state.pending ? '查看进度' : state.nickname ? '修改' : '去设置'}${icon('next', 15)}`)}</div>
      <div class="id-setting-name">${esc(state.nickname || '暂无生效昵称')}</div>
      ${state.pending ? '<small>新昵称审核中</small>' : ''}</section>`
  }
  function render() {
    const waiting = state.variant === 'unknown'
    const blocked = full() || state.picking || (isProfile() ? locked() || unavailable() : invalid())
    const primary = state.scene === 'comment' && state.type ? '发送暖评' : actions[state.scene]
    const form = isProfile()
      ? account()
      : (isSettings() ? '' : editor()) + (full() ? '' : selector()) + (isSettings() ? settings() : '')
    root.innerHTML = `<div class="id-page">
      ${waiting ? `<section class="id-card id-wait">${icon('clock', 32)}<strong>${state.scene === 'task' ? '投递' : '操作'}结果待核实</strong><p>上次请求尚未确认，请核实原请求，无需重新提交。</p></section>` : form}
      ${state.error ? warn(state.error) : ''}
      <div class="id-actions">${b('back', '返回', 'id-back')}${b(waiting ? 'resolve' : 'send', waiting ? '核实本次操作' : primary, 'id-primary', blocked && !waiting ? 'disabled' : '')}</div>
      ${!waiting && isProfile() && api.onNavigate ? `<div class="id-links">${b('myWishes', '我的心愿' + icon('next', 15))}${b('mine', '我的任务盒' + icon('next', 15))}</div>` : ''}
      </div>`
    observer?.disconnect()
    if (observer) observer.observe(root.firstElementChild)
    fitNames()
  }
  // 按字素保留表情与组合字符。读屏、确认与提交均使用完整称呼。
  function fitNames() {
    root.querySelectorAll('.id-name').forEach((node) => {
      const full = node.dataset.full
      node.textContent = full
      if (node.scrollWidth <= node.clientWidth) return
      const parts =
        typeof Intl.Segmenter === 'function'
          ? Array.from(
              new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(full),
              (item) => item.segment,
            )
          : Array.from(full)
      while (parts.length && node.scrollWidth > node.clientWidth) {
        parts.pop()
        node.textContent = parts.join('') + '……'
      }
    })
  }
  function dialog(title, body, ok, action, cancel = '取消') {
    const opener = document.activeElement?.dataset.idAction
    root.querySelector('.id-shade')?.remove()
    root.querySelector('.id-page').inert = true
    const shade = document.createElement('div')
    shade.className = 'id-shade'
    shade.innerHTML = `<div class="id-dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h3>${esc(title)}</h3>${body}
      <div class="id-validation" role="alert"></div>
      <div class="id-actions">${ok ? b('dismiss', cancel, 'id-back') : ''}${b(action || 'dismiss', ok || '知道了', 'id-primary')}</div></div>`
    shade.dataset.opener = opener || ''
    root.append(shade)
    if (shade.offsetParent === root) shade.style.top = root.scrollTop + 'px'
    shade.querySelector('input,button')?.focus({ preventScroll: true })
  }
  function close() {
    const shade = root.querySelector('.id-shade')
    if (!shade) return
    const opener = shade.dataset.opener
    shade.remove()
    root.querySelector('.id-page').inert = false
    if (opener) root.querySelector(`[data-id-action="${opener}"]`)?.focus({ preventScroll: true })
  }
  function configure() {
    if (state.pending) {
      dialog(
        '昵称审核中',
        `<p>“${esc(state.pending)}”正在审核。</p><p>${state.nickname ? '原昵称仍可使用。' : '审核通过后可自行选择新昵称。'}</p>`,
      )
      return
    }
    dialog(
      '设置悄悄话昵称',
      `<input class="id-input" aria-label="悄悄话昵称" placeholder="输入 2 至 20 个字">
      <p>审核通过后可自行选用，当前署名不变。</p>`,
      '提交昵称',
      'applyNick',
    )
  }
  function random() {
    const candidate = state.alternate ? ['快乐的金鱼', 'brand-koi'] : ['悠闲的白鹭', 'entry-buddy']
    state.alternate = !state.alternate
    state.sample = candidate
    dialog(
      '随机资料',
      `<div class="id-account"><img src="assets/${candidate[1]}.png" alt="候选头像"><strong>${candidate[0]}</strong>
      ${b('random', icon('dice') + '换一组')}</div>`,
      '使用这组资料',
      'applyRandom',
    )
  }
  function issue(message) {
    state.error = message
    render()
    root.querySelector('.id-alert')?.scrollIntoView({ block: 'nearest' })
  }
  function confirm() {
    if (full() || state.picking || invalid()) return
    if (isProfile()) {
      if (locked() || unavailable()) return
      if (!state.draft.trim() || size(state.draft) > 40) return issue('昵称不能为空，最多 40 个字。')
      profile.name = state.account = state.draft.trim()
      profile.photo = state.photo
      profile.hidden = state.hidden
      return finish()
    }
    if (isSettings()) {
      remember()
      return finish()
    }
    if (isEditor() && (!state.title.trim() || size(state.title) > 40))
      return issue('标题不能为空，最多 40 个字。')
    if (!state.text.trim() || size(state.text) > 500) return issue('正文不能为空，最多 500 个字。')
    if (
      !isWish() &&
      state.mode === 'semi' &&
      !state.hidden &&
      state.scene !== 'whisper' &&
      state.account !== profile.name &&
      state.variant !== 'long'
    ) {
      state.account = profile.name
      acknowledged.delete(group())
      return issue('资料昵称已变化，请核对当前署名后再提交。')
    }
    const seal = state.scene === 'task'
    if (!seal && acknowledged.has(group())) return finish()
    let body = `<div class="id-review">${group() === 'comment' ? `<img src="assets/${profile.photo}.png" alt="个人头像">` : icon('user', 22)}
      <div><small>${modes[state.mode]}</small><strong>${esc(name())}</strong></div></div>`
    if (seal) {
      body = `<div class="id-review id-seal">
        <div><small>任务类别</small><strong>${esc(state.kind)}</strong></div>
        <div><small>公开署名 · ${modes[state.mode]}</small><strong>${esc(name())}</strong></div>
        </div><p>${disclosure()}</p>
        ${state.mode === 'anonymous' ? '<p>完全匿名使用固定署名，其他人可能跨帖认出你。</p>' : ''}
        <p>通过审核的正文最早于 ${revealAt()} 公开。</p>`
    } else if (!acknowledged.has(group())) body += `<p>${disclosure()}</p>`
    if (state.mode === 'semi' && isTask()) body += '<p>全局隐藏开启后，公开称呼为“小鲤鱼”。</p>'
    dialog(
      seal ? '确认投递任务？' : '确认发言身份',
      body,
      seal ? '确认并封存' : '确认提交',
      'commit',
      '返回修改',
    )
  }
  function remember() {
    if (invalid() || state.picking || locked()) return
    profile.mode = state.mode
    profile.tags = [...state.tags]
  }
  function finish() {
    const { scene, mode, text, title, hidden, tags } = state
    const task = scene === 'task'
    // 本机审核演示单独接收合成稿。核实原操作不构造新投递，也不会回传原文。
    if (task && state.variant !== 'unknown') {
      if (full() || !state.kind || !text || invalid()) return
      state.remaining--
      api.onSeal?.({ kind: state.kind, name: name(), mode, text })
    }
    const data = task
      ? { scene, status: 'submitted' }
      : {
          scene,
          mode,
          name: isProfile() ? state.account : name(),
          text,
          title,
          hidden,
          tags: mode === 'semi' ? [...tags] : [],
          type: state.type,
        }
    if (!isSettings() && !isProfile()) {
      state.text = state.title = state.kind = ''
      state.drafts = []
      root.innerHTML = `<div class="id-page"><div class="id-card id-wait">${icon('check', 32)}
        <strong>已提交</strong>${task ? '<p>任务数只统计审核通过的任务。</p>' : ''}</div>
        ${task && api.onNavigate ? b('mine', '查看我的任务盒', 'id-primary') : b('back', '返回', 'id-back')}</div>`
    } else render()
    api.onSubmit?.(data)
  }
  function choose(mode) {
    if (locked() || (mode === fixed() && unavailable())) return
    if (mode === 'named' && !state.nickname) return configure()
    if (mode === 'semi' && !state.tags.length) {
      state.picking = true
    } else {
      state.mode = mode
      state.picking = false
      if (!isEditor() && !isSettings()) remember()
    }
    render()
  }
  function click(event) {
    const control = event.target.closest('[data-id-action]')
    if (event.target.classList.contains('id-shade')) return close()
    if (!control || control.disabled || !root.contains(control)) return
    event.stopPropagation()
    const action = control.dataset.idAction
    state.error = ''
    if (action === 'back') return api.onBack?.()
    if (action === 'mine') return api.onNavigate?.('mine')
    if (action === 'myWishes') return api.onNavigate?.('myWishes')
    if (action === 'quota')
      return dialog(
        '投递额度',
        '<p>每人对同一个任务盒最多投 2 张。有效和待审核的任务都占名额，编辑原卡不额外占用。</p><p>撤回、驳回或下架后会归还名额。活动停收后不能再投递。</p>',
      )
    if (action === 'help') return dialog('署名范围', `<p>${disclosure()}</p>`)
    if (action === 'dismiss') return close()
    if (action === 'configure') return configure()
    if (action === 'send') return confirm()
    if (action === 'resolve') return finish()
    if (action === 'commit') {
      acknowledged.add(group())
      return finish()
    }
    if (action === 'random') return random()
    if (action === 'applyRandom') [state.draft, state.photo] = state.sample
    if (action === 'applyNick') {
      const input = root.querySelector('.id-dialog input').value.trim()
      if (size(input) < 2 || size(input) > 20) {
        root.querySelector('.id-validation').textContent = '请填写 2 至 20 个字的昵称。'
        return
      }
      state.pending = input
      render()
      dialog('昵称已提交', '<p>当前署名保持不变，审核通过后可自行选用。</p>')
      return
    }
    if (action === 'retry') state.variant = 'normal'
    if (action === 'expand') {
      state.expanded = !state.expanded
      state.picking = false
    }
    if (action === 'cancelTags') state.picking = false
    if (action === 'hide') state.hidden = !state.hidden
    if (action.startsWith('type')) {
      const type = Number(action.slice(-1))
      if (type !== state.type) {
        state.drafts[state.type] = state.text
        state.type = type
        state.text = state.drafts[type]
      }
    }
    if (action.startsWith('category')) {
      state.kind = action.slice(8)
      // 只替换自带的示例，不改动用户已经输入或主动清空的内容。
      if (api.newYear && !state.edited)
        state.text = newYearKinds.find(([kind]) => kind === state.kind)?.[2] || ''
    }
    if (action.startsWith('mode')) return choose(action.slice(4))
    if (action.startsWith('tag')) {
      const value = fields[Number(action.slice(-1))]
      if (state.tags.includes(value) && state.tags.length === 1) return issue('半匿名至少保留一个标签。')
      state.tags = fields.filter((tag) =>
        tag === value ? !state.tags.includes(tag) : state.tags.includes(tag),
      )
      state.mode = 'semi'
      state.picking = false
      if (!isSettings() && !isEditor()) remember()
    }
    render()
    root.querySelector(`[data-id-action="${action}"]`)?.focus({ preventScroll: true })
  }
  function input(event) {
    const field = event.target.dataset.idField
    if (!field) return
    state[field] = event.target.value
    if (field === 'text') state.edited = true
    if (field !== 'title')
      root.querySelector('[data-id-length]').textContent =
        size(state[field]) + (isProfile() ? ' / 40' : ' / 500')
    root.querySelector('.id-alert')?.remove()
  }
  function keydown(event) {
    const shade = root.querySelector('.id-shade')
    if (!shade) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()
    }
    if (event.key === 'Tab') {
      const controls = Array.from(shade.querySelectorAll('button,input'))
      const first = controls[0],
        last = controls.at(-1)
      if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      }
    }
  }
  function setState(key = 'normal') {
    if (!root || !state || !root.isConnected) return
    const { scene } = state
    const account =
      key === 'changed' ? '旧资料昵称' : key === 'long' ? '西湖边等晚风吹过的糖炒栗子🌰Running' : profile.name
    const nickname =
      key === 'long'
        ? '图书馆靠窗的第七颗星星🌟Night'
        : key === 'pending' || key === 'unset'
          ? ''
          : profile.nickname
    let mode = isEditor() ? fixed() : profile.mode
    if (key === 'locked' || key === 'hidden' || key === 'changed' || (key === 'long' && !isEditor()))
      mode = 'semi'
    if (key === 'renewing') mode = 'named'
    if (key === 'error' || key === 'loading' || key === 'pending' || key === 'unset' || key === 'noTags')
      mode = fixed()
    Object.assign(state, {
      account,
      draft: account,
      photo: profile.photo,
      nickname,
      mode,
      expanded: true,
      variant: key,
      tags: key === 'noTags' ? [] : mode === 'semi' ? ['五山', '大三'] : isEditor() ? [] : [...profile.tags],
      hidden: key === 'hidden' || profile.hidden,
      pending: ['pending', 'renewing'].includes(key) ? '一颗小松果' : '',
      error: '',
      picking: false,
      kind: state.kind || (api.newYear ? newYearKinds[0][0] : '学习'),
    })
    if (key === 'locked' && (isSettings() || scene === 'whisper' || isTask())) state.variant = 'normal'
    if (scene === 'task' && key === 'unknown') {
      state.text = state.kind = ''
      state.drafts = []
      state.edited = true
    }
    render()
  }
  function mount(
    el,
    scene,
    { onBack, onSubmit, onSeal, onNavigate, targetTitle, taskBody, eventName, newYear, remaining } = {},
  ) {
    if (root) {
      root.removeEventListener('click', click)
      root.removeEventListener('input', input)
      root.removeEventListener('keydown', keydown)
      observer?.disconnect()
    }
    root = el
    api = {
      onBack,
      onSubmit,
      onSeal,
      onNavigate,
      targetTitle,
      taskBody,
      eventName,
      newYear: newYear === true && ['task', 'taskWish'].includes(scene),
    }
    const [title, example] = api.newYear
      ? scene === 'taskWish'
        ? [targetTitle || newYearTitle, taskBody || newYearWish]
        : ['', newYearKinds[0][2]]
      : fillers[scene] || ['', '']
    const text = scene === 'comment' && targetTitle ? '我也很感兴趣，可以一起参加吗？' : example
    const available = Number.isFinite(remaining) ? Math.max(0, Math.min(2, Math.floor(remaining))) : 2
    state = {
      scene,
      title,
      text,
      remaining: available,
      type: 0,
      drafts: [text, '也祝你考试顺利，期待下一次晚霞。'],
    }
    root.addEventListener('click', click)
    root.addEventListener('input', input)
    root.addEventListener('keydown', keydown)
    if (window.ResizeObserver) observer = new ResizeObserver(fitNames)
    setState()
    root.scrollTop = 0
  }
  function reset() {
    acknowledged.clear()
    Object.assign(profile, {
      name: firstName,
      hidden: false,
      nickname: '榕树下的风',
      mode: 'anonymous',
      tags: ['五山'],
      photo: 'profile-koi',
    })
  }
  window.identityUI = { mount, setState, reset, visibleName: () => (profile.hidden ? '小鲤鱼' : firstName) }
})()
