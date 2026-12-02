(() => {
  'use strict';

  const commentLabels = {
    pending: '待复核', published: '已公开', rejected: '未通过', withdrawn: '已撤回', removed: '已下架',
  };
  const reportLabels = { open: '待处置', closed: '已结案' };
  const roleName = '审核运营 · 值班员';
  let view;

  function reset() {
    view = { tab: 'review', scope: 'open', role: 'reviewer', selected: null, reason: '', notice: null };
  }
  reset();

  function html(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function time(iso) {
    if (!iso) return '—';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
  }

  function pill(status) {
    return '<span class="ga-pill ga-s-' + html(status) + '">' +
      html(commentLabels[status] || reportLabels[status] || '待确认') + '</span>';
  }

  function records() {
    const comments = Demo.getComments();
    const reports = Demo.getReports();
    if (view.tab === 'review') return comments.map(comment => ({ item: comment, comment }));
    const byId = new Map(comments.map(comment => [comment.id, comment]));
    return reports.map(item => ({ item, comment: byId.get(item.commentId) }));
  }

  function cases() {
    const current = view.tab === 'review' ? 'pending' : 'open';
    return records()
      .filter(({ item }) => view.scope === 'all' || item.status === current)
      .sort((left, right) => String(right.item.createdAt).localeCompare(String(left.item.createdAt)));
  }

  function context(comment) {
    return Demo.offerings.find(item => item.id === comment?.offeringId) ||
      { teacher: '未知教师', course: '评论不可用', college: '—' };
  }

  function clearSelection() {
    view.selected = null;
    view.reason = '';
    view.notice = null;
  }

  function selectRecord(record) {
    if (!record) return;
    const { item, comment } = record;
    // 详情保持打开时的版本，直至值班员明确重新核对。
    view.selected = {
      item: { ...item },
      comment: comment ? { ...comment } : null,
      active: Boolean(comment && Demo.active(comment.offeringId)),
    };
    view.reason = '';
    view.notice = null;
  }

  function outdated(entry, live) {
    return !live || live.item.version !== entry.item.version ||
      live.comment?.version !== entry.comment?.version ||
      Boolean(live.comment && Demo.active(live.comment.offeringId)) !== entry.active;
  }

  function navigation() {
    const pending = Demo.getComments().filter(row => row.status === 'pending').length;
    const reports = Demo.getReports().filter(row => row.status === 'open').length;
    const nav = (name, label, count) => '<button type="button" data-tab="' + name +
      '" aria-pressed="' + (name === view.tab) + '">' + label + '<span>' + count + '</span></button>';
    return '<header class="ga-toolbar"><div class="ga-brand"><span class="ga-mark" aria-hidden="true">鲤</span>' +
      '<div><strong>鲤源池管理端</strong><small>内容治理</small></div></div>' +
      '<nav class="ga-nav" aria-label="治理工作台">' + nav('review', '内容复核', pending) +
      nav('reports', '举报工作台', reports) + '</nav>' +
      '<label class="ga-role">查看身份<select data-role aria-label="查看身份">' +
      '<option value="reviewer"' + (view.role === 'reviewer' ? ' selected' : '') + '>审核运营</option>' +
      '<option value="observer"' + (view.role === 'observer' ? ' selected' : '') + '>只读预览</option>' +
      '</select></label></header>';
  }

  function queue(rows, review) {
    const item = ({ item, comment }) => {
      const offering = context(comment);
      const content = review ? comment?.body : item.reason;
      const snippet = view.role === 'reviewer' ? '<span class="ga-excerpt">' + html(content) + '</span>' : '';
      return '<li><button type="button" class="ga-case" data-record="' + html(item.id) +
        '" aria-pressed="' + (item.id === view.selected?.item.id) + '"><span class="ga-case-head">' +
        '<strong>' + html(offering.course) + '</strong>' + pill(item.status) + '</span>' +
        '<span class="ga-case-meta">' + html(offering.teacher) + ' · ' + html(offering.college) + '</span>' +
        snippet + '<time>' + html(time(item.createdAt)) + '</time></button></li>';
    };
    return '<aside class="ga-queue ga-box" aria-label="案件列表"><div class="ga-box-head"><h3>' +
      (review ? '复核队列' : '举报队列') + '</h3><span class="ga-count">' + rows.length + ' 条</span></div>' +
      '<div class="ga-filters" role="group" aria-label="队列范围">' +
      ['open', 'all'].map(scope => '<button type="button" data-scope="' + scope +
        '" aria-pressed="' + (scope === view.scope) + '">' +
        (scope === 'all' ? '全部记录' : (review ? '待复核' : '待处置')) + '</button>').join('') +
      '</div>' + (rows.length ? '<ul class="ga-rows">' + rows.map(item).join('') + '</ul>' :
        '<p class="ga-empty">当前队列为空</p>') + '</aside>';
  }

  function summary(entry, review) {
    const { item, comment } = entry;
    const offering = context(comment);
    const fields = [
      ['课程', offering.course], ['任课老师', offering.teacher], ['所属学院', offering.college],
      [review ? '提交时间' : '举报时间', time(item.createdAt)],
    ];
    return '<section class="ga-detail-head">' +
      '<div class="ga-titleline"><h3>' + (review ? '评论复核' : '举报详情') + '</h3>' +
      pill(item.status) + '</div></section>' +
      '<dl class="ga-context">' + fields.map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + html(value) +
        '</dd></div>').join('') + '</dl>';
  }

  function commentContent(entry, review) {
    const { item, comment } = entry;
    let out = '<section class="ga-section"><div class="ga-section-title"><h4>评论原文</h4>' +
      (review ? '' : pill(comment?.status)) + '</div><blockquote>' +
      html(comment?.body ?? '评论已不可读取') + '</blockquote></section>';
    if (!review) {
      out += '<section class="ga-section"><h4>举报原因</h4><p class="ga-preserve">' + html(item.reason) + '</p></section>';
      if (item.status === 'closed') {
        const decision = { dismiss: '无违规结案', remove: '下架评论', withdrawn: '评论已撤回' };
        out += '<section class="ga-section"><h4>处置结果</h4><p class="ga-preserve">' +
          html(decision[item.decision] || '已结案') + (item.resolution ? ' · ' + html(item.resolution) : '') + '</p></section>';
      }
    } else if (comment?.reason && ['removed', 'rejected'].includes(comment.status)) {
      out += '<section class="ga-section"><h4>处理原因</h4><p class="ga-preserve">' + html(comment.reason) + '</p></section>';
    }
    return out;
  }

  function form(entry, review, stale) {
    const { item, comment, active } = entry;
    if (stale) return '<section class="ga-warning" role="status"><div><strong>案件信息已更新</strong>' +
      '<p>请重新核对最新状态，再决定是否处理。</p></div>' +
      '<button type="button" class="ga-btn" data-action="refresh">重新核对</button></section>';
    if (review ? item.status !== 'pending' : item.status !== 'open') return '';
    const disabled = !active || !comment;
    const action = (command, label, primary, unavailable) =>
      '<button type="button" class="ga-btn' + (primary ? ' ga-primary' : '') +
      '" data-action="' + command + '"' + (unavailable ? ' disabled' : '') + '>' + label + '</button>';
    return '<section class="ga-section ga-decision"><label for="ga-reason">处理说明</label>' +
      '<textarea id="ga-reason" rows="2" placeholder="' + (review ? '驳回时请写明原因，便于学生修改。' :
        '下架时请写明违反的规则及原因。') + '">' + html(view.reason) + '</textarea>' +
      (disabled ? '<small class="ga-muted">任课记录当前不可用。</small>' : '') +
      '<div class="ga-actions">' +
      (review ? action('reject', '驳回', false, !comment) + action('approve', '通过并公开', true, disabled) :
        action('dismiss', '无违规结案', false, false) + action('remove', '下架并结案', true, !comment || comment.status !== 'published')) +
      '</div></section>';
  }

  function displayOperator(operator) {
    if (!operator || operator === 'system' || operator === '系统') return '系统';
    if (['a', 'b', 'muted', 'guest', 'unverified', 'banned'].includes(operator) || /^seed[-_]/.test(operator)) return '学生';
    return operator;
  }

  function audit(comment) {
    const logs = Demo.getAudit().filter(row => row.commentId === comment?.id);
    return '<section class="ga-section ga-audit"><div class="ga-section-title"><h4>处理记录</h4>' +
      '<small>' + logs.length + ' 条</small></div>' +
      (logs.length ? '<ol>' + logs.map(row => '<li><div class="ga-event"><strong>' + html(row.action) +
        '</strong><time>' + html(time(row.at)) + '</time></div><small>' + html(displayOperator(row.operator)) + '</small>' +
        (row.reason ? '<p class="ga-preserve">' + html(row.reason) + '</p>' : '') + '</li>').join('') +
        '</ol>' : '<p class="ga-muted">暂无处理记录</p>') + '</section>';
  }

  function render() {
    const root = document.getElementById('admin-root');
    if (!root) return;
    const review = view.tab === 'review';
    const rows = cases();
    if (!view.selected && rows.length) selectRecord(rows[0]);
    const entry = view.selected;
    let detail;
    if (!entry) {
      detail = '<div class="ga-empty ga-blank"><h3>暂无可查看的案件</h3><p>可切换至全部记录查看历史处理。</p></div>';
    } else {
      const live = records().find(row => row.item.id === entry.item.id);
      detail = summary(entry, review);
      if (view.role !== 'reviewer') {
        detail += '<p class="ga-readonly">只读预览仅显示案件摘要。</p>';
      } else {
        detail += commentContent(entry, review) + form(entry, review, outdated(entry, live)) + audit(entry.comment);
      }
    }
    root.innerHTML = '<article class="ga-workspace">' + navigation() +
      '<div class="ga-main"><header class="ga-heading"><div><span class="ga-kicker">内容治理 / 学习平台</span><h2>' +
      (review ? '内容复核' : '举报工作台') + '</h2></div><span class="ga-type">授课体验评论</span></header>' +
      (view.notice ? '<p role="status" class="ga-notice' + (view.notice.error ? ' ga-error' : '') + '">' +
        html(view.notice.text) + '</p>' : '') +
      '<div class="ga-grid">' + queue(rows, review) + '<section class="ga-detail ga-box" aria-label="案件详情">' + detail +
      '</section></div></div></article>';
    root.onclick = event => {
      const target = event.target.closest('button');
      if (!target || target.disabled || !root.contains(target)) return;
      if (target.dataset.tab || target.dataset.scope) {
        clearSelection();
        if (target.dataset.tab) { view.tab = target.dataset.tab; view.scope = 'open'; }
        if (target.dataset.scope) view.scope = target.dataset.scope;
      } else if (target.dataset.record) {
        selectRecord(cases().find(row => row.item.id === target.dataset.record));
      } else if (target.dataset.action) {
        handleAction(target.dataset.action);
      }
      render();
      if (view.notice?.error && !view.reason.trim()) root.querySelector('#ga-reason')?.focus();
    };
    root.onchange = event => {
      if (!event.target.matches('[data-role]')) return;
      clearSelection();
      view.role = event.target.value;
      render();
    };
    root.oninput = event => {
      if (event.target.id === 'ga-reason') view.reason = event.target.value;
    };
  }

  function handleAction(action) {
    const entry = view.selected;
    if (view.role !== 'reviewer' || !entry) return;
    const live = records().find(row => row.item.id === entry.item.id);
    if (action === 'refresh') {
      if (live) selectRecord(live);
      else clearSelection();
      return;
    }
    if (outdated(entry, live)) {
      view.notice = { error: true, text: '当前案件已变化，请重新核对。' };
      return;
    }
    const reason = view.reason.trim();
    if (['reject', 'remove'].includes(action) && !reason) {
      view.notice = { error: true, text: action === 'reject' ? '请填写驳回原因。' : '请填写下架原因。' };
      return;
    }
    try {
      const { id, version } = entry.item;
      if (view.tab === 'review') Demo.decide(id, version, action, reason, roleName);
      else Demo.resolveReport(id, version, action, reason, roleName);
      const result = records().find(row => row.item.id === id);
      if (result) selectRecord(result);
      view.notice = { text: { approve: '评论已公开。', reject: '评论已驳回，作者可查看原因。', remove: '评论已下架，举报已结案。', dismiss: '举报已结案，评论保持公开。' }[action] };
    } catch (error) {
      view.notice = { error: true, text: error.message };
    }
  }

  window.Admin = { render, reset };
})();
