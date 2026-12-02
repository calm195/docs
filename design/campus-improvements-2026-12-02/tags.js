(() => {
  'use strict'
  const sources = {
    wish: { list: '心愿广场', detail: '心愿详情', name: '心愿' },
    whisper: { list: '悄悄话', detail: '悄悄话详情', name: '悄悄话' },
    story: { list: '还愿故事', detail: '故事详情', name: '还愿故事' },
  }
  const posts = [
    { kind: 'wish', id: 12, time: '12-02 16:18', title: '#考研 想找一位晨读搭子', body: '七点半在图书馆东门见，一起准备 #考研 。', author: '小竹' },
    { kind: 'wish', id: 8, time: '12-02 14:21', title: '想借一套历年真题', body: '在整理书单，有没有同学愿意交换 #考研资料 ？', author: '青柚' },
    { kind: 'wish', id: 5, time: '12-02 12:12', title: '找个安静的座位', body: '考研倒计时了，想找张靠窗的桌子。', author: '风铃' },
    { kind: 'whisper', id: 12, time: '12-02 16:18', title: '早起的动力', body: '#考研 路上，有人同行就没那么累。', author: '小岛' },
    { kind: 'whisper', id: 4, time: '12-02 09:30', title: '骑车穿过银杏大道', body: '第一片金色的叶子，是今天的 #校园散步 。', author: '晚风' },
    { kind: 'story', id: 6, time: '12-02 14:35', title: '想找到研友一起复习', body: '上个月发了心愿，现在我们每天一起背单词。＃考研', author: '阿稻' },
  ]
  const sample = { kind: 'whisper', id: 99, time: '12-02 17:20', author: '我', title: '', body: '', published: false }
  const titleInput = document.querySelector('#draft-title')
  const bodyInput = document.querySelector('#draft-body')
  const publishButton = document.querySelector('#toggle-public')
  const head = document.querySelector('#screen-head')
  const list = document.querySelector('#screen-body')
  const pageSize = 2
  let route = { page: 'feed', kind: 'wish', depth: 0, shown: pageSize, offset: 0 }
  history.replaceState(route, '')
  history.scrollRestoration = 'manual'

  const escape = (text) => String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
  const fold = (name) => name.normalize('NFKC').replace(/[A-Z]/g, char => char.toLowerCase())
  function marked(text, keys) {
    // 保留原拼写及全文，只将符合长度规则的完整词设为入口。
    let result = '', end = 0
    for (const match of text.matchAll(/[#＃]([\p{L}\p{N}_]+)/gu)) {
      result += escape(text.slice(end, match.index))
      const key = fold(match[1])
      if (Array.from(match[1]).length > 20) {
        result += escape(match[0])
      } else {
        keys?.add(key)
        result += '<button type="button" class="tag-link" data-tag="' + escape(key) + '">' + escape(match[0]) + '</button>'
      }
      end = match.index + match[0].length
    }
    return result + escape(text.slice(end))
  }
  function tags(post) {
    const result = new Set()
    marked(post.title, result)
    marked(post.body, result)
    return result
  }
  function card(post, detail) {
    const source = sources[post.kind]
    const action = detail ? '' : '<button class="tag-text" type="button" data-open="' + post.kind + '" data-id="' + post.id + '">查看' + source.detail + ' →</button>'
    return '<article class="tag-entry" data-item="' + post.kind + '-' + post.id + '"><div class="tag-byline">' +
      source.name + ' · ' + escape(post.author) + ' · ' + post.time + '</div><h3>' + marked(post.title) +
      '</h3><p>' + marked(post.body) + '</p>' + action + '</article>'
  }
  function compareDescending(a, b) {
    return a === b ? 0 : a < b ? 1 : -1
  }
  function available() {
    return (sample.published ? posts.concat(sample) : posts.slice()).sort((a, b) =>
      compareDescending(a.time, b.time) || compareDescending(a.kind, b.kind) || b.id - a.id)
  }
  function show(restore = false) {
    const all = available()
    const back = route.depth ? '<button class="tag-text" type="button" data-back>‹ 返回</button>' : ''
    let title, body
    if (route.page === 'detail') {
      const item = all.find(post => post.kind === route.kind && post.id === route.id)
      title = sources[route.kind].detail
      body = item ? card(item, true) : '<p>这条内容已无法查看。</p>'
    } else {
      let items
      if (route.page === 'topic') {
        title = '#' + route.tag
        items = all.filter(post => tags(post).has(route.tag))
        body = '<p class="tag-help">来自心愿、悄悄话和还愿故事 · 最新公开</p>'
      } else {
        title = sources[route.kind].list
        items = all.filter(post => post.kind === route.kind)
        body = '<nav aria-label="切换广场" class="tag-controls tag-space">' + Object.entries(sources).map(([kind, source]) =>
          '<button type="button" data-feed="' + kind + '"' + (kind === route.kind ? ' disabled aria-current="page"' : '') + '>' + source.list + '</button>').join('') + '</nav>'
      }
      body += items.slice(0, route.shown).map(item => card(item, false)).join('')
      if (!items.length) body += '<p>这个标签还没有公开内容。</p>'
      if (items.length > route.shown) body += '<button type="button" class="tag-text tag-space" data-next>加载更多</button>'
      if (items.length && items.length <= route.shown) body += '<p class="tag-help">已显示全部内容</p>'
    }
    head.innerHTML = back + '<h2 tabindex="-1">' + escape(title) + '</h2>'
    list.innerHTML = body
    if (restore) {
      head.querySelector('h2').focus({ preventScroll: true })
      window.scrollTo(0, route.offset)
    }
  }
  function open(next) {
    history.replaceState({ ...route, offset: window.scrollY }, '')
    route = { ...next, depth: route.depth + 1, shown: pageSize, offset: 0 }
    history.pushState(route, '')
    show(true)
  }
  window.addEventListener('popstate', event => {
    if (event.state?.page) {
      route = event.state
      show(true)
    }
  })
  document.querySelector('.tag-screen').addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const { tag, open: kind, feed, id } = button.dataset
    if (tag) {
      if (route.page !== 'topic' || route.tag !== tag) open({ page: 'topic', tag })
    } else if (kind) {
      open({ page: 'detail', kind, id: Number(id) })
    } else if (feed) {
      open({ page: 'feed', kind: feed })
    } else if (button.hasAttribute('data-back')) {
      history.back()
    } else if (button.hasAttribute('data-next')) {
      const previous = list.querySelectorAll('article').length
      route = { ...route, shown: route.shown + pageSize }
      history.replaceState(route, '')
      show()
      const firstNew = list.querySelectorAll('article')[previous]
      if (firstNew) {
        firstNew.tabIndex = -1
        firstNew.focus({ preventScroll: true })
        firstNew.scrollIntoView({ block: 'nearest' })
      }
    }
  })
  document.querySelector('#open-empty').addEventListener('click', () => {
    open({ page: 'topic', tag: '安静角落' })
  })
  function updateDraft() {
    const current = { title: titleInput.value, body: bodyInput.value }
    const names = [...tags(current)].map(key => '#' + key)
    const titleLength = Array.from(current.title).length
    const bodyLength = Array.from(current.body).length
    const valid = current.title.trim() && titleLength <= 40 && current.body.trim() && bodyLength <= 500
    document.querySelector('#preview').textContent = '标签预览 · ' + (names.join('、') || '无')
    document.querySelector('#draft-status').textContent = !valid ? '请输入 1–40 字标题和 1–500 字正文。' :
      (sample.published ? '已公开，可以从相同标签找到这条悄悄话。' : '仅本人可见，公开后进入标签页。')
    publishButton.textContent = sample.published ? '模拟撤回' : '模拟审核通过并公开'
    publishButton.disabled = !valid
    titleInput.readOnly = bodyInput.readOnly = sample.published
  }
  publishButton.addEventListener('click', () => {
    sample.title = titleInput.value
    sample.body = bodyInput.value
    sample.published = !sample.published
    updateDraft()
    show()
  })
  titleInput.addEventListener('input', updateDraft)
  bodyInput.addEventListener('input', updateDraft)
  updateDraft()
  show()
})()
