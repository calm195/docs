'use strict'

const root = document.querySelector('#guide')
const imageRoot = '../prototypes-v2/assets/illustrations/'
const storageKey = 'liyuanci.guide.prototype.20261210.v1'
const categories = ['生活', '比赛', '大创', '美食', '旅游', '其他']
const author = '阿栗'
const reader = '小溪'
const readerId = 'sample-reader'
const week = 7 * 24 * 60 * 60 * 1000
const manualBonus = 100
const homeGuide = 'study'
const clone = (value) => JSON.parse(JSON.stringify(value))
const version = (title, category, body, pictures = []) => ({ title, category, body, pictures })
const samplePicture = { name: '校园水榭', src: imageRoot + 'pavilion.png' }
const original = version(
  '校园里的晚自习去处',
  '生活',
  '图书馆东侧阅览区适合安静阅读。临近闭馆时，可以步行到教学楼一层的公共自习区。\n\n到门口先看当日开放告示，离开时请带走桌上的物品。',
)
const revision = version(
  '晚自习之后，校园夜读路线',
  '其他',
  '从图书馆到教学楼，晚自习后也能找到安静的阅读角。新增水榭旁的步行路线，入馆前先看当天公告。',
  [samplePicture],
)

function record(id, name, pub, time) {
  return {
    id,
    author: name,
    pub,
    firstPublished: time,
    draft: null,
    status: '',
    reason: '',
    liked: false,
    saved: false,
    likes: 0,
    saves: 0,
    comments: [],
  }
}
function initialState() {
  const sampledAt = Date.now()
  const sample = record(homeGuide, author, clone(original), 1)
  Object.assign(sample, {
    draft: clone(revision),
    status: 'pending',
    likes: 2,
    saves: 1,
    comments: [
      {
        id: 'first',
        name: '麦子',
        text: '东侧二层也有插座，出发前可以先看开放时段。',
        status: 'approved',
        parent: '',
        publishedAt: sampledAt - week - 2,
      },
      {
        id: 'entrance',
        name: '南风',
        text: '教学楼一层的公共自习区从南门进更近。',
        status: 'approved',
        parent: '',
        publishedAt: sampledAt - week - 1,
      },
      {
        id: 'socket-reply',
        name: author,
        text: '谢谢提醒，我去的时候靠窗那排也可以充电。',
        status: 'approved',
        parent: 'first',
        publishedAt: sampledAt,
      },
    ],
  })
  const food = record(
    'food',
    '南风',
    version('二食堂的午餐怎么选', '美食', '从南门进食堂，先看当日菜单。时间充裕可以错峰就餐。'),
    2,
  )
  food.likes = 3
  const walk = record('pond-walk', author, null, 0)
  walk.status = 'draft'
  walk.draft = version('从水榭到池畔的散步路线', '旅游', '从水榭出发，沿池边步道走到观景处。', [
    samplePicture,
    { name: '池畔风景', src: imageRoot + 'pond.jpg' },
  ])
  return {
    articles: [sample, food, walk],
    sampledAt,
    sequence: 2,
    pinned: [homeGuide],
    limit: 2,
    guideGate: false,
    commentGate: false,
    verified: { 阿栗: false, 小溪: false, 麦子: false, 南风: true },
    lastComment: {},
    role: 'super',
  }
}
function readState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(parsed?.articles) && Array.isArray(parsed?.pinned) && parsed?.verified) {
      parsed.pinned = [...new Set(parsed.pinned)]
      return parsed
    }
  } catch {
    /* 浏览器可关闭本地存储。 */
  }
  return null
}
let state = readState()
let storageFailed = false
if (!state || !Number.isFinite(state.sampledAt)) {
  state = state || initialState()
  // 旧演示未保存发生时间，首次读取时为原有互动建立统一样例时间。
  if (!Number.isFinite(state.sampledAt)) state.sampledAt = Date.now()
  for (const item of state.articles) {
    for (const comment of item.comments) {
      if (!comment.authorId && comment.name === reader) comment.authorId = readerId
    }
  }
  persist()
}
let filter = '全部'
let adminTab = '审核'
let editor = null
let commenting = null
let locate = ''
let deletion = ''
let feedback = ''
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
    storageFailed = false
  } catch {
    storageFailed = true
  }
}
function element(tag, cls, ...children) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  node.append(...children.filter((item) => item !== null && item !== false && item !== undefined))
  return node
}
function button(label, fn, cls = 'g-btn', disabled = false) {
  const node = element('button', cls, label)
  node.type = 'button'
  node.disabled = disabled
  node.addEventListener('click', fn)
  return node
}
function link(label, href, cls, top = false) {
  const node = element('a', cls, label)
  node.href = href
  if (top) node.target = '_top'
  return node
}
function input(tag, value = '') {
  const node = element(tag)
  node.value = value
  return node
}
function options(values, current) {
  const select = element('select')
  for (const name of values) {
    const option = element('option', '', name)
    option.value = name
    option.selected = name === current
    select.append(option)
  }
  return select
}
let fieldSequence = 0
function field(text, control) {
  const label = element('label', '', text)
  if (!control.id) control.id = 'g-field-' + ++fieldSequence
  label.htmlFor = control.id
  return element('div', 'g-field', label, control)
}
const row = (...items) => element('div', 'g-row', ...items)
const actions = (...items) => element('div', 'g-actions', ...items)
const stack = (...items) => element('div', 'g-stack', ...items)
const empty = (message) => element('p', 'g-empty', message)
const badge = (text, kind = '') => element('span', 'g-badge ' + kind, text)
const note = (text) => element('div', 'g-note', text)
const heading = (size, text) => element('h' + size, '', text)
const byId = (id) => state.articles.find((item) => item.id === id)
const pending = (item) => item.status === 'pending'
const who = (name) =>
  element('span', 'g-personline', name, !state.verified[name] && badge('未认证'))
