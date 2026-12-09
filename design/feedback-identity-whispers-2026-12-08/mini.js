'use strict';

const byId = (id) => document.getElementById(id);
const brandArt = '../prototypes-v2/assets/illustrations/';
const screens = {
  profile: { title: '我的' },
  feedback: { title: '反馈建议', back: 'profile' },
  receipt: { title: '反馈结果', back: 'profile' },
  inbox: { title: '通知中心', back: 'profile' },
  reply: { title: '反馈回复', back: 'inbox' },
  square: { title: '悄悄鲤' },
  whisper: { title: '悄悄话详情', back: 'square' },
  editor: { title: '发布悄悄话', back: 'square' },
};
const svgPaths = {
  back: 'M14 5 7 12l7 7',
  next: 'm9 5 7 7-7 7',
  chat: 'M6 5h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 3v-3a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm2 6h8m-8 4h5',
  bell: 'M5 18h14l-2-4V9a5 5 0 0 0-10 0v5l-2 4Zm5 3h4',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  mark: 'M4 12l5 5L20 6',
  share: 'M12 15V3m-4 4 4-4 4 4M6 10H4v10h16V10h-2',
  close: 'm6 6 12 12m0-12L6 18',
  plus: 'M12 5v14M5 12h14',
  image: 'M3 5h18v14H3zM7 10h.01m-3 7 5-5 3 3 3-3 5 5',
  time: 'M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  heart: 'M12 20 4.6 12.6a4.6 4.6 0 0 1 0-6.5 4.6 4.6 0 0 1 6.5 0l.9.9.9-.9a4.6 4.6 0 1 1 6.5 6.5L12 20Z',
  star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z',
};
const samples = [
  { id: 'path', label: '树影小路', position: 'left top' },
  { id: 'pond', label: '池塘倒影', position: 'right top' },
  { id: 'leaves', label: '石路上的叶子', position: 'left bottom' },
  { id: 'sky', label: '黄昏的树梢', position: 'right bottom' },
];
const originalPost = {
  title: '傍晚的风刚刚好',
  body: '今天绕了点路，沿着小池塘慢慢走回宿舍。落叶在石板路上擦出一点声音，风也刚刚好。最近有点忙，终于发现哪怕只留给自己十分钟，也能慢慢把今天放下。🍂',
  photos: ['path', 'pond'],
  notice: false,
};
const revisedPost = {
  title: '后来，我又走了一遍小路',
  body: '更新一下。昨天带上热茶，又绕了同一段路。那里的光比前一天柔和，叶子也落了更多。想把这份慢慢来送给正在忙的人。',
  photos: ['leaves', 'sky'],
  notice: false,
};
const replyCopy = '谢谢你的建议。我们已调整通知中心的已读反馈，点开一条消息后回到列表，角标会随阅读状态更新。';
const shareChannels = { friend: '微信对话 · 小程序链接', timeline: '朋友圈卡片' };
const conversationSamples = [
  { id: 'friend', title: '小林', avatar: '林', kind: '好友' },
  { id: 'group', title: '晚风读书会', avatar: '晚', kind: '群聊' },
];
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;
const content = byId('phone-content');
const dialog = byId('dialog');
let toastTimer;
let previewGroup = [];
let previewIndex = 0;
let dialogOpener = null;

function freshState() {
  return {
    page: '', account: 'verified', stage: 'published', share: null, shareOpen: false, revision: null,
    readerMode: false,
    feedback: '', requestPending: false,
    people: {
      owner: { record: null, reply: null, hugged: false, favorite: false },
      other: { record: null, reply: null, hugged: false, favorite: false },
    },
    editor: { title: '', body: '', attachments: [], editsSample: false, submitted: false },
    feedbackError: '', editorError: '', inspectorMessage: '',
  };
}

