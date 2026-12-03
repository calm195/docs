const settings = {
  entry: document.querySelector('#entry'),
  account: document.querySelector('#account'),
  login: document.querySelector('#login-outcome'),
  fixture: document.querySelector('#fixture'),
  comments: document.querySelector('#comments-state'),
}
const content = document.querySelector('#wish-content')
const scroller = document.querySelector('#phone-scroll')
const readonlyHost = document.querySelector('#readonly-host')
const overlay = document.querySelector('#mini-overlay')
const dialog = document.querySelector('#mini-dialog')
const toast = document.querySelector('#mini-toast')
const art = '../prototypes-v2/assets/illustrations/'
const icons = '../prototypes-v2/assets/icons/'
const wishTitle = '想找一位晚自习搭子'
const actions = {
  share: '分享心愿',
  apply: '我来应愿',
  report: '举报',
}
const verifiedActions = new Set(['share', 'apply', 'progress', 'report'])
const signedInActions = ['like', 'favorite', 'write-comment']
const sharedEntries = ['friend', 'poster', 'timeline']
const plain = { body: '下周想在五山校区图书馆复习高数，晚饭后到闭馆前。有同样复习计划的同学，可以一起专注学习，休息时互相讲一道题。' }
const samples = {
  full: {
    ...plain,
    topic: '#期末复习',
    photo: 'pond.jpg',
    meta: ['组队', '五山', '报答：一句真诚感谢'],
    likes: 3,
    applications: 2,
    comments: 0,
    views: 18,
  },
  plain,
  zero: { ...plain, comments: 0 },
  invalid: {},
  archived: { ...plain, body: '感谢同学一起完成了复习计划。这条心愿已经实现。' },
}

let state
let toastTimer
const button = (label, action, css = 'mini-link', attributes = '') =>
  `<button type="button" class="${css}" data-action="${action}" ${attributes}>${label}</button>`

function hideNotice() {
  clearTimeout(toastTimer)
  toast.hidden = true
}

function notify(message) {
  hideNotice()
  toast.textContent = message
  toast.hidden = false
  toastTimer = setTimeout(hideNotice, 4300)
}

function resetPreview({ keepContainer = false, keepInteractions = false } = {}) {
  hideNotice()
  state = {
    account: settings.account.value,
    fixture: settings.fixture.value,
    sharedEntry: sharedEntries.includes(settings.entry.value),
    browseOnly: keepContainer ? state.browseOnly : settings.entry.value === 'timeline',
    comments: settings.comments.value,
    pending: '',
    modal: '',
    loginError: false,
    share: false,
    more: false,
    favorite: keepInteractions && state.favorite,
    liked: keepInteractions && state.liked,
    hiddenWish: keepInteractions && state.hiddenWish,
  }
  render()
  scroller.scrollTop = 0
}

function panel(name) {
  state.modal = name
  render(true)
}

function continueAction(action) {
  if (!action || state.fixture === 'invalid' || state.fixture === 'archived') return
  if (state.browseOnly) {
    notify('请先点击微信的「前往小程序」，再登录并继续操作。')
    return
  }
  if (state.modal) return
  state.pending = action
  if (state.account === 'guest') {
    state.loginError = false
    panel('login')
  } else if (state.account === 'unverified' && verifiedActions.has(action)) {
    panel('verification')
  } else {
    state.pending = ''
    if (action === 'share') {
      state.share = !state.share
      render(true, 'share')
    } else if (action === 'apply' && state.account !== 'owner' && state.account !== 'pending') {
      panel('apply')
    } else if (action === 'progress' && state.account === 'pending') {
      panel('progress')
    } else if (action === 'write-comment' && !['closed', 'failure'].includes(state.comments)) {
      panel('write-comment')
    } else if (action === 'report' && state.account !== 'owner') {
      panel('report')
    } else if (action === 'favorite') {
      state.favorite = !state.favorite
      render(true, 'favorite')
    } else if (action === 'like') {
      state.liked = !state.liked
      render(true, 'like')
    }
  }
}

function commentsMarkup() {
  const descriptions = {
    empty: '<p>还没有公开评论，来聊聊吧。</p>',
    closed: '<p>评论已关闭，已公开评论仍可阅读。</p>',
    failure: `<p role="alert">暂时无法读取评论。</p>${button('刷新评论', 'retry-comments')}`,
    withdrawn: '<p>匿名同学</p><p>该评论已撤回</p>',
  }
  const write = ['closed', 'failure'].includes(state.comments) ? '' : button('写评论', 'write-comment')
  return `<section class="mini-card mini-comments" id="mini-comments" tabindex="-1">
    <div class="mini-comment-heading"><h3>聊聊这个心愿</h3>${write}</div>${descriptions[state.comments]}
  </section>`
}