const url = (page, id) => '#' + page + (id ? '/' + encodeURIComponent(id) : '')
function locationState() {
  const [page, id] = location.hash.slice(1).split('/')
  return { page: page || 'list', id: id || homeGuide }
}
function go(page, id) {
  if (location.hash === url(page, id)) render()
  else location.hash = url(page, id)
}
function feedbackOnly(message) {
  feedback = message
  const target = document.querySelector('#g-feedback')
  if (target) {
    target.hidden = false
    target.textContent = message
  }
}
function done(message) {
  persist()
  feedback = message
  render()
}
function interactionHeat(item, now = Date.now()) {
  const active = (at) => at > now - week && at <= now
  const seed = active(state.sampledAt) ? item.likes + item.saves : 0
  const like = Number(item.liked && active(item.likedAt ?? state.sampledAt))
  const save = Number(item.saved && active(item.savedAt ?? state.sampledAt))
  const comments = item.comments.filter(
    (c) => c.status === 'approved' && active(c.publishedAt ?? state.sampledAt),
  )
  return seed + like + save + new Set(comments.map((c) => c.id)).size
}
function bonusFor(item) {
  return state.pinned.includes(item.id) ? manualBonus : 0
}
function totalHeat(item, now = Date.now()) {
  return interactionHeat(item, now) + bonusFor(item)
}
function rankedCandidates() {
  const now = Date.now()
  return state.articles
    .filter((item) => item.pub)
    .sort(
      (a, b) =>
        totalHeat(b, now) - totalHeat(a, now) || b.firstPublished - a.firstPublished || a.id.localeCompare(b.id),
    )
}
function recommendations() {
  return rankedCandidates().slice(0, state.limit)
}
function photo(pic) {
  const n = element('img')
  n.src = pic.src
  n.alt = pic.name
  return n
}
function pictures(v) {
  return v.pictures.length ? element('div', 'g-photos', ...v.pictures.map(photo)) : null
}
function guideCard(item, top = false) {
  const pub = item.pub
  const card = link(
    '',
    (top ? 'guides.html' : '') + url('detail', item.id),
    'g-card g-card-link',
    top,
  )
  if (pub.pictures.length) {
    const cover = photo(pub.pictures[0])
    cover.className = 'g-cover'
    card.append(cover)
  }
  card.append(
    row(
      element('span', 'g-category', pub.category),
      ...(pending(item) ? [badge('新版本审核中', 'review')] : []),
    ),
    heading(3, pub.title),
    element('p', 'g-summary', pub.body),
    who(item.author),
  )
  return card
}

