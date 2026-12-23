// 列表不展示正文。右侧为手动选中案件、完成授权调阅后的样例。
const $ = (id) => document.getElementById(id)
const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const boxKinds = ['心愿', '讨论', '任务', '任务回复', '完成反馈', '关联举报']
const normalKinds = ['心愿', '评论与补充', '应愿留言', '私聊消息', '还愿故事']
const samples = [
  [
    '冬日校园小挑战',
    '请给我留一个能在校园里完成的小任务吧。我想在学期结束前，试一件平时没做过的事。',
  ],
  ['一起记录校园的晚霞', '分享你最喜欢的拍照位置，我会找一天去记录那里的天空。'],
  ['寻找一场校园音乐会', '请留下一首适合在校园里演唱的歌。'],
  ['教学楼前的桂花树', '给校园里的一棵树拍一张照片，记下它今天的样子。'],
]
let isBox = true,
  type = 0,
  phase = 0,
  current = 1,
  action = '',
  serial = 0
const pool = []
function seed(box, t, i, status = '待复核') {
  const j = ++serial
  pool.push({
    id: j,
    box,
    t,
    status,
    stamp:
      '12-22 ' +
      (18 + Math.floor((j - 1) % 4)) +
      ':' +
      String(50 - ((j * 3) % 44)).padStart(2, '0'),
    ver: (j % 3) + 1,
    ...i,
  })
}
const post = (title, body) => ({ title, body })
samples.forEach((s) => seed(true, 0, post(...s)))
seed(true, 1, post('冬日校园小挑战', '图书馆隔壁的小花园很适合出发，期待你回来分享。'))
seed(true, 1, post('一起记录校园的晚霞', '推荐去操场旁边的小桥看日落。'))
seed(true, 2, post('冬日校园小挑战', '沿着操场慢走一圈，数一数能见到几种树。'))
seed(true, 3, post('给校园里的一棵树拍照', '我选了图书馆门口的木棉，谢谢你的建议。'))
seed(true, 4, post('去湖边记录一次日落', '已经完成。今天日落前，湖面变成了淡金色。'))
seed(true, 5, post('被举报的任务回复', '画面里可以看到其他同学的姓名，建议处理。'))
seed(false, 0, post('一起参加周末读书会', '想找一位同学一起读散文，在图书馆分享最喜欢的段落。'))
seed(false, 1, post('寻找晚间跑步搭子', '我也喜欢傍晚跑步，可以一起。'))
for (const b of [true, false]) {
  seed(b, 0, {}, '处理延迟')
  seed(b, 0, {}, '处理中')
  seed(b, 1, {}, '处理中')
  seed(b, 0, post('想记录这个冬天', '收集十片形状不同的落叶。'), '已通过')
}
function rows(t = type, p = phase) {
  return pool.filter(
    (r) =>
      r.box === isBox &&
      t === r.t &&
      [['待复核'], ['处理中', '处理延迟'], ['已通过', '已驳回', '已下架']][p].includes(r.status),
  )
}
const types = () => (isBox ? boxKinds : normalKinds)
const category = () => types()[type]
const isReport = () => isBox && type === 5
const baseReview = () => !isBox || type < 2
const badge = (r) =>
  `<span class="tag ${r.status === '待复核' ? 'warm' : r.status === '处理中' ? 'muted' : ['已驳回', '处理延迟'].includes(r.status) ? 'alert' : ''}">${r.status}</span>`
const label = (r) =>
  `${r.box && r.t < 2 ? '任务盒' : r.box ? '' : '普通'}${types()[r.t]} · ${String(r.id).padStart(2, '0')}`
const scope = (r) => (r.box ? '校园日常任务盒' : '心愿池')
const button = (action, label, cl = 'link') =>
  `<button type="button" data-action="${action}" class="${cl}">${label}</button>`
