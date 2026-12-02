(() => {
  'use strict'

  const phones = ['before', 'after'].map(side => ({
    side,
    root: document.getElementById(side + '-screen'),
  }))
  const squares = {
    whisper: { name: '悄悄话广场', source: '悄悄话', compose: '写心事', author: '小鲤鱼' },
    wish: { name: '心愿池', source: '心愿', compose: '写心愿', author: '许愿的同学' },
    story: { name: '还愿墙', source: '还愿故事', compose: '写还愿故事', author: '还愿的同学' },
  }
  const originals = [
    ['whisper', '一起去图书馆自习', '这周想和同学一起去图书馆自习，有人想一起吗？ #校园联调 #测试', '20:22'],
    ['whisper', '雨停之后，绕操场一圈', '从西门出发，慢慢跑就好。 #校园夜跑', '20:15'],
    ['wish', '【联调样例】相约图书馆', '【联调样例】想找一位周末一起自习的同学。#校园联调', '20:01', '联调样例·自习同学'],
    ['wish', '想学会拍一张夜景', '想和喜欢摄影的同学去操场试试长曝光。 #校园夜跑', '08:48'],
    ['story', '【联调样例】一起完成复习计划', '【联调样例】我们在图书馆完成了第一周的复习计划。#校园联调', '20:05', '联调样例·自习同学'],
    ['story', '第一次跑完三公里', '在同学的陪伴下完成了第一次夜跑，沿路的树影很漂亮。 #校园夜跑', '08:15'],
    ['whisper', '【联调样例】自习后的晚风', '【联调样例】翻过最后一页，和晚风一起回宿舍。#校园联调', '20:06'],
  ]
  const initialSample = new URLSearchParams(window.location.search).get('sample')
  const state = {
    sample: ['normal', 'long', 'many', 'none'].includes(initialSample) ? initialSample : 'normal',
    square: 'whisper', history: [], drafts: new Map(),
  }
  const screen = (scene, other = {}) => ({
    scene,
    expanded: new Set(),
    scroll: { before: 0, after: 0 },
    focus: {},
    ...other,
  })
  state.page = screen('feed')
  const label = name => '#' + name
  const keyOf = name => name.normalize('NFKC').replace(/[A-Z]/g, c => c.toLowerCase())
  function tokens(text) {
    const result = []
    for (const match of text.matchAll(/[#＃]([\p{L}\p{N}_]+)/gu)) {
      if (Array.from(match[1]).length <= 20)
        result.push({ raw: match[0], key: keyOf(match[1]), start: match.index, end: match.index + match[0].length })
    }
    return result
  }
  function topics(...fields) {
    const unique = new Map()
    for (const field of fields)
      for (const tag of tokens(field))
        if (!unique.has(tag.key)) unique.set(tag.key, tag)
    return [...unique.values()]
  }
  function summary(text) {
    let end = text.trimEnd().length
    let cut = end
    for (const tag of tokens(text).reverse()) {
      if (tag.end !== end) break
      end = text.slice(0, tag.start).trimEnd().length
      if (tag.start === 0 || /[\s。！？；，、：.!?;,:]/u.test(text[tag.start - 1])) cut = end
    }
    return text.slice(0, cut)
  }
  function posts() {
    return originals.filter((_, i) => i < 6 || state.sample === 'normal').map(([kind, title, body, time, author], index) => {
      if (index % 2 === 0) {
        if (state.sample === 'long') {
          body = summary(body) +
            ' 我通常会先在靠窗的位置坐一会儿，把今天要做的几件小事写在纸上。临近傍晚，楼下的步道会变得安静，适合收拾笔记，再慢慢往回走。也欢迎愿意分享学习方法的同学来交换想法。 #校园联调'
        } else if (state.sample === 'many') {
          title += ' #AI'
          body = '想和大家聊聊 ＃ＡＩ 在学习里的用途，有空可以一起试试。 #校园联调 #自习搭子 #阅读'
        } else if (state.sample === 'none') {
          body = summary(body)
        }
      }
      return { id: kind + '-' + index, kind, title, body, time, author: author || squares[kind].author }
    })
  }
  const firstPost = () => posts().find(p => p.kind === state.square)
  const currentPost = id => posts().find(p => p.id === id) || firstPost()
  const newestFirst = (a, b) => b.time.localeCompare(a.time) || a.id.localeCompare(b.id)

  function el(tag, cls, text) {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text !== undefined) node.textContent = text
    return node
  }
  function button(cls, text, focusKey, click, accessibleName) {
    const b = el('button', cls, text)
    b.type = 'button'
    if (focusKey) b.dataset.focus = focusKey
    if (accessibleName) b.setAttribute('aria-label', accessibleName)
    b.addEventListener('click', event => {
      event.stopPropagation()
      click(event)
    })
    return b
  }
  function remember(page, anchor, originSide) {
    const opening = phones.find(phone => phone.side === originSide)?.root
    const trigger = opening && [...opening.querySelectorAll('[data-focus]')].find(n => n.dataset.focus === anchor)
    for (const { side, root } of phones) {
      if (root.clientHeight) page.scroll[side] = root.scrollTop
      if (anchor) {
        let equivalent = null
        if (trigger?.dataset.tag && side !== originSide) {
          const card = trigger.closest('[data-id]')?.dataset.id
          equivalent = [...root.querySelectorAll('[data-tag]')].find(n =>
            n.dataset.tag === trigger.dataset.tag && n.closest('[data-id]')?.dataset.id === card)
        }
        page.focus[side] = equivalent?.dataset.focus || anchor
      }
    }
  }
  function render() {
    const active = state.page
    for (const { side, root } of phones) {
      root.replaceChildren(view(side, active))
      root.scrollTop = active.scroll[side]
    }
    for (const button of document.querySelectorAll('#scenes [data-scene]'))
      button.setAttribute('aria-pressed', String(button.dataset.scene === active.scene))
    for (const button of document.querySelectorAll('#samples [data-sample]'))
      button.setAttribute('aria-pressed', String(button.dataset.sample === state.sample))
  }
  function focus(side, key) {
    if (!side) return
    const root = phones.find(p => p.side === side).root
    const target = [...root.querySelectorAll('[data-focus]')].find(node => node.dataset.focus === key)
      || root.querySelector('[data-heading]')
    target?.focus({ preventScroll: true })
  }
  function go(next, side, origin) {
    remember(state.page, origin, side)
    state.history.push(state.page)
    state.page = next
    render()
    focus(side)
  }
  function back(side) {
    if (!state.history.length) return
    state.page = state.history.pop()
    render()
    focus(side, state.page.focus[side])
  }
  function goTag(tag, side, anchor) {
    if (state.page.scene === 'topic' && state.page.tag === tag.key) return
    go(screen('topic', { tag: tag.key }), side, anchor)
  }
  function marked(text, side, prefix) {
    const fragment = document.createDocumentFragment()
    let from = 0
    for (const [i, tag] of tokens(text).entries()) {
      fragment.append(text.slice(from, tag.start))
      const key = prefix + '-inline-' + i
      const link = button('inline-tag', tag.raw, key, () => goTag(tag, side, key), '查看话题 ' + tag.raw)
      link.dataset.tag = tag.key
      fragment.append(link)
      from = tag.end
    }
    fragment.append(text.slice(from))
    return fragment
  }
  function heading(cls, text) {
    const h = el('h2', cls, text)
    h.setAttribute('tabindex', '-1')
    h.dataset.heading = ''
    return h
  }
  function bar(side, title, action) {
    const nav = el('header', 'app-nav')
    if (state.history.length) nav.append(button('back', '‹', 'back', () => back(side), '返回上一页'))
    nav.append(el('span', 'app-nav-title', title))
    if (action) nav.append(action)
    return nav
  }
  function source(kind) {
    const span = el('span', 'source-label', squares[kind].source)
    span.dataset.kind = kind
    return span
  }
  function chips(post, side, page) {
    const tags = topics(post.title, post.body)
    if (!tags.length) return null
    const row = el('div', 'tag-row')
    row.setAttribute('aria-label', '此帖话题')
    const expanded = page.expanded.has(post.id)
    for (const tag of expanded ? tags : tags.slice(0, 2)) {
      const key = post.id + '-chip-' + tag.key
      const chip = button('tag-chip', tag.raw, key, () => goTag(tag, side, key), '查看话题 ' + tag.raw)
      chip.dataset.tag = tag.key
      row.append(chip)
    }
    if (tags.length > 2) {
      const key = post.id + '-more'
      const toggle = button('tag-more', expanded ? '收起' : '+' + (tags.length - 2), key, () => {
        remember(page)
        if (expanded) page.expanded.delete(post.id)
        else page.expanded.add(post.id)
        render()
        focus(side, key)
      }, expanded ? '收起更多话题' : '展开另外 ' + (tags.length - 2) + ' 个话题')
      toggle.setAttribute('aria-expanded', String(expanded))
      row.append(toggle)
    }
    return row
  }
  function card(post, side, inTopic = false) {
    const article = el('article', 'feed-card')
    article.dataset.id = post.id
    article.dataset.kind = post.kind
    const anchor = post.id + '-open'
    const open = () => go(screen('detail', { id: post.id }), side, anchor)
    article.addEventListener('click', open)
    const by = el('div', 'card-byline')
    if (inTopic) by.append(source(post.kind))
    else {
      const avatar = el('span', 'avatar', post.author.slice(0, 1))
      avatar.dataset.kind = post.kind
      avatar.setAttribute('aria-hidden', 'true')
      by.append(avatar)
    }
    by.append(el('span', 'byline-name', post.author), el('time', 'card-time', post.time))
    const title = el('h3', 'card-title')
    // 标题主按钮和内联话题互为兄弟，保留独立点击与键盘进入详情的路径。
    if (side === 'before' && !inTopic && tokens(post.title).length) {
      const first = tokens(post.title)[0]
      const prefix = post.title.slice(0, first.start)
      title.append(button('card-open', prefix.trim() ? prefix : '查看详情', anchor, open, '查看详情：' + post.title))
      title.append(marked(post.title.slice(first.start), side, post.id + '-title'))
    } else title.append(button('card-open', post.title, anchor, open, '查看详情：' + post.title))
    article.append(by, title)
    const body = el('p', 'card-body clamp')
    const shown = inTopic ? Array.from(post.body).slice(0, 120).join('')
      : side === 'after' ? summary(post.body) : post.body
    if (side === 'before' && !inTopic) body.append(marked(shown, side, post.id + '-body'))
    else body.textContent = shown
    if (shown) article.append(body)
    if (side === 'after' && !inTopic) {
      const row = chips(post, side, state.page)
      if (row) article.append(row)
    }
    return article
  }
  function feed(side, page) {
    const fragment = document.createDocumentFragment()
    const create = () => go(screen('editor'), side, 'compose')
    fragment.append(bar(side, '鲤愿池', button('compose-action', '＋ ' + squares[state.square].compose, 'compose', create)))
    const section = el('section', 'app-section')
    section.append(heading('app-title', squares[state.square].name))
    const tabs = el('div', 'square-tabs')
    for (const [kind, info] of Object.entries(squares)) {
      const b = button('', info.name, 'square-' + kind, () => {
        state.square = kind
        page.expanded.clear()
        page.scroll = { before: 0, after: 0 }
        render()
        focus(side, 'square-' + kind)
      })
      b.setAttribute('aria-pressed', String(kind === state.square))
      tabs.append(b)
    }
    section.append(tabs)
    for (const post of posts().filter(p => p.kind === state.square).sort(newestFirst)) section.append(card(post, side))
    fragment.append(section)
    return fragment
  }
  function topic(side, page) {
    const fragment = document.createDocumentFragment()
    const name = label(page.tag)
    fragment.append(bar(side, side === 'before' ? name : '话题'))
    const section = el('section', 'app-section')
    const hero = el('div', 'topic-hero')
    const list = posts().filter(p => topics(p.title, p.body).some(t => t.key === page.tag))
      .sort(newestFirst)
    hero.append(heading('app-title', name))
    section.append(hero)
    if (list.length) {
      section.append(el('div', 'section-caption', '按发布时间排序'))
      const rows = el('div', 'topic-results')
      for (const p of list) rows.append(card(p, side, true))
      section.append(rows)
    } else section.append(el('p', 'empty-state', '这个标签还没有公开内容'))
    fragment.append(section)
    return fragment
  }
  function detail(side, page) {
    const p = currentPost(page.id)
    const fragment = document.createDocumentFragment()
    fragment.append(bar(side, squares[p.kind].source + '详情'))
    const article = el('article', 'app-section')
    const h = heading('app-title', '')
    h.append(marked(p.title, side, p.id + '-detail-title'))
    const by = el('div', 'card-byline')
    by.append(source(p.kind), el('span', 'byline-name', p.author), el('time', 'card-time', p.time))
    const body = el('p', 'detail-body')
    body.append(marked(p.body, side, p.id + '-detail-body'))
    article.append(h, by, body)
    fragment.append(article)
    return fragment
  }
  const draftKey = () => state.sample + '-' + state.square
  function draft() {
    if (!state.drafts.has(draftKey())) {
      const p = firstPost()
      state.drafts.set(draftKey(), { title: p.title, body: p.body, saved: false })
    }
    return state.drafts.get(draftKey())
  }
  function preview(root, item) {
    const slot = root.querySelector('.editor-preview')
    if (slot) {
      slot.replaceChildren(el('span', 'section-caption', '已识别的话题'))
      const tags = topics(item.title, item.body)
      if (tags.length) {
        const row = el('div', 'tag-row')
        for (const tag of tags) row.append(el('span', 'tag-chip', tag.raw))
        slot.append(row)
      } else slot.append(el('span', 'empty-state', '暂无话题，输入 # 加名称即可识别。'))
    }
    const status = root.querySelector('.editor-status')
    if (status) status.textContent = item.saved ? '草稿已保存在本次预览中' : ''
    const save = root.querySelector('.editor-save')
    if (save) save.disabled = !item.body.trim() || item.saved
  }
  function editor(side) {
    const fragment = document.createDocumentFragment()
    fragment.append(bar(side, squares[state.square].name))
    const section = el('section', 'app-section')
    section.append(heading('app-title', squares[state.square].compose))
    const item = draft()
    for (const [name, title] of [['title', '标题'], ['body', '正文']]) {
      const field = el('label', 'editor-field')
      field.append(el('span', '', title))
      const input = el(name === 'title' ? 'input' : 'textarea')
      input.dataset.field = name
      input.dataset.focus = 'editor-' + name
      input.value = item[name]
      if (name === 'body') input.rows = 4
      // 还愿故事沿用所关联心愿的公开标题，作者仅编辑故事正文。
      input.readOnly = name === 'title' && state.square === 'story'
      if (input.readOnly) field.firstChild.textContent = '关联心愿标题'
      input.addEventListener('input', () => {
        item[name] = input.value
        item.saved = false
        for (const phone of phones) {
          const other = phone.root.querySelector('[data-field="' + name + '"]')
          if (other && other !== input) other.value = input.value
          preview(phone.root, item)
        }
      })
      field.append(input)
      section.append(field)
    }
    if (side === 'after') section.append(el('div', 'editor-preview'))
    const status = el('div', 'editor-status')
    status.setAttribute('role', 'status')
    const save = button('editor-save', '保存草稿', 'save-draft', () => {
      item.saved = true
      for (const phone of phones) preview(phone.root, item)
    })
    section.append(save, status)
    preview(section, item)
    fragment.append(section)
    return fragment
  }
  function view(side, page) {
    if (page.scene === 'topic') return topic(side, page)
    if (page.scene === 'detail') return detail(side, page)
    if (page.scene === 'editor') return editor(side)
    return feed(side, page)
  }
  function selectScene(scene) {
    state.history = []
    state.page = screen('feed')
    if (scene !== 'feed') {
      state.history.push(state.page)
      if (scene === 'topic') state.page = screen('topic', { tag: '校园联调' })
      else if (scene === 'detail') state.page = screen('detail', { id: firstPost().id })
      else state.page = screen('editor')
    }
    render()
  }
  document.getElementById('scenes').addEventListener('click', event => {
    const b = event.target.closest('[data-scene]')
    if (b) selectScene(b.dataset.scene)
  })
  document.getElementById('samples').addEventListener('click', event => {
    const b = event.target.closest('[data-sample]')
    if (!b) return
    state.sample = b.dataset.sample
    selectScene(state.page.scene)
  })
  render()
})()