function listPage(recommended) {
  const body = stack()
  if (recommended) {
    body.append(heading(2, '为你推荐'), ...recommendations().map((item) => guideCard(item)))
    if (!recommendations().length) body.append(empty('暂时没有可推荐的攻略。'))
    return body
  }
  const chips = element('div', 'g-tabs')
  for (const name of ['全部', ...categories]) {
    const chip = button(
      name,
      () => {
        filter = name
        render()
      },
      'g-pill' + (name === filter ? ' active' : ''),
    )
    chip.setAttribute('aria-pressed', String(name === filter))
    chips.append(chip)
  }
  const items = state.articles
    .filter((item) => item.pub && (filter === '全部' || item.pub.category === filter))
    .sort((a, b) => b.firstPublished - a.firstPublished)
  body.append(heading(2, '攻略广场'), chips, ...items.map((item) => guideCard(item)))
  if (!items.length) body.append(empty('这个分类还没有公开攻略。'))
  return body
}

function beginComment(item, parent = '') {
  if (state.commentGate && !state.verified[reader]) return feedbackOnly('评论需要学生认证。')
  commenting = { article: item.id, parent, text: '' }
  feedback = ''
  render()
  document.querySelector('#g-comment-input')?.focus()
}
function commentForm(item) {
  const target = item.comments.find((c) => c.id === commenting.parent)
  const area = input('textarea', commenting.text)
  area.id = 'g-comment-input'
  area.addEventListener('input', () => {
    commenting.text = area.value
  })
  return element(
    'div',
    'g-form',
    field(target ? '回复 ' + target.name : '写评论', area),
    actions(
      button(
        '发送审核',
        () => {
          if (state.commentGate && !state.verified[reader])
            return feedbackOnly('评论需要学生认证。')
          if (!area.value.trim()) return feedbackOnly('请先填写评论。')
          if (commenting.parent && target?.status !== 'approved')
            return feedbackOnly('回复目标已不可用。')
          const id = 'c' + ++state.sequence
          item.comments.push({
            id,
            authorId: readerId,
            name: reader,
            text: area.value.trim(),
            parent: commenting.parent,
            status: 'pending',
          })
          state.lastComment[item.id] = id
          commenting = null
          done('评论已受理，等待审核。')
        },
        'g-btn main',
      ),
      button('取消', () => {
        commenting = null
        render()
      }),
    ),
  )
}
function refreshThread(item) {
  const target = item.comments.find((c) => c.id === state.lastComment[item.id])
  if (!target) return done('已刷新。')
  if (target.status === 'pending') return done('刚发的评论仍在审核。')
  delete state.lastComment[item.id]
  locate = target.status === 'approved' ? target.id : ''
  const unavailable = target.status === 'withdrawn' ? '刚发的评论已撤回。' : '刚发的评论未通过审核。'
  done(locate ? '已定位到刚发的评论。' : unavailable)
  if (locate) document.getElementById('g-' + locate)?.scrollIntoView({ block: 'center' })
}
function detailPage(item) {
  if (!item?.pub) return stack(heading(2, '内容暂时不可见'), link('返回攻略广场', '#list', 'g-btn'))
  const v = item.pub
  const thread = stack()
  const visible = item.comments.filter((c) => c.status === 'approved')
  const byComment = new Map(item.comments.map((c) => [c.id, c]))
  const floorByComment = new Map()
  for (const comment of visible) {
    const path = []
    let ancestor = comment
    while (ancestor && !floorByComment.has(ancestor.id)) {
      path.push(ancestor.id)
      ancestor = byComment.get(ancestor.parent)
    }
    const floor = floorByComment.get(ancestor?.id) || element('div', 'g-floor')
    for (const id of path) floorByComment.set(id, floor)
  }
  for (const c of item.comments) {
    const floor = floorByComment.get(c.id)
    if (!floor) continue
    if (!floor.parentElement) thread.append(floor)
    if (c.status !== 'approved') {
      if (c.status === 'withdrawn')
        floor.append(element('article', 'g-comment' + (c.parent ? ' reply' : ''), empty('此评论已撤回')))
      continue
    }
    const parent = byComment.get(c.parent)
    const targetName = parent?.status === 'approved' ? parent.name : '不可见的评论'
    const controls = actions(button('回复', () => beginComment(item, c.id), 'g-link'))
    if (c.authorId === readerId) {
      controls.append(button('撤回评论', () => {
        if (c.status !== 'approved') return feedbackOnly('评论状态已更新。')
        c.status = 'withdrawn'
        if (locate === c.id) locate = ''
        done('评论已撤回，已更新攻略热度。')
      }, 'g-link'))
    }
    const block = element(
      'article',
      'g-comment' + (c.parent ? ' reply' : '') + (locate === c.id ? ' target' : ''),
      who(c.name),
      element(
        'p',
        'g-text',
        (c.parent ? '回复 ' + targetName + '：' : '') + c.text,
      ),
      controls,
    )
    block.id = 'g-' + c.id
    floor.append(block)
  }
  if (!visible.length) thread.append(empty('还没有公开评论。'))
  const tools = actions(
    button(
      (item.liked ? '已赞 ' : '赞 ') + (item.likes + Number(item.liked)),
      () => {
        item.liked = !item.liked
        if (item.liked) item.likedAt = Date.now()
        done(item.liked ? '已点赞。' : '已取消点赞。')
      },
      item.liked ? 'g-btn selected' : 'g-btn',
    ),
    button(
      (item.saved ? '已收藏 ' : '收藏 ') + (item.saves + Number(item.saved)),
      () => {
        item.saved = !item.saved
        if (item.saved) item.savedAt = Date.now()
        done(item.saved ? '已收藏。' : '已取消收藏。')
      },
      item.saved ? 'g-btn selected' : 'g-btn',
    ),
  )
  return stack(
    row(
      element('span', 'g-category', v.category),
      pending(item) && badge('新版本审核中', 'review'),
    ),
    element('h2', 'g-title', v.title),
    who(item.author),
    element('p', 'g-text', v.body),
    pictures(v),
    element('small', 'g-meta', '总热度 ' + totalHeat(item)),
    tools,
    element('hr', 'g-line'),
    row(
      heading(3, '评论 · ' + visible.length),
      button('刷新评论', () => refreshThread(item), 'g-link'),
    ),
    thread,
    commenting?.article === item.id
      ? commentForm(item)
      : actions(button('写评论', () => beginComment(item), 'g-btn main')),
  )
}