let state = freshState();
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const countText = (value) => Array.from(value.trim()).length;
const summaryOf = (value) => {
  const chars = segmenter ? Array.from(segmenter.segment(value), ({ segment }) => segment) : Array.from(value);
  return chars.length > 60 ? chars.slice(0, 60).join('') + '…' : chars.join('');
};
const accountKey = (account) => account === 'guest' || account === 'other' ? account : 'owner';
const person = () => state.people[accountKey(state.account)];
const canShare = () => state.account === 'verified';
const unread = () => person()?.reply && !person().reply.read;
const pendingUpload = () => state.editor.attachments.some((item) => item.status !== 'ready');
const activePost = () => {
  if (state.stage === 'published') return originalPost;
  if (state.stage === 'republished') return state.revision ?? revisedPost;
  return null;
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${svgPaths[name]}"></path></svg>`;
}

function button(action, label, variant = 'secondary', extra = '') {
  return `<button type="button" class="btn ${variant}" data-action="${action}" ${extra}>${label}</button>`;
}

function photo(id) {
  const sample = samples.find((item) => item.id === id);
  return `<span class="photo photo-atlas" role="img" aria-label="${sample.label}" style="background-position:${sample.position}"></span>`;
}

function menuRow(action, glyph, label, badge = false) {
  return `<button type="button" class="menu-row" data-action="${action}">
    <span class="menu-icon">${icon(glyph)}</span><strong>${label}</strong>
    ${badge ? '<span class="badge" aria-label="1 条未读通知">1</span>' : ''}${icon('next')}
  </button>`;
}

function statusCard(title, message, handled = true) {
  const tone = handled ? '' : 'warn';
  return `<article class="mini-card feedback-status ${tone}">
    <span class="status-mark">${icon(handled ? 'mark' : 'time')}</span>
    <h1>${title}</h1><p>${message}</p>
  </article>`;
}

function renderProfile() {
  const name = state.account === 'guest' ? '遇见你，真好' : state.account === 'other' ? '另一条锦鲤' : '一条热心的锦鲤';
  const label = state.account === 'guest' ? '游客' : state.account === 'unverified' ? '未完成学生认证' : '已登录';
  return `<section class="mini-card profile-card">
    <img src="${brandArt}profile-koi.png" alt=""><div><h1>${name}</h1><p>${label}</p></div>
  </section>
  <section class="mini-card profile-counts"><h2>我的心愿</h2><p>进行中 1　已实现 2</p></section>
  <section class="mini-card menu" aria-label="常用入口">
    ${menuRow('inbox', 'bell', '通知中心', unread())}
    ${menuRow('feedback', 'chat', '反馈建议')}
  </section>`;
}

function renderFeedback() {
  if (state.account === 'guest') return `${statusCard('登录后提交反馈', '登录后可收到运营回复。', false)}${button('login-feedback', '微信登录', 'wide')}`;
  if (state.requestPending) {
    return `${statusCard('暂未确认提交结果', '内容已保留。可先核实是否提交成功，或按原内容重试。', false)}
      <section class="mini-card"><h2>本次反馈</h2><p class="reply-text">${escapeHtml(state.feedback)}</p>
      <div class="actions">${button('check-feedback', '核实结果')}${button('retry-feedback', '使用原请求重试', '')}</div></section>`;
  }
  const count = countText(state.feedback);
  return `<section class="mini-card">
    <h1>反馈建议</h1><p>说说你遇到的问题，或希望改进的地方。运营回复会发到通知中心。</p>
  </section>
  <form id="feedback-form" class="mini-card form-fields" novalidate>
    <div class="field">
      <label for="feedback-text">反馈内容</label>
      <textarea id="feedback-text" placeholder="请描述你的问题或建议" aria-describedby="feedback-count feedback-error" aria-invalid="${Boolean(state.feedbackError)}">${escapeHtml(state.feedback)}</textarea>
      <div id="feedback-count" class="counter ${count > 500 ? 'over' : ''}">${count} / 500</div>
      <div id="feedback-error" class="form-error" aria-live="polite">${state.feedbackError}</div>
    </div>
    <button type="submit" class="btn wide">提交反馈</button>
  </form>`;
}

