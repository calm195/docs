// 纯前端演示，数据只存于当前文档。
const $ = (id) => document.getElementById(id)
const safe = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const art = '../prototypes-v2/assets/illustrations/'
const ico = (name) => `<img alt="" src="../prototypes-v2/assets/icons/${name}.svg">`
const image = (name) => `<img alt="" src="${art}${name}.png">`
const gift = (open) => `<img alt="" src="../task-box-2026-12-22/${open ? 'open-box' : 'box'}.svg">`
const frame = (name, content, footer = '', back = false) =>
  `<div class="os spread">09:41<span class="signal">▴▴▴  5G <i class="battery"></i></span></div><div class="nav">${back ? '<span class="back">‹</span>' : ''}${name}<span class="capsule">•••<span>⦿</span></span></div><div class="content">${content}</div>${footer}`
const button = (act, title, cl = 'link', attrs = '') =>
  `<button class="${cl}" data-do="${act}" ${attrs}>${title}</button>`
const trace = (message) => ($('trace').textContent = message)
const tabs =
  '<div class="tabs">' +
  ['首页', '心愿池', '悄悄话', '资料', '我的']
    .map(
      (t, i) =>
        `<div class="${i === 1 ? 'active' : ''}">${ico(['home', 'fish-active', 'chat', 'book', 'user'][i])}${t}</div>`,
    )
    .join('') +
  '</div>'
const list = [
  ['小禾', '想找一个早读搭子', '每周二、四早上一起练半小时英语口语。', '求助'],
  ['林间小鱼', '交换一张冬天的明信片', '写下最近让你开心的一件小事吧。', '其他'],
  ['橙子', '一起记录校园的晚霞', '想收集不同视角下的天空，分享你最喜欢的那一张。', '校园日常'],
  ['青柠', '想学一首简单的吉他曲', '有同学愿意教我几个基础和弦吗？周末下午都有空。', '求助'],
  ['桃桃', '送你一本读完的散文集', '读完后也可以把它送给下一个人。', '其他'],
  ['阿南', '给毕业前的我一个小挑战', '留下一件在校园里可以完成的小事吧。', '任务盒'],
]
const card = (item, n = 0, extra = '') =>
  `<div class="card"><div class="spread"><div class="row">${image(n % 2 ? 'brand-koi' : 'profile-koi')}<b>${safe(item[0])}</b></div><span class="tag ${n % 2 ? 'warm' : ''}">${item[3]}</span></div><h3>${safe(item[1])}</h3><p>${safe(item[2])}</p>${extra || `<div class="stats"><span>${ico('thumb-up')}赞 ${n + 3}</span><span>${ico('chat')}评论 ${n + 1}</span><span>${ico('eye')}浏览 ${n * 6 + 18}</span></div>`}</div>`
const name = { plain: '普通心愿', box: '任务盒' }
const blank = () => ({
  title: '',
  body: '',
  category: '求助',
  days: '7 天',
  campus: '不限校区',
  reward: '一句真诚感谢',
})
let draftKey = 'plain'
let kind = 'plain',
  form = blank()
const draft = {
  box: { ...blank(), title: '冬日校园小挑战', body: '请给我留一个能在校园里完成的小任务吧。' },
}
let batch = 0,
  tab = 'plaza',
  receipt = null,
  issue = '',
  newest = null,
  viewBoxMine = false
const reviews = [
  {
    kind: 'plain',
    title: '求一份图书馆自习攻略',
    stage: '处理延迟',
    message: '已收到心愿，处理时间较长，无需重复提交。',
  },
  {
    kind: 'box',
    title: '想收集一份校园回忆',
    stage: '待人工复核',
    message: '由审核员进一步核对。通过后仍在收集期才会公开。',
  },
  { kind: 'plain', title: '寻找晚间跑步搭子', stage: '已发布', message: '已在心愿广场公开。' },
]
const progress = (r) =>
  `<div class="card"><div class="spread"><b>${name[r.kind]}${r.kind === 'box' ? ' · 校园日常' : ''}</b><span class="tag ${r.stage === '处理延迟' ? 'alert' : r.stage === '待人工复核' ? 'warm' : ''}">${r.stage}</span></div><h3>${safe(r.title)}</h3><p>${r.message}</p></div>`
