const btn = (act, label, cls = 'link', dis = false) =>
  `<button data-act="${act}" class="${cls}" ${dis ? 'disabled' : ''}>${label}</button>`
const note = (s, bad = false) => `<p class="tip ${bad ? 'warn' : ''}">${s}</p>`
const avatar = (a = 'me') => `<img class="avatar" alt="" src="${face(a)}">`
const invite = (text = '登录后查看本人记录') =>
  `<div class="card center"><img class="koi" src="${asset}illustrations/profile-koi.png" alt=""><h2>${text}</h2>${person.closed() ? '<p class="muted gap">当前账号已退出</p>' : btn('login', '微信登录', 'primary gap')}</div>`
const tiles = (list, active, prefix) =>
  `<div class="segment">${list.map(([n, k]) => btn(prefix + ':' + k, n, active === k ? 'on' : '')).join('')}</div>`
const badge = (v, bad = false) => `<span class="tag ${bad ? 'warm' : ''}">${esc(v)}</span>`
const para = (s) => `<p class="muted gap">${s}</p>`
const confirmBox = (title, txt, action, ok, bad = false) =>
  showSheet(
    title,
    `<p>${txt}</p><div class="row gap">${btn('close', '取消', 'secondary')}${btn(action, ok, bad ? 'destructive' : 'primary')}</div>`,
  )