function renderReceipt() {
  const account = person();
  if (!account?.record) return statusCard('反馈回执暂不可查看', '请在原提交账号下查看反馈结果。', false);
  return `${account.reply ? statusCard('反馈已处理', '可在通知中心查看运营回复。') : statusCard('反馈已提交', '运营处理后，回复会发到通知中心。')}
    <article class="mini-card"><span class="chip">${account.reply ? '已处理' : '待处理'}</span><h2>本次反馈</h2>
      <p class="reply-text">${escapeHtml(account.record.body)}</p>
      <div class="actions">${button('profile', '返回我的')}${button('inbox', '查看通知', '')}</div>
    </article>`;
}

function renderInbox() {
  if (state.account === 'guest') return `${statusCard('登录后查看通知', '反馈回复会保存在你的账号下。', false)}${button('login-inbox', '微信登录', 'wide')}`;
  const item = person()?.reply;
  return `<section class="mini-card">
    <div class="section-heading"><h1>通知中心</h1><span class="chip neutral">${unread() ? '1 条未读' : '暂无未读'}</span></div>
    ${item ? `<button class="message-row" type="button" data-action="reply">
      <span class="menu-icon">${icon('chat')}</span><span class="row-fill"><strong>反馈建议有回复</strong><p>运营已回复你的反馈，点开查看。</p></span>
      ${item.read ? '<small>已读</small>' : '<span class="unread-dot" aria-label="未读"></span>'}
    </button>` : '<p>暂无通知</p>'}
  </section>`;
}

function renderReply() {
  const account = person();
  if (!account?.reply) return statusCard('这条通知暂不可查看', '请确认使用接收通知的账号。', false);
  return `<section class="mini-card"><div class="section-heading"><h1>反馈回复</h1><span class="chip">已处理</span></div>
    <span class="mini-copy">运营团队 · 12 月 8 日 16:20</span><p class="reply-text">${escapeHtml(account.reply.body)}</p></section>
    <section class="mini-card"><h2>我的反馈</h2><span class="mini-copy">提交于 12 月 8 日 15:10</span><p class="reply-text">${escapeHtml(account.record.body)}</p></section>
    ${button('inbox', '返回通知中心', 'wide secondary')}`;
}

function renderSquare() {
  const post = activePost();
  return `<section class="mini-card"><div class="section-heading"><h1>悄悄鲤</h1>${button('editor', '发布', '')}</div></section>
    ${post ? `<section class="mini-card"><h2>${escapeHtml(post.title)}</h2><p>${escapeHtml(summaryOf(post.body))}</p><button class="text-action" type="button" data-action="whisper">查看详情 →</button></section>` : '<section class="mini-card"><p>这条心事暂不可查看。</p></section>'}`;
}

function renderWhisper(shared = false) {
  const post = activePost();
  const header = shared ? '<div class="reader-label">微信朋友圈 · 单页阅读</div>' : '';
  if (!post) {
    return header + statusCard('这条心事暂时无法查看', '帖子重新公开后，可从原链接再次打开。', false);
  }
  const hugged = Boolean(person()?.hugged);
  const favorite = Boolean(person()?.favorite);
  return header + `<article class="mini-card">
    <div class="quiet-head"><span class="notebook">${icon('chat')}</span><span class="chip">匿名</span><small>12 月 8 日</small></div>
    <h1>${escapeHtml(post.title)}</h1>
    <p class="quiet-copy">${escapeHtml(post.body)}</p>
    ${post.notice ? '<p class="quiet-notice"><span class="chip warn">未经证实</span></p>' : ''}
    ${post.photos.length ? `<div class="gallery" aria-label="帖子配图">${post.photos.map((id, index) => `<button type="button" data-action="view-post-photo" data-index="${index}" aria-label="预览第 ${index + 1} 张配图">${photo(id)}</button>`).join('')}</div>` : ''}
    ${shared ? '' : `<div class="quiet-actions" aria-label="帖子互动">
      <button type="button" class="quiet-action" data-action="hug" aria-pressed="${hugged}">${icon('heart')}抱抱 ${hugged ? 13 : 12}</button>
      <button type="button" class="quiet-action" data-action="comments">${icon('chat')}评论</button>
      <button type="button" class="quiet-action" data-action="favorite" aria-pressed="${favorite}">${icon('star')}${favorite ? '已收藏' : '收藏'}</button>
    </div><div class="actions">${button('share', icon('share') + '分享', '', `aria-expanded="${state.shareOpen}" aria-controls="share-options"`)}</div>
    <div id="share-options" ${state.shareOpen ? '' : 'hidden'}>${renderShareOptions()}</div>`}
  </article>
  ${shared ? button('enter', '前往小程序', 'wide secondary') : `<section class="mini-card" id="whisper-comments" tabindex="-1"><h2>暖评</h2><p>还没有暖评。</p></section>`}`;
}