function openEditor(item) {
  if (item?.status === 'pending') return
  const base = item ? item.draft || item.pub : null
  editor = { id: item?.id || '', data: base ? clone(base) : version('', '生活', '') }
  feedback = ''
  go('edit', item?.id || 'new')
}
function saveEditor(submit) {
  const data = editor.data
  if (submit && (!data.title.trim() || !data.body.trim()))
    return feedbackOnly('请填写标题和正文再送审。')
  let item = byId(editor.id)
  if (item && (item.author !== author || pending(item)))
    return feedbackOnly('稿件状态已变更，请重新进入。')
  if (!item) {
    const id = 'g' + ++state.sequence
    item = record(id, author, null, 0)
    state.articles.push(item)
    editor.id = id
  }
  item.draft = clone(data)
  if (submit && state.guideGate && !state.verified[author]) {
    if (!item.status) item.status = 'draft'
    persist()
    return feedbackOnly('投稿需要学生认证，本次修改已保存到“我的攻略”。')
  }
  if (submit) {
    item.status = 'pending'
    item.reason = ''
  } else if (!item.status) item.status = 'draft'
  editor = null
  persist()
  feedback = submit ? '已送审，可在“我的攻略”查看进度。' : '草稿已保存。'
  go('mine')
}
async function localImage(file) {
  if (file.size <= 2048 || file.size > 4194304) throw Error('原图须大于 2 KiB 且不超过 4 MiB。')
  if (!['image/jpeg', 'image/png'].includes(file.type)) throw Error('请选择 JPG 或 PNG。')
  const src = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = src
    await img.decode()
    if (Math.min(img.width, img.height) < 21 || img.width * img.height > 16777216)
      throw Error('宽、高各至少 21 像素，总像素不超过 16,777,216。')
    const canvas = document.createElement('canvas')
    const ratio = Math.min(1, 256 / Math.max(img.width, img.height))
    canvas.width = Math.max(1, Math.round(img.width * ratio))
    canvas.height = Math.max(1, Math.round(img.height * ratio))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return { name: file.name, src: canvas.toDataURL('image/jpeg', 0.65) }
  } finally {
    URL.revokeObjectURL(src)
  }
}
function editPage(id) {
  if (!editor || (id === 'new' ? editor.route !== 'new' && editor.id : editor.id !== id)) {
    const item = byId(id)
    if (id !== 'new' && (!item || item.author !== author || pending(item)))
      return stack(empty('当前稿件无法编辑。'), link('我的攻略', '#mine', 'g-btn'))
    editor = {
      id: item?.id || '',
      data: clone(item?.draft || item?.pub || version('', '生活', '')),
    }
  }
  editor.route = id
  const current = editor
  const data = editor.data
  const title = input('input', data.title),
    body = input('textarea', data.body),
    category = options(categories, data.category)
  title.addEventListener('input', () => {
    data.title = title.value
  })
  body.addEventListener('input', () => {
    data.body = body.value
  })
  category.addEventListener('change', () => {
    data.category = category.value
  })
  const picker = input('input')
  picker.type = 'file'
  picker.accept = 'image/jpeg,image/png'
  picker.multiple = true
  picker.addEventListener('change', async () => {
    const files = Array.from(picker.files)
    if (files.length + data.pictures.length > 10) {
      picker.value = ''
      return feedbackOnly('最多添加 10 张，已保留现有配图。')
    }
    picker.disabled = true
    try {
      const additions = []
      for (const file of files) additions.push(await localImage(file))
      if (editor !== current || locationState().page !== 'edit') return
      data.pictures.push(...additions)
      feedback = '配图已加入草稿。'
      render()
    } catch (error) {
      feedbackOnly(error.message || '无法读取所选图片。')
    } finally {
      picker.disabled = false
      picker.value = ''
    }
  })
  function movePicture(from, to) {
    const [moved] = data.pictures.splice(from, 1)
    data.pictures.splice(to, 0, moved)
    render()
    document.querySelectorAll('.g-thumb')[to]?.focus()
  }
  const pics = element('ol', 'g-photo-order')
  pics.setAttribute('aria-label', '配图顺序')
  for (const [i, pic] of data.pictures.entries()) {
    const thumb = element(
      'li',
      'g-thumb',
      element('div', 'g-photo-preview', photo(pic), i === 0 && element('span', 'g-cover-tag', '封面')),
      actions(
        button('前移', () => movePicture(i, i - 1), 'g-link', i === 0),
        button('后移', () => movePicture(i, i + 1), 'g-link', i === data.pictures.length - 1),
        button('移除', () => {
          data.pictures.splice(i, 1)
          render()
        }, 'g-link'),
      ),
    )
    thumb.tabIndex = -1
    thumb.setAttribute('aria-label', '第 ' + (i + 1) + ' 张，' + pic.name)
    pics.append(thumb)
  }
  const item = byId(editor.id)
  return stack(
    heading(2, item?.pub ? '编辑改稿' : '编辑攻略'),
    item?.reason && note('本次驳回原因 · ' + item.reason),
    field('标题', title),
    field('分类', category),
    empty('这里保留首轮纯文本编辑示例。新版正文与配图请查看以下样式。'),
    link('查看 Markdown 编辑与插图', 'guide-markdown.html#write', 'g-link'),
    field('正文', body),
    field('配图（' + data.pictures.length + ' / 10）', picker),
    empty('JPG 或 PNG，单张大于 2 KiB 且不超过 4 MiB。'),
    pics.childElementCount ? stack(empty('可前移或后移配图，第一张用作封面。'), pics) : null,
    actions(
      button('保存草稿', () => saveEditor(false)),
      button('送审', () => saveEditor(true), 'g-btn main'),
    ),
  )
}
const statusName = (item) =>
  ({ pending: '审核中', withdrawn: '已撤回', rejected: '已驳回', draft: '草稿' })[item.status] ||
  '已公开'