function draw() {
  const tasks = rows(),
    chosen = tasks.find((r) => r.id === current)
  $('box').className = isBox ? 'current' : ''
  $('normal').className = !isBox ? 'current' : ''
  $('heading').textContent = isBox ? '任务盒审核' : '内容审核'
  $('crumb').textContent = isBox ? '任务盒　/　任务盒审核' : '心愿管理　/　审核管理'
  $('summary').textContent = isBox
    ? '按对象分开处理。心愿下的公开讨论与开盒后的任务回复分别审核。'
    : '普通心愿与其他社区内容在此处理。任务盒相关内容归入任务盒审核。'
  $('types').innerHTML = types()
    .map((s, i) =>
      button('kind-' + i, s + '<em>' + rows(i, 0).length + '</em>', i === type ? 'active' : ''),
    )
    .join('')
  const phases = ['待复核', '系统处理中', '已处理']
  const queueTabs = phases
    .map((s, i) =>
      i === 1 && !baseReview()
        ? ''
        : button('phase-' + i, s + ' ' + rows(type, i).length, phase === i ? 'chosen' : ''),
    )
    .join('')
  const intro = phase === 1 ? '<p>尚未完成系统检测，只显示进度，不可查看原文或审核。</p>' : ''
  const listing = tasks
    .map(
      (r) =>
        `<tr class="${r.id === chosen?.id ? 'selected' : ''}"><td><b>${label(r)}</b><small>${scope(r)}</small></td><td>${badge(r)}</td><td>${r.stamp}</td><td>${button('read-' + r.id, chosen?.id === r.id ? '查看中' : phase === 0 ? '处理 ›' : phase === 1 ? '进度 ›' : '详情 ›')}</td></tr>`,
    )
    .join('')
  $('queue').innerHTML =
    `<header class="spread"><h2>${category()}审核队列</h2><span class="meta">共 ${tasks.length} 条</span></header><nav>${queueTabs}</nav>${intro}${tasks.length ? `<table><thead><tr><th>审核对象</th><th>状态</th><th>提交时间</th><th>操作</th></tr></thead><tbody>${listing}</tbody></table>` : '<div class="empty">暂无符合条件的记录</div>'}<footer class="spread"><span>每页 10 条</span><b>1</b></footer>`
  drawDetail(chosen)
}
function drawDetail(r) {
  if (!r) {
    $('detail').innerHTML = '<div class="empty">选择一条记录查看详情</div>'
    return
  }
  const header = `<header class="spread"><h2>${phase === 1 ? '处理进度' : category() + '详情'}</h2><button data-action="close" aria-label="关闭详情">×</button></header><article><div class="spread"><strong>${label(r)}</strong>${badge(r)}</div>`
  if (phase === 1) {
    $('detail').innerHTML =
      header +
      `<dl><dt>所属模块</dt><dd>${scope(r)}</dd><dt>提交时间</dt><dd>${r.stamp}</dd><dt>处理阶段</dt><dd>等待系统检测</dd></dl><div class="hint">${r.status === '处理延迟' ? '处理时间超过预期，请由运维核查审核进程。' : '正在排队。'}系统检测结束后，将自动更新进度。无需重复提交。</div></article>`
    return
  }
  const facts = `<dl><dt>${isBox ? '所属期次' : '所属模块'}</dt><dd>${scope(r)}</dd><dt>提交时间</dt><dd>${r.stamp}</dd><dt>内容版本</dt><dd>第 ${r.ver} 版</dd>${type === 1 ? '<dt>复核依据</dt><dd>已核对原文版本与公开署名</dd>' : ''}${r.reason ? `<dt>处理原因</dt><dd>${esc(r.reason)}</dd>` : ''}${r.suggestion ? `<dt>修改建议</dt><dd>${esc(r.suggestion)}</dd>` : ''}</dl>`
  const hint =
    phase === 2
      ? '请以实际发布状态为准。已处理的记录不会重复送审。'
      : isBox
        ? [
            '审核通过后，若本期仍在收集，心愿将自动发布到本期列表和心愿广场。',
            '这是心愿下的公开讨论。通过前请核对署名和讨论原文。',
            '审核通过后仍须等待原定开盒时间。提前停收不改变开盒时间。',
            '这是已开盒任务下的回复，请结合任务原文判断。',
            '请核对反馈和全部配图。通过后，仅将关联任务标记为已完成。',
            '请核对目标和举报原因。下架只作用于被举报的内容。',
          ][type]
        : '审核时请核对当前内容版本和展示身份。'
  const buttons =
    phase === 0
      ? `<div class="actions">${baseReview() ? button('crisis', '升级危机') : ''}${button('reject', isReport() ? '驳回举报' : '驳回', 'plain')}${button('pass', isReport() ? '下架目标' : '审核通过', 'solid')}</div>`
      : ''
  const prefix = type === 1 ? '关联心愿 · ' : type === 3 || type === 4 ? '关联任务 · ' : ''
  const target = isReport() ? '<p>原回复建议在群里公开登记表。</p><h4>举报原因</h4>' : ''
  $('detail').innerHTML =
    header +
    `<div class="body"><h3>${prefix}${r.title}</h3>${target}<p>${r.body}</p></div>${facts}<div class="hint">${hint}</div></article>${buttons}`
}
function selectChange() {
  current = null
  $('toast').textContent = ''
  draw()
}
function confirmDecision(next) {
  const r = rows().find((r) => r.id === current)
  if (!r || phase !== 0) return
  action = next
  const title =
    next === 'crisis'
      ? '升级危机'
      : next === 'pass'
        ? isReport()
          ? '下架目标'
          : '审核通过'
        : isReport()
          ? '驳回举报'
          : '驳回'
  const cause = next !== 'pass' || isReport()
  const suggest = next === 'reject' && baseReview()
  $('dialog').innerHTML =
    `<form><h2 id="decision-title">确认${title}？</h2><p>${label(r)} · 内容第 ${r.ver} 版</p>${cause ? '<label>处理原因（必填）<textarea required id="reason"></textarea></label>' : ''}${suggest ? '<label>修改建议（必填）<textarea required id="suggestion"></textarea></label>' : ''}<p role="alert" id="invalid"></p><div class="actions">${button('cancel', '取消', 'plain')}<button type="submit" class="${cause ? 'danger' : 'solid'}">确认${title}</button></div></form>`
  $('dialog').showModal()
}
$('dialog').addEventListener('submit', (e) => {
  e.preventDefault()
  const r = rows().find((r) => r.id === current)
  if (!r || phase !== 0) return
  for (const f of $('dialog').querySelectorAll('textarea')) {
    if (
      !f.value.trim() ||
      (baseReview()
        ? new TextEncoder().encode(f.value.trim()).length > 2000
        : [...f.value.trim()].length > 500)
    ) {
      $('invalid').textContent = baseReview()
        ? '内容不能为空，每项最多 2000 字节。'
        : '请填写处理原因，最多 500 字。'
      return
    }
  }
  r.reason = $('reason')?.value.trim()
  r.suggestion = $('suggestion')?.value.trim()
  r.status =
    action === 'pass'
      ? isReport()
        ? '已下架'
        : '已通过'
      : action === 'crisis'
        ? '已转专线'
        : '已驳回'
  $('dialog').close()
  current = null
  $('toast').textContent =
    label(r) +
    ' ' +
    r.status +
    '。' +
    (action === 'crisis' ? '已移出常规审核。' : '队列已自动更新。')
  draw()
})
$('box').onclick = () => {
  isBox = true
  phase = type = 0
  selectChange()
}
$('normal').onclick = () => {
  isBox = false
  phase = type = 0
  selectChange()
}
document.addEventListener('click', (e) => {
  const v = e.target.closest('[data-action]')?.dataset.action
  if (!v) return
  const [what, n] = v.split('-')
  if (what === 'kind') {
    type = Number(n)
    phase = 0
    selectChange()
  }
  if (what === 'phase') {
    phase = Number(n)
    selectChange()
  }
  if (what === 'read') {
    current = Number(n)
    draw()
    if (innerWidth <= 1160) $('detail').scrollIntoView({ block: 'nearest' })
  }
  if (what === 'close') {
    current = null
    draw()
  }
  if (what === 'cancel') $('dialog').close()
  if (['pass', 'reject', 'crisis'].includes(what)) confirmDecision(what)
})
draw()