function editorAttachments() {
  const attachments = state.editor.attachments;
  const items = attachments.map(({ id, status }, index) => `<div class="editor-photo">
    <button class="photo-button" type="button" data-action="view-editor-photo" data-index="${index}" aria-label="预览第 ${index + 1} 张图片">${photo(id)}</button>
    <button type="button" class="remove-photo" data-action="remove-photo" data-image="${id}" aria-label="删除第 ${index + 1} 张图片">${icon('close')}</button>
    <div class="upload-state">${status === 'uploading' ? '正在上传…' : status === 'failed' ? `<button type="button" data-action="retry-upload" data-image="${id}">上传失败 · 重试</button>` : '已上传'}</div>
  </div>`);
  if (attachments.length < 3) {
    items.push(`<button class="add-photo" type="button" data-action="pick-photo">${icon('plus')}添加图片</button>`);
  }
  return `<div class="editor-summary"><h2>配图</h2><span class="counter">${attachments.length} / 3</span></div>
    <div class="editor-gallery">${items.join('')}</div>
    <p class="mini-copy">${attachments.length === 3 ? '已添加 3 张。删除一张可更换。' : '可选，支持 JPEG、PNG，单张最多 4 MiB。'}</p>`;
}

function renderEditor() {
  if (state.account === 'guest') return `${statusCard('登录后发布悄悄话', '登录并完成学生认证后，可发布和编辑悄悄话。', false)}${button('login-editor', '微信登录', 'wide')}`;
  if (state.account !== 'verified') return `${statusCard('请先完成学生认证', '认证后可发布和编辑悄悄话。', false)}${button('verify', '模拟完成认证', 'wide', 'data-next="editor"')}`;
  if (state.editor.submitted) {
    return `${statusCard('已提交审核', '标题、正文和配图通过审核后，帖子才会公开。', false)}${button('square', '返回悄悄鲤', 'wide secondary')}`;
  }
  const edit = state.editor;
  return `<section class="mini-card form-fields">
    <div class="field"><label for="post-title">标题</label>
      <input type="text" id="post-title" value="${escapeHtml(edit.title)}" placeholder="给这段心事一个标题" maxlength="40"></div>
    <div class="field editor-body"><label for="post-body">正文</label>
      <textarea id="post-body" placeholder="写下想说的话" maxlength="500">${escapeHtml(edit.body)}</textarea></div>
    <div class="editor-summary"><strong class="field-title">发布身份</strong><span class="chip">匿名</span></div>
  </section>
  <section class="mini-card photos-rail" id="editor-photos" aria-label="配图">${editorAttachments()}</section>
  <section class="mini-card form-fields">
    <p class="form-hint">请检查图片是否含有姓名、学号或其他身份信息。</p>
    <div id="editor-error" class="form-error" aria-live="polite">${state.editorError}</div>
    <div class="actions">${button('save-draft', '保存草稿')}${button('submit-post', '提交审核', '', pendingUpload() ? 'disabled' : '')}</div>
  </section>`;
}

function shareCopy({ title, summary, notice }) {
  return `${notice ? '<span class="chip warn">未经证实</span>' : ''}
    <strong>${escapeHtml(title)}</strong><span class="share-summary">${escapeHtml(summary)}</span>`;
}

function shareSnapshot(post) {
  return { title: post.title, summary: summaryOf(post.body), notice: post.notice };
}