function minePage() {
  const mine = state.articles.filter((item) => item.author === author)
  const body = stack(
    row(
      heading(2, '我的攻略'),
      button('写攻略', () => openEditor(null), 'g-btn main'),
    ),
  )
  for (const item of mine) {
    const v = item.draft || item.pub
    const card = element(
      'article',
      'g-card',
      row(
        badge(statusName(item), pending(item) ? 'review' : ''),
        element('small', '', item.pub ? '已有公开版本' : '首稿'),
      ),
      heading(3, v.title || '未命名草稿'),
      element('p', 'g-summary', v.body),
      pictures(v),
      item.reason && note('本次驳回原因 · ' + item.reason),
    )
    const controls = actions()
    if (pending(item))
      controls.append(
        button(item.pub ? '撤回改稿' : '撤回送审', () => {
          item.status = 'withdrawn'
          done('稿件已撤回，可继续编辑。')
        }),
      )
    else
      controls.append(
        button(item.draft ? '继续编辑' : '修改攻略', () => openEditor(item), 'g-btn main'),
      )
    if (item.pub) controls.append(link('查看公开版', url('detail', item.id), 'g-btn'))
    controls.append(
      button(
        '删除整篇',
        () => {
          deletion = item.id
          render()
        },
        'g-btn danger',
      ),
    )
    card.append(controls)
    if (deletion === item.id)
      card.append(
        note('整篇删除后，公开版本、推荐和旧链接均失效。'),
        actions(
          button(
            '确认删除整篇',
            () => {
              state.articles = state.articles.filter((a) => a.id !== item.id)
              state.pinned = state.pinned.filter((id) => id !== item.id)
              delete state.lastComment[item.id]
              deletion = ''
              done('攻略已删除。')
            },
            'g-btn danger',
          ),
          button('保留攻略', () => {
            deletion = ''
            render()
          }),
        ),
      )
    body.append(card)
  }
  if (!mine.length) body.append(empty('还没有攻略，写下你的第一篇。'))
  return body
}

