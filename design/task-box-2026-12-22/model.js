// 离线交互样例。只使用合成账号和随仓库提供的示例图，禁止录入真实资料。
;(() => {
  'use strict'
  const key = 'liyuanci.design.task-box.20261222.v1'
  const photos = [
    '../community-optimization-2026-12-10/guide-markdown-pavilion.png',
    '../community-optimization-2026-12-10/guide-markdown-library.png',
    '../prototypes-v2/assets/illustrations/pond.jpg',
    '../prototypes-v2/assets/illustrations/pavilion.png',
  ]
  const people = { lin: '小林', zhou: '小周', yu: '晴川', lu: '南风' }
  const id = () => crypto.randomUUID?.() || 'demo-' + Math.random().toString(36).slice(2)
  const listeners = []
  function initial() {
    const make = (id, name, tag, start, reveal, enabled, locked, intro) => ({
      id,
      name,
      category: name,
      tag,
      start,
      reveal,
      enabled,
      locked,
      intro,
      kinds: ['运动', '记录', '探索', '善意'],
      version: 1,
      logs: locked ? [start.replace('T', ' ') + ' · 活动开始收集'] : ['已保存活动草稿'],
    })
    const events = [
      make(
        'winter',
        '冬日任务盒',
        '#冬日任务盒',
        '2026-12-15T10:00',
        '2026-12-25T20:00',
        true,
        true,
        '给同学出个小任务，开盒后一起分享冬日里的小确幸。',
      ),
      make(
        'spring',
        '新学期任务盒',
        '#开学第一周',
        '2027-03-01T09:00',
        '2027-03-08T19:30',
        false,
        false,
        '给新学期的自己一点新鲜感。',
      ),
      make(
        'autumn',
        '秋日任务盒',
        '#秋日任务盒',
        '2026-10-06T09:30',
        '2026-10-15T20:00',
        false,
        true,
        '和大家相约，收藏属于秋天的校园记忆。',
      ),
      make(
        'summer',
        '夏日任务盒',
        '#夏日任务盒',
        '2025-06-01T12:00',
        '2025-06-18T18:00',
        false,
        true,
        '纪念夏天里闪闪发光的日子。',
      ),
    ]
    events[2].logs.unshift('2026-10-19 12:00 · 关闭活动入口')
    events[3].logs.unshift('2025-06-20 15:00 · 关闭活动入口')
    const wish = (id, event, owner, title, body, campus, time, status = 'approved', images = []) => ({
      id,
      event,
      owner,
      title,
      body,
      campus,
      time,
      status,
      images,
      identity: people[owner],
      reason: '',
      commentsOpen: true,
    })
    const wishes = [
      wish(
        'weekend',
        'winter',
        'lin',
        '给我的周末出个任务',
        '复习周也想给自己放半天假。想听听大家的点子，最好一个人在校园里就能完成。',
        '五山',
        '2026-12-22T14:30',
      ),
      wish(
        'cafe',
        'winter',
        'yu',
        '和室友的毕业前清单',
        '在大学城的最后一个冬天，想一起留下些特别的回忆。有什么值得做的小事吗？',
        '大学城',
        '2026-12-22T12:10',
      ),
      wish(
        'walk',
        'winter',
        'zhou',
        '想认识校园的另一面',
        '在图书馆和宿舍之间来回了一个学期，想找找平时路过却没停下来的风景。',
        '五山',
        '2026-12-21T18:10',
      ),
      wish(
        'daily',
        'winter',
        'lu',
        '每天做一件小小的好事',
        '从身边的小事开始，让期末的大家都轻松一点。',
        '国际校区',
        '2026-12-19T15:00',
      ),
      wish(
        'drawing',
        'winter',
        'yu',
        '画一张校园明信片',
        '新入手了水彩和画纸，想收集一些取景建议。',
        '五山',
        '2026-12-22T15:45',
        'pending',
      ),
      wish(
        'leaves',
        'autumn',
        'lin',
        '秋天的第一次校园漫步',
        '有没有适合散步、画画的角落？最好离湖边近一点。',
        '五山',
        '2026-10-07T10:00',
      ),
      wish(
        'autumnsong',
        'autumn',
        'zhou',
        '收藏一首属于秋天的歌',
        '从大家的推荐里选一首，在傍晚的操场听。',
        '大学城',
        '2026-10-09T10:00',
      ),
      wish(
        'summerlake',
        'summer',
        'zhou',
        '一起记下夏日的颜色',
        '用随身的画笔记录湖边的颜色。',
        '五山',
        '2025-06-05T10:00',
      ),
    ]
    const task = (id, wish, author, kind, body, time, status = 'approved', feedback = null) => ({
      id,
      wish,
      author,
      kind,
      body,
      time,
      status,
      feedback,
      identity: people[author],
      reason: '',
    })
    const feedback = (id, body, time, status, images) => ({ id, body, time, status, images, reason: '' })
    const tasks = [
      task(
        'run',
        'weekend',
        'zhou',
        '运动',
        '傍晚去东区操场走两圈，听完一张喜欢的专辑。',
        '2026-12-22T15:00',
      ),
      task(
        'record',
        'weekend',
        'yu',
        '记录',
        '在湖边找个喜欢的角度，画下冬天的第一抹晚霞。',
        '2026-12-22T15:12',
      ),
      task(
        'thanks',
        'weekend',
        'lu',
        '善意',
        '给认真复习的同学写张鼓励的小纸条。',
        '2026-12-22T15:30',
        'pending',
      ),
      task(
        'newroad',
        'walk',
        'lin',
        '探索',
        '换一条没走过的小路回宿舍，找一棵开花的树。',
        '2026-12-22T10:20',
      ),
      task(
        'photo',
        'cafe',
        'lin',
        '记录',
        '去第一次合照的地方，用同一个姿势再拍一次。',
        '2026-12-22T12:50',
      ),
      task(
        'tree',
        'leaves',
        'zhou',
        '记录',
        '坐在湖边画一张小画，记下那天的天气。',
        '2026-10-08T17:20',
        'approved',
        feedback('sketch', '在湖边坐了半个小时，把小亭子画进了手帐。', '2026-10-17T18:00', 'approved', [
          photos[3],
        ]),
      ),
      task(
        'flower',
        'leaves',
        'lu',
        '探索',
        '在图书馆旁边找一条安静的小路。',
        '2026-10-08T12:10',
        'approved',
        feedback('visit', '图书馆旁的树荫下果然有条小路，附上沿途的速写。', '2026-12-22T12:00', 'pending', [
          photos[1],
        ]),
      ),
      task(
        'song',
        'autumnsong',
        'lin',
        '记录',
        '在操场慢走，听一首你中学时最常听的歌。',
        '2026-10-11T08:05',
      ),
      task(
        'pond',
        'summerlake',
        'lin',
        '记录',
        '画下湖里的锦鲤和荷叶。',
        '2025-06-07T07:45',
        'approved',
        feedback('fish', '终于画完了！夏天的湖水原来有这么多种绿。', '2025-06-28T16:20', 'approved', [
          photos[2],
        ]),
      ),
    ]
    const comments = [
      {
        id: 'chat1',
        wish: 'leaves',
        task: 'tree',
        author: 'zhou',
        identity: '小周',
        body: '我认出这个亭子了，下次也要带上画本！',
        status: 'approved',
        reason: '',
        time: '2026-10-18T08:12',
      },
      {
        id: 'chat2',
        wish: 'autumnsong',
        task: '',
        author: 'yu',
        identity: '晴川',
        body: '刚好最近也在整理我的秋日歌单。',
        status: 'pending',
        reason: '',
        time: '2026-12-22T15:53',
      },
    ]
    return { now: '2026-12-22T16:00', events, wishes, tasks, comments }
  }
  function read() {
    try {
      const old = JSON.parse(localStorage.getItem(key))
      if (old && Date.now() - old.saved < 2 * 3600000) return old.data
      if (old) localStorage.removeItem(key)
    } catch {}
    return initial()
  }
  const db = read()
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ saved: Date.now(), data: db }))
    } catch {}
  }
  const notify = () => listeners.forEach((fn) => fn())
  window.addEventListener('storage', (e) => {
    if (e.key === key) {
      Object.assign(db, read())
      notify()
    }
  })
  const find = (rows, ref) => rows.find((x) => x.id === ref)
  const eventOf = (w) => find(db.events, w?.event)
  const revealed = (e) => !!e?.locked && db.now >= e.reveal
  function phase(e) {
    if (revealed(e)) return e.enabled ? 'open' : 'closed'
    if (!e.enabled) return e.locked ? 'paused' : 'draft'
    return db.now < e.start ? 'scheduled' : 'collecting'
  }
  function check(ok, msg) {
    if (!ok) throw Error(msg)
  }
  function advance(e, toStart = false) {
    check(e && (e.enabled || e.locked) && db.now < e.reveal, '请选择尚未开盒的活动')
    check(!toStart || phase(e) === 'scheduled', '活动已经开始')
    db.now = toStart ? e.start : e.reveal
    for (const ev of db.events) if (ev.enabled && ev.start <= db.now) ev.locked = true
    save()
    notify()
  }
  function saveEvent(input) {
    const cur = find(db.events, input.id)
    check(!input.id || cur, '活动已变更，请重新读取')
    check(!cur || !input.version || input.version === cur.version, '配置已变更，请重新读取')
    const e = { ...input, id: cur?.id || id(), version: (cur?.version || 0) + 1 }
    for (const k of ['name', 'category', 'tag', 'intro', 'start', 'reveal']) {
      e[k] = String(e[k] || '').trim()
      check(e[k], '请填写完整活动信息')
    }
    check(e.start < e.reveal, '开盒时间须晚于开始时间')
    if (!/^[#＃]/u.test(e.tag)) e.tag = '#' + e.tag
    check(/^[#＃][\p{L}\p{N}_]{1,20}$/u.test(e.tag), '默认标签须为 1–20 个字母、汉字、数字或下划线')
    e.kinds = e.kinds.map((k) => k.trim()).filter(Boolean)
    check(
      e.kinds.length && e.kinds.length === new Set(e.kinds).size,
      '请至少填写一个任务类别，类别不可重复',
    )
    check(
      !cur?.locked ||
        (['category', 'tag', 'start', 'reveal'].every((k) => cur[k] === e[k]) &&
          JSON.stringify(cur.kinds) === JSON.stringify(e.kinds)),
      '开始收集后仅可更新名称、说明和活动开关',
    )
    if (e.enabled && !cur?.locked) {
      check(e.reveal > db.now, '开盒时间已过，请调整时间')
      check(
        !db.events.some(
          (x) =>
            x.id !== e.id &&
            (x.enabled || x.locked) &&
            x.start < e.reveal &&
            e.start < x.reveal &&
            x.reveal > db.now,
        ),
        '收集时段与已开启或暂停的活动重叠',
      )
    }
    e.locked = !!(cur?.locked || (e.enabled && e.start <= db.now))
    const verb = !cur
      ? e.enabled
        ? '新建并开启活动'
        : '保存活动草稿'
      : cur.enabled === e.enabled
        ? '更新活动信息'
        : e.enabled
          ? '开启活动'
          : revealed(e)
            ? '关闭活动入口'
            : '关闭活动，停止新增'
    e.logs = [db.now.replace('T', ' ') + ' · ' + verb, ...(cur?.logs || [])]
    if (cur?.enabled && !e.enabled) {
      db.wishes
        .filter((w) => w.event === e.id && w.status === 'pending')
        .forEach((w) => (w.reconfirm = true))
    }
    if (cur) Object.assign(cur, e)
    else db.events.unshift(e)
    save()
    return cur || e
  }
  // 各端共享业务判断，封存期仅在审核场景呈现原文。
  function review(type, ref, status, reason = '') {
    const t = type === 'feedback' ? db.tasks.find((t) => t.feedback?.id === ref) : null
    const row = t
      ? t.feedback
      : find({ wish: db.wishes, task: db.tasks, comment: db.comments }[type] || [], ref)
    check(
      row &&
        (status === 'removed'
          ? row.status === 'approved'
          : row.status === 'pending' && ['approved', 'rejected'].includes(status)),
      '状态已变更，请重新读取',
    )
    check(status === 'approved' || reason.trim(), '请填写原因')
    const w = type === 'wish' ? row : find(db.wishes, t?.wish || row.wish)
    const e = eventOf(w)
    if (status === 'approved') {
      check(w && e && (type === 'wish' || w.status === 'approved'), '心愿未公开，不能通过')
      if (type === 'wish' && (phase(e) !== 'collecting' || w.reconfirm)) status = 'ready'
      if (t) check(revealed(e) && t.status === 'approved', '关联任务当前不可见')
      if (type === 'comment')
        check(
          revealed(e) && (!row.task || find(db.tasks, row.task)?.status === 'approved'),
          '关联评论已不可见',
        )
    }
    if (type === 'task' && status === 'approved') row.visibleFrom = db.now > e.reveal ? db.now : e.reveal
    row.status = status
    row.reason = reason
    save()
    return row
  }
  function send(type, input, user) {
    const row = { ...input, time: db.now, status: 'pending', reason: '', id: id() }
    check(row.body.trim() && [...row.body].length <= 500, '请填写 1–500 字正文')
    if (row.images)
      check(row.images.length <= 3 && row.images.every((p) => photos.includes(p)), '请选择至多 3 张样图')
    if (type === 'wish') {
      check(phase(find(db.events, row.event)) === 'collecting', '收集已结束，心愿未发布')
      check(row.title.trim() && [...row.title].length <= 40, '请填写 1–40 字标题')
      db.wishes.unshift({ ...row, owner: user, commentsOpen: true })
    } else {
      const w = find(db.wishes, row.wish),
        e = eventOf(w)
      check(w?.status === 'approved', '心愿已不可用')
      if (type === 'task') {
        check(w.owner !== user && phase(e) === 'collecting', '已停止收集，未转换成公开评论')
        check(e.kinds.includes(row.kind), '请选择有效的任务类别')
        db.tasks.push({ ...row, author: user, feedback: null })
      } else {
        const task = find(db.tasks, row.task)
        check(
          revealed(e) && (!row.task || (task?.wish === w.id && task.status === 'approved')),
          '任务尚未公开或已被撤回',
        )
        if (type === 'feedback') {
          check(task && w.owner === user, '仅愿主可以提交反馈')
          check(!['pending', 'approved'].includes(task.feedback?.status), '该任务已有反馈')
          task.feedback = row
        } else {
          check(type === 'comment' && w.commentsOpen !== false, '评论已关闭')
          db.comments.push({ ...row, author: user })
        }
      }
    }
    save()
    return row.id
  }
  window.Box = {
    db,
    id,
    photos,
    people,
    phase,
    revealed,
    save,
    send,
    advance,
    saveEvent,
    review,
    reset() {
      Object.assign(db, initial())
      save()
      notify()
    },
    onChange(fn) {
      listeners.push(fn)
    },
  }
})()
