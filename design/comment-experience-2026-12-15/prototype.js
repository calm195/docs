'use strict'
// 纯本地样例。数据随页面销毁，预览不连接业务接口。
const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const h = (value) =>
  String(value ?? '').replace(
    /[<>&"']/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c],
  )
const paths = {
  back: 'M15 5l-7 7 7 7',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  up: 'm6 15 6-6 6 6',
  send: 'M3 10 21 3 14 21 11 13 3 10ZM11 13 21 3',
  heart:
    'M20.8 5.8a5.2 5.2 0 0 0-7.4-.1L12 7.2l-1.5-1.5a5.3 5.3 0 0 0-7.4 7.5l8.9 8 8.8-8a5.3 5.3 0 0 0 0-7.4Z',
  chat: 'M4.2 16.5A8 8 0 0 1 2 11C2 6.4 6.5 3 12 3s10 3.4 10 8-4.5 8-10 8c-1.4 0-2.6-.2-3.7-.5L3 21zM8 10h.1m3.9 0h.1m3.9 0h.1',
  book: 'M12 6C9 3 4 4 2 4v15c3-1 7-1 10 1 3-2 6-2 10-1V4c-3 0-7-1-10 2v14',
  reset: 'M3 4v6h6M3.3 10A9 9 0 1 1 5 18',
  eye: 'M1.5 12s4-7 10.5-7 10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Zm14 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5M12 7.8h.01',
  moon: 'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  external: 'M6 18 18 6M7 6h11v11',
  tune: 'M2 7h6m4 0h10M2 17h10m4 0h6M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  check: 'm4 12 5 5 11-11',
  plus: 'M12 5v14M5 12h14',
  x: 'm6 6 12 12M6 18 18 6',
  clock: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 1 1 16 0',
  more: 'M5 12h.1m6.9 0h.1m6.9 0h.1',
  dot: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  wifi: 'M2 9q10-9 20 0M5 13q7-6 14 0M9 17q3-3 6 0M12 20h.1',
  bars: 'M3 19v-3m5 3v-7m5 7V8m5 11V4',
}
function icon(name, small = false) {
  return `<svg class="${small ? 'small' : ''}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${['more', 'wifi', 'bars'].includes(name) ? 3.2 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
$$('[data-i]').forEach((i) => (i.innerHTML = icon(i.dataset.i)))
const scenes = {
  whisper: {
    title: '悄悄话详情',
    area: '暖评',
    heading: '把今天的晚霞分你一半',
    body: '特意绕远走了趟西湖，风很轻，刚好赶上一场橘子色的日落。',
    topic: '校园碎片',
    pics: [0, 1, 3],
    author: '半糖乌龙',
    sample: '刚下课也看到了！湖边的风特别舒服。',
  },
  wish: {
    title: '心愿详情',
    area: '评论',
    heading: '想借一把尤克里里练习两天',
    body: '周五是室友的生日，想偷偷学一首生日歌。五山校区自取，会好好保管。',
    topic: '借物互助',
    pics: [],
    author: '心愿友2ac40d6fa92dec1b',
    sample: '我有一把闲着，明天下午图书馆见？',
  },
  guide: {
    title: '攻略详情',
    area: '评论',
    heading: '五山校区的秋日散步路线',
    body: '从图书馆北门出发，穿过树荫，沿西湖走到荷花池。慢慢走，大约二十分钟。',
    topic: '校园生活',
    pics: [2, 0, 1],
    author: '有风的日子',
    sample: '这条路线傍晚走最舒服，还能看到落日。',
  },
}
const modes = { anonymous: '完全匿名', semi: '半匿名', named: '悄悄话昵称' }
const positions = ['0 0', '100% 0', '0 100%', '100% 100%']
const fields = ['校区', '年级', '性别']
const defaultId = () => ({ mode: 'semi', tags: ['五山', '大二', ''] })
const profile = '山茶小满'
const fixed = '小鲤鱼a3K7p2'
const clone = (o) => JSON.parse(JSON.stringify(o))
const time = () => Date.now()
const width = () => matchMedia('(max-width:980px)').matches
const keyOf = (a, b) => a + '-' + b
let scene,
  side,
  variant,
  pref,
  items,
  opened,
  drafts,
  candidate,
  nickname,
  nickText,
  revealName,
  choosing,
  stage,
  flash,
  notices,
  latest,
  nickVersion,
  firstShown,
  older,
  serial = 0
let focusStamp = 0,
  run = 0
function defaults() {
  run++
  scene = 'whisper'
  side = 'settings'
  stage = 'primary'
  variant = 'normal'
  items = []
  drafts = {}
  latest = {}
  notices = new Set()
  opened = new Set()
  older = false
  pref = defaultId()
  nickname = '木棉'
  nickVersion = 1
  nickText = ''
  candidate = null
  choosing = ''
  firstShown = false
  flash = ''
  revealName = false
  $('#variant').value = 'normal'
  $('#result').value = 'auto'
  const rootBodies = {
    whisper: [
      '在图书馆赶论文，看到这条突然想下楼走走。',
      '好像一幅油画，今天的天空太温柔了。',
      '明天也想去湖边看日落。',
    ],
    wish: ['我住东区，周四可以借给你。', '先调一下音，弹起来会好听很多。', '生日惊喜也太用心了！'],
    guide: [
      '从西湖边出发，反着走也很漂亮。',
      '南门那边有一段路在修，记得绕行。',
      '刚走完，带了相机，拍到好多小鸟。',
    ],
  }
  for (const [s, b] of Object.entries(rootBodies)) {
    const seeds = [
      ['sky', '小鲤鱼K3f2bQ'],
      ['leaf', '青柠汽水'],
      ['me', profile],
    ]
    seeds.forEach(([pic, name], i) =>
      items.push({
        scene: s,
        id: keyOf(s, i),
        pic,
        name: s === 'guide' && i === 0 ? '许同学' : name,
        body: b[i],
        time: time() - (s === 'whisper' ? [5, 3, 1] : [1550, 77, 5])[i] * 60000,
        own: i === 2,
        tags: i === 2 && s !== 'guide' ? ['五山', '大二'] : [],
        status: 'visible',
        identity: i === 2 && s !== 'guide' ? defaultId() : null,
      }),
    )
    items.push({
      scene: s,
      id: s + '-r',
      pic: 'peach',
      name: s === 'wish' ? '木槿' : scenes[s].author,
      body: {
        whisper: '趁天还没黑，出去透透气吧！',
        wish: '谢谢你！周四我正好有空。',
        guide: '是的，早上还可以看日出。',
      }[s],
      time: time() - 180000,
      root: s + '-0',
      to: s + '-0',
      author: true,
      status: 'visible',
    })
  }
}
const get = (id) => items.find((row) => row.id === id)
const list = () => items.filter((i) => i.scene === scene)
const current = () => drafts[scene]
const ownPost = () => variant === 'owner' && scene !== 'guide'
const variantIsClosed = () => ['closed', 'banned'].includes(variant)
const readOnly = () => (variant === 'banned' ? '暂时禁言' : '评论已关闭')
const unverified = () => (variant === 'guestTags' ? '<span class="badge">未认证</span>' : '')
const nickLong = '今天在图书馆门口遇见一只橘色的小猫咪啦呀'
const nick = () => (variant === 'long' ? nickLong : nickname)
const aswho = (id) =>
  id.mode === 'anonymous'
    ? variant === 'broken'
      ? '署名暂不可用'
      : fixed
    : id.mode === 'semi'
      ? variant === 'hidden'
        ? '小鲤鱼'
        : profile
      : nick()
const publishedTags = (id) => (id?.mode === 'semi' && variant !== 'hidden' ? id.tags.filter(Boolean) : [])
function tagView(tags = []) {
  return tags.length
    ? `<span class="tags">${tags.map((t) => `<span class="tag">${h(t)}</span>`).join('')}</span>`
    : ''
}
function avatar(pic) {
  if (pic === 'default' || (pic === 'me' && variant === 'noPic'))
    return `<span class="avatar fallback">${icon('user')}</span>`
  return `<img class="avatar" alt="" src="avatars/${pic}.svg">`
}
function modal(html, photo = false) {
  const box = $('#prompt')
  box.className = photo ? 'photoBox' : ''
  box.innerHTML = html
  if (!box.open) box.showModal()
}
const act = (name, label, cls = 'textbtn', val = '', disabled = false) =>
  `<button class="${cls}" data-do="${name}" data-value="${h(val)}"${disabled ? ' disabled' : ''}>${label}</button>`
function toast(message, right = false) {
  const el = $(right ? '#notice2' : '#notice')
  clearTimeout(el.hide)
  el.innerHTML = h(message) + act('dismiss', icon('x', 'small'), '', '')
  el.hidden = false
  el.querySelector('button').setAttribute('aria-label', '关闭提示')
  el.hide = setTimeout(() => (el.hidden = true), 2450)
}
function later(fn, ms) {
  const epoch = run
  setTimeout(() => {
    if (epoch === run) fn()
  }, ms)
}
function parts(t) {
  const d = new Date(t + 28800000)
  const pad = (i) => String(i).padStart(2, '0')
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    day: Math.floor((t + 28800000) / 86400000),
    clock: pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()),
  }
}
function pretty(t) {
  if (!Number.isFinite(t)) return '—'
  const diff = time() - t,
    a = parts(t),
    b = parts(time()),
    days = b.day - a.day
  const when =
    diff < 0
      ? `${a.y}年${a.m}月${a.d}日 `
      : days === 0
        ? ''
        : days === 1
          ? '昨天 '
          : `${a.y === b.y ? '' : a.y + '年'}${a.m}月${a.d}日 `
  return (
    when +
    a.clock +
    (diff < 0 || diff >= 3600000 ? '' : diff < 60000 ? ' · 刚刚' : ` · ${Math.floor(diff / 60000)} 分钟前`)
  )
}
function stamp(t) {
  return `<time class="stamp" data-ms="${t}">${pretty(t)}</time>`
}
function tick() {
  $$('[data-ms]').forEach((el) => (el.textContent = pretty(+el.dataset.ms)))
  $$('.status').forEach(
    (el) =>
      (el.innerHTML = `<span>${parts(time()).clock}</span><span class="statusright">${icon('bars')}${icon('wifi')}<svg viewBox="0 0 26 13" aria-hidden="true"><rect x="1" y="1" rx="3" width="21" height="11" fill="none" stroke="currentColor"/><rect x="3" y="3" rx="1" width="17" height="7" fill="currentColor"/><path stroke="currentColor" stroke-width="2" d="M24 5v3"/></svg></span>`),
  )
}
function appbar(title, right = false) {
  return `<button aria-label="返回" class="back" data-do="${right ? 'backRight' : 'back'}">${icon('back')}</button><strong>${h(title)}</strong><span aria-hidden="true" class="capsule">${icon('more')}${icon('dot')}</span>`
}
function photo(p) {
  return `<span class="photo" style="--pos:${positions[p]}"></span>`
}
function person(pic, name, body = '', badge = '') {
  return `<div class="who">${avatar(pic)}<div><div class="name"><span class="clip">${h(name)}</span>${badge}</div>${body}</div></div>`
}
// 服务端可读性和允许动作在本原型由同一份合成记录推导。
function rootAvailable(root) {
  return root?.status === 'visible' || (root?.status === 'withdrawn' && root.wasPublic)
}
function isVisible(i) {
  return i?.status === 'visible' && (!i.root || rootAvailable(get(i.root)))
}
function canReply(i) {
  return isVisible(i) && !i.supplement && !variantIsClosed() && (!i.root || get(i.root)?.status === 'visible')
}
function displayName(i) {
  return i.identity?.mode === 'semi' && variant === 'hidden' ? '小鲤鱼' : i.name
}
function ownState(i) {
  if (isVisible(i)) return '已公开'
  if (i.status === 'pending') return '未公开'
  if (i.status === 'rejected') return '未通过'
  return '暂不可见'
}
function actionsFor(i) {
  if (!i?.own || i.status === 'withdrawn') return []
  const ops = ['withdraw']
  if (i.scene !== 'guide' && !variantIsClosed() && i.status !== 'closed' && (!i.root || canReply(get(i.to))))
    ops.push('edit')
  return ops
}
function ownerButtons(i) {
  const ops = actionsFor(i)
  return (
    (ops.includes('edit') ? act('edit', '修改', 'textbtn', i.id) : '') +
    (ops.includes('withdraw') ? act('withdraw', '撤回', 'textbtn', i.id) : '')
  )
}
// 模拟本人记录的稳定区分号。不会用昵称、正文和时间匹配对象。
function recordLabel(i, withTarget = false) {
  const position = items.filter((x) => x.scene === i.scene && x.own).findIndex((x) => x.id === i.id) + 1
  const kind = i.supplement ? '补充' : i.root ? (withTarget ? '记录' : '回复') : scenes[i.scene].area
  return kind + ' ' + String(position).padStart(2, '0')
}
function contextLine(i) {
  const target = get(i.to)
  return `<div class="recordContext dim"><span>${recordLabel(i, !!i.to)}</span>${i.to ? `<span class="clip">回复 ${isVisible(target) ? h(displayName(target)) : '原评论暂不可见'}</span>` : ''}</div>`
}
function privateRecord(i) {
  const warm = i.scene === 'whisper'
  const title = warm ? scenes.whisper.heading : i.supplement ? '作者补充' : i.root ? '我的回复' : '我的评论'
  const origin =
    warm || isVisible(i) ? act('source', warm ? '查看原帖' : '定位原文', 'textbtn', i.id) : '<span></span>'
  return `<section class="owned" data-record="${i.id}">
      <div class="heading"><h3 class="clip">${h(title)}</h3><span class="tag">${ownState(i)}</span></div>
      ${contextLine(i)}
      <div class="bodytext">${h(i.body)}</div>
      <div class="recordMeta dim"><span class="clip">${h(displayName(i))}</span>${isVisible(i) ? stamp(i.time) : '<span>仅自己可见</span>'}</div>
      <div class="sides">${origin}<span>${ownerButtons(i)}</span></div>
    </section>`
}
const rootOf = (i) => i.root || i.id
function row(i, reader = false) {
  const original = get(i.to)
  const lost = !isVisible(i)
  const mark = i.author && (i.own || !ownPost()) ? '<span class="badge">帖主</span>' : ''
  const just = flash === i.id && !reader ? '<span class="tag">刚发表</span>' : ''
  const tagset = i.identity ? publishedTags(i.identity) : i.tags
  const name = displayName(i)
  const target = original ? (isVisible(original) ? displayName(original) : '原评论暂不可见') : ''
  const ops = !reader && canReply(i) ? act('reply', '回复', 'replybtn', i.id) : ''
  const management =
    !reader && i.own && !lost && scene !== 'wish' ? `<div class="row">${ownerButtons(i)}</div>` : ''
  return `<article class="entry ${flash === i.id && !reader ? 'flash' : ''}" data-row="${i.id}">${lost ? '<div class="dim">该评论已删除</div>' : `<div class="heading">${person(i.pic, name, stamp(i.time), mark + (i.own ? unverified() : '') + just)}${ops}</div><div class="bodytext">${target ? `<span class="mention clip">回复 ${h(target)}</span>` : ''}${h(i.body)}${tagView(tagset)}${management}</div>`}</article>`
}
function feed(reader = false) {
  const s = scenes[scene]
  const all = list()
      .filter(isVisible)
      .sort((a, b) => a.time - b.time || a.id.localeCompare(b.id)),
    comments = all.filter((i) => !i.supplement),
    extras = all.filter((i) => i.supplement)
  const roots = list()
    .filter(
      (i) =>
        !i.root &&
        !i.supplement &&
        (isVisible(i) || (i.status === 'withdrawn' && i.wasPublic && comments.some((c) => c.root === i.id))),
    )
    .sort((a, b) => a.time - b.time || a.id.localeCompare(b.id))
  const author = ownPost() ? (scene === 'wish' ? '心愿友2ac40d6fa92dec1b' : fixed) : s.author
  const owned =
    !reader && scene === 'wish'
      ? list()
          .filter((i) => i.own && i.status !== 'withdrawn')
          .reverse()
      : []
  const history = owned.length
    ? `<div class="history">${act('history', '我的评论记录（' + owned.length + '）' + icon(opened.has('my') ? 'up' : 'down'), 'textbtn')}${opened.has('my') ? owned.map(privateRecord).join('') : ''}</div>`
    : ''
  const postByline =
    scene === 'whisper'
      ? `<div class="name"><span class="clip">${h(author)}</span></div>`
      : person(
          scene === 'wish' ? 'default' : 'leaf',
          author,
          '<div class="dim">五山校区</div>',
          !reader && ownPost() ? '<span class="tag">已上架</span>' : '',
        )
  const heading = `<section class="post">
 <div class="heading">${postByline}<span class="tag"># ${s.topic}</span></div>
 <h2>${s.heading}</h2><p>${s.body}</p>
 ${s.pics.length ? `<div class="photos">${s.pics.map((p) => `<button data-do="photo" data-value="${p}" aria-label="放大校园照片">${photo(p)}</button>`).join('')}</div>` : ''}
 ${scene === 'wish' && (extras.length || (!reader && ownPost())) ? `<div class="extra"><div class="row"><strong>作者补充 ${extras.length}</strong>${!reader && ownPost() && !variantIsClosed() ? act('supplement', '补充心愿') : ''}</div>${extras.map((i) => row(i, reader)).join('')}</div>` : ''}
 </section>`
  return (
    heading +
    `<section class="threads">
 <div class="heading"><h3>${s.area}<small>${comments.length}</small></h3>${reader ? '<span class="dim">其他读者</span>' : variantIsClosed() ? `<span class="dim">${readOnly()}</span>` : act('write', icon('chat') + '写' + s.area)}</div>
 ${roots.length ? '' : '<p class="empty">还没有公开评论</p>'}
 ${roots
   .map((r, idx) => {
     const replies = comments.filter((i) => i.root === r.id).sort((a, b) => a.time - b.time)
     const k = (reader ? 'reader:' : '') + r.id,
       open = opened.has(k)
     if (older && idx >= 2 && !opened.has((reader ? 'reader:' : '') + 'page2'))
       return idx === 2 ? act('more', '加载更多评论', 'textbtn', reader ? 'reader:page2' : 'page2') : ''
     return `<section class="thread">${row(r, reader)}${replies.length ? act('expand', open ? '收起回复 ' + icon('up') : `展开 ${replies.length} 条回复 ` + icon('down'), 'textbtn expander', k) + (open ? `<div class="branch">${replies.map((i) => row(i, reader)).join('')}</div>` : '') : ''}</section>`
   })
   .join('')}${history}</section>`
  )
}
function start(kind = 'new', target = null, sample = false) {
  if (variantIsClosed()) return
  const s = scenes[scene],
    old = current()
  if (old?.locked) {
    toast('请先核实本次发送')
    return
  }
  const reply = kind === 'reply',
    editing = kind === 'edit',
    supplement = kind === 'supplement' || !!(editing && target?.supplement)
  const id = scene === 'guide' || supplement ? null : editing ? clone(target.identity) : clone(pref)
  const message = editing
    ? target.body
    : sample
      ? reply
        ? '我也想去，刚好顺路！'
        : supplement
          ? '周四晚上之前都可以，感谢大家！'
          : s.sample
      : ''
  drafts[scene] = {
    id,
    kind,
    reply: reply ? target.id : editing ? target.to : '',
    edit: editing ? target.id : '',
    body: message,
    dirty: editing,
    shown: true,
    expanded: false,
    supplement,
    locked: false,
    author: editing ? target.author : ownPost(),
    name: editing ? target.name : supplement ? '心愿友2ac40d6fa92dec1b' : profile,
    nickVersion: editing ? target.nickVersion : nickVersion,
  }
  choosing = ''
  focusStamp++
}
function options(id, where, disabled = false) {
  const pending = choosing === where
  const ids = Object.entries(modes)
    .map(([k, label]) => {
      const selected = k === id.mode
      const text = k === 'named' && selected && nick() && variant !== 'restricted' ? id.name || nick() : label
      return `<button data-do="mode" data-value="${k}" aria-pressed="${selected}" aria-label="${h(text === label ? label : label + ' ' + text)}"${disabled ? ' disabled' : ''}>${selected ? icon('check', true) : ''}<span>${h(text)}</span></button>`
    })
    .join('')
  let controls = ''
  if (id.mode === 'semi' || pending) {
    const tags = pending ? ['', '', ''] : id.tags
    controls = `<div class="preview">${fields
      .map((field, i) => {
        const unavailable = variant === 'empty'
        const text = unavailable ? field + '未填' : tags[i] || field
        return `<button data-do="toggle" data-value="${i}" aria-label="${field} ${h(text)}" aria-pressed="${!!tags[i] && !unavailable}" ${disabled || unavailable ? 'disabled' : ''}>${icon(tags[i] ? 'check' : 'plus')}<span class="clip">${h(text)}</span></button>`
      })
      .join('')}</div>`
    if (variant === 'hidden') controls += '<div class="dim">标签已全局隐藏</div>'
    if (variant === 'empty') controls += '<div class="warn">暂无可用资料，请选择其他身份。</div>'
    else if (pending) controls += '<div class="dim">请选择至少一项</div>'
  }
  return `<div class="pairs" data-pick="${where}">${ids}</div>${controls}`
}
function bad(id, d) {
  if (id?.mode === 'anonymous' && variant === 'broken') return '匿名署名暂不可用，正在恢复…'
  if (id?.mode === 'named' && variant === 'restricted') return '昵称暂不可用，请选择其他身份。'
  if (
    id?.mode === 'named' &&
    (!nick() || (d && d.nickVersion !== nickVersion) || (id.name && id.name !== nick()))
  )
    return '昵称已变化，请核对后再发送。'
  if (id?.mode === 'semi' && variant === 'empty') return '暂无可用资料，请选择其他身份。'
  return ''
}
function sendIssue(d) {
  if (d.locked) return '发送结果尚未确认，请核实本次发送。'
  if (d.edit && !actionsFor(get(d.edit)).includes('edit')) return '原发言暂不可修改。'
  if (d.reply && !d.edit && !canReply(get(d.reply))) return '原楼层暂不可回复，请重新选择回复对象。'
  return bad(d.id, d)
}
function editor() {
  const d = current(),
    s = scenes[scene]
  if (variant === 'upgrade' && !d?.locked)
    return `<div class="pendingLine upgrade"><span>请更新小程序后再发言</span>${act('upgrade', '模拟更新', 'textbtn')}</div>`
  if (variantIsClosed() && !d?.locked) return `<div class="empty">${readOnly()}，已有评论仍可阅读</div>`
  if (!d?.shown)
    return `<div class="writebar">${avatar('me')}${act('write', d?.locked ? '核实本次发送' : d?.dirty ? '继续编辑…' : '写一条' + s.area + '…', '')}</div>`
  const target = get(d.reply),
    who = target?.identity?.mode === 'semi' && variant === 'hidden' ? '小鲤鱼' : target?.name
  const title = d.edit
    ? '修改我的' + (d.supplement ? '补充' : s.area)
    : d.supplement
      ? '补充心愿'
      : target
        ? '回复 ' + (isVisible(target) ? who : '原评论暂不可见')
        : '写一条' + s.area
  const label = d.edit ? '保存修改' : d.supplement ? '发送补充' : d.reply ? '发送回复' : '发送' + s.area
  const canPick = d.id && !d.edit && !d.locked
  const checked = d.locked
    ? d.frozen.preview
    : d.edit && d.id?.mode !== 'semi'
      ? d.name
      : d.id?.mode === 'named' && d.id.name
        ? d.id.name
        : d.id
          ? aswho(d.id)
          : d.name
  const warn = sendIssue(d)
  const aria = canPick ? `data-do="adjust" aria-label="调整身份" aria-expanded="${d.expanded}"` : ''
  const elem = canPick ? 'button' : 'div'
  return `<section class="sheet"><div class="heading"><h3 class="clip">${h(title)}</h3><button class="close" aria-label="收起编辑器" data-do="close">${icon('x')}</button></div>
 ${d.edit && get(d.edit) ? contextLine(get(d.edit)) : ''}
 <textarea id="body" aria-label="评论正文" placeholder="善意表达，认真回应…" ${d.locked ? 'readonly' : ''}>${h(d.body)}</textarea>
 <${elem} class="identity" ${aria}><span class="caption">本条${d.supplement ? '补充' : s.area}身份</span>
 <span class="who">${avatar('me')}<span class="min"><span class="name"><span class="clip">${h(checked)}</span>${unverified()}${d.author ? '<span class="badge">帖主</span>' : ''}</span>${!d.expanded ? tagView(publishedTags(d.id)) : ''}</span>${canPick ? icon(d.expanded ? 'up' : 'down') : icon('lock')}</span></${elem}>
 ${canPick && d.expanded ? options(d.id, 'editor') : ''}${warn ? `<div class="warn">${warn}</div>` : ''}${!d.locked && !d.edit && d.reply && (d.canRetarget || !canReply(target)) ? act('retarget', '更换回复对象') : ''}
 <div class="foot"><span class="dim" id="count">${[...d.body].length} / 500</span>${d.locked ? '' : `<button data-do="cancel" class="textbtn" ${!d.dirty && d.kind === 'new' ? 'hidden' : ''}>取消编辑</button>`}${act('submit', d.locked ? '核实本次发送' : icon('send') + label, 'primary', '', !d.locked && (!!warn || !d.body.trim() || [...d.body].length > 500 || choosing === 'editor'))}</div></section>`
}

function settings() {
  const stale = pref.mode === 'named' && pref.version !== nickVersion
  const displayName = stale ? pref.name : aswho(pref)
  const progress = candidate
    ? `<div class="feedback recordMeta"><span class="clip">${h(candidate.name)}</span><span>${candidate.wait ? '审核中' : '审核未通过'}</span></div>`
    : ''
  return `<section class="settings"><div class="banner"><h3>评论身份</h3><span>心愿与悄悄话共用</span></div>
 <div class="card"><div class="profile">${person('me', displayName, '<div class="dim">发言预览</div>', unverified())}</div>
 ${options(pref, 'settings')}${stale ? '<div class="warn">昵称已更新，请重新选择。</div>' : bad(pref) ? `<div class="warn">${bad(pref)}</div>` : ''}</div>
 <div class="card nickname"><div class="row"><h3>悄悄话昵称</h3>${!candidate?.wait ? act('rename', revealName ? '收起' : nick() ? '修改' : '设置') : ''}</div>
 <div class="dim currentNick clip">${variant === 'restricted' ? '昵称暂不可用' : nick() ? '当前昵称　' + h(nick()) : '暂无生效昵称'}</div>${progress}
 ${revealName && !candidate?.wait ? `<input type="text" id="newNick" aria-label="新昵称" placeholder="输入新昵称，2–20 字" value="${h(nickText)}"><div class="foot"><span class="dim" id="nickCount">${[...nickText].length} / 20</span>${act('submitNick', '提交审核', 'primary', '', !validNick())}</div>` : ''}
 </div></section>`
}
const validNick = () =>
  [...nickText.trim()].length >= 2 && [...nickText].length <= 20 && nickText.trim() !== nick()
function mine() {
  const records = items
    .filter((i) => i.scene === 'whisper' && i.own && i.status !== 'withdrawn')
    .sort((a, b) => b.time - a.time)
  return `<div class="settings">${records.map(privateRecord).join('') || '<div class="empty">暂无暖评</div>'}</div>`
}
function other() {
  if (side === 'reader') return feed(true)
  return `<div class="tabstrip">${[
    ['settings', '身份与昵称'],
    ['mine', '我的评论'],
  ]
    .map(
      ([k, text]) =>
        `<button data-do="tab" data-value="${k}" ${side === k ? 'aria-current="page"' : ''}>${text}</button>`,
    )
    .join('')}</div>${side === 'settings' ? settings() : mine()}`
}
function indicator() {
  const records = [...notices]
    .map(get)
    .filter((i) => i?.scene === scene && i.status !== 'withdrawn' && i.status !== 'pending')
    .reverse()
  const messages = records
    .map((i) => {
      const available = isVisible(i)
      const message = available ? '已发表' : i.status === 'rejected' ? '站内通知 · 评论未通过审核' : '暂不可见'
      return `<div class="pendingLine" role="status"><span>${recordLabel(i)} · ${message}</span><div>${available ? act('jump', latest[scene] === i.id ? '查看刚发表' : '查看', '', i.id) : ''}${act('clear', available ? '收起' : '知道了', '', i.id)}</div></div>`
    })
    .join('')
  return (messages ? `<div class="inbox">${messages}</div>` : '')
}
function lab() {
  const manual = list().filter((i) => i.status === 'pending' && i.manual)
  const controls = (label, k) =>
    `<div class="sides"><span>${h(label)}</span>${act('pass', '通过', '', k)}${act('reject', '驳回', '', k)}</div>`
  $('#pendingTools').innerHTML =
    (candidate?.wait ? controls('昵称', 'nickname') : '') +
    manual
      .map((i, n) =>
        controls(
          (i.supplement ? '补充' : i.root ? '回复' : scenes[scene].area) +
            (manual.length > 1 ? ' ' + (n + 1) : ''),
          i.id,
        ),
      )
      .join('')
  $('#viewer').innerHTML =
    icon(side === 'reader' ? 'back' : 'eye') + (side === 'reader' ? '返回悄悄话设置' : '切换到读者视角')
  $('#theme').innerHTML = icon(document.documentElement.classList.contains('dark') ? 'sun' : 'moon')
  $('#variant').value = variant
  $$('[data-go]').forEach((el) => {
    const active =
      el.closest('#mobile') && stage === 'secondary' ? (side === 'mine' ? 'settings' : side) : scene
    if (el.dataset.go === active) el.setAttribute('aria-current', 'page')
    else el.removeAttribute('aria-current')
  })
}
function render() {
  const focused = document.activeElement
  const selection = focused.matches('#body,#newNick')
    ? [focused.id, focused.selectionStart, focused.selectionEnd, focused.scrollTop]
    : null
  const scrolls = ['#feed', '#dock', '#secondaryBody'].map((s) => $(s).scrollTop)
  $('#primary').classList.toggle('offstage', stage !== 'primary')
  $('#secondary').classList.toggle('offstage', stage !== 'secondary')
  $('#primary .appbar').innerHTML = appbar(scenes[scene].title)
  $('#secondary .appbar').innerHTML = appbar(side === 'reader' ? '其他读者看到的内容' : '悄悄话设置', true)
  $('#feed').innerHTML = feed()
  $('#dock').innerHTML = indicator() + editor()
  $('#secondaryBody').innerHTML = other()
  lab()
  tick()
  ;['#feed', '#dock', '#secondaryBody'].forEach((s, i) => ($(s).scrollTop = scrolls[i]))
  if (selection) {
    const [id, a, b, y] = selection,
      el = $('#' + id)
    if (el && el.clientHeight) {
      el.focus({ preventScroll: true })
      el.setSelectionRange(a, b)
      el.scrollTop = y
    }
  }
}
function selectSide(s) {
  side = s
  stage = 'secondary'
  choosing = ''
  render()
  $('#secondaryBody').scrollTop = 0
}
function activate(s) {
  if (s === 'settings' || s === 'reader') {
    selectSide(s)
    return
  }
  if (scene !== s) {
    const open = current()
    if (open?.kind === 'new' && !open.dirty && !open.locked) delete drafts[scene]
    scene = s
    choosing = ''
    focusStamp++
    $('#feed').scrollTop = 0
    $('#notice').hidden = true
  }
  stage = 'primary'
  if (!current()) start('new', null, true)
  render()
}
function saveId(id, where) {
  const right = where === 'settings'
  if (variant === 'storage') {
    toast('本机未保存，仍使用原身份', right)
    return
  }
  pref = clone(id)
  if (pref.mode === 'named') {
    pref.name = nick()
    pref.version = nickVersion
  }
  choosing = ''
  for (const d of Object.values(drafts)) {
    if (!d.id || d.locked || d.edit) continue
    if ((!right && d === current()) || (!d.dirty && !d.picked)) {
      d.id = clone(pref)
      d.nickVersion = nickVersion
      if (!right && d === current()) d.picked = true
    }
  }
  render()
  if (right && (current()?.dirty || current()?.picked) && current()?.id)
    toast('偏好已更新，原草稿保留原署名', true)
}
function pick(mode, where) {
  const id = where === 'settings' ? pref : current().id
  if (mode === 'named' && variant === 'restricted') {
    toast('昵称暂不可用，原身份继续生效', where === 'settings')
    return
  }
  if (mode === 'named' && !nick()) {
    revealName = !candidate?.wait
    selectSide('settings')
    $('#newNick')?.focus()
    $('#secondaryBody').scrollTop = $('#secondaryBody').scrollHeight
    toast(candidate?.wait ? '昵称审核中，原身份继续生效' : '请先设置悄悄话昵称', true)
    return
  }
  if (mode === 'anonymous' && variant === 'broken') {
    toast('匿名署名暂不可用，正在恢复…', where === 'settings')
    return
  }
  if (mode === 'semi' && (id.mode !== 'semi' || variant === 'empty')) {
    choosing = choosing === where ? '' : where
    render()
    return
  }
  saveId(mode === 'semi' ? id : { mode, tags: ['', '', ''] }, where)
}
function toggleTag(index, where) {
  const id = where === 'settings' ? pref : current().id
  const tags = id.mode === 'semi' ? clone(id.tags) : ['', '', '']
  tags[index] = tags[index] ? '' : ['五山', '大二', '女'][index]
  if (!tags.some(Boolean)) {
    toast('半匿名至少保留一项', where === 'settings')
    return
  }
  saveId({ mode: 'semi', tags }, where)
}

function locate(i, manual = false, previous = false) {
  if (!i || !isVisible(i) || scene !== i.scene) return
  if (document.hidden && !manual) {
    i.deferred = true
    return
  }
  if (
    !manual &&
    (latest[scene] !== i.id ||
      i.ticket !== focusStamp ||
      current()?.shown ||
      (width() && stage !== 'primary') ||
      $('#prompt').open)
  ) {
    notices.add(i.id)
    render()
    return
  }
  opened.add('page2')
  if (i.root) opened.add(i.root)
  notices.delete(i.id)
  flash = previous ? '' : i.id
  render()
  const feedEl = $('#feed'),
    el = $(`#feed [data-row="${i.id}"]`)
  if (el) {
    const rect = el.getBoundingClientRect(),
      view = feedEl.getBoundingClientRect()
    if (rect.top < view.top || rect.bottom > view.bottom) feedEl.scrollTop += rect.top - view.top - 20
  }
  later(() => {
    if (flash === i.id) {
      flash = ''
      $$('#feed .flash').forEach((e) => {
        e.classList.remove('flash')
        e.querySelector('.name .tag')?.remove()
      })
    }
  }, 2900)
}
function resolve(i, ok) {
  if (!i || i.status !== 'pending' || get(i.id) !== i) return
  i.status = ok ? 'visible' : 'rejected'
  i.time = time()
  i.manual = false
  i.offline = false
  if (ok) i.wasPublic = true
  if (isVisible(i) && scene === i.scene && latest[scene] === i.id) locate(i)
  else {
    notices.add(i.id)
    render()
  }
}
function showDisclosure() {
  modal(
    `<h3>发言前，请确认显示方式</h3><p>三种身份都会展示你的个人头像。完全匿名使用固定署名，其他人可能在心愿和悄悄话里认出你。帖主发言还会标出“帖主”。</p><div class="row">${act('later', '暂不发言')}${act('aware', '我知道了', 'primary')}</div>`,
  )
}
function pickTarget() {
  const targets = list().filter(canReply)
  modal(
    `<h3>更换回复对象</h3><div class="targetList">${targets.map((i) => act('setTarget', `<span class="clip">${h(displayName(i))}</span><span class="clip dim">${h(i.body)}</span>`, 'target', i.id)).join('') || '<p>暂时没有可以回复的发言</p>'}</div><div class="row">${act('dismiss', '取消')}</div>`,
  )
}
function setTarget(d, i) {
  if (!d || d.locked || d.edit || !canReply(i)) {
    toast('原评论已不可用')
    return
  }
  d.reply = i.id
  d.kind = 'reply'
  d.shown = true
  d.canRetarget = false
  focusStamp++
  render()
  $('#body')?.focus()
}
function reconcile(d) {
  if (d.outcome === 'unaccepted') {
    d.locked = false
    d.dirty = true
    d.canRetarget = !!d.reply && !d.edit
    delete d.frozen
    delete d.outcome
    render()
    toast('已确认未受理，已保留正文')
    return
  }
  acceptFrozen(d, d.outcome === 'closedResult' ? 'closedResult' : 'auto')
}
function submit() {
  const d = current()
  if (!d?.shown) return
  if (d.locked) {
    reconcile(d)
    return
  }
  if (variantIsClosed() || variant === 'upgrade') return
  if (variant === 'first' && !firstShown) {
    showDisclosure()
    return
  }
  const target = get(d.reply),
    outcome = $('#result').value
  if (!d.body.trim() || [...d.body].length > 500 || sendIssue(d) || choosing === 'editor') return
  const old = get(d.edit)
  if (d.edit && (!old || old.status === 'withdrawn')) {
    toast('原评论已不可用')
    return
  }
  d.frozen = {
    id: d.edit || `demo${++serial}`,
    scene,
    own: true,
    pic: 'me',
    identity: clone(d.id),
    name: d.id ? (d.id.mode === 'semi' ? profile : aswho(d.id)) : d.name,
    author: d.author,
    preview: d.id ? aswho(d.id) : d.name,
    body: d.body,
    time: time(),
    nickVersion: d.nickVersion,
    supplement: d.supplement,
    to: d.reply,
    root: d.edit ? old.root : target && rootOf(target),
  }
  if (['unknown', 'unaccepted', 'closedResult'].includes(outcome)) {
    d.outcome = outcome
    d.canRetarget = false
    d.locked = true
    d.expanded = false
    render()
    return
  }
  acceptFrozen(d, outcome)
}
function acceptFrozen(d, outcome) {
  const i = {
    ...d.frozen,
    status: 'pending',
    ticket: focusStamp,
    manual: outcome === 'pending',
    offline: outcome === 'offline',
  }
  if (d.edit) items[items.indexOf(get(d.edit))] = i
  else items.push(i)
  delete drafts[scene]
  notices.delete(i.id)
  latest[scene] = i.id
  flash = ''
  if (outcome === 'closedResult') {
    i.status = 'closed'
    notices.add(i.id)
    render()
    toast('原请求已受理，当前暂不可见')
    return
  }
  render()
  if (outcome === 'instant') resolve(i, true)
  else {
    if (!i.manual)
      later(() => resolve(i, outcome !== 'reject'), { delay: 15000, offline: 5800 }[outcome] || 3000)
  }
}
function variantChanged(v) {
  if (current()?.locked) {
    toast('请先核实本次发送')
    $('#variant').value = variant
    return
  }
  if (v === 'old' && current()?.dirty) {
    toast('请先处理现有草稿')
    $('#variant').value = variant
    return
  }
  const before = variant
  variant = v
  choosing = ''
  if (before === 'long' && v !== 'long') {
    nickname = '木棉'
    nickVersion++
    if (pref.mode === 'named') {
      pref = { mode: 'named', tags: ['', '', ''], version: nickVersion, name: nick() }
      for (const d of Object.values(drafts))
        if (d.id?.mode === 'named' && !d.dirty && !d.locked) {
          d.id = clone(pref)
          d.nickVersion = nickVersion
        }
    }
  }
  if (v === 'noNick' || before === 'noNick') {
    nickname = v === 'noNick' ? '' : '木棉'
    candidate = null
    nickVersion++
    revealName = false
    nickText = ''
  }
  if (v === 'owner' && scene !== 'wish') activate('wish')
  older = v === 'old'
  opened.delete('page2')
  opened.delete('reader:page2')
  if (v === 'old') {
    let target = get(scene + '-2')
    if (!isVisible(target)) target = list().find((i) => !i.root && isVisible(i))
    if (!target) {
      toast('请先重置样例')
      return
    }
    start('reply', target, true)
  }
  if (!current() && !variantIsClosed()) start('new', null, true)
  const d = current()
  if (d && !d.edit && !d.locked) d.author = ownPost()
  const forced = {
    long: 'named',
    noNick: 'anonymous',
    restricted: 'anonymous',
    empty: 'anonymous',
    broken: 'anonymous',
    guestTags: 'anonymous',
    hidden: 'semi',
  }[v]
  if (forced) {
    pref =
      forced === 'semi'
        ? defaultId()
        : { mode: forced, tags: ['', '', ''], version: nickVersion, name: nick() }
    for (const draft of Object.values(drafts))
      if (draft.id && !draft.edit && !draft.locked) {
        draft.id = clone(pref)
        draft.nickVersion = nickVersion
        draft.expanded = true
        draft.picked = false
      }
  }
  render()
  if (before === 'owner' && v !== 'owner') {
    const wish = drafts.wish
    if (wish?.supplement && !wish.locked) delete drafts.wish
    if (wish) wish.author = false
    render()
  }
  if (v === 'broken')
    later(() => {
      if (variant === 'broken') {
        variant = 'normal'
        render()
        toast('署名已恢复')
      }
    }, 6000)
  if (v === 'first' && !firstShown) showDisclosure()
}
function changeNick(ok) {
  if (!candidate?.wait) return
  if (ok) {
    nickname = candidate.name
    nickVersion++
    candidate = null
    if (['long', 'noNick'].includes(variant)) variant = 'normal'
  } else candidate.wait = false
  render()
  toast(ok ? '昵称已生效，请核对发言身份' : '昵称未通过审核', true)
}
function openTarget(i, action) {
  if (action === 'source' || scene !== i.scene || stage === 'secondary') {
    activate(i.scene)
  }
  if (action === 'source') {
    if (current()) current().shown = false
    if (isVisible(i)) locate(i, true, true)
    else {
      render()
      toast(ownState(i))
    }
    return
  }
  if (current()?.locked) {
    toast('请先核实本次发送')
    return
  }
  if (action === 'reply' && current()?.canRetarget) {
    setTarget(current(), i)
    return
  }
  if (current()?.dirty && action === 'edit' && current()?.edit === i.id) {
    current().shown = true
    render()
    return
  }
  if (current()?.dirty) {
    modal(
      `<h3>替换当前草稿？</h3><p>当前未发送的内容将丢失。</p><div class="row">${act('dismiss', '继续编辑')}${act('replace', '替换草稿', 'primary', action + ',' + i.id)}</div>`,
    )
    return
  }
  start(action, i)
  render()
  $('#body')?.focus()
}
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.id === 'body') {
    const d = current()
    d.body = el.value
    d.dirty = true
    const cancel = $('#dock [data-do=cancel]')
    if (cancel) cancel.hidden = false
    focusStamp++
    const n = [...d.body].length
    $('#count').textContent = n + ' / 500'
    $('#count').style.color = n > 500 ? 'var(--danger)' : ''
    $('[data-do=submit]').disabled = !!sendIssue(d) || n > 500 || !d.body.trim() || choosing === 'editor'
  } else if (el.id === 'newNick') {
    nickText = el.value
    $('#nickCount').textContent = [...nickText].length + ' / 20'
    $('[data-do=submitNick]').disabled = !validNick()
  }
})
$('#variant').addEventListener('change', (e) => {
  document.body.classList.remove('options')
  variantChanged(e.target.value)
})
$('#result').addEventListener('change', () => document.body.classList.remove('options'))
for (const type of ['wheel', 'touchmove', 'pointerdown', 'keydown'])
  $('#feed').addEventListener(type, () => focusStamp++, { passive: true })
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    tick()
    for (const i of list().filter((i) => i.deferred)) {
      delete i.deferred
      locate(i)
    }
  }
})

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do],[data-go]')
  if (!b || b.disabled) return
  const { do: a, value: v, go } = b.dataset
  const d = current(),
    box = $('#prompt')
  const where = b.closest('#secondary') ? 'settings' : 'editor'
  if (go) {
    document.body.classList.remove('options')
    activate(go)
    return
  }
  switch (a) {
    case 'theme':
      document.documentElement.classList.toggle('dark')
      lab()
      return
    case 'reset':
      boot('')
      return
    case 'options':
      document.body.classList.toggle('options')
      return
    case 'viewer':
      document.body.classList.remove('options')
      selectSide(side === 'reader' ? 'settings' : 'reader')
      return
    case 'backRight':
      if (width()) {
        stage = 'primary'
        render()
      } else selectSide(side === 'settings' ? 'mine' : 'settings')
      return
    case 'back':
      if (!d?.shown) {
        modal(
          `<h3>选择详情</h3><div class="preview">${Object.entries(scenes)
            .map(([s, o]) => act('scene', o.title, '', s))
            .join('')}</div><div class="row">${act('dismiss', '关闭')}</div>`,
        )
        return
      }
    case 'close':
      if (!d.dirty && !d.locked && d.kind === 'new') delete drafts[scene]
      else d.shown = false
      choosing = ''
      break
    case 'scene':
      box.close()
      activate(v)
      return
    case 'write':
      if (!d) start()
      else d.shown = true
      focusStamp++
      render()
      $('#body')?.focus()
      return
    case 'adjust':
      d.expanded = !d.expanded
      choosing = ''
      break
    case 'mode':
      pick(v, where)
      return
    case 'toggle':
      toggleTag(+v, where)
      return
    case 'upgrade':
      variantChanged('normal')
      toast('已模拟更新，可以继续编辑')
      return
    case 'retarget':
      pickTarget()
      return
    case 'setTarget':
      box.close()
      setTarget(d, get(v))
      return
    case 'submit':
      submit()
      return
    case 'tab':
      selectSide(v)
      return
    case 'cancel':
      modal(
        `<h3>放弃这次编辑？</h3><p>已生效的身份偏好会保留。</p><div class="row">${act('dismiss', '继续编辑')}${act('discard', '放弃编辑', 'primary')}</div>`,
      )
      return
    case 'discard':
      box.close()
      delete drafts[scene]
      choosing = ''
      break
    case 'supplement':
      if (!ownPost() || scene !== 'wish') return
      if (d?.dirty) {
        openTarget({ scene, id: 'post' }, 'supplement')
        return
      }
      start('supplement')
      break
    case 'source':
    case 'edit':
    case 'reply':
      openTarget(get(v), a)
      return
    case 'replace': {
      const [action, target] = v.split(',')
      box.close()
      start(action, get(target))
      break
    }
    case 'withdraw':
      if (!actionsFor(get(v)).includes('withdraw')) return
      if (drafts[get(v).scene]?.locked && drafts[get(v).scene].edit === v) {
        toast('请先核实本次发送', where === 'settings')
        return
      }
      modal(
        `<h3>撤回这条发言？</h3>${contextLine(get(v))}<p class="withdrawText">${h(get(v).body)}</p><div class="row">${act('dismiss', '取消')}${act('confirmWithdraw', '确认撤回', 'primary', v)}</div>`,
      )
      return
    case 'confirmWithdraw': {
      box.close()
      const i = get(v)
      if (i.own) {
        i.wasPublic = i.status === 'visible'
        i.status = 'withdrawn'
        notices.delete(i.id)
        for (const draft of Object.values(drafts)) {
          if (
            draft.locked &&
            draft.outcome === 'unknown' &&
            (draft.frozen.root === i.id || draft.frozen.to === i.id)
          )
            draft.outcome = 'closedResult'
        }
        if (drafts[i.scene]?.edit === i.id) delete drafts[i.scene]
        if (latest[i.scene] === i.id) {
          delete latest[i.scene]
        }
      }
      break
    }
    case 'history':
      if (opened.has('my')) opened.delete('my')
      else opened.add('my')
      render()
      if (opened.has('my')) $('#feed').scrollTop = $('#feed .history').offsetTop - 80
      return
    case 'expand':
      if (opened.has(v)) opened.delete(v)
      else opened.add(v)
      break
    case 'more':
      opened.add(v)
      break
    case 'photo':
      modal(photo(+v) + act('dismiss', icon('x'), 'close'), true)
      box.querySelector('button').setAttribute('aria-label', '关闭照片')
      return
    case 'dismiss':
      if (b.closest('.popup')) b.closest('.popup').hidden = true
      else box.close()
      return
    case 'later':
      box.close()
      if (d) d.shown = false
      break
    case 'aware':
      box.close()
      firstShown = true
      if (d) d.shown = true
      break
    case 'jump':
      locate(get(v), true)
      return
    case 'clear':
      notices.delete(v)
      break
    case 'rename':
      revealName = !revealName
      render()
      $('#newNick')?.focus()
      return
    case 'submitNick':
      if (!validNick()) return
      candidate = { name: nickText.trim(), wait: true }
      revealName = false
      nickText = ''
      render()
      toast(width() ? '昵称已提交，可在演示条件中模拟审核' : '昵称已提交审核', true)
      return
    case 'pass':
    case 'reject':
      document.body.classList.remove('options')
      if (v === 'nickname') changeNick(a === 'pass')
      else resolve(get(v), a === 'pass')
      return
    default:
      return
  }
  render()
})
function boot(hash) {
  defaults()
  document.body.classList.remove('options')
  $$('.popup').forEach((el) => {
    el.hidden = true
    clearTimeout(el.hide)
  })
  if ($('#prompt').open) $('#prompt').close()
  if (Object.hasOwn(scenes, hash)) scene = hash
  if (['supplement', 'owner'].includes(hash)) {
    scene = 'wish'
    variant = 'owner'
  }
  if (hash === 'reply') {
    opened.add('whisper-0')
    start('reply', get('whisper-r'), true)
  } else start(hash === 'supplement' ? 'supplement' : 'new', null, true)
  if (['settings', 'mine', 'reader'].includes(hash)) {
    stage = 'secondary'
    side = hash
  }
  if (hash === 'identity') current().expanded = true
  if (['unknown', 'unaccepted', 'closedResult'].includes(hash)) $('#result').value = hash
  const v = hash === 'older' ? 'old' : hash
  if (v && [...$('#variant').options].some((o) => o.value === v)) variantChanged(v)
  else render()
  $$('.screen,#dock').forEach((el) => (el.scrollTop = 0))
  if (hash === 'reply') $('#feed').scrollTop = $('#feed').scrollHeight / 3
}
boot(location.hash.slice(1))
addEventListener('hashchange', () => boot(location.hash.slice(1)))
setInterval(() => {
  if (!document.hidden) tick()
}, 15000)