const person = (() => {
  let p, clock, cleanTimer
  function reset() {
    clearInterval(clock)
    clearTimeout(cleanTimer)
    p = {
      filter: '全部',
      post: 'qr',
      group: -1,
      qr: 'ready',
      event: 'ok',
      blocks: [1, 2, 3],
      notice: true,
      section: 'warnings',
      deadline: 0,
      acked: false,
      target: '',
      appeal: '',
      sent: false,
      appealMode: 'ok',
      uncertain: false,
      public: 'ok',
      care: 'ok',
      outcome: 'success',
      closed: '',
      checked: false,
      unknown: false,
      refused: false,
    }
  }
  reset()
  function clearDraft() {
    p.appeal = ''
    p.target = ''
    p.uncertain = false
    p.checked = p.refused = p.unknown = false
    p.group = -1
    p.chat = false
  }
  function leave() {
    p.checked = false
    p.chat = false
  }
  const titles = {
    settings: 'settings',
    inbox: 'bell',
    fav: 'star',
    guides: 'book',
    answers: 'send',
    capsules: 'clock',
    supplements: 'edit',
    submissions: 'layers',
    identity: 'card',
    history: 'chat',
    match: 'heart',
    blacklist: 'ban',
    safety: 'shield',
    help: 'leaf',
    deletion: 'logout',
    feedback: 'chat',
    posts: 'fish',
    events: 'heart',
  }
  function menu(arr) {
    return `<section class="card menu">${arr.map((id) => btn('go:' + id, `${icon(titles[id])}<span class="grow">${screenTitle(id)}</span>${id === 'inbox' && p.notice && state.role !== 'guest' ? '<b class="dot">2</b>' : ''}${icon('chevron', 16)}`, 'menuitem row')).join('')}</section>`
  }
  function profile() {
    const guest = state.role === 'guest'
    const name = guest ? '遇见你，真好' : '小满同学'
    const verifyLabel = {
      unverified: '完成身份认证',
      pending: '身份认证审核中',
      rejected: '身份认证未通过',
      checking: '身份资格待校验',
    }
    return `<div class="profile-bg">
    <button class="userline row" data-act="${guest ? (p.closed ? 'end-info' : 'login') : 'go:settings'}">
    ${guest ? `<img class="avatar" src="${asset}illustrations/profile-koi.png" alt="">` : avatar()}
    <span><strong>${name}</strong><small>${guest ? (p.closed ? '已退出登录' : '点击微信登录') : verified() ? '已认证 · 五山校区' : '个人资料与隐私'} ${icon('chevron', 13)}</small></span></button>
    <div class="between usertools">${btn('manual', icon('book', 17) + ' 功能使用说明', 'row') + btn('theme', icon(state.dark ? 'moon' : 'sun', 17) + (state.dark ? ' 深色' : ' 浅色'), 'row')}</div>
   </div>
   ${p.closed ? note('注销已受理，已退出登录。其余清理由系统自动完成。') : ''}
   ${verifyLabel[state.role] ? btn('go:verify', `<span class="seal">${icon('shieldcheck', 24)}</span><span class="grow"><b>${verifyLabel[state.role]}</b><small>${{ unverified: '解锁课程信息与更多校园服务', pending: '已提交学生资料，点击查看进度', rejected: '查看原因并修改资料', checking: '点击重新核对当前状态' }[state.role]}</small></span><strong>${{ unverified: '去认证', pending: '查看', rejected: '去修改', checking: '核对' }[state.role]}</strong>`, 'verify-call row') : ''}
   ${['muted', 'banned'].includes(state.role) ? btn('go:safety', roles[state.role] + ' · 查看警告与申诉', 'tip warn') : ''}
   <section class="card wishes"><div class="between"><h2>我的心愿</h2>${btn('wish:全部', '查看全部' + icon('chevron', 14), 'muted small')}</div>
    <div class="wish-grid">${['待审', '配对中', '已实现', '已还愿'].map((t, i) => btn('wish:' + t, icon(['clock', 'chat', 'star', 'gift'][i], 23) + t, 'wish')).join('')}</div></section>
   ${menu(['inbox', 'history', 'identity', 'fav'])}
   ${menu(['answers', 'guides', 'supplements', 'submissions', 'match', 'capsules'])}
   ${menu(['settings', 'feedback', 'blacklist', 'safety', 'help', 'deletion'])}
   ${!guest ? btn('logout', '退出登录', 'secondary gap') : ''}`
  }
  const entries = [
    [
      '五山的秋天',
      '12 月征集',
      [
        ['北湖清晨', '已采纳', '七点钟的湖面还有一层薄雾。', '12-16 08:40', '1208'],
        ['晒太阳的猫', '处理中', '图书馆前的台阶上，橘猫把尾巴藏在了脚下。', '12-14 11:15', '1194'],
      ],
    ],
    [
      '五山的秋天',
      '11 月征集 · 已结束',
      [['落叶书签', '未采纳', '把最后一片落叶夹进书里，带回宿舍。', '11-24 21:02', '0981']],
    ],
    [
      '图书馆里的故事',
      '12 月征集',
      [['最后一盏灯', '待处理', '那一天的自习室只剩我们两个。', '12-10 20:26', '1148']],
    ],
  ]
  function submission() {
    let body = ''
    if (p.post === 'qr') {
      body = `<section class="card center gap"><h2>联系资料负责人</h2>
   ${p.qr === 'ready' ? btn('qr-view', '<img src="demo-qr.svg" width="188" alt="资料投稿二维码样例">', 'qr') + `<p>添加微信时请备注「资料投稿」</p>${para('演示二维码 · 不含真实联系方式')}` : para(p.qr === 'empty' ? '投稿二维码暂未配置' : '二维码加载失败') + (p.qr === 'error' ? btn('qr-retry', '重新加载', 'secondary gap') : '')}</section>`
    } else if (state.role === 'guest') body = invite('登录后查看活动投稿')
    else if (!['ok', 'pending'].includes(p.event))
      body = `<div class="card gap center">${p.event === 'empty' ? '还没有活动投稿' : btn('event-retry', '读取失败，点此重试')}</div>`
    else if (p.group < 0) {
      body =
        (p.event === 'pending'
          ? note('一份投稿尚未确认，暂未计入下方稿件。' + btn('event-verify', '核实上次投稿'), true)
          : '') +
        entries
          .map(([title, tag, rows], i) =>
            btn(
              'event:' + i,
              `<div class="grow"><b>${title}</b><div class="muted small gap">${tag} · ${rows.length} 份稿件</div></div>${badge(rows[0][1])}${icon('chevron', 16)}`,
              'card row full gap',
            ),
          )
          .join('')
    } else {
      const [title, tag, rows] = entries[p.group]
      body =
        `<div class="between gap">${btn('event:-1', '‹ 所有活动')}<span class="small muted">${tag}</span></div><h2 class="gap">${title}</h2>` +
        rows
          .map(([t, status, b, time, num], i) =>
            btn(
              'receipt:' + i,
              `<div class="between"><b>${t}</b>${badge(status)}</div>${para(b)}<p class="small between gap">${time}<span class="link">查看回执 ›</span></p>`,
              'card full gap',
            ),
          )
          .join('')
    }
    return (
      tiles(
        [
          ['资料投稿', 'qr'],
          ['活动投稿', 'events'],
        ],
        p.post,
        'post',
      ) + body
    )
  }
  function readWarning() {
    const remain = () => Math.max(0, Math.ceil((p.deadline - Date.now()) / 1000))
    const title = () => (remain() ? `阅读后确认（${remain()} 秒）` : '已阅读并确认')
    showSheet(
      '阅读警告',
      `<h3>评论中包含不当措辞</h3>${para('请围绕话题表达意见，避免针对个人的指责。相关评论已移除。')}${btn('ack', title(), 'primary gap', remain() > 0)}${btn('appeal:警告', '对此警告申诉', 'secondary gap')}`,
    )
    clearInterval(clock)
    clock = setInterval(() => {
      const el = $('[data-act="ack"]')
      if (!el || !remain()) {
        clearInterval(clock)
        if (!el) return
      }
      el.disabled = remain() > 0
      el.textContent = title()
    }, 250)
  }
  function safety() {
    return (
      tiles(
        [
          ['本人警告', 'warnings'],
          ['本人申诉', 'appeals'],
        ],
        p.section,
        'safety',
      ) +
      (p.section === 'warnings'
        ? `<div class="card gap">${
            p.acked
              ? '暂无待确认警告'
              : `<div class="between">${badge('待确认', true)}<small class="muted">12 月 16 日 18:30</small></div>
   <h2 class="gap">评论中包含不当措辞</h2>${para('相关评论已移除，请查看警告内容。')}
   ${btn('read', p.deadline ? '继续阅读' : '阅读警告', 'primary gap')}${btn('appeal:警告', '对此警告申诉', 'secondary gap')}`
          }</div>`
        : `${
            p.target
              ? `<section class="card gap"><h2>提交申诉</h2>${para(p.target === '警告' ? '针对警告 · 评论中包含不当措辞' : '针对处罚 · 账号功能受限')}
    <textarea class="gap" id="appeal" aria-label="申诉说明" placeholder="请说明需要复核的情况" ${p.uncertain ? 'disabled' : ''}>${esc(p.appeal)}</textarea>
    ${p.uncertain ? note('结果尚未确认，核实会沿用原申诉内容。', true) : ''}
    ${btn('appeal-send', p.uncertain ? '核实本次申诉' : '提交申诉', 'primary gap')}</section>`
              : ''
          }
    <h3 class="gap">申诉记录</h3>
    ${p.sent ? `<div class="card gap"><div class="between"><b>${p.sent}</b>${badge('待复核')}</div>${para('申诉已受理，原处置仍然有效。')}</div>` : ''}
    <div class="card gap"><div class="between"><b>心愿内容警告</b>${badge('已撤销处罚')}</div>${para('复核后确认内容符合要求，警告已撤销。')}<p class="small muted gap">11 月 26 日 15:30</p></div><div class="card gap"><div class="between"><b>攻略评论警告</b>${badge('维持处罚')}</div>${para('复核后维持原处置。')}<p class="small muted gap">10 月 20 日 16:35</p></div>`)
    )
  }
  function help() {
    const available = state.role !== 'guest'
    return `<section class="card help-art"><h2>有人愿意听你说</h2><p class="muted gap">从一份关怀，或一次倾诉开始。</p></section>
  <div class="card"><h2>个人关怀</h2>${available ? (p.care === 'ok' ? btn('care', `${icon('heart')}<div class="grow">给你的关怀卡<div class="muted small">12 月 15 日 · 仅本人可见</div></div>${icon('chevron')}`, 'row full gap') : p.care === 'error' ? btn('care-retry', '关怀卡读取失败，点击重试', 'secondary gap') : para('暂时没有关怀卡')) : p.closed ? para('请登录后查看本人的关怀卡。') : btn('login', '登录查看本人关怀卡', 'secondary gap')}</div>
  <div class="card"><h2>公共援助</h2>${
    p.public === 'ok'
      ? `<p class="small muted gap">核验日期 2026-12-12 · 版本 3 · 示例</p>
   <div class="line"><b>校内咨询预约</b>${para('可查看预约时段及线下咨询地点。')}<p class="muted small gap">来源 · 学校心理中心（演示）</p></div>
   <div class="line"><b>全天候倾听渠道</b>${para('来源与联系方式以已核验目录为准。')}<p class="small muted gap">原型不提供真实联系方式</p></div>`
      : p.public === 'error'
        ? btn('help-retry', '暂时无法加载，点击重试', 'secondary gap')
        : para(p.public === 'none' ? '暂时没有可查看的渠道。' : '公共援助目录尚未配置。')
  }</div>`
  }
  function deletion() {
    if (p.unknown)
      return `<div class="card"><h2>注销结果尚未确认</h2>${para('暂未收到受理结果。请不要重复发起注销，系统正在核对原请求。')}${btn('go:mine', '返回我的', 'secondary gap')}</div>`
    return `<div class="card"><div class="row warn">${icon('logout', 22)}<h2>注销后无法撤销</h2></div>
   ${para('受理后，你会立即退出登录。账号和相关内容将无法继续访问。')}
   <div class="line"><b>系统会自动完成清理</b>${para('普通身份资料、心愿、评论、投稿和双方普通聊天等会被清理，无需再次操作。')}</div>
   <div class="line"><b>哪些资料会保留？</b>${para('必要的涉案证据按规定保留。备份保留 90 天，恢复时会重新执行删除。他人自己的内容按规则去除关联。')}</div></div>
    ${p.refused ? note('账号状态已变化，本次未受理。请重新核对后再操作。', true) : ''}
    <label class="row checkline"><input type="checkbox" data-act="check" ${p.checked ? 'checked' : ''}>我已了解注销的影响</label>
    ${btn('delete', '注销账号', 'destructive', !p.checked)}${btn('back', '暂不注销', 'secondary gap')}`
  }

  function view(r) {
    const guest = state.role === 'guest'
    if (r === 'mine') return profile()
    if (r === 'submissions') return submission()
    if (r === 'help') return help()
    if (r === 'home')
      return (
        `<div class="card help-art"><h2>鲤愿池</h2>${para('校园里的每一份善意')}</div>` +
        menu(['events', 'inbox', 'history'])
      )
    if (r === 'whispers' || r === 'pond')
      return (
        `<section class="card"><h2>${screenTitle(r)}</h2>${btn('cm-source:' + (r === 'pond' ? 'wish' : 'whisper'), '查看帖子与评论', 'primary gap')}</section>` +
        menu(r === 'pond' ? ['answers'] : ['posts', 'capsules', 'help'])
      )
    if (guest) return invite()
    if (r === 'safety') return safety()
    if (r === 'deletion') return deletion()
    if (r === 'blacklist')
      return `<section class="card">${p.blocks.map((i) => `<div class="between line"><span>已屏蔽用户 ${i}</span>${btn('unblock:' + i, '解除屏蔽')}</div>`).join('') || '暂无屏蔽记录'}</section>`
    if (r === 'verify')
      return `<div class="card center"><div class="medal">${icon('shieldcheck', 42)}</div>
   <h2>${roles[state.role]}</h2>${para({ unverified: '提交学生资料后可使用学习平台。', pending: '学生资料已提交，无需重复申请。', rejected: '学生卡照片有反光，请重新拍摄清晰的照片。', checking: '暂时无法核对身份，请重试。' }[state.role] || '当前已完成学生认证。')}
   ${['unverified', 'rejected'].includes(state.role) ? btn('apply', state.role === 'rejected' ? '修改并重新提交' : '开始认证', 'primary gap') : state.role === 'checking' ? btn('retry-role', '重新核对', 'secondary gap') : btn('back', '返回', 'secondary gap')}</div>`
    if (r === 'settings')
      return (
        `<div class="card row">${avatar()}<div><b>小满同学</b><div class="muted small">${roles[state.role]}</div></div></div>` +
        menu(['identity', 'blacklist', 'deletion'])
      )
    if (r === 'inbox')
      return (
        tiles(
          [
            ['通知', 'notices'],
            ['聊天', 'chats'],
          ],
          p.chat ? 'chats' : 'notices',
          'inbox',
        ) +
        `<div class="card gap">${p.chat ? btn('chat-open', '小叶 · 约好明天在图书馆见面 ›') : btn('appeal:账号处置', '查看账号处置 ›', 'link full') + btn('care', '你的关怀卡已送达 ›', 'link full line')}</div>`
      )
    if (r === 'wishes')
      return `<div class="card"><h2>${p.filter} · 我的心愿</h2>${para('一起去北湖晨跑')}${btn('cm-source:wish', '查看心愿与评论', 'secondary gap')}</div>`
    const brief = {
      guides: ['草稿与发布', '第一次去图书馆，如何找书？'],
      answers: ['我的应愿', '一起去北湖晨跑 · 配对中'],
      match: ['包分配资料', '资料已填写'],
      feedback: ['我的反馈', '暂时没有反馈记录'],
      fav: ['已收藏的内容', '第一次去图书馆，如何找书？'],
      capsules: ['寄给未来的自己', '还没有时光胶囊'],
      posts: ['我的悄悄话', '今天在图书馆遇到了好心人。'],
      events: ['包分配活动', '冬日活动 · 已报名'],
    }[r]
    return `<div class="card"><h2>${brief[0]}</h2>${para(brief[1])}${['guides', 'fav', 'posts'].includes(r) ? btn('cm-source:' + (r === 'posts' ? 'whisper' : 'guide'), '查看原文', 'secondary gap') : ''}${btn('back', '返回', 'secondary gap')}</div>`
  }
  function settings(r) {
    if (p.closed)
      return `<div class="mini-progress"><b>清理任务 · 模拟后台</b><p>会话已撤销</p><p>${p.closed === 'done' ? '普通数据与外部文件已核验' : p.closed === 'hold' ? '外部文件待重试' : '正在清理普通数据与文件'}</p>
    ${p.closed === 'hold' ? btn('resume-clean', '模拟存储恢复') : p.closed === 'done' ? badge('清理完成') : badge('处理中')}${btn('reset', '恢复演示账号', 'link full gap')}</div>`
    if (r === 'deletion')
      return p.unknown
        ? `<p>模拟原请求返回</p>${btn('accepted', '确认已受理')} ${btn('refused', '确认未受理')}`
        : selectControl(
            '注销结果',
            'outcome',
            {
              success: '正常受理',
              hold: '外部文件清理中断',
              timeout: '受理回包超时',
              refused: '资格发生变化',
            },
            p.outcome,
          )
    if (r === 'help')
      return (
        selectControl(
          '公共援助',
          'public',
          { ok: '正常', empty: '尚未配置', none: '空目录', error: '读取失败' },
          p.public,
        ) +
        selectControl(
          '本人关怀',
          'care-mode',
          { ok: '有卡片', empty: '暂无卡片', error: '读取失败' },
          p.care,
        )
      )
    if (r === 'safety')
      return (
        selectControl('申诉结果', 'appeal-mode', { ok: '正常受理', unknown: '结果未知' }, p.appealMode) +
        btn('fast', '模拟已阅读满 30 秒')
      )
    if (r === 'submissions')
      return p.post === 'qr'
        ? selectControl('二维码', 'qr-mode', { ready: '可用', empty: '未配置', error: '加载失败' }, p.qr)
        : selectControl(
            '活动记录',
            'event-mode',
            { ok: '正常', pending: '有待核实投稿', empty: '无投稿', error: '读取失败' },
            p.event,
          )
    return ''
  }
  function clean(delay) {
    clearTimeout(cleanTimer)
    cleanTimer = setTimeout(() => {
      p.closed = 'done'
      sidebar()
    }, delay)
  }
  function action(cmd, el) {
    const [a, id] = cmd.split(':')
    switch (a) {
      case 'manual':
        return showSheet(
          '功能使用说明',
          para('去「资料」查看课程信息、分享短评。在「我的」中可以找回自己的评论、稿件与补充记录。') +
            btn('close', '知道了', 'primary gap'),
        )
      case 'wish':
        p.filter = id
        return go('wishes')
      case 'logout':
        return confirmBox('退出登录', '退出后可再次登录，账号内容仍会保留。', 'signout', '退出登录')
      case 'signout':
        state.stack = []
        clearDraft()
        chatDemo.clearDraft()
        state.role = 'guest'
        return go('mine', true)
      case 'inbox':
        p.chat = id === 'chats'
        p.notice = false
        break
      case 'chat-open':
        return showSheet('匿名聊天', para('约好明天在图书馆见面。') + btn('close', '返回', 'secondary gap'))
      case 'apply':
        return showSheet(
          '身份认证',
          note('演示使用虚拟学生资料，无需上传证件。') +
            para('小满同学 · 五山校区') +
            btn('apply-confirm', '模拟提交资料', 'primary gap'),
        )
      case 'apply-confirm':
        state.role = 'pending'
        closeSheet()
        toast('认证申请已提交')
        break
      case 'retry-role':
        state.role = 'unverified'
        break
      case 'unblock':
        return confirmBox('解除屏蔽？', '解除后不会恢复原有申请和消息。', 'remove:' + id, '解除屏蔽')
      case 'remove':
        p.blocks = p.blocks.filter((i) => i !== Number(id))
        closeSheet()
        toast('已解除屏蔽')
        break
      case 'post':
        p.post = id
        p.group = -1
        break
      case 'qr-entry':
        p.post = 'qr'
        return go('submissions')
      case 'qr-view':
        return showSheet(
          '资料投稿',
          '<div class="center"><img width="90%" src="demo-qr.svg" alt="示例二维码"><p class="small muted">仅含演示文字，不会添加联系人</p></div>',
        )
      case 'qr-retry':
        p.qr = 'ready'
        break
      case 'qr-mode':
        p.qr = el.value
        break
      case 'event-mode':
        p.event = el.value
        p.group = -1
        break
      case 'event-verify':
        p.event = 'ok'
        toast('上次投稿未受理，现有稿件不变')
        break
      case 'event-retry':
        p.event = 'ok'
        break
      case 'event':
        p.group = Number(id)
        break
      case 'receipt': {
        const [t, status, b, time, num] = entries[p.group][2][id]
        return showSheet(
          '投稿回执',
          `<div class="muted small">${entries[p.group][0]} · ${entries[p.group][1]}</div><div class="between gap"><h2>${t}</h2>${badge(status)}</div><p class="gap">${b}</p>${para('受理时间 2026-' + time)}${para('回执号 LYC-2026-' + num)}`,
        )
      }
      case 'public':
        p.public = el.value
        break
      case 'help-retry':
        p.public = 'ok'
        break
      case 'care-retry':
        p.care = 'ok'
        break
      case 'care-mode':
        p.care = el.value
        break
      case 'care':
        return showSheet(
          '个人关怀',
          p.care === 'ok' && state.role !== 'guest'
            ? `<h3>给你的关怀卡</h3>${para('有些事不必一个人扛。你可以从愿意说的那一小部分开始。')}${para('随卡保存 · 12 月 15 日')}<div class="line">校内咨询预约 · 历史资料样例</div>${btn('go:help', '查看当前公共援助', 'secondary gap')}`
            : '当前无法查看这张关怀卡。',
        )
      case 'safety':
        p.section = id
        break
      case 'read':
        if (!p.deadline) p.deadline = Date.now() + 30000
        return readWarning()
      case 'fast':
        p.deadline = Date.now() - 10
        if (state.role !== 'guest' && !p.acked) readWarning()
        panelClose()
        return
      case 'ack':
        if (Date.now() < p.deadline) return
        p.acked = true
        closeSheet()
        toast('已确认阅读')
        break
      case 'appeal':
        closeSheet()
        p.section = 'appeals'
        if (!p.uncertain) {
          if (p.target !== id) p.appeal = ''
          p.target = id
        }
        go('safety')
        if (p.target !== id) toast('请先核实上一次申诉')
        return
      case 'appeal-mode':
        p.appealMode = el.value
        break
      case 'appeal-send':
        if (!p.uncertain) p.appeal = $('#appeal').value.trim()
        if (!p.appeal) return toast('请填写申诉说明')
        if (p.uncertain) return action('appeal-ok')
        return confirmBox(
          '提交申诉？',
          '申诉将交由平台复核，受理后原处置仍有效。',
          'appeal-confirm',
          '确认提交',
        )
      case 'appeal-confirm':
        closeSheet()
        if (p.appealMode === 'unknown') {
          p.uncertain = true
          break
        }
        return action('appeal-ok')
      case 'appeal-ok':
        p.uncertain = false
        p.sent = p.target
        p.appeal = p.target = ''
        toast('申诉已受理')
        break
      case 'outcome':
        p.outcome = el.value
        break
      case 'check':
        p.checked = el.checked
        $('.destructive').disabled = !p.checked
        return
      case 'delete':
        if (p.checked)
          return confirmBox(
            '确认注销账号？',
            '受理后立即退出登录，账号无法恢复。系统会自动完成其余清理。',
            'final',
            '确认注销',
            true,
          )
        return
      case 'final':
        closeSheet()
        if (!p.checked) return
        p.checked = false
        if (p.outcome === 'refused') return action('refused')
        if (p.outcome === 'timeout') {
          p.unknown = true
          return render(0)
        }
        return action('accepted')
      case 'refused':
        p.unknown = false
        p.refused = true
        p.checked = false
        return render(0)
      case 'accepted':
        p.closed = p.outcome === 'hold' ? 'hold' : 'busy'
        if (p.closed === 'busy') clean(4000)
        chatDemo.reset()
        learning.reset()
        panelClose()
        return action('signout')
      case 'resume-clean':
        p.closed = 'busy'
        clean(1200)
        break
      case 'end-info':
        return toast('已注销的账号无法登录')
    }
    render()
  }
  return { view, action, settings, reset, clearDraft, leave, closed: () => !!p.closed }
})()