function statisticsMarkup(sample) {
  const likes = sample.likes === undefined ? '' : button(
    `<img src="${icons}${state.liked ? 'thumb-up-active' : 'thumb-up'}.svg" alt="">点赞 ${sample.likes + Number(state.liked)}`,
    'like', 'wish-stat wish-like', `aria-pressed="${state.liked}"`,
  )
  const counts = [
    ['heart', '应愿', sample.applications],
    ['chat', '评论', sample.comments],
    ['eye', '浏览', sample.views],
  ].filter(([, , count]) => count !== undefined)
    .map(([icon, label, count]) => `<span class="wish-stat"><img src="${icons}${icon}.svg" alt="">${label} ${count}</span>`)
  const items = likes + counts.join('')
  return items ? `<div class="wish-statistics" role="group" aria-label="心愿互动统计">${items}</div>` : ''
}

function wishMarkup() {
  const sample = samples[state.fixture]
  const archived = state.fixture === 'archived'
  const owner = state.account === 'owner'
  const pending = state.account === 'pending'
  if (state.fixture === 'invalid' || (archived && (state.sharedEntry || !owner))) {
    return '<div class="mini-card" role="status"><p>该心愿暂不可查看。</p></div>'
  }
  const primary = [
    !archived && button(state.favorite ? '已收藏' : '收藏', 'favorite', 'mini-button', `aria-pressed="${state.favorite}"`),
    !archived && !owner && button(
      pending ? '申请中' : actions.apply, 'apply', 'mini-primary', pending ? 'disabled' : '',
    ),
    !archived && pending && button('查看应愿进度', 'progress', 'mini-button'),
  ].filter(Boolean)
  const secondary = [
    !archived && button(actions.share, 'share', 'mini-link', `aria-expanded="${state.share}"`),
    !archived && button('查看评论', 'comments'),
    !archived && !owner && button('更多操作', 'more', 'mini-link', `aria-expanded="${state.more}"`),
  ].filter(Boolean)
  return `<article class="mini-card wish-card">
    <div class="wish-author-line"><div class="wish-author">
      <img src="${art}profile-koi.png" alt=""><div><strong>匿名同学</strong><small>五山校区</small></div>
    </div><span class="wish-status">${archived ? '已实现' : '已上架'}</span></div>
    <h2>${wishTitle}</h2><p>${sample.body}</p>
    ${sample.topic ? `<span class="wish-topic">${sample.topic}</span>` : ''}
    ${sample.photo ? `<img class="wish-photo" src="${art}${sample.photo}" alt="心愿附图样例，校园水景">` : ''}
    ${sample.meta?.length ? `<div class="wish-meta">${sample.meta.map((item) => `<span>${item}</span>`).join('')}</div>` : ''}
    ${!archived ? '<div class="wish-dates"><span>发布 12 月 3 日 09:30</span><span>截止时间（北京时间）12 月 13 日 22:00</span></div>' : ''}
    ${statisticsMarkup(sample)}
    ${primary.length ? `<div class="wish-primary">${primary.join('')}</div>` : ''}
    ${secondary.length ? `<div class="wish-secondary">${secondary.join('')}</div>` : ''}
    ${state.share ? `<div class="share-options">
      ${button('转发给好友', 'share-friend', 'mini-button')}
      ${button('分享带码卡片', 'share-poster', 'mini-button')}
      <small>分享到朋友圈可使用微信右上角菜单。</small>
    </div>` : ''}
    ${state.more ? `<div class="mini-more">${button('举报', 'report')}${button(state.hiddenWish ? '恢复显示此内容' : '不看此内容', 'hide-wish')}</div>` : ''}
  </article>${archived ? '' : commentsMarkup()}`
}

function dialogMarkup() {
  const title = (value) => `<h2 id="mini-dialog-title">${value}</h2>`
  const cancel = (value) => button(value, 'cancel', 'mini-button')
  switch (state.modal) {
    case 'login':
      return `${title('登录鲤愿池')}<p>登录后可继续当前操作。公开内容可以直接浏览。</p>
        ${state.loginError ? '<p class="mini-error" role="alert">登录未完成，请重试。</p>' : ''}
        ${button('确认登录', 'login', 'mini-primary')}${cancel('暂不登录，继续浏览')}`
    case 'verification':
      return `${title('学生认证')}<p>完成学生认证后，返回这条心愿继续${state.pending === 'apply' ? '应愿' : actions[state.pending]}。</p>
        ${button('模拟认证通过', 'verify', 'mini-primary')}${cancel('返回心愿')}`
    case 'apply':
      return `${title('应愿申请')}<p>${wishTitle}</p><form id="application">
        <label for="application-note">想对许愿人说的话（选填）</label>
        <textarea id="application-note" aria-describedby="note-length"></textarea>
        <small id="note-length">不超过 100 字</small>
        <button type="submit" class="mini-primary">提交应愿申请</button>${cancel('返回心愿')}
      </form>`
    case 'progress':
      return `${title('我的应愿')}<p>${wishTitle} · 申请中</p>${cancel('返回心愿')}`
    case 'write-comment':
      return `${title('写评论')}<form id="wish-comment">
        <label for="comment-body">评论内容</label>
        <textarea id="comment-body" required aria-describedby="comment-length"></textarea>
        <small id="comment-length">不超过 500 字</small>
        <button type="submit" class="mini-primary">发送评论</button>${cancel('返回心愿')}
      </form>`
    case 'report':
      return `${title('举报心愿')}<p>${wishTitle}</p><form id="wish-report">
        <label for="report-reason">举报原因</label>
        <select id="report-reason" required><option value="">请选择</option><option>内容不实（样例）</option><option>其他（样例）</option></select>
        <button type="submit" class="mini-primary">提交举报</button>${cancel('返回心愿')}
      </form>`
    case 'friend':
    case 'poster':
      return `${title(state.modal === 'friend' ? '转发给好友' : '分享带码卡片')}<p>${wishTitle}</p>
        ${button('预览接收方打开的心愿', 'receive', 'mini-primary')}${cancel('返回分享选项')}`
    default:
      return ''
  }
}

