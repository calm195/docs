// 仅切换固定图文样例，不读取业务数据或提交决定。
const byId = (id) => document.getElementById(id)
const all = (selector) => [...document.querySelectorAll(selector)]
function showScene() {
  const hash = location.hash.slice(1)
  const scene = ['write', 'insert', 'remove', 'review'].includes(hash) ? hash : 'write'
  all('.scene').forEach((panel) => {
    panel.hidden = panel.id !== scene
  })
  all('.switches a').forEach((link) => {
    if (link.hash === '#' + scene) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', showScene)
showScene()
const library = { src: 'guide-markdown-library.png', name: '图书馆正门' }
const pavilion = { src: 'guide-markdown-pavilion.png', name: '池畔自习亭' }
let scene = 'cover'
let ownerVersion = 'submitted'
let recovered = false
function renderColumn(isDraft, author) {
  if (scene === 'first' && !isDraft) return '<div class="info">首次送审，暂无公开版本。</div>'
  const swapped = scene === 'cover'
  const blocked = !author && !recovered && (isDraft ? scene === 'fault' : scene === 'compare')
  const hide = author && scene === 'hidden' && !isDraft
  const images = swapped
    ? isDraft
      ? [pavilion, library]
      : [library, pavilion]
    : [isDraft ? pavilion : library]
  const missing = images[0]
  const album = images
    .map((asset, i) => {
      const thumb =
        blocked && asset === missing
          ? '<i class="ghost">!</i>'
          : `<img src="${asset.src}" alt="${asset.name}">`
      return `<span>${thumb}配图 ${i + 1}${i === 0 ? ' · 封面' : ''}</span>`
    })
    .join('')
  const figure = (asset) => {
    const image =
      blocked && asset === missing
        ? '<div class="missing">预览图加载失败<button data-retry>重试图片</button></div>'
        : `<img src="${asset.src}" alt="${asset.name}">`
    const index = images.indexOf(asset)
    return `<figure>${image}<figcaption>配图 ${index + 1}${index === 0 ? ' · 封面' : ''}　${asset.name}</figcaption></figure>`
  }
  const tip = scene !== 'cover' && isDraft ? '要背书的话，池畔自习亭更合适。' : '想背书可以去池畔。'
  const content = `<h4>先选区域</h4><p><strong>安静区</strong>适合刷题。${tip}</p>
    ${images.includes(library) ? figure(library) : ''}
    <h4>出发前</h4><ol><li>确认到馆时间。</li><li>记下预约的座号。</li></ol>
    ${images.includes(pavilion) ? figure(pavilion) : ''}`
  return (
    (hide ? '<div class="wait">已隐藏，读者暂不可见。</div>' : '') +
    `<h3>校园自习，去哪儿坐？</h3><p class="hint">生活　·　${isDraft ? '本次送审' : '已获批'}</p><div class="album">${album}</div><article class="copy">${content}</article>`
  )
}
function render() {
  all('[data-case]').forEach((btn) => btn.setAttribute('aria-pressed', String(scene === btn.dataset.case)))
  all('[data-version]').forEach((btn) =>
    btn.setAttribute('aria-pressed', String(ownerVersion === btn.dataset.version)),
  )
  byId('owner').innerHTML = renderColumn(ownerVersion === 'submitted', true)
  byId('released').innerHTML = renderColumn(false, false)
  byId('submitted').innerHTML = renderColumn(true, false)
  const fault = scene === 'fault' && !recovered
  const compare = scene === 'compare' && !recovered
  byId('released-label').textContent = scene === 'first' ? '无' : compare ? '图片缺失' : '第 2 版'
  byId('submitted-label').textContent = fault ? '待重试' : scene === 'first' ? '第 2 版' : '第 5 版'
  const note = fault
    ? '送审版有 1 张图片未显示。请重试图片，加载完整后再审核。'
    : compare
      ? '当前获批版图片暂不可用。送审版图文完整，可以继续审核。'
      : scene === 'cover'
        ? '正文顺序未变。封面从图书馆正门换为池畔自习亭。'
        : '本次送审的正文和配图已完整显示。'
  byId('decision-status').innerHTML = `<p class="${fault || compare ? 'wait' : 'info'}">${note}</p>`
  byId('allow').disabled = fault
  document.querySelector('.approve .secondary').disabled = fault
}
document.addEventListener('click', (event) => {
  const btn = event.target.closest('button')
  if (!btn) return
  if (btn.dataset.case) {
    scene = btn.dataset.case
    ownerVersion = 'submitted'
    recovered = false
  } else if (btn.dataset.version) ownerVersion = btn.dataset.version
  else if (btn.hasAttribute('data-retry')) recovered = true
  else return
  render()
})
render()
