// 课程与授课体验分别按课程或任课记录归属。模拟数据只在当前页面内生效。
window.learning = (() => {
  'use strict'

  const courses = {
    ds: { name: '数据结构', credits: 4, teachers: ['lin', 'zhou'] },
    math: { name: '离散数学', credits: 3, teachers: [] },
  }
  const teachers = {
    lin: { name: '林老师', college: '计算机学院', counts: [9, 18, 5] },
    zhou: { name: '周老师', college: '软件学院', counts: [4, 12, 8] },
  }
  const outcomes = { pending: '转人工复核', publish: '直接公开', error: '检测服务不可用' }
  const format = new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Shanghai',
  })
  const label = (key) => (teachers[key] ? '授课体验' : '课程短评')
  const title = (key) => (teachers[key] ? '数据结构 · ' + teachers[key].name : courses[key].name)
  const canRead = () => !person.closed() && ['verified', 'muted'].includes(state.role)
  const canWrite = () => state.role === 'verified'
  const size = (body) => Array.from(body.trim()).length

  let course, teacher, selected, limits, votes, entries, applications, filter, outcome, error, resourceTab

  function reset() {
    course = 'ds'
    resourceTab = false
    teacher = 'lin'
    selected = ''
    filter = '全部'
    outcome = 'pending'
    error = false
    votes = {}
    limits = {}

    entries = [
      ['ds', '把递归过程画成树，理解后面的遍历会轻松很多。', '12-16T19:28'],
      ['ds', '实验课前先手写一遍链表，调试时很有用。', '12-15T10:12'],
      ['ds', '期末别忘了复习时间复杂度，平时的小测很有帮助。', '12-14T17:13'],
      ['ds', '最后几周节奏很快，建议提前看一遍图论。', '12-12T11:53'],
      ['math', '前半学期的逻辑推导和证明题需要多练。', '12-13T15:30'],
      ['lin', '每周会选一道课后题，课堂上对比两种解法。', '12-16T20:05', true],
      ['lin', '板书步骤清晰，下课还可以留下来讨论。', '12-12T10:51'],
      ['zhou', '有不少动手实验，课上会演示怎么调试。', '12-15T17:14'],
      ['math', '', '12-14T16:10', true, '已撤回'],
    ].map(([key, body, date, mine = false, status = '已公开'], index) => {
      const time = Date.parse('2026-' + date + ':00+08:00')
      return { id: 'edu-' + index, key, body, time, publicTime: time, mine, status }
    })
    applications = [
      {
        id: 'credit',
        key: 'ds',
        name: '数据结构',
        type: '完善课程学分',
        info: '4 学分 → 5 学分',
        date: '12/16 15:45',
        status: '已驳回',
        reason: '所填学分与培养方案不一致，请核实后重新提交。',
      },
      {
        id: 'teach',
        key: 'ds',
        name: '数据结构 · 周老师',
        type: '任课关系',
        info: '软件学院 · 补充实验教学 2 周',
        date: '12/15 09:24',
        status: '待审核',
      },
      {
        id: 'new',
        key: 'math',
        name: '离散数学',
        type: '新增课程',
        info: '专业必修课 · 3 学分',
        date: '12/10 10:25',
        status: '已通过',
      },
      {
        id: 'lin',
        name: '林老师',
        type: '新增教师',
        info: '计算机学院',
        date: '12/08 18:36',
        status: '已通过',
      },
    ]
  }
  reset()

  const owned = (key) => entries.find((r) => r.key === key && r.mine)
  const live = (r) => r && ['已公开', '待审核'].includes(r.status)
  const publicRows = (key) =>
    entries
      .filter((r) => r.key === key && r.status === '已公开')
      .sort((a, b) => b.publicTime - a.publicTime)
  const button = (cmd, text, cls = 'edu-link', id = '') =>
    `<button type="button" class="${cls}" data-act="edu-${cmd}" data-id="${id}">${text}</button>`
  const chip = (cmd, id, text, active) =>
    `<button type="button" class="edu-chip" data-act="edu-${cmd}" data-id="${id}" aria-pressed="${active}">${text}</button>`
  const options = (items, current) =>
    Object.entries(items)
      .map(
        ([key, value]) => `<option value="${key}" ${current === key ? 'selected' : ''}>${value}</option>`,
      )
      .join('')
  const status = (value) => `<span class="edu-status" data-result="${value}">${value}</span>`
  const issue = '<p id="edu-issue" class="edu-warning" role="alert"></p>'
  const fail = (message) => {
    document.getElementById('edu-issue').textContent = message
  }

  function gate() {
    if (person.closed()) return '<div class="card edu-gate">账号已退出，课程信息暂不可用。</div>'
    const roles = {
      guest: '登录后可查看课程和本人补充记录。',
      checking: '正在核对学生认证状态…',
      unverified: '完成学生认证后即可查看课程信息。',
      pending: '认证申请审核中，通过后即可查看课程信息。',
      rejected: '认证申请未通过，请核对原因后重新提交。',
      banned: '当前账号暂时无法访问学习平台。',
    }
    return `<div class="card edu-gate">${icon('lock', 28)}<strong>学习平台</strong>
      <p>${roles[state.role]}</p>
      ${
        state.role === 'guest'
          ? '<button class="primary" data-act="login">登录</button>'
          : ['pending', 'rejected', 'unverified'].includes(state.role)
            ? button('verify', state.role === 'unverified' ? '身份认证' : '查看认证进度', 'primary')
            : ''
      }
    </div>`
  }

  function catalog() {
    return Object.entries(courses)
      .map(([key, c]) =>
        button(
          'pick',
          `<span class="edu-mark">${icon('book', 21)}</span>
        <span><strong>${c.name}</strong><small>专业必修课 · ${c.credits} 学分 · ${c.teachers.length ? '2 位任课老师' : '暂无开课教师'}</small></span>
        ${icon('chevron', 17)}`,
          'edu-item',
          key,
        ),
      )
      .join('')
  }

  function overview() {
    const info = courses[course]
    return `<div class="edu-cover">
      <div class="edu-summary">${button('catalog', '学习平台 ' + icon('chevron', 12), 'edu-path')}
        <h2>${button('switch', info.name + icon('chevron-down', 18), 'edu-switch')}</h2>
        <p>专业必修课 · ${info.credits} 学分</p>
      </div>
      <img alt="" src="../prototypes-v2/assets/illustrations/pavilion.png">
    </div>`
  }

  function comment(r) {
    const publicPost = r.status === '已公开'
    const actions = []
    if (publicPost && !r.mine && canWrite()) {
      actions.push(r.reported ? '<small>已举报</small>' : button('report', '举报', 'edu-subtle', r.id))
    }
    if (r.mine && live(r)) actions.push(button('withdraw', '撤回', 'edu-subtle', r.id))
    if (canWrite() && r.status === '已驳回' && owned(r.key) === r) {
      actions.push(button('edit', '修改后重提', 'edu-link', r.id))
    }
    return `<article class="edu-comment ${r.mine && !publicPost ? 'edu-receipt' : ''}" id="${r.id}">
      <div class="edu-row"><strong>${r.mine ? '我' : '匿名同学'}</strong>
        <time>${format.format(publicPost ? r.publicTime : r.time)}</time>
        ${r.mine ? status(r.status) : ''}
        <div class="edu-tools">${actions.join('')}</div>
      </div>
      ${r.body ? `<p>${esc(r.body)}</p>` : ''}
      ${r.reason ? `<small class="edu-warning">${r.reason}</small>` : ''}
      ${r.status === '待审核' ? '<small>仅你可见，审核通过后公开。</small>' : ''}
    </article>`
  }

  function feed(key) {
    const rows = publicRows(key)
    const mine = owned(key)
    const target = entries.find((r) => r.id === selected && r.mine && r.key === key)
    const latest = mine && ['待审核', '已驳回'].includes(mine.status) ? mine : null
    const privateRow = target && target.status !== '已公开' ? target : latest
    const count = limits[key] || (teachers[key] ? 1 : 2)
    const post = canWrite() && !live(mine) && mine?.status !== '已驳回'
    return `<section class="card edu-box">
      <div class="edu-row edu-heading">
        <h3>${label(key)} <span>${rows.length}</span></h3>
        ${post ? button('write', icon('edit', 15) + (teachers[key] ? '写授课体验' : '写短评'), 'edu-write', key) : ''}
      </div>
      ${privateRow ? comment(privateRow) : ''}
      ${privateRow !== latest && latest ? comment(latest) : ''}
      ${rows.slice(0, count).map(comment).join('')}
      ${!rows.length ? `<p class="edu-empty">暂无公开${label(key)}</p>` : ''}
      ${rows.length > count ? button('more', `查看全部 ${rows.length} 条${icon('chevron', 14)}`, 'edu-more', key) : ''}
    </section>`
  }

  function offerings() {
    const keys = courses[course].teachers
    if (!keys.length)
      return '<section class="card edu-box"><h3>任课老师</h3><p class="edu-empty">暂无开课教师</p></section>'
    const t = teachers[teacher]
    const voteChoices = ['严格', '平和', '放松'].map((name, i) => {
      const active = votes[teacher] === i
      const count = t.counts[i] + Number(active)
      const html = `${name} <b>${count}</b>`
      return canWrite() ? chip('vote', i, html, active) : `<span class="edu-chip">${html}</span>`
    })
    return `<section class="card edu-box">
      <h3>任课老师</h3>
      <div class="edu-choices">${keys
        .map((key) =>
          chip(
            'teacher',
            key,
            `<strong>${teachers[key].name}</strong><small>${teachers[key].college}</small>`,
            teacher === key,
          ),
        )
        .join('')}</div>
      <div class="edu-caption">上课风格评价</div>
      <div class="edu-votes">${voteChoices.join('')}</div>
    </section>
    ${feed(teacher)}`
  }

  function applicationList() {
    const list = applications.filter((r) => filter === '全部' || r.status === filter)
    return `<div class="edu-tabs">${['全部', '待审核', '已通过', '已驳回']
      .map((text) => chip('filter', text, text, text === filter))
      .join('')}</div>
      <div class="card edu-box">${
        list
          .map((r) =>
            button(
              'detail',
              `<span><strong>${r.name}</strong><small>${r.type} · ${r.date}</small></span>
        ${status(r.status)}${icon('chevron', 15)}`,
              'edu-item',
              r.id,
            ),
          )
          .join('') || '<p class="edu-empty">暂无符合条件的补充记录</p>'
      }</div>
      ${button('catalog', '查看课程信息 ' + icon('chevron', 16), 'edu-more')}`
  }

  function view(route) {
    const tabs =
      route === 'learning'
        ? `<div class="edu-tabs edu-platform">
      ${chip('tab', 'study', '学习平台', !resourceTab)}${chip('tab', 'resources', '资料广场', resourceTab)}</div>`
        : ''
    if (tabs && resourceTab)
      return `${tabs}
      <section class="card edu-box"><h3>资料投稿</h3>
        <p class="edu-caption">向资料广场分享课件、笔记或试卷，扫码联系负责人。</p>
        <button type="button" data-act="qr-entry" class="secondary gap">我的资料投稿 ${icon('chevron', 14)}</button>
      </section>`
    if (!canRead()) return tabs + gate()
    if (error)
      return (
        tabs +
        `<div class="card edu-gate">${icon('notice', 28)}<strong>暂时无法读取</strong>
      <p>请检查网络后重试。</p>${button('retry', '重新加载', 'secondary')}</div>`
      )
    let html = ''
    if (route === 'supplements') html = applicationList()
    else if (route === 'learning')
      html = `<section class="card edu-box"><h3>课程信息</h3>
      ${catalog()}</section>`
    else
      html =
        overview() +
        feed(course) +
        offerings() +
        (canWrite() ? button('supplement', '补充课程信息', 'secondary') : '')
    return (
      tabs +
      `<div class="edu-stack">${
        !canWrite() && route === 'course' ? '<p class="edu-info">禁言期间可以阅读和撤回本人评论。</p>' : ''
      }${html}</div>`
    )
  }

  function details(id) {
    const r = applications.find((item) => item.id === id)
    const replaced = applications.some((item) => item.previous === id)
    showSheet(
      '课程信息补充详情',
      `<div class="edu-form">
      <div class="edu-row"><h3>${r.name}</h3>${status(r.status)}</div>
      <dl class="edu-facts">
        <dt>补充类型</dt><dd>${r.type}</dd>
        <dt>提交内容</dt><dd>${r.info}</dd>
        <dt>提交时间</dt><dd>${r.date}</dd>
        ${r.reason ? `<dt>驳回原因</dt><dd class="edu-warning">${r.reason}</dd>` : ''}
      </dl>
      ${r.status === '待审核' ? '<p class="edu-info">审核通过后更新课程信息。</p>' : ''}
      ${r.previous ? button('detail', '查看上次提交', 'edu-link', r.previous) : ''}
      ${
        replaced
          ? button(
              'detail',
              '查看重提记录',
              'secondary',
              applications.find((item) => item.previous === id).id,
            )
          : r.reason && canWrite()
            ? button('reapply', '修改后重提', 'primary', id)
            : ''
      }
      ${r.status === '已通过' && r.key ? button('pick', '查看对应课程', 'primary', r.key) : ''}
      ${button('records', '返回我补充的课程信息', 'edu-link')}
    </div>`,
    )
  }

  function supplement(previous) {
    const key = previous?.key || course
    const c = courses[key]
    const pending = applications.find(
      (r) => r.key === key && r.type === '完善课程学分' && r.status === '待审核',
    )
    if (pending) return details(pending.id)
    const old = applications.find((r) => r.key === key && r.type === '完善课程学分' && r.reason)
    if (old && !previous) return details(old.id)
    showSheet(
      '补充课程信息',
      `<div class="edu-form">
      <div><h3>${c.name}</h3><small>专业必修课 · 当前 ${c.credits} 学分</small></div>
      ${previous ? `<p class="edu-warning">上次提交已驳回。${previous.reason}</p>` : ''}
      <label>完善课程学分<input id="edu-credits" inputmode="numeric" value="${previous ? 5 : ''}" placeholder="请输入正整数学分"></label>
      <small>审核通过后才会更新课程信息。</small>${issue}
      ${button('apply', previous ? '重新提交审核' : '提交审核', 'primary', key)}
    </div>`,
    )
  }

  function apply(key) {
    const value = document.getElementById('edu-credits').value.trim()
    if (!/^[1-9]\d*$/.test(value) || Number(value) > 2147483647) return fail('请输入有效的正整数学分。')
    if (Number(value) === courses[key].credits) return fail('学分未变更，请核对后提交。')
    const previous = applications.find((r) => r.key === key && r.reason)
    const time = nextTime()
    applications.unshift({
      id: 'credit-' + time,
      key,
      name: courses[key].name,
      type: '完善课程学分',
      status: '待审核',
      date: format.format(time),
      previous: previous?.id,
      info: `${courses[key].credits} 学分 → ${value} 学分`,
    })
    filter = '全部'
    closeSheet()
    go('supplements')
    toast('已提交，等待审核')
  }

  function composer(key, previous) {
    const target = teachers[key]
    showSheet(
      (previous ? '修改' : '写') + label(key),
      `<div class="edu-form">
      <div><h3>${title(key)}</h3>
      <small>${target ? target.college : '面向整门课程，与任课老师无关'}</small></div>
      <div><textarea id="edu-body" rows="5" aria-label="${label(key)}正文"
        placeholder="${target ? '分享这位老师的授课节奏、作业反馈…' : '这门课学什么？有哪些实用的学习方法？'}">${esc(previous?.body || '')}</textarea>
        <div class="edu-row edu-meter"><span>以“匿名同学”公开</span><span id="edu-count"></span></div>
        ${issue}</div>
      ${button('submit', previous ? '重新提交' : '提交' + label(key), 'primary', key)}
    </div>`,
    )
    const area = document.getElementById('edu-body')
    const update = () => {
      const n = size(area.value)
      const counter = document.getElementById('edu-count')
      counter.textContent = n + ' / 500'
      counter.classList.toggle('edu-warning', n > 500)
      fail(n > 500 ? '请将正文缩减到 500 字以内。' : '')
    }
    area.addEventListener('input', update)
    update()
    area.focus()
  }

  function locate(id) {
    const item = document.getElementById(id)
    if (!item) return
    item.scrollIntoView({ block: 'nearest' })
    item.classList.add('edu-highlight')
  }

  function submit(key) {
    const body = document.getElementById('edu-body').value.trim()
    if (!body || size(body) > 500) return fail('请输入 1–500 字，不能只填空白。')
    if (live(owned(key))) return fail('已有待审核或公开记录，请先查看本人记录。')
    if (outcome === 'error') return fail('检测服务暂时不可用，正文已保留，请稍后重试。')
    const time = nextTime()
    selected = 'edu-' + time
    const pending = outcome === 'pending'
    entries.unshift({
      id: selected,
      key,
      body,
      time,
      mine: true,
      status: pending ? '待审核' : '已公开',
      publicTime: pending ? null : time,
    })
    closeSheet()
    render()
    locate(selected)
    toast(pending ? '已提交，等待审核' : label(key) + '已公开')
  }

  function confirmAction(r, report) {
    const reasons = teachers[r.key]
      ? ['非议学校', '非议老师', '内容不实', '意图引战']
      : ['与课程无关', '人身攻击', '泄露个人信息']
    showSheet(
      (report ? '举报' : '撤回') + label(r.key),
      `<div class="edu-form">
      <h3>${title(r.key)}</h3><p class="edu-quote">${esc(r.body)}</p>
      ${
        report
          ? `<label>举报原因<select id="edu-reason"><option value="">请选择原因</option>
        ${reasons.map((text) => `<option>${text}</option>`).join('')}</select></label>`
          : '<p>撤回后正文不再显示。你可以在有发言资格时重新撰写。</p>'
      }
      ${issue}
      <div class="row">${button('cancel', '取消', 'secondary')}
        ${
          report
            ? button('send-report', '提交举报', 'primary', r.id)
            : button('remove', '确认撤回', 'destructive', r.id)
        }</div></div>`,
    )
  }

  function switchCourse(key) {
    course = key
    teacher = 'lin'
    selected = ''
    limits = {}
    error = false
    closeSheet()
    if (document.querySelector('.edu-cover')) render()
    else go('course')
    document.getElementById('content').scrollTop = 0
  }

  function settings(route) {
    if (route === 'learning' && resourceTab) return ''
    let html = `<label>读取课程信息<select data-act="edu-error">${options({ ok: '正常', fail: '加载失败' }, error ? 'fail' : 'ok')}</select></label>`
    if (route !== 'course' || !canRead()) return html
    const results = [course, ...courses[course].teachers].map((key) => {
      const r = owned(key)
      if (!live(r)) return ''
      const pending = r.status === '待审核'
      const states = pending
        ? { pending: '待审核', publish: '审核通过', reject: '驳回' }
        : { publish: '已公开', hide: '下架' }
      return `<label>${teachers[key] ? teachers[key].name : title(key)} · 本人${label(key)}
        <select data-act="edu-review" data-id="${r.id}">${options(states, pending ? 'pending' : 'publish')}</select></label>`
    })
    return `<label>当前课程<select data-act="edu-school">${options({ ds: '数据结构', math: '离散数学 · 无老师' }, course)}</select></label>
      <label>提交后<select data-act="edu-outcome">${options(outcomes, outcome)}</select></label>
      ${results.join('')}${html}`
  }

  function action(cmd, control) {
    const { id } = control.dataset
    const entry = entries.find((r) => r.id === id)
    const value = control.value
    if (cmd === 'edu-verify') return go('verify')
    if (cmd === 'edu-cancel') return closeSheet()
    if (cmd === 'edu-tab') {
      resourceTab = id === 'resources'
      return render(0)
    }
    if (cmd === 'edu-error' || cmd === 'edu-retry') {
      error = value === 'fail'
      closeSheet()
      return render()
    }
    if (!canRead()) return
    if (cmd === 'edu-outcome') {
      outcome = value
      return
    }
    if (cmd === 'edu-school') return switchCourse(value)
    if (cmd === 'edu-catalog') {
      resourceTab = false
      return go('learning')
    }
    if (cmd === 'edu-records') {
      closeSheet()
      if (state.route !== 'supplements') {
        filter = '全部'
        go('supplements')
      }
      return
    }
    if (cmd === 'edu-switch') return showSheet('切换课程', catalog())
    if (cmd === 'edu-pick') return switchCourse(id)
    if (cmd === 'edu-detail') return details(id)
    if (cmd === 'edu-filter') {
      filter = id
      return render()
    }
    if (cmd === 'edu-more') {
      limits[id] = publicRows(id).length
      return render()
    }
    if (cmd === 'edu-teacher') {
      teacher = id
      selected = ''
      return render()
    }
    if (cmd === 'edu-review' && live(entry)) {
      if (value === 'publish' && entry.status === '待审核') {
        entry.status = '已公开'
        entry.publicTime = nextTime()
      } else if (value === 'reject' && entry.status === '待审核') {
        entry.status = '已驳回'
        entry.reason = '请去除与课程无关的内容后重新提交。'
      } else if (value === 'hide' && entry.status === '已公开') {
        entry.status = '已下架'
        entry.body = ''
        entry.reason = '内容与课程无关。'
      } else return
      selected = id
      if (teachers[entry.key]) teacher = entry.key
      closeSheet()
      render()
      return locate(id)
    }
    if (cmd === 'edu-withdraw' && entry?.mine && live(entry)) return confirmAction(entry, false)
    if (cmd === 'edu-remove' && entry?.mine && live(entry)) {
      entry.status = '已撤回'
      entry.body = ''
      selected = id
      closeSheet()
      render()
      return toast('已撤回')
    }
    if (!canWrite()) return
    if (cmd === 'edu-vote') {
      votes[teacher] = votes[teacher] === Number(id) ? null : Number(id)
      render()
      return toast(votes[teacher] == null ? '已取消评价' : '已保存上课风格评价')
    }
    if (cmd === 'edu-supplement') return supplement()
    if (cmd === 'edu-reapply') return supplement(applications.find((r) => r.id === id))
    if (cmd === 'edu-apply') return apply(id)
    if (cmd === 'edu-write') return composer(id)
    if (cmd === 'edu-edit') return composer(entry.key, entry)
    if (cmd === 'edu-submit') return submit(id)
    if (cmd === 'edu-report') return confirmAction(entry, true)
    if (cmd === 'edu-send-report') {
      const reason = document.getElementById('edu-reason').value
      if (!reason) return fail('请选择举报原因。')
      entry.reported = reason
      closeSheet()
      render()
      toast('举报已受理，等待核实')
    }
  }

  function history() {
    if (!canRead()) return []
    return entries
      .filter((r) => r.mine)
      .map(({ id, key, time, body, status }) => ({
        id,
        source: teachers[key] ? 'offering' : 'course',
        title: title(key) + (teachers[key] ? ' · ' + teachers[key].college : ''),
        time,
        body,
        status,
      }))
  }

  function open(id) {
    const r = entries.find((item) => item.id === id && item.mine)
    if (!r || !canRead()) return toast('当前无法查看这条评论')
    selected = id
    course = teachers[r.key] ? 'ds' : r.key
    teacher = teachers[r.key] ? r.key : 'lin'
    limits[r.key] = Math.max(publicRows(r.key).indexOf(r) + 1, 2)
    go('course')
    locate(id)
  }

  return { view, action, settings, history, open, reset }
})()