function renderShareOptions() {
  return `<div class="share-actions" aria-label="分享方式">
    ${button('forward-friend', icon('chat') + '转发给好友', 'secondary', 'aria-haspopup="dialog"')}
    ${button('timeline-preview', icon('image') + '朋友圈卡片', 'secondary', 'aria-haspopup="dialog"')}
  </div>`;
}

function updateReceivedShare() {
  const section = byId('received-share');
  section.hidden = !state.share;
  byId('open-saved-share').innerHTML = state.share
    ? `<span class="received-kind">${shareChannels[state.share.channel]}${state.share.recipient ? ` · ${escapeHtml(state.share.recipient)}` : ''}</span>
      ${shareCopy(state.share)}<span class="received-open">打开原帖 →</span>`
    : '';
}

const renderers = {
  profile: renderProfile, feedback: renderFeedback, receipt: renderReceipt, inbox: renderInbox,
  reply: renderReply, square: renderSquare, whisper: () => renderWhisper(state.readerMode),
  editor: renderEditor,
};

function showPage() {
  const next = location.hash.slice(1);
  const page = Object.hasOwn(screens, next) ? next : 'profile';
  if (page !== state.page) {
    if (dialog.open) dialog.close();
    state.shareOpen = false;
    if (page !== 'whisper') state.readerMode = false;
    clearTimeout(toastTimer);
    byId('toast').hidden = true;
    content.scrollTop = 0;
  }
  state.page = page;
  if (page === 'reply' && person()?.reply) person().reply.read = true;
  byId('phone-title').textContent = page === 'editor' && state.editor.editsSample ? '编辑悄悄话' : screens[page].title;
  byId('phone-back').hidden = !screens[page].back;
  byId('wx-capsule').hidden = page !== 'whisper' || state.readerMode || !activePost();
  const tabs = byId('phone-tabs');
  tabs.hidden = page !== 'profile' && page !== 'square';
  tabs.innerHTML = `<button type="button" data-action="square" ${page === 'square' ? 'aria-current="page"' : ''}><span class="tab-icon">${icon('chat')}</span>悄悄鲤</button>
    <button type="button" data-action="profile" ${page === 'profile' ? 'aria-current="page"' : ''}><span class="tab-icon">${icon('user')}${unread() ? '<span class="badge" aria-label="1 条未读通知">1</span>' : ''}</span>我的</button>`;
  content.innerHTML = renderers[page]();
  document.querySelectorAll('[data-nav]').forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  byId('simulate-reply').disabled = !person()?.record || Boolean(person().reply);
  updateReceivedShare();
  byId('edit-sample').disabled = !activePost();
  byId('scenario-status').textContent = state.inspectorMessage;
}

function go(page, readerMode = false) {
  state.readerMode = readerMode;
  if (location.hash.slice(1) !== page) location.hash = page;
  else showPage();
}

function toast(message) {
  const element = byId('toast');
  clearTimeout(toastTimer);
  element.textContent = message;
  element.hidden = false;
  toastTimer = setTimeout(() => { element.hidden = true; }, 2600);
}

function showDialog(title, details) {
  if (!dialog.open) dialogOpener = document.activeElement;
  byId('dialog-content').innerHTML = `<header><h2 id="dialog-title">${title}</h2>
    <button type="button" class="icon-button close-dialog" data-action="close-dialog" aria-label="关闭">${icon('close')}</button></header>${details}`;
  if (!dialog.open) dialog.showModal();
}

function loginDialog(destination, resumeShare = false) {
  showDialog('微信登录', `<p class="share-help">登录后继续当前操作。</p><div class="actions">
    ${button('close-dialog', '取消')}${button('login', '模拟登录', '', `data-next="${destination}" data-resume-share="${resumeShare}"`)}</div>`);
}