function reviewPreview(label, data) {
  return data
    ? element(
        'div',
        'g-card',
        element('small', '', label),
        row(element('span', 'g-category', data.category), heading(3, data.title)),
        element('p', 'g-text', data.body),
        pictures(data),
      )
    : element('div', 'g-card', element('small', '', label), empty('首稿尚未公开。'))
}
function reviewSection() {
  const body = element('div', 'g-admin-sections')
  for (const item of state.articles.filter(pending)) {
    const reason = input('textarea')
    const decide = (approved) => {
      if (!pending(item)) return done('任务状态已变化。')
      if (!approved && !reason.value.trim()) {
        feedbackOnly('请填写供作者查看的驳回原因。')
        reason.focus()
        return
      }
      if (approved) {
        if (!item.pub) item.firstPublished = ++state.sequence
        item.pub = clone(item.draft)
        item.draft = null
        item.status = ''
        item.reason = ''
      } else {
        item.status = 'rejected'
        item.reason = reason.value.trim()
      }
      done(approved ? '已通过，公开入口已切换版本。' : '已驳回，原因已发至作者的“我的攻略”。')
    }
    body.append(
      element(
        'article',
        'g-card',
        row(heading(3, item.pub ? '改稿审核' : '首稿审核'), who(item.author)),
        element(
          'div',
          'g-review-grid',
          reviewPreview('当前公开版', item.pub),
          reviewPreview('本次送审版', item.draft),
        ),
        field('驳回原因（驳回时必填）', reason),
        actions(
          button('通过攻略', () => decide(true), 'g-btn main'),
          button('驳回攻略', () => decide(false), 'g-btn danger'),
        ),
      ),
    )
  }
  for (const item of state.articles.filter((a) => a.pub)) {
    for (const c of item.comments.filter((c) => c.status === 'pending')) {
      const decide = (approve) => {
        if (c.status !== 'pending') return feedbackOnly('评论状态已更新。')
        c.status = approve ? 'approved' : 'rejected'
        if (approve) c.publishedAt = Date.now()
        done(approve ? '评论已公开，已更新攻略热度。' : '评论已驳回。')
      }
      body.append(
        element(
          'article',
          'g-card',
          element('small', '', '评论审核 · ' + item.pub.title),
          who(c.name),
          element('p', 'g-text', c.text),
          actions(
            button('通过评论', () => decide(true), 'g-btn main'),
            button('驳回评论', () => decide(false), 'g-btn danger'),
          ),
        ),
      )
    }
  }
  if (!body.childElementCount) body.append(empty('暂时没有待审攻略或评论。'))
  return body
}
function setRecommended(id, enabled) {
  if (!storageFailed) state = readState() || state
  if (!byId(id)?.pub || !['recommend', 'super'].includes(state.role)) {
    render()
    return
  }
  if (state.pinned.includes(id) === enabled) {
    render()
    return
  }
  if (enabled) state.pinned.push(id)
  else state.pinned = state.pinned.filter((entry) => entry !== id)
  done(enabled ? '已加入人工推荐。' : '已取消人工推荐。')
}
function recommendationSection() {
  const result = stack()
  const count = options(['1', '2', '3', '4', '5', '6'], String(state.limit))
  count.addEventListener('change', () => {
    state.limit = Number(count.value)
    done('首页展示数已保存。')
  })
  result.append(field('首页展示数', count), empty('人工推荐加 ' + manualBonus + ' 分，首页按总热度排序。'))
  const ordered = rankedCandidates()
  const now = Date.now()
  for (const item of ordered) {
    const bonus = bonusFor(item)
    const natural = interactionHeat(item, now)
    const toggleLabel = bonus ? '取消人工推荐' : '加入人工推荐'
    result.append(
      element(
        'div',
        'g-card',
        heading(3, item.pub.title),
        element('p', 'g-meta', '总热度 ' + (natural + bonus)),
        element('small', 'g-meta', '近 7 天互动 ' + natural + ' · 推荐加分 ' + bonus),
        actions(button(toggleLabel, () => setRecommended(item.id, !bonus))),
      ),
    )
  }
  if (!ordered.length) result.append(empty('暂无已公开攻略。'))
  return result
}
function toggle(label, checked, change) {
  const check = input('input')
  check.type = 'checkbox'
  check.checked = checked
  check.addEventListener('change', () => change(check.checked))
  return element('label', 'g-toggle', check, label)
}
function policySection() {
  if (state.role !== 'super') return note('发布认证策略由超级管理员维护。')
  return stack(
    element(
      'div',
      'g-card',
      heading(3, '发布认证策略'),
      toggle('攻略投稿须学生认证', state.guideGate, (v) => {
        state.guideGate = v
        done('攻略认证策略已保存。')
      }),
      toggle('已有评论开关 · 评论与回复须学生认证', state.commentGate, (v) => {
        state.commentGate = v
        done('评论认证策略已保存。')
      }),
      empty('已受理的稿件继续审核，新投稿和重提使用当前规则。'),
    ),
    element(
      'div',
      'g-card',
      heading(3, '模拟账号当前认证状态'),
      toggle('攻略作者阿栗已认证', state.verified[author], (v) => {
        state.verified[author] = v
        done('模拟账号的认证状态已更新。')
      }),
      toggle('读者小溪已认证', state.verified[reader], (v) => {
        state.verified[reader] = v
        done('模拟账号的认证状态已更新。')
      }),
    ),
  )
}
function adminPage() {
  const roles = { super: '超级管理员', review: '审核岗', recommend: '推荐运营' }
  const select = options(Object.values(roles), roles[state.role])
  select.className = 'g-role-select'
  select.addEventListener('change', () => {
    state.role = Object.keys(roles).find((key) => roles[key] === select.value)
    done('已切换演示岗位。')
  })
  const pills = element('div', 'g-tabs')
  for (const tab of ['审核', '推荐', '认证设置']) {
    const pill = button(
      tab,
      () => {
        adminTab = tab
        feedback = ''
        render()
      },
      'g-pill' + (adminTab === tab ? ' active' : ''),
    )
    pill.setAttribute('aria-pressed', String(adminTab === tab))
    pills.append(pill)
  }
  const permitted =
    state.role === 'super' ||
    (state.role === 'review' && adminTab === '审核') ||
    (state.role === 'recommend' && adminTab === '推荐')
  let content = note('当前演示岗位没有这个操作权限。')
  if (permitted)
    content =
      adminTab === '审核'
        ? reviewSection()
        : adminTab === '推荐'
          ? recommendationSection()
          : policySection()
  return stack(field('演示岗位', select), pills, content)
}