function renderBox() {
  const scene = $('scene').value,
    past = scene === 'past'
  const banner = `<div class="banner"><div class="spread"><span class="tag">#${past ? '校园小任务' : '校园日常'}</span><span class="tag">${past ? '已开盒 · 已关闭' : '封存中'}</span></div><div class="row"><div><h2>${past ? '冬日校园小任务' : '校园日常任务盒'}</h2><p>${past ? '看看大家收到了哪些挑战。' : '发起一个心愿，等大家为你安排一件小事。'}</p></div>${gift(past)}</div><div class="date">${past ? '12 月 22 日 18:00 已开盒' : '12 月 24 日 20:00 开盒'}</div></div>`
  const body =
    scene === 'empty'
      ? `<div class="empty">${image('entry-wish')}暂时还没有投稿哦，快来试试吧</div>`
      : scene === 'offline'
        ? '<div class="note bad">网络暂不可用，连接恢复后将自动获取投稿。</div>'
        : card(
            past
              ? ['桃桃', '一起打卡校园里的冬天', '已开盒，收到 3 个任务。', '校园小任务']
              : list[5],
            1,
          )
  const notice =
    newest && newest.kind === 'box' && !past
      ? '<div class="note spread">已提交，正在审核' + button('mine', '查看进度 ›') + '</div>'
      : ''
  $('box').innerHTML = frame(
    viewBoxMine ? '我的任务盒' : '任务盒',
    viewBoxMine
      ? reviews
          .filter((r) => r.kind === 'box')
          .map(progress)
          .join('')
      : banner + notice + body,
    `<div class="footer spread">${button('box-mine', viewBoxMine ? '返回任务盒列表 ›' : '我的任务盒 ›')}${!viewBoxMine && !past ? button('open-box', '发起任务盒', 'solid', scene === 'offline' ? 'disabled' : '') : ''}</div>`,
    true,
  )
}
function renderPond() {
  const plaza = tab === 'plaza',
    nw = $('network').value,
    ready = nw === 'ready'
  const hero = `<div class="hero">${image('pavilion')}<h2>${plaza ? '让每一份期待有回响' : tab === 'mine' ? '我的心愿与进展' : '心愿实现的时刻'}</h2><p>投一枚心愿，也做一次别人的锦鲤。</p></div>`
  const seg =
    '<div class="segments">' +
    ['plaza', 'wall', 'mine']
      .map((v, i) => button(v, ['心愿广场', '还愿墙', '我的心愿'][i], v === tab ? 'on' : ''))
      .join('') +
    '</div>'
  const batchItems = list
    .slice(batch * 3, batch * 3 + 3)
    .map((a, i) => card(a, i + batch * 3))
    .join('')
  const status = {
    loading: '正在加载心愿…',
    fail: '暂时无法连接，网络恢复后会自动更新。',
    empty: '还没有公开心愿。',
  }
  const notice =
    newest && newest.kind === 'plain'
      ? '<div class="note spread">已提交，正在审核' + button('mine', '查看进度 ›') + '</div>'
      : ''
  const contents = plaza
    ? notice + (ready ? batchItems : '<div class="note">' + status[nw] + '</div>')
    : tab === 'mine'
      ? reviews.map(progress).join('')
      : card(['小禾', '我找到了早读搭子', '我们已经坚持读了一个月，谢谢陪伴。', '已还愿'])
  const tools = plaza
    ? `<div class="floats">${button('batch', '⇄　换一批', 'plain', ready ? '' : 'disabled')}${button('open-plain', '＋ 许个心愿', 'solid')}</div>`
    : ''
  $('pond').innerHTML = frame(
    '心愿池',
    hero + seg + `<div class="${plaza ? 'padded' : ''}">${contents}</div>`,
    tools + tabs,
  )
}
function modal(title, body, actions) {
  $('dialog').innerHTML = `<h2>${title}</h2><p>${body}</p><div class="actions">${actions}</div>`
  $('dialog').showModal()
}
function preserve() {
  if (!receipt && (form.title.trim() || form.body.trim())) draft[draftKey] = { ...form }
}
function focusPanel(id) {
  if (innerWidth <= 965) $(id).scrollIntoView({ block: 'center' })
}
function start(k) {
  if (k === 'box' && (viewBoxMine || !['empty', 'list'].includes($('scene').value))) return
  preserve()
  kind = k
  draftKey = draft[k + "-extra"] ? k + "-extra" : k
  form = blank()
  receipt = null
  issue = ''
  $('outcome').value = 'ok'
  renderBox()
  renderEditor()
  focusPanel('editor')
  trace('当前只编辑' + name[k] + '。其他类型的草稿不会带入，也不会送审。')
}
function field(title, key, items) {
  return `<label class="spread">${title}<select data-field="${key}">${items.map((v) => `<option ${form[key] === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`
}
function renderEditor() {
  const box = kind === 'box',
    pending = !!draft[draftKey] && !form.title && !form.body
  const title = box ? '发起任务盒' : '许个心愿'
  $('pageName').textContent = receipt ? '提交结果' : title
  $('outcome').disabled = !!receipt
  for (const option of $('outcome').options) {
    option.hidden = option.disabled = !box && ['missing', 'wrong', 'closed'].includes(option.value)
  }
  if (receipt) {
    $('editor').innerHTML = frame(
      '提交结果',
      `<div class="receipt"><b>✓</b><h2>已提交，正在审核</h2><p>${name[kind]} · ${safe(receipt.title)}</p></div><div class="note">${receipt.message}</div><div class="card spread"><b>我的心愿</b>${button('mine', '查看进度 ›')}</div>`,
      `<div class="footer spread">${button('return', box ? '返回任务盒列表' : '返回心愿广场', 'solid')}</div>`,
    )
    return
  }
  const mode = box
    ? '<div class="mode"><strong>校园日常任务盒 · 收集中</strong><p>#校园日常 · 标签已锁定，心愿永久有效</p></div>'
    : ''
  const prompt = pending
    ? `<div class="draft"><span>有一份${name[kind]}草稿</span><div>${button('resume', '继续草稿')}${draftKey === kind ? button('another', '保留草稿，另写一份') : ''}${button('discard', '放弃草稿')}</div></div>`
    : ''
  const fields = `<fieldset class="field" ${pending ? 'disabled' : ''}><label for="title">心愿标题</label><input data-field="title" id="title" placeholder="给心愿起个标题（最多 40 字）" maxlength="40" value="${safe(form.title)}" ${pending ? 'disabled' : ''}><label for="body">心愿正文</label><textarea data-field="body" id="body" placeholder="写下你的期待（最多 500 字）" maxlength="500" ${pending ? 'disabled' : ''}>${safe(form.body)}</textarea>
 ${box ? '' : field('心愿分类', 'category', ['求助', '组队', '物品', '脱单', '技能交换', '其他'])}${field('所在校区', 'campus', ['不限校区', '五山', '大学城', '国际校区'])}${box ? '' : field('有效期', 'days', ['7 天', '14 天', '30 天']) + field('报答方式', 'reward', ['一句真诚感谢', '请奶茶', '请饭', '同款回礼', '技能互换'])}</fieldset>`
  const help = issue
    ? `<div class="note bad" role="alert">${issue}</div>`
    : `<div class="draft">${box ? '12 月 24 日 20:00 开盒，停收后不能新发布。' : '审核通过后自动在心愿广场发布。'}</div>`
  const footer = `<div class="footer spread">${button('save', '存为草稿', 'link', pending ? 'disabled' : '')}<button id="submit" class="solid" data-do="submit" ${pending || issue.includes('暂不可投稿') || issue.includes('已停止') || issue.includes('不符') ? 'disabled' : ''}>提交${box ? '任务盒心愿' : '普通心愿'}</button></div>`
  $('editor').innerHTML = frame(title, mode + prompt + fields + help, footer, true)
}
function submit() {
  if (receipt) return
  if (!form.title.trim() || !form.body.trim()) {
    issue = '请填写标题和正文。'
    renderEditor()
    return
  }
  const box = kind === 'box',
    out = $('outcome').value
  if (box && !['empty', 'list'].includes($('scene').value)) {
    preserve()
    issue = '本期暂不可投稿，已保留草稿。请返回任务盒列表。'
    renderEditor()
    return
  }
  if (box && ['wrong', 'closed'].includes(out)) {
    preserve()
    issue =
      out === 'wrong'
        ? '期次不符，未送审。请保留草稿，回到原活动核对。'
        : '本期已停止收集。已保留草稿，未送审。'
    trace('仅保存 1 份任务盒草稿，送审 0 次。不会转成普通心愿。')
    renderEditor()
    return
  }
  const message = box
    ? '通过审核且本期仍在收集时才会发布。无需重复提交。'
    : '审核通过后会自动发布。无需重复提交。'
  newest = receipt = { kind, title: form.title, stage: '审核中', message }
  reviews.unshift(receipt)
  delete draft[draftKey]
  issue = ''
  tab = 'plaza'
  viewBoxMine = false
  trace(
    name[kind] +
      ' · 保存 1 次 → ' +
      (box && out === 'missing' ? '按草稿编号核对期次和版本 → ' : '') +
      '对同一份草稿送审 1 次' +
      (out === 'lost' ? ' → 自动核对送审结果，未重发' : '') +
      '。其他草稿保留。',
  )
  renderBox()
  renderPond()
  renderEditor()
}
$('scene').onchange = () => {
  viewBoxMine = false
  if (kind === 'box' && !receipt) {
    issue = ['empty', 'list'].includes($('scene').value)
      ? ''
      : '本期暂不可投稿，已保留草稿。请返回任务盒列表。'
    renderEditor()
  }
  renderBox()
}
$('network').onchange = () => {
  tab = 'plaza'
  renderPond()
}
$('outcome').onchange = () => {
  if (receipt) return
  if (!issue.includes('暂不可投稿')) issue = ''
  renderEditor()
}
$('editor').addEventListener('input', (e) => {
  if (e.target.dataset.field) form[e.target.dataset.field] = e.target.value
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]')
  if (!b) return
  const action = b.dataset.do
  if ($('dialog').open) $('dialog').close()
  switch (action) {
    case 'batch':
      batch = 1 - batch
      renderPond()
      trace('已换到第 ' + (batch + 1) + ' 组心愿。换批只改变浏览内容。')
      break
    case 'box-mine':
      viewBoxMine = !viewBoxMine
      renderBox()
      break
    case 'plaza':
    case 'wall':
    case 'mine':
      tab = action
      renderPond()
      focusPanel('pond')
      break
    case 'open-plain':
      start('plain')
      break
    case 'open-box':
      start('box')
      break
    case 'another':
      draftKey = kind + '-extra'
      form = blank()
      issue = ''
      renderEditor()
      break
    case 'resume':
      form = { ...draft[draftKey] }
      issue = ''
      renderEditor()
      break
    case 'discard':
      modal(
        '放弃这份草稿？',
        '仅清除当前类型在本机的草稿，其他草稿不会改变。',
        button('cancel', '保留', 'plain') + button('drop', '放弃草稿', 'danger'),
      )
      break
    case 'drop':
      delete draft[draftKey]
      form = blank()
      issue = ''
      renderEditor()
      break
    case 'save':
      if (!form.title.trim() && !form.body.trim()) {
        issue = '请先填写心愿。'
        renderEditor()
        break
      }
      preserve()
      form = blank()
      issue = ''
      renderEditor()
      trace('已保存当前草稿，未送审。')
      break
    case 'submit':
      submit()
      break
    case 'return': {
      tab = 'plaza'
      renderPond()
      renderBox()
      const target = kind === 'box' ? 'box' : 'pond'
      $(target).scrollIntoView({ block: 'nearest' })
      $(target)
        .querySelector(kind === 'box' ? '[data-do="open-box"]' : '[data-do="open-plain"]')
        ?.focus({ preventScroll: true })
      trace(kind === 'box' ? '已返回本期任务盒列表。' : '已回到心愿广场，保留原浏览批次。')
      break
    }
  }
})
renderBox()
renderPond()
renderEditor()