function openShare(native = false) {
  if (!activePost() || state.page !== 'whisper' || state.readerMode) return;
  if (!canShare()) {
    if (state.account === 'guest') loginDialog('whisper', true);
    else showDialog('分享前请完成学生认证', `<p class="share-help">认证后可分享当前公开的悄悄话。</p>
      <div class="actions">${button('close-dialog', '暂不认证')}${button('verify', '模拟完成认证', '', 'data-next="whisper"')}</div>`);
    return;
  }
  if (native) {
    showDialog('微信原生菜单（模拟）', `<div class="native-menu">
      ${button('forward-friend', icon('chat') + '发送给好友')}
      ${button('timeline-preview', icon('share') + '分享到朋友圈')}
    </div>`);
    return;
  }
  setShareOpen(!state.shareOpen);
}

function setShareOpen(open) {
  if (!activePost() || state.page !== 'whisper' || state.readerMode || !canShare()) return;
  if (dialog.open) dialog.close();
  state.shareOpen = open;
  showPage();
  content.querySelector('[data-action="share"]')?.focus();
}

function rememberShare(channel, recipient = '') {
  const post = activePost();
  if (!post || state.page !== 'whisper' || state.readerMode || !canShare()) return false;
  state.share = { channel, recipient, ...shareSnapshot(post) };
  if (dialog.open) dialog.close();
  updateReceivedShare();
  return true;
}

function showConversationPicker() {
  const post = activePost();
  if (!post || state.page !== 'whisper' || state.readerMode || !canShare()) return;
  const recipients = conversationSamples.map(({ id, title, avatar, kind }) => `<label class="conversation">
    <span class="conversation-avatar" aria-hidden="true">${avatar}</span>
    <span><strong>${title}</strong><small>${kind}</small></span>
    <input type="radio" name="recipient" value="${id}" aria-label="${title} · ${kind}">
  </label>`).join('');
  showDialog('选择微信对话（模拟）', `<form id="friend-share-form">
    <div class="conversation-preview">
      <span class="conversation-type">小程序链接</span>${shareCopy(shareSnapshot(post))}
    </div>
    <fieldset class="conversation-list"><legend>选择会话</legend>${recipients}</fieldset>
    <div class="actions">${button('close-dialog', '取消')}<button type="submit" class="btn" disabled>发送</button></div>
  </form>`);
  dialog.querySelector('input[name="recipient"]').focus();
}

function showTimelinePreview() {
  const post = activePost();
  if (!post || state.page !== 'whisper' || state.readerMode || !canShare()) return;
  showDialog('朋友圈卡片预览', `<figure class="share-card">${shareCopy(shareSnapshot(post))}</figure>
    <p class="share-help">在微信中由原生菜单确认分享。点开卡片可查看原帖。</p>
    <div class="actions">${button('close-dialog', '取消')}${button('publish-timeline', '模拟分享到朋友圈', '')}</div>`);
}

function showImage(group, index) {
  previewGroup = group;
  previewIndex = index;
  showDialog('图片预览', `<figure class="dialog-preview">${photo(group[index])}<figcaption>${index + 1} / ${group.length}</figcaption></figure>
    ${group.length > 1 ? `<div class="photo-preview-controls">${button('previous-photo', '上一张', 'secondary', index === 0 ? 'disabled' : '')}${button('next-photo', '下一张', 'secondary', index === group.length - 1 ? 'disabled' : '')}</div>` : ''}`);
}

function updateAttachments() {
  if (state.page !== 'editor' || state.editor.submitted) return;
  const section = byId('editor-photos');
  if (section) section.innerHTML = editorAttachments();
  byId('editor-error').textContent = state.editorError;
  content.querySelector('[data-action="submit-post"]').disabled = pendingUpload();
}

function pickPhoto() {
  const items = samples.map(({ id, label }) => {
    const added = state.editor.attachments.some((item) => item.id === id);
    return `<button type="button" data-action="add-photo" data-image="${id}" ${added ? 'disabled' : ''}>${photo(id)}
      <span>${label}${added ? ' · 已选择' : ''}</span></button>`;
  }).join('');
  showDialog('微信相册（模拟）', `<div class="picker-grid">${items}</div>`);
}

