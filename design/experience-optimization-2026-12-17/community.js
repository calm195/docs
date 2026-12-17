// 五类本人历史与三个可回复社区场景共用当前账号的模拟记录。
const chatDemo = (() => {
  const names = { wish: '心愿', whisper: '悄悄话', guide: '攻略', course: '课程短评', offering: '授课体验' }
  const topic = {
    wish: '一起去北湖晨跑',
    whisper: '今天在图书馆遇到了好心人。',
    guide: '第一次去图书馆，如何找书？',
  }
  const rootText = {
    wish: '周六早上七点在南门见怎么样？',
    whisper: '我也收到了陌生同学的帮助，想把这份善意传下去。',
    guide: '先在检索机上记下索书号，再看楼层导览。',
  }
  const base = Date.parse('2026-12-17T09:40:00+08:00')
  let c
  function reset() {
    c = {
      source: 'wish',
      choice: 'all',
      size: 5,
      down: 'ok',
      who: 0,
      tags: ['校区'],
      name: '夏日木棉',
      pendingName: '',
      serial: 0,
      focus: '',
      opened: {},
      items: [],
      draft: null,
      publish: 'live',
      sample: 'ok',
      nameDeclined: false,
      pages: {},
    }
    Object.keys(topic).forEach((source, i) => {
      c.items.push({
        source,
        id: 'root-' + source,
        body: rootText[source],
        time: base - i * 86400000,
        status: '已公开',
        mine: true,
        author: i === 2 ? '小满同学' : '小鲤鱼A3k98n',
      })
      c.items.push({
        source,
        id: 'other-' + source,
        body: ['也可以带上我吗？', '愿大家每天都有小幸运！', '这份攻略很实用，谢谢。'][i],
        time: base - 5 * 86400000,
        mine: false,
        status: '已公开',
        author: '夏风',
      })
      c.items.push({
        source,
        id: 'child-' + source,
        parent: 'other-' + source,
        body: ['当然可以！', '一起传递这份善意吧。', '别忘了看开放时间。'][i],
        time: base - 4 * 86400000 - i * 60000,
        mine: true,
        author: i === 2 ? '小满同学' : '小鲤鱼A3k98n',
        status: '已公开',
      })
    })
  }
  reset()
  const time = (t) => new Date(t + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ')
  const pick = (id) => c.items.find((i) => i.id === id)
  const author = () =>
    [
      '小鲤鱼A3k98n',
      '小满同学 · ' + c.tags.map((k) => ({ 校区: '五山', 年级: '大二', 性别: '女' })[k]).join(' · '),
      c.name,
    ][c.who]
  const showItem = (i) => i.source === c.source && i.status === '已公开'
  const canWrite = () => ['verified', 'unverified', 'rejected', 'pending'].includes(state.role)
  const readOnly = (i) => (i.parent ? pick(i.parent) : i)?.status === '已撤回'
  const visibleReplies = (i) => c.items.filter((x) => showItem(x) && x.parent === i.id)
  function historyView() {
    const sources = ['all', ...Object.keys(names)]
    const showLearn = verified()
    const rows = c.items
      .filter((i) => i.mine && i.source !== c.down)
      .map((i) => ({ ...i, title: topic[i.source] }))
      .concat(learning.history())
      .filter((i) => c.choice === 'all' || i.source === c.choice)
      .sort(
        (a, b) =>
          b.time - a.time ||
          sources.indexOf(b.source) - sources.indexOf(a.source) ||
          b.id.localeCompare(a.id),
      )
    const tags = `<div class="filters">${sources.map((k) => btn('cm-filter:' + k, names[k] || '全部', c.choice === k ? 'active' : '')).join('')}</div>`
    const warn =
      c.down !== 'ok'
        ? `<div class="tip warn between gap">${names[c.down]}记录暂不可用${btn('cm-recover', '重试')}</div>`
        : ''
    const learn =
      !showLearn && ['all', 'course', 'offering'].includes(c.choice)
        ? `<div class="tip gap between">认证后可查课程短评与授课体验${btn('go:verify', '身份认证')}</div>`
        : ''
    return (
      tags +
      warn +
      learn +
      rows
        .slice(0, c.size)
        .map(
          (i) => `<section class="card gap history-item">
   <div class="between"><span class="source">${icon({ wish: 'heart', whisper: 'chat', guide: 'book', course: 'layers', offering: 'user' }[i.source], 16)} ${names[i.source]}${i.parent ? ' · 回复' : ''}</span>${badge(i.status, i.status === '未通过')}</div>
   <button data-act="cm-open:${i.id}" class="full"><div class="snippet">${esc(i.title)}${icon('chevron', 15)}</div>${i.body ? `<div class="comment">${esc(i.body)}</div>` : '<p class="small muted gap">正文已不可见</p>'}</button>
   <div class="between gap"><span class="small muted">${time(i.time)}</span><span class="row">${i.mine && i.status === '已公开' && !readOnly(i) ? btn('cm-remove:' + i.id, '撤回', 'small muted') : ''}${btn('cm-open:' + i.id, topic[i.source] ? '查看原帖' : '查看课程')}</span></div></section>`,
        )
        .join('') +
      (c.size < rows.length
        ? btn('cm-more', '查看更多', 'secondary gap')
        : rows.length
          ? '<p class="muted small center">已显示当前可读的记录</p>'
          : warn || learn
            ? ''
            : para('暂无评论'))
    )
  }
  function identity() {
    const opts = ['完全匿名', '半匿名', '悄悄话昵称']
    return `<div class="card"><div class="row">${avatar()}<div class="grow"><div class="small muted">当前评论身份</div><strong class="who">${esc(author())}</strong></div></div></div>
  <div class="card"><h2>选择署名</h2>${opts.map((o, i) => btn('cm-id:' + i, `<span>${o}${i === 2 ? ` · ${esc(c.name)}` : ''}</span><i class="radio ${i === c.who ? 'yes' : ''}"></i>`, 'between full cm-option')).join('')}
  ${c.who === 1 ? `<div class="row">${['校区', '年级', '性别'].map((t) => btn('cm-tag:' + t, t, c.tags.includes(t) ? 'tag' : 'badge')).join('')}</div>` : ''}
  </div>
  <div class="card"><div class="between"><b>悄悄话昵称</b>${c.pendingName ? '' : btn('cm-name', '修改昵称')}</div>${para(esc(c.name) + ' · 已生效')}${c.pendingName ? note(esc(c.pendingName) + ' · 审核中') : c.nameDeclined ? note('新昵称未通过，请去掉联系方式后重新提交。', true) : ''}</div>
  ${btn('go:thread', '查看发言预览', 'secondary gap')}`
  }
  function tools(i) {
    const replies = visibleReplies(i)
    const open = c.opened[i.id] && replies.length > 0
    const hasReplies = replies.length > 0 && !i.parent
    const failed = open && c.sample === 'error'
    const limit = c.pages[i.id] || 2
    const extra = replies.length > limit ? btn('cm-next:' + i.id, '加载更多回复', 'small link') : ''
    if (readOnly(i) && i.parent) return ''
    return `<div class="row cm-actions">${readOnly(i) ? '' : btn('cm-reply:' + i.id, '回复', 'small muted', !canWrite())}
   ${i.mine && !readOnly(i) ? (i.source !== 'guide' && canWrite() ? btn('cm-edit:' + i.id, '修改', 'small muted') : '') + btn('cm-remove:' + i.id, '撤回', 'small muted') : ''}
   ${hasReplies ? btn('cm-toggle:' + i.id, open ? '收起回复' : `展开 ${replies.length} 条回复`, 'link small') : ''}</div>
   ${failed ? note('楼内回复读取失败　' + btn('cm-retry', '重试'), true) : open ? `<div class="cm-sub">${replies.slice(0, limit).map(entry).join('')}${extra}</div>` : ''}`
  }
  function entry(i) {
    if (readOnly(i) && !i.parent)
      return `<div id="rec-${i.id}" class="cm-entry"><div class="grow"><span class="muted">该评论已撤回</span>${tools(i)}</div></div>`
    return `<div id="rec-${i.id}" class="cm-entry ${c.focus === i.id ? 'fresh' : ''}">${avatar(i.mine ? 'me' : 'sky')}<div class="grow">
  <div class="between"><strong>${esc(i.author)}</strong><span class="small muted">${time(i.time).slice(-5)}</span></div>
  <div class="comment">${i.to ? `<span class="muted">回复 ${esc(i.to)}：</span>` : ''}${esc(i.body)}</div>${tools(i)}</div></div>`
  }
  function thread() {
    const rows = c.items.filter(
      (i) =>
        !i.parent && (showItem(i) || (i.source === c.source && readOnly(i) && visibleReplies(i).length)),
    )
    const mine = c.items.filter((i) => i.mine && i.source === c.source && i.status === '未通过')
    return `<section class="card">${badge(names[c.source])}<h2 class="gap">${topic[c.source]}</h2>${para(['周末一起绕湖跑一圈，跑完顺路吃个早餐吧。', '离开时把校园卡忘在座位上，幸好有同学追出来。', '出发前先看看馆藏和位置，可以少走很多路。'][Object.keys(topic).indexOf(c.source)])}</section>
    <section class="card"><div class="between"><h2>${c.source === 'whisper' ? '暖评' : '评论'} · ${rows.length}</h2>${btn('cm-write', icon('edit', 16) + ' 写评论', 'link', !canWrite())}</div>
   ${canWrite() ? btn(c.source === 'guide' ? 'cm-write' : 'go:identity', `${avatar()}<span class="grow">${esc(c.source === 'guide' ? '小满同学' : author())}</span>${c.source === 'guide' ? '' : icon('chevron', 15)}`, 'row cm-preview full') : para('当前仅可阅读')}
   ${mine.map((i) => `<div class="tip warn gap">本人发言未通过 ${i.source === 'guide' || readOnly(i) ? '' : btn('cm-edit:' + i.id, '修改后重提')}</div>`).join('')}
   ${rows.map(entry).join('') || para('还没有评论')}</section>
    ${btn('go:history', '我的评论', 'secondary gap')}`
  }
  function view(r) {
    if (['guest', 'checking', 'banned'].includes(state.role)) {
      if (state.role === 'guest') return invite()
      return note(state.role === 'checking' ? '正在核对身份…' : '账号功能受限，请从警告与申诉查看。')
    }
    return r === 'history' ? historyView() : r === 'identity' ? identity() : thread()
  }
  function jump(id) {
    const target = pick(id)
    c.focus = id
    if (target?.parent) {
      c.opened[target.parent] = true
      const index = visibleReplies(pick(target.parent)).findIndex((r) => r.id === id)
      c.pages[target.parent] = Math.max(c.pages[target.parent] || 2, index + 1)
    }
    render(0)
    requestAnimationFrame(() => {
      const el = document.getElementById('rec-' + id)
      if (el) {
        const box = $('#content')
        box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - 90
      }
    })
  }
  function compose(id = '', edit = false) {
    if (!canWrite()) return
    const i = pick(id)
    if (i && readOnly(i)) return
    c.draft = { id, edit, author: edit ? i.author : c.source === 'guide' ? '小满同学' : author() }
    showSheet(
      edit ? '修改评论' : i ? '回复 ' + i.author : '写评论',
      `<div class="row">${avatar()}<b>${esc(c.draft.author)}</b></div>
    <textarea class="gap" aria-label="评论内容" id="cm-body" placeholder="写下你的想法…">${edit ? esc(i.body) : ''}</textarea>${btn('cm-send', '发送', 'primary gap')}`,
    )
    $('#cm-body').focus({ preventScroll: true })
  }
  function settings(r) {
    if (['guest', 'banned', 'checking'].includes(state.role)) return ''
    if (r === 'identity')
      return c.pendingName ? btn('cm-pass', '模拟昵称审核通过') + '　' + btn('cm-decline', '驳回') : ''
    if (r === 'history')
      return selectControl(
        '来源可用性',
        'cm-failure',
        { ok: '全部可用', whisper: '悄悄话暂时不可用', guide: '攻略暂时不可用' },
        c.down,
      )
    const pending = c.items.find((i) => i.source === c.source && i.status === '待审核')
    return (
      selectControl(
        '发言场景',
        'cm-switch',
        Object.fromEntries(Object.keys(topic).map((k) => [k, names[k]])),
        c.source,
      ) +
      selectControl('发送后', 'cm-publish', { live: '立即公开', wait: '等待审核' }, c.publish) +
      selectControl('楼内回复', 'cm-sample', { ok: '正常读取', error: '加载失败' }, c.sample) +
      (pending
        ? btn('cm-allow:' + pending.id, '模拟审核通过') + '　' + btn('cm-reject:' + pending.id, '驳回')
        : '') +
      `<div class="line small">${btn('cm-reload', icon('reset', 14) + ' 重新读取评论')}<p class="muted">无回复的楼层应保持不变</p></div>`
    )
  }
  function resetFocus() {
    c.focus = ''
    c.opened = {}
  }
  function action(cmd, el) {
    const [a, id] = cmd.split(':')
    const i = pick(id)
    switch (a) {
      case 'cm-filter':
        c.choice = id
        c.size = 5
        return render(0)
      case 'cm-more':
        c.size += 5
        break
      case 'cm-failure':
        c.down = el.value
        break
      case 'cm-recover':
        c.down = 'ok'
        break
      case 'cm-id':
        c.who = Number(id)
        toast('评论身份已更新')
        break
      case 'cm-tag':
        if (c.tags.length === 1 && c.tags[0] === id) return toast('请至少保留一项')
        c.tags = c.tags.includes(id) ? c.tags.filter((x) => x !== id) : [...c.tags, id]
        break
      case 'cm-name':
        return showSheet(
          '修改昵称',
          '<input id="nickname" placeholder="请输入 2–20 个字符" aria-label="新昵称">' +
            btn('cm-submit-name', '提交审核', 'primary gap'),
        )
      case 'cm-submit-name': {
        const n = $('#nickname').value.trim()
        if (Array.from(n).length < 2 || Array.from(n).length > 20) return toast('请输入 2–20 个字符')
        c.nameDeclined = false
        c.pendingName = n
        closeSheet()
        break
      }
      case 'cm-decline':
        c.pendingName = ''
        c.nameDeclined = true
        break
      case 'cm-pass':
        c.name = c.pendingName
        c.pendingName = ''
        break
      case 'cm-open':
        if (!i) return learning.open(id)
        c.source = i.source
        go('thread')
        if (i.status !== '已公开') return toast('原评论当前未公开')
        return jump(id)
      case 'cm-switch':
        c.source = el.value
        resetFocus()
        return render(0)
      case 'cm-source':
        c.source = id
        resetFocus()
        return go('thread')
      case 'cm-publish':
        c.publish = el.value
        break
      case 'cm-reload':
        resetFocus()
        toast('已重新读取')
        break
      case 'cm-write':
        return compose()
      case 'cm-edit':
        return compose(id, true)
      case 'cm-reply':
        return compose(id)
      case 'cm-next':
        c.pages[id] = (c.pages[id] || 2) + 2
        break
      case 'cm-sample':
        c.sample = el.value
        break
      case 'cm-retry':
        c.sample = 'ok'
        break
      case 'cm-toggle':
        c.opened[id] = !c.opened[id]
        break
      case 'cm-remove':
        return confirmBox(
          '撤回这条发言？',
          '原页面和本人记录将同步更新。',
          'cm-withdraw:' + id,
          '确认撤回',
          true,
        )
      case 'cm-withdraw': {
        closeSheet()
        if (!i || !i.mine || readOnly(i)) return
        i.body = ''
        i.status = '已撤回'
        for (const x of c.items.filter((x) => x.target === id)) x.to = ''
        if (!i.parent) c.opened[id] = visibleReplies(i).length > 0
        toast('已撤回')
        break
      }
      case 'cm-send': {
        const body = $('#cm-body').value.trim()
        if (!body || Array.from(body).length > 500) return toast('请输入 1–500 个字符')
        const { id, edit, author } = c.draft
        const target = pick(id)
        const row = edit
          ? target
          : {
              source: c.source,
              id: 'new-' + ++c.serial,
              time: nextTime(),
              author,
              mine: true,
              parent: target?.parent || id,
              target: id,
              to: target?.author,
            }
        row.body = body
        row.status = c.publish === 'live' ? '已公开' : '待审核'
        if (!edit) c.items.unshift(row)
        closeSheet()
        c.draft = null
        toast('已提交')
        if (row.status === '已公开') return jump(row.id)
        break
      }
      case 'cm-allow':
        if (readOnly(i)) {
          i.status = '未通过'
          break
        }
        i.status = '已公开'
        panelClose()
        return jump(id)
      case 'cm-reject':
        i.status = '未通过'
        panelClose()
        break
    }
    render()
  }
  return {
    view,
    action,
    settings,
    reset,
    resetFocus,
    clearDraft: () => {
      c.draft = null
      resetFocus()
    },
  }
})()