const pageTitles = {
  list: '攻略广场',
  recommended: '首页推荐',
  detail: '攻略详情',
  mine: '我的攻略',
  edit: '编辑攻略',
  admin: '攻略管理',
  homecard: '首页推荐',
}
function render() {
  const { page, id } = locationState()
  const isEmbed = page === 'homecard'
  const topPage = page === 'edit' ? 'mine' : page === 'detail' ? 'list' : page
  root.replaceChildren()
  document.body.classList.toggle('g-embedded', isEmbed)
  document.title = (pageTitles[page] || '校园攻略') + ' · 鲤愿池'
  if (isEmbed) {
    const cards = element(
      'div',
      'g-cards-embed',
      ...recommendations().map((a) => guideCard(a, true)),
    )
    if (!cards.childElementCount) cards.append(empty('还没有可推荐的攻略。'))
    root.append(cards)
    reportHeight()
    return
  }
  const mark = element('img')
  mark.src = imageRoot + 'brand-koi.png'
  mark.alt = ''
  const logo = link('鲤愿池', 'index.html', 'g-logo')
  logo.prepend(mark)
  const header = element('header', 'g-header', logo, link('返回原型目录', 'index.html', 'g-back'))
  const nav = element('nav', 'g-nav')
  nav.setAttribute('aria-label', '攻略视角')
  for (const [route, label] of [
    ['list', '攻略广场'],
    ['recommended', '首页推荐'],
    ['mine', '我的攻略'],
    ['admin', '运营工作台'],
  ]) {
    const a = link(label, url(route))
    if (topPage === route) a.setAttribute('aria-current', 'page')
    nav.append(a)
  }
  const side = element(
    'aside',
    'g-side',
    element('h1', '', '校园攻略'),
    nav,
    element('p', 'g-meta', '浏览器本地演示 · 虚构样例'),
    button(
      '重置攻略样例',
      () => {
        if (confirm('恢复本次攻略演示的初始样例？')) {
          state = initialState()
          filter = '全部'
          adminTab = '审核'
          editor = null
          commenting = null
          locate = ''
          deletion = ''
          done('已恢复初始样例。')
        }
      },
      'g-reset',
    ),
  )
  const hint = element('div', 'g-notice', feedback)
  hint.id = 'g-feedback'
  hint.setAttribute('role', 'status')
  hint.hidden = !feedback
  let display
  switch (page) {
    case 'detail':
      display = detailPage(byId(id))
      break
    case 'mine':
      display = minePage()
      break
    case 'edit':
      display = editPage(id)
      break
    case 'admin':
      display = adminPage()
      break
    case 'recommended':
      display = listPage(true)
      break
    default:
      display = listPage(false)
  }
  const whoLabel =
    page === 'admin' ? '管理端' : page === 'mine' || page === 'edit' ? '作者 · 阿栗' : '读者 · 小溪'
  const panel = element(
    'main',
    page === 'admin' ? 'g-panel' : 'g-phone',
    element(
      'div',
      'g-top',
      element('strong', '', pageTitles[page] || '攻略广场'),
      element('span', 'g-person', whoLabel),
    ),
    element(
      'div',
      'g-body',
      hint,
      storageFailed && note('浏览器存储不可用，本页仍可体验，离开后演示更改可能丢失。'),
      display,
    ),
  )
  root.append(element('div', 'g-wrap', header, element('div', 'g-layout', side, panel)))
}
function reportHeight() {
  if (parent === window || locationState().page !== 'homecard') return
  requestAnimationFrame(() =>
    parent.postMessage(
      { type: 'liyuanci.homecard.height', height: Math.ceil(root.getBoundingClientRect().height) },
      '*',
    ),
  )
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(reportHeight).observe(root)
window.addEventListener('storage', (e) => {
  if (e.key === storageKey) {
    const next = readState()
    if (next) {
      state = next
      render()
    }
  }
})
window.addEventListener('hashchange', () => {
  if (locationState().page !== 'edit') editor = null
  commenting = null
  locate = ''
  deletion = ''
  render()
  window.scrollTo(0, 0)
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    state = readState() || state
    render()
  }
})
render()