function upload(item) {
  item.status = 'uploading';
  const shouldFail = byId('upload-outcome').value === 'fail';
  byId('upload-outcome').value = 'success';
  updateAttachments();
  setTimeout(() => {
    if (!state.editor.attachments.includes(item)) return;
    item.status = shouldFail ? 'failed' : 'ready';
    updateAttachments();
  }, 380);
}

function acceptFeedback() {
  const account = person();
  if (!account || !state.feedback.trim()) return;
  if (dialog.open) dialog.close();
  account.record = { body: state.feedback.trim() };
  account.reply = null;
  state.feedback = '';
  state.requestPending = false;
  state.inspectorMessage = '已记录一条反馈。可模拟运营回复，再到「通知中心」打开。';
  go('receipt');
}

function saveEditor(publish) {
  const { title, body } = state.editor;
  if (!title.trim() || !body.trim()) {
    state.editorError = '请填写标题和正文。';
    updateAttachments();
    return;
  }
  if (publish && pendingUpload()) return;
  state.editorError = '';
  if (!publish) {
    updateAttachments();
    toast('草稿已保存');
    return;
  }
  if (state.editor.editsSample) {
    state.revision = { title: title.trim(), body: body.trim(), photos: state.editor.attachments.map(({ id }) => id), notice: false };
    state.stage = 'pending';
    byId('post-stage').value = 'pending';
  }
  state.editor.submitted = true;
  showPage();
}

function handleAction(action, trigger) {
  switch (action) {
    case 'back': go(screens[state.page].back); break;
    case 'feedback': if (state.account === 'guest') loginDialog('feedback'); else go('feedback'); break;
    case 'login-feedback': loginDialog('feedback'); break;
    case 'login-inbox': loginDialog('inbox'); break;
    case 'login-editor': loginDialog('editor'); break;
    case 'login':
      state.account = 'unverified';
      byId('account').value = state.account;
      dialog.close();
      go(trigger.dataset.next);
      if (trigger.dataset.resumeShare === 'true' && activePost()) openShare();
      break;
    case 'verify':
      state.account = 'verified';
      byId('account').value = state.account;
      if (dialog.open) dialog.close();
      showPage();
      if (trigger.dataset.next === 'whisper' && activePost()) setShareOpen(true);
      break;
    case 'check-feedback':
    case 'retry-feedback': acceptFeedback(); break;
    case 'close-dialog': dialog.close(); break;
    case 'hug':
    case 'favorite': {
      const account = person();
      if (!account) {
        loginDialog('whisper');
        break;
      }
      const field = action === 'hug' ? 'hugged' : 'favorite';
      account[field] = !account[field];
      showPage();
      content.querySelector(`[data-action="${action}"]`).focus();
      break;
    }
    case 'comments': byId('whisper-comments').focus(); break;
    case 'share': openShare(); break;
    case 'menu': openShare(true); break;
    case 'timeline-preview': showTimelinePreview(); break;
    case 'forward-friend': showConversationPicker(); break;
    case 'publish-timeline':
      if (rememberShare('timeline')) toast('已模拟分享到朋友圈');
      break;
    case 'enter': go('whisper'); break;
    case 'pick-photo': pickPhoto(); break;
    case 'add-photo': {
      if (state.editor.attachments.length >= 3) return;
      const item = { id: trigger.dataset.image, status: 'uploading' };
      state.editor.attachments.push(item);
      dialog.close();
      upload(item);
      break;
    }
    case 'remove-photo':
      state.editor.attachments = state.editor.attachments.filter(({ id }) => id !== trigger.dataset.image);
      updateAttachments();
      break;
    case 'retry-upload':
      upload(state.editor.attachments.find(({ id }) => id === trigger.dataset.image));
      break;
    case 'view-post-photo': showImage(activePost().photos, Number(trigger.dataset.index)); break;
    case 'view-editor-photo': showImage(state.editor.attachments.map(({ id }) => id), Number(trigger.dataset.index)); break;
    case 'previous-photo': showImage(previewGroup, previewIndex - 1); break;
    case 'next-photo': showImage(previewGroup, previewIndex + 1); break;
    case 'save-draft': saveEditor(false); break;
    case 'submit-post': saveEditor(true); break;
    default: if (Object.hasOwn(screens, action)) go(action);
  }
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-action]');
  if (trigger && !trigger.disabled) handleAction(trigger.dataset.action, trigger);
});