function render(moveFocus = false, returnTo = '') {
  const position = scroller.scrollTop
  readonlyHost.hidden = !state.browseOnly
  content.innerHTML = wishMarkup()
  dialog.innerHTML = dialogMarkup()
  overlay.hidden = !state.modal
  scroller.inert = !!state.modal
  scroller.scrollTop = position
  if (!moveFocus) return
  if (state.modal) {
    dialog.focus({ preventScroll: true })
  } else {
    const target = content.querySelector(`[data-action="${returnTo}"]`)
    const focusTarget = target || scroller
    focusTarget.focus({ preventScroll: true })
  }
}

function closeDialog() {
  const action = state.pending || ({ friend: 'share-friend', poster: 'share-poster' })[state.modal] || state.modal
  state.modal = ''
  state.pending = ''
  render(true, action)
}

function completeIdentity(account) {
  const action = state.pending
  state.account = account
  settings.account.value = account
  state.modal = ''
  continueAction(action)
}

settings.entry.addEventListener('change', () => resetPreview({ keepInteractions: true }))
for (const input of [settings.account, settings.fixture]) {
  input.addEventListener('change', () => resetPreview({ keepContainer: true }))
}
settings.comments.addEventListener('change', () => resetPreview({ keepContainer: true, keepInteractions: true }))
document.querySelector('#reset').addEventListener('click', () => {
  for (const input of Object.values(settings)) input.selectedIndex = 0
  resetPreview()
})

document.querySelector('.phone').addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action
  if (verifiedActions.has(action) || signedInActions.includes(action)) {
    continueAction(action)
    return
  }
  switch (action) {
    case 'enter':
      hideNotice()
      state.browseOnly = false
      render(true)
      break
    case 'login':
      if (settings.login.value === 'fail') {
        state.loginError = true
        render(true)
      } else if (settings.login.value === 'invalid') {
        settings.fixture.value = 'invalid'
        settings.account.value = 'verified'
        resetPreview({ keepContainer: true })
        scroller.focus({ preventScroll: true })
      } else completeIdentity(settings.login.value)
      break
    case 'verify': completeIdentity('verified'); break
    case 'cancel': closeDialog(); break
    case 'share-friend': panel('friend'); break
    case 'share-poster': panel('poster'); break
    case 'receive':
      settings.entry.value = state.modal === 'friend' ? 'friend' : 'poster'
      settings.account.value = 'guest'
      resetPreview()
      scroller.focus({ preventScroll: true })
      break
    case 'comments':
      content.querySelector('#mini-comments').scrollIntoView({ block: 'nearest' })
      content.querySelector('#mini-comments').focus({ preventScroll: true })
      break
    case 'retry-comments':
      state.comments = 'empty'
      settings.comments.value = 'empty'
      render(true)
      notify('评论已刷新')
      break
    case 'more':
      state.more = !state.more
      render(true, 'more')
      break
    case 'hide-wish':
      if (state.browseOnly) {
        notify('请先点击微信的「前往小程序」，再继续操作。')
        break
      }
      state.hiddenWish = !state.hiddenWish
      state.more = false
      render(true, 'more')
      notify(state.hiddenWish ? '已标记为不看此内容。' : '已恢复显示此内容。')
      break
  }
})
document.querySelector('.phone').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modal) closeDialog()
})
dialog.addEventListener('submit', (event) => {
  event.preventDefault()
  const form = event.target
  if (form.id === 'wish-report') {
    closeDialog()
    notify('举报已提交')
  } else if (form.id === 'wish-comment') {
    const comment = form.querySelector('#comment-body')
    if (!Array.from(comment.value.trim()).length || Array.from(comment.value).length > 500) {
      comment.setCustomValidity('请填写评论，且不能超过 500 个字')
      comment.reportValidity()
      return
    }
    closeDialog()
    notify('评论已提交审核')
  } else if (form.id === 'application') {
    const note = form.querySelector('#application-note')
    if (Array.from(note.value).length > 100) {
      note.setCustomValidity('申请留言不能超过 100 个字')
      note.reportValidity()
      return
    }
    state.account = 'pending'
    settings.account.value = 'pending'
    state.modal = ''
    render(true, 'progress')
    notify('应愿申请已提交')
  }
})
dialog.addEventListener('input', (event) => event.target.setCustomValidity?.(''))
resetPreview()
