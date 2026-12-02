(() => {
  'use strict';

  const firstOffering = 'ds-lin';
  const previewSize = 5;
  const pageSize = 20;
  const labels = { strict: '严格', balanced: '平和', relaxed: '放松' };
  const statusLabels = {
    pending: '待审核', published: '已公开', rejected: '未通过', withdrawn: '已撤回', removed: '已下架',
  };
  const emptyCourse = '离散数学';
  const assets = '../prototypes-v2/assets/';
  let selected = firstOffering;
  let view = 'course';
  let pageLimit = pageSize;
  let courseScroll = 0;
  let composer = null;
  let popup = null;
  let note = '';
  let lastAccount = null;
  let mounted = null;

  const root = () => document.getElementById('mini-root');
  const who = () => window.ReviewShell.account;
  const mayRead = () => ['a', 'b', 'muted'].includes(who());
  const mayWrite = () => ['a', 'b'].includes(who());
  const offering = () => Demo.offerings.find(item => item.id === selected);
  const escaped = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const chars = text => Array.from(text.trim()).length;
  const icon = name => '<img class="mt-icon" alt="" src="' + assets + 'icons/' + name + '.svg">';
  const button = (action, name, cls = '', value = '') =>
    '<button type="button" class="' + cls + '" data-mini="' + action + '" data-value="' +
      escaped(value) + '">' + name + '</button>';
  const when = value => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.valueOf())) return '';
    return new Intl.DateTimeFormat('zh-CN', {
      month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
      timeZone: 'Asia/Shanghai',
    }).format(d);
  };

  function clearSession() {
    composer = null;
    popup = null;
    note = '';
    pageLimit = pageSize;
  }

  function reset() {
    selected = firstOffering;
    view = 'course';
    courseScroll = 0;
    clearSession();
  }

  function move(destination) {
    const enteringComments = destination.view === 'comments';
    const returningToCourse = view === 'comments' && destination.view === 'course';
    if (enteringComments) courseScroll = window.scrollY;
    if (destination.view) view = destination.view;
    if (destination.id) selected = destination.id;
    clearSession();
    render();
    if (enteringComments) window.scrollTo(0, 0);
    if (returningToCourse) window.scrollTo(0, courseScroll);
    window.dispatchEvent(new Event('mininavigate'));
  }

  function requestMove(destination) {
    if (composer && composer.body.length > 0) {
      popup = { type: 'discard', destination };
      render();
    } else {
      move(destination);
    }
  }

  function header() {
    const title = { catalog: '课程目录', course: '课程详情', teacher: '教师详情', empty: '课程详情', comments: '授课体验' }[view];
    return '<header class="mt-bar">' +
      (mayRead() && view !== 'catalog'
        ? (view === 'comments'
          ? button('back-course', '<span aria-hidden="true">‹</span> 课程详情', 'mt-back')
          : button('catalog', '<span aria-hidden="true">‹</span> 课程目录', 'mt-back'))
        : '<span></span>') +
      '<strong>' + title + '</strong><span class="mt-capsule" aria-hidden="true">•••<i></i>◉</span></header>';
  }

  function hero(title, subtitle, isCourse) {
    return '<div class="mt-hero"><img src="' + assets + 'illustrations/pavilion.png" alt="">' +
      '<div>' + (isCourse ? '<span class="mt-kicker">专业必修课</span>' : '') +
      '<h2>' + escaped(title) + '</h2><p>' + escaped(subtitle) + '</p></div></div>';
  }

  function catalogView() {
    const entries = [...new Set(Demo.offerings.map(record => record.courseId))];
    const rows = entries.map(courseId => {
      const offerings = Demo.offerings.filter(o => o.courseId === courseId && Demo.active(o.id));
      if (!offerings.length) return '';
      return button('course', '<span><strong>' + escaped(offerings[0].course) + '</strong><small>' +
        offerings.length + ' 位任课教师</small></span><b>›</b>', 'mt-navrow', offerings[0].id);
    }).join('');
    return hero('课程目录', '学习平台', false) + '<section class="mt-panel mt-navigation">' + rows +
      button('empty', '<span><strong>' + emptyCourse + '</strong><small>暂无开课教师</small></span><b>›</b>', 'mt-navrow') + '</section>';
  }

  function teacherView(target) {
    const courses = Demo.offerings.filter(o => o.teacherId === target.teacherId && Demo.active(o.id));
    return hero(target.teacher, target.college, false) +
      '<section class="mt-panel mt-navigation"><h3>开设课程</h3>' +
      courses.map(o => button('course',
        '<span><strong>' + escaped(o.course) + '</strong><small>专业必修课</small></span><b>›</b>',
        'mt-navrow', o.id)).join('') + '</section>';
  }

  function teachers(target) {
    const related = Demo.offerings.filter(o => o.courseId === target.courseId && Demo.active(o.id));
    return '<section class="mt-panel mt-teachers"><div class="mt-row"><h3>任课老师</h3>' +
      button('teacher', '教师档案 <span aria-hidden="true">›</span>', 'mt-link') +
      '</div><div class="mt-choices">' + related.map(o =>
        '<button type="button" class="mt-choice" data-mini="select" data-value="' + escaped(o.id) +
        '" aria-pressed="' + String(target.id === o.id) + '"><strong>' +
        escaped(o.teacher) + '</strong><small>' + escaped(o.college) + '</small></button>').join('') +
      '</div><div class="mt-style"><span>上课风格评价</span><div class="mt-votes">' +
      voteButtons(target.id) + '</div></div></section>';
  }

  function voteButtons(id) {
    const votes = Demo.getVotes(id, who());
    return Object.entries(labels).map(([key, label]) =>
      '<button type="button" data-mini="vote" data-value="' + key +
      '" aria-pressed="' + (key === votes.my) + '" ' + (!mayWrite() ? 'disabled' : '') +
      '>' + label + ' <b>' + votes.counts[key] + '</b></button>').join('');
  }

  function card(comment) {
    const mine = comment.author === who();
    return '<article class="mt-comment"><header><span class="mt-mark" aria-hidden="true">' + icon('user') +
      '</span><div><strong>' + (mine ? '我' : '匿名同学') + '</strong><time datetime="' +
      escaped(comment.publishedAt) + '">' + escaped(when(comment.publishedAt)) + '</time></div>' +
      (mine ? button('withdraw', '撤回', 'mt-item-action', comment.id)
        : mayWrite() ? button('report', '举报', 'mt-item-action', comment.id) : '') +
      '</header><p>' + escaped(comment.body) + '</p></article>';
  }

  function receipt(c) {
    if (!c || c.status === 'published') return '';
    const editable = mayWrite() && c.status === 'rejected';
    const reason = ['rejected', 'removed'].includes(c.status) && c.reason
      ? '<small>处理原因 · ' + escaped(c.reason) + '</small>' : '';
    return '<div class="mt-receipt"><div class="mt-row"><strong>我的授课体验</strong>' +
      '<span class="mt-status">' + escaped(statusLabels[c.status]) + '</span></div>' +
      (['rejected', 'pending'].includes(c.status) ? '<p>' + escaped(c.body) + '</p>' : '') +
      reason + (editable ? button('edit', '修改后重提', 'mt-link', c.id) : '') +
      (c.status === 'pending' ? button('withdraw', '撤回', 'mt-link', c.id) : '') + '</div>';
  }

  function editor(target) {
    const n = chars(composer.body);
    return '<form class="mt-editor" id="mt-editor"><h4>写授课体验</h4><p class="mt-context">' +
      escaped(target.course) + ' · ' + escaped(target.teacher) + ' · ' + escaped(target.college) +
      '</p><label class="mt-field" for="mt-body">体验内容</label>' +
      '<textarea id="mt-body" rows="4" placeholder="可以聊聊授课节奏、作业反馈，或对你有帮助的教学安排。">' +
      escaped(composer.body) + '</textarea><div class="mt-editmeta"><span>' + icon('shield') +
      ' 对其他同学匿名</span><span id="mt-length">' + n + ' / 500 字</span></div>' +
      (composer.error ? '<p class="mt-error" role="alert">' + escaped(composer.error) + '</p>' : '') +
      '<div class="mt-actions">' + button('cancel-edit', '取消', 'mt-plain') +
      '<button type="submit" class="mt-primary">提交评论</button></div></form>';
  }

  function experiences(target) {
    const data = Demo.getComments(target.id);
    const ordered = data.filter(c => c.status === 'published')
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.id.localeCompare(a.id));
    const fullList = view === 'comments';
    const visible = ordered.slice(0, fullList ? pageLimit : previewSize);
    const own = data.filter(c => c.author === who()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const active = own.find(c => c.status === 'pending' || c.status === 'published');
    const latest = active || own[0];
    const ownPublicOutsidePage = active && active.status === 'published' &&
      !visible.some(c => c.id === active.id);
    const allowNew = !fullList && mayWrite() && !active && latest?.status !== 'rejected';
    return '<section class="mt-panel mt-experiences"><div class="mt-row"><h3>授课体验 <span class="mt-counter">' +
      ordered.length + '</span></h3>' +
      (allowNew && !composer ? button('compose', icon('plus') + '写授课体验', 'mt-primary mt-write') : '') +
      '</div>' + (!mayWrite() ? '<p class="mt-notice">当前处于禁言状态，可以阅读授课体验。</p>' : '') +
      (note ? '<p class="mt-feedback" role="status">' + escaped(note) + '</p>' : '') +
      (fullList ? '' : (!composer ? receipt(latest) : editor(target))) +
      (!fullList && ownPublicOutsidePage ? '<div class="mt-receipt"><div class="mt-row"><strong>我的授课体验 · 已公开</strong>' +
        button('withdraw', '撤回', 'mt-link', active.id) + '</div><p>' + escaped(active.body) + '</p></div>' : '') +
      (ordered.length ? visible.map(card).join('')
        : '<p class="mt-empty">还没有同学分享这位老师的授课体验。</p>') +
      (fullList && pageLimit < ordered.length ? button('more', '继续加载', 'mt-more') : '') +
      (!fullList && ordered.length > previewSize
        ? button('all-comments', '查看全部 ' + ordered.length + ' 条评论', 'mt-more') : '') + '</section>';
  }

  function gate() {
    const hints = {
      guest: ['请先登录', '登录并完成学生认证后可查看课程详情。'],
      unverified: ['请完成学生认证', '认证通过后可查看课程详情。'],
      banned: ['当前账号访问受限', '账号限制期间无法查看课程详情。'],
    };
    const [title, subtitle] = hints[who()] || hints.guest;
    return '<section class="mt-panel mt-gate">' + icon('lock') + '<h3>' + title + '</h3><p>' + subtitle + '</p></section>';
  }

  function offlineCourse() {
    return '<section class="mt-panel mt-gate">' + icon('book') +
      '<h3>当前任课记录不可用</h3><p>可返回课程目录查看其他任课老师。</p>' +
      button('catalog', '返回课程目录', 'mt-primary') + '</section>';
  }

  function dialog() {
    if (!popup) return '';
    let title;
    let details;
    let buttons;
    const cancel = button('close', '取消', 'mt-plain');
    if (popup.type === 'discard') {
      title = '放弃这段草稿？';
      details = '<p>草稿属于当前课程和老师，放弃后将清空已输入的文字。</p>';
      buttons = button('close', '继续编辑', 'mt-plain') + button('discard', '放弃草稿', 'mt-primary');
    } else if (popup.type === 'withdraw') {
      title = '撤回这条授课体验？';
      details = '<p>撤回后其他同学无法查看，你可以重新撰写。</p>';
      buttons = cancel + button('do-withdraw', '确认撤回', 'mt-primary');
    } else {
      title = '举报授课体验';
      details = '<p>请选择举报原因，交由平台核查。</p><label class="mt-field" for="mt-reason">举报原因</label>' +
        '<select id="mt-reason" required><option value="">请选择</option>' +
        ['泄露个人信息', '辱骂或骚扰', '广告或无关内容', '其他违规内容'].map(reason =>
          '<option' + (popup.reason === reason ? ' selected' : '') + '>' + reason + '</option>').join('') + '</select>';
      buttons = cancel + button('do-report', '提交举报', 'mt-primary');
    }
    return '<dialog class="mt-dialog" aria-labelledby="mt-dialog-title"><h3 id="mt-dialog-title">' + title + '</h3>' +
      details + (popup.error ? '<p class="mt-error" role="alert">' + escaped(popup.error) + '</p>' : '') +
      '<div class="mt-actions">' + buttons + '</div></dialog>';
  }

  function render() {
    const node = root();
    if (!node) return;
    if (mounted !== node) {
      mounted = node;
      node.addEventListener('click', click);
      node.addEventListener('input', input);
      node.addEventListener('submit', submit);
      node.addEventListener('cancel', e => { e.preventDefault(); popup = null; render(); }, true);
    }
    if (who() !== lastAccount) {
      clearSession();
      lastAccount = who();
    }
    const target = offering();
    const bodyScroll = node.querySelector('.mt-content')?.scrollTop || 0;
    let content;
    if (!mayRead()) {
      clearSession();
      content = gate();
    } else if (view === 'catalog') {
      content = catalogView();
    } else if (view === 'empty') {
      content = hero(emptyCourse, '3 学分', true) + '<section class="mt-panel"><h3>任课老师</h3><p class="mt-empty">暂无开课教师。</p></section>';
    } else if (!target || !Demo.active(selected)) {
      clearSession();
      content = offlineCourse();
    } else if (view === 'teacher') {
      content = teacherView(target);
    } else {
      if (popup && ['report', 'withdraw'].includes(popup.type)) {
        const record = Demo.getComments(selected).find(c => c.id === popup.id);
        if (!record || (popup.type === 'report' ? record.status !== 'published' : !['pending','published'].includes(record.status))) popup = null;
      }
      const activeCount = Demo.offerings.filter(o => o.courseId === target.courseId && Demo.active(o.id)).length;
      content = view === 'comments'
        ? hero(target.course, target.teacher + ' · ' + target.college, false) + experiences(target)
        : hero(target.course, (target.course === '数据结构' ? '4' : '3') + ' 学分  ·  ' + activeCount + ' 位任课教师', true) +
          teachers(target) + experiences(target);
    }
    node.innerHTML = '<div class="mt-device">' + header() + '<div class="mt-content">' + content +
      '</div></div>' + dialog();
    node.querySelector('.mt-content').scrollTop = bodyScroll;
    const modal = node.querySelector('dialog');
    if (modal) modal.showModal();
  }

  function focusEditor() {
    root().querySelector('#mt-body')?.focus();
  }

  function input(event) {
    if (event.target.id === 'mt-body' && composer) {
      composer.body = event.target.value;
      composer.error = '';
      const indicator = root().querySelector('#mt-length');
      const count = chars(composer.body);
      indicator.textContent = count + ' / 500 字';
      indicator.classList.toggle('mt-invalid', count > 500);
      root().querySelector('.mt-editor .mt-error')?.remove();
    } else if (event.target.id === 'mt-reason' && popup) {
      popup.reason = event.target.value;
      popup.error = '';
      root().querySelector('.mt-dialog .mt-error')?.remove();
    }
  }

  function submit(event) {
    if (event.target.id !== 'mt-editor') return;
    event.preventDefault();
    if (!composer || composer.owner !== who() || composer.target !== selected || !mayWrite() || !Demo.active(selected)) {
      render();
      return;
    }
    const count = chars(composer.body);
    if (!count || count > 500) {
      composer.error = count ? '请将正文缩短至 500 字以内。' : '请输入授课体验，不能只填空白。';
      render();
      focusEditor();
      return;
    }
    try {
      const record = Demo.submit(selected, who(), composer.body.trim(), window.ReviewShell.mode);
      composer = null;
      pageLimit = pageSize;
      note = record.status === 'pending' ? '评论已提交，待审核期间仅你可见。' : '评论已公开。';
    } catch (e) {
      composer.error = e.message;
    }
    render();
    if (composer) focusEditor();
  }

  function click(event) {
    const control = event.target.closest('[data-mini]');
    if (!control || !root().contains(control)) return;
    const action = control.dataset.mini;
    const value = control.dataset.value;
    if (!mayRead()) return;
    try {
      switch (action) {
        case 'catalog': return requestMove({view: 'catalog'});
        case 'all-comments': return requestMove({view: 'comments'});
        case 'back-course': return move({view: 'course'});
        case 'empty': return requestMove({view: 'empty'});
        case 'teacher': return requestMove({view: 'teacher'});
        case 'course':
        case 'select':
          if (view === 'course' && value === selected) return;
          return requestMove({view: 'course', id: value});
        case 'more': pageLimit += pageSize; break;
        case 'vote':
          if (mayWrite()) Demo.vote(selected, who(), value);
          break;
        case 'compose':
        case 'edit': {
          if (!mayWrite() || !Demo.active(selected)) return;
          const prior = action === 'edit' && Demo.getComments(selected).find(c =>
            c.id === value && c.author === who() && c.status === 'rejected');
          note = '';
          composer = {owner: who(), target: selected, body: prior ? prior.body : '', error: ''};
          render();
          return focusEditor();
        }
        case 'cancel-edit':
          if (composer?.body) popup = {type: 'discard', destination: {view}};
          else composer = null;
          break;
        case 'close':
          popup = null;
          render();
          if (composer) focusEditor();
          return;
        case 'discard': return move(popup.destination);
        case 'withdraw':
        case 'report':
          popup = {type: action, id: value, reason: ''};
          break;
        case 'do-withdraw':
          Demo.withdraw(popup.id, who());
          popup = null;
          note = '评论已撤回。';
          break;
        case 'do-report':
          if (!popup.reason) {
            popup.error = '请选择举报原因。';
            break;
          }
          Demo.report(popup.id, who(), popup.reason);
          popup = null;
          note = '举报已提交，等待平台核查。';
          break;
        default: return;
      }
    } catch (e) {
      if (popup) popup.error = e.message;
      else note = e.message;
    }
    render();
  }

  window.Mini = { render, clearSession, reset, offeringId: () => ['course', 'comments'].includes(view) ? selected : null };
})();