document.addEventListener('input', ({ target }) => {
  if (target.id === 'feedback-text') {
    state.feedback = target.value;
    const count = countText(target.value);
    const counter = byId('feedback-count');
    counter.textContent = `${count} / 500`;
    counter.classList.toggle('over', count > 500);
    state.feedbackError = count > 500 ? '最多可填写 500 个字符。' : '';
    target.setAttribute('aria-invalid', String(count > 500));
    byId('feedback-error').textContent = state.feedbackError;
  }
  if (target.id === 'post-title') state.editor.title = target.value;
  if (target.id === 'post-body') state.editor.body = target.value;
});

document.addEventListener('submit', (event) => {
  if (event.target.id === 'friend-share-form') {
    event.preventDefault();
    const recipientId = new FormData(event.target).get('recipient');
    const recipient = conversationSamples.find(({ id }) => id === recipientId);
    if (recipient && rememberShare('friend', recipient.title)) toast('已模拟发送到微信对话');
    return;
  }
  if (event.target.id !== 'feedback-form') return;
  event.preventDefault();
  const count = countText(state.feedback);
  if (count < 1 || count > 500) {
    state.feedbackError = count < 1 ? '请输入反馈内容。' : '最多可填写 500 个字符。';
    byId('feedback-error').textContent = state.feedbackError;
    byId('feedback-text').setAttribute('aria-invalid', 'true');
    byId('feedback-text').focus();
    return;
  }
  if (byId('feedback-outcome').value === 'timeout') {
    byId('feedback-outcome').value = 'success';
    state.requestPending = true;
    showPage();
    return;
  }
  acceptFeedback();
});

dialog.addEventListener('change', (event) => {
  if (event.target.name === 'recipient') {
    event.target.form.querySelector('[type="submit"]').disabled = false;
  }
});

dialog.addEventListener('close', () => {
  if (dialogOpener?.isConnected) dialogOpener.focus();
  dialogOpener = null;
});
byId('phone-back').innerHTML = icon('back');
byId('account').addEventListener('change', ({ target }) => {
  if (dialog.open) dialog.close();
  state.shareOpen = false;
  if (accountKey(target.value) !== accountKey(state.account)) {
    state.feedback = '';
    state.requestPending = false;
    state.feedbackError = '';
  }
  state.account = target.value;
  showPage();
});
byId('post-stage').addEventListener('change', ({ target }) => {
  if (dialog.open) dialog.close();
  state.shareOpen = false;
  state.stage = target.value;
  showPage();
});
byId('simulate-reply').addEventListener('click', () => {
  const account = person();
  account.reply = { body: replyCopy, read: false };
  state.inspectorMessage = '已发出一条回复。提交者可从「通知中心」点击查看。';
  showPage();
});
byId('open-saved-share').addEventListener('click', () => {
  if (!state.share) return;
  state.shareOpen = false;
  clearTimeout(toastTimer);
  byId('toast').hidden = true;
  content.scrollTop = 0;
  go('whisper', state.share.channel === 'timeline');
});
document.querySelector('[data-nav="whisper"]').addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  go('whisper');
});
byId('edit-sample').addEventListener('click', () => {
  const post = activePost();
  if (!post) return;
  state.editor = {
    title: post.title, body: post.body,
    attachments: post.photos.map((id) => ({ id, status: 'ready' })),
    editsSample: true, submitted: false,
  };
  go('editor');
});
byId('reset').addEventListener('click', () => {
  if (dialog.open) dialog.close();
  state = freshState();
  byId('account').value = state.account;
  byId('post-stage').value = state.stage;
  byId('feedback-outcome').value = 'success';
  byId('upload-outcome').value = 'success';
  go('profile');
});
window.addEventListener('hashchange', showPage);
showPage();
