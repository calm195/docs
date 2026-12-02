(() => {
  'use strict';

  // 原型两端共用本页内存。关闭或刷新页面即清除输入过的演示数据。
  const offerings = [
    { id: 'ds-lin', courseId: 'ds', teacherId: 'lin', course: '数据结构', teacher: '林澄', college: '计算机学院' },
    { id: 'ds-zhou', courseId: 'ds', teacherId: 'zhou', course: '数据结构', teacher: '周宁', college: '计算机学院' },
    { id: 'algo-lin', courseId: 'algo', teacherId: 'lin', course: '算法设计', teacher: '林澄', college: '计算机学院' },
    { id: 'ds-lin2', courseId: 'ds', teacherId: 'lin2', course: '数据结构', teacher: '林澄', college: '信息工程学院' },
  ].map(Object.freeze);
  const courseVotes = {
    'ds-lin': [6, 18, 4], 'ds-zhou': [3, 7, 9], 'algo-lin': [10, 12, 3], 'ds-lin2': [2, 8, 4],
  };
  const styles = ['strict', 'balanced', 'relaxed'];
  let state;

  function commentRecord(id, offeringId, body, createdAt, status = 'published', author = 'seed-' + id) {
    return {
      id, offeringId, author, body, status, reason: '', createdAt,
      publishedAt: status === 'published' ? createdAt : null, version: 1,
    };
  }

  function initialState() {
    const comments = [
      commentRecord('c1', 'ds-lin', '每周有一次编程练习。讲评时老师会演示两种解法，我才看懂同一个问题为什么会有不同的时间复杂度。', '2026-12-01T07:30:00.000Z'),
      commentRecord('c2', 'ds-lin', '讲树的遍历时会先一起画图，再写代码。课前把递归复习一下，课堂上更容易跟上。', '2026-11-30T12:15:00.000Z'),
      commentRecord('c3', 'ds-lin', '前半学期节奏适中，图算法部分进度快一些。作业一般会在下一节课收到反馈。', '2026-11-29T03:00:00.000Z'),
      commentRecord('c4', 'ds-lin', '实验可以带自己的测试用例，老师会留一点时间让同学解释边界条件。', '2026-11-28T08:45:00.000Z'),
      commentRecord('c5', 'ds-lin', '上机课的题量有点大，我通常要在课后再花一个晚上把最后两题补完。', '2026-11-27T11:20:00.000Z'),
      commentRecord('c6', 'ds-lin', '小组演示时，老师会追问数据结构选择的理由，也会给时间修改。', '2026-12-01T08:45:00.000Z', 'pending'),
      commentRecord('c7', 'algo-lin', '动态规划从一道很小的例题讲起，再逐步写出状态转移方程。建议提前预习递推。', '2026-11-28T06:00:00.000Z'),
      commentRecord('c8', 'ds-zhou', '老师常用一组小规模输入，引导大家比较两种排序方法。', '2026-12-01T06:10:00.000Z', 'pending', 'muted'),
    ];
    const algorithmNotes = [
      '老师会先讲直观做法，再分析优化后的时间复杂度。',
      '每周习题课会用反例讲清楚贪心策略适用的条件。',
      '图算法实验可以先画出访问顺序，再动手写代码。',
      '作业批注会标出漏掉的边界条件，方便回头检查。',
      '分治部分节奏较快，课前复习递归对跟课有帮助。',
    ];
    for (let index = 0; index < 20; index++) {
      comments.push(commentRecord('algo-example-' + index, 'algo-lin',
        algorithmNotes[index % algorithmNotes.length],
        new Date(Date.UTC(2026, 10, 8 + index, 11)).toISOString()));
    }
    return {
      comments, votes: {}, disabled: new Set(), audit: [], nextId: 10, lastTime: 0,
      reports: [{
        id: 'r1', commentId: 'c5', reason: '想请审核员核实这段内容是否属于课程体验。',
        reporter: 'seed-reader', status: 'open', version: 1, createdAt: '2026-12-01T12:30:00.000Z',
        closedAt: null, decision: '', resolution: '', operator: '',
      }],
    };
  }

  function now() {
    state.lastTime = Math.max(Date.now(), Date.parse('2026-12-02T00:00:00Z'), state.lastTime + 1);
    return new Date(state.lastTime).toISOString();
  }
  function changed() { window.dispatchEvent(new Event('demochange')); }
  function check(condition, message) { if (!condition) throw new Error(message); }
  function active(id) { return offerings.some(row => row.id === id) && !state.disabled.has(id); }
  function checkActive(id) { check(active(id), '当前任课记录不可用，请重新选择老师。'); }
  function checkStudent(author) { check(['a', 'b'].includes(author), '请使用当前已认证的学生账号。'); }
  function commentById(id) {
    const row = state.comments.find(item => item.id === id);
    check(row, '评论已不可用。');
    return row;
  }
  function checkVersion(row, version) {
    check(row.version === version, '记录已更新，请刷新详情后重新核对。');
  }
  function setStatus(row, status, reason) {
    row.status = status;
    row.reason = reason;
    row.version++;
    if (status === 'published') row.publishedAt = now();
  }
  function addAudit(row, operator, action, reason) {
    state.audit.unshift({ at: now(), commentId: row.id, operator, action, reason });
  }
  function closeReport(record, decision, resolution, operator) {
    Object.assign(record, { status: 'closed', closedAt: now(), decision, resolution, operator });
    record.version++;
  }
  function closeRelatedReports(commentId, decision, reason, operator) {
    state.reports.filter(record => record.commentId === commentId && record.status === 'open')
      .forEach(record => closeReport(record, decision, reason, operator));
  }
  function removeComment(row, reason, operator) {
    setStatus(row, 'removed', reason);
    closeRelatedReports(row.id, 'remove', reason, operator);
    addAudit(row, operator, '下架评论', reason);
  }

  function submit(offeringId, author, body, mode = 'pass') {
    checkActive(offeringId);
    checkStudent(author);
    const content = String(body ?? '').trim();
    const length = Array.from(content).length;
    check(length > 0 && length <= 500, '请填写 1–500 字的授课体验。');
    const existing = state.comments.find(row => row.offeringId === offeringId && row.author === author
      && ['pending', 'published'].includes(row.status));
    if (existing) {
      check(existing.body === content, '你已在这条任课记录下发表过体验，可先撤回原评论。');
      return { ...existing };
    }
    check(mode !== 'error', '文本检测服务暂时不可用，请保留正文，稍后重试。');
    check(mode !== 'block', '内容未通过安全检测，请修改后再提交。');
    check(['pass', 'review'].includes(mode), '请选择有效的文本检测结果。');
    const row = commentRecord('c' + state.nextId++, offeringId, content, now(),
      mode === 'pass' ? 'published' : 'pending', author);
    state.comments.unshift(row);
    changed();
    return { ...row };
  }

  function withdraw(id, author) {
    const row = commentById(id);
    checkActive(row.offeringId);
    check(['a', 'b', 'muted'].includes(author), '请使用本人已认证的学生账号。');
    check(row.author === author, '只能撤回本人的评论。');
    if (row.status === 'withdrawn') return { ...row };
    check(['pending', 'published'].includes(row.status), '当前状态无法撤回，请刷新评论。');
    setStatus(row, 'withdrawn', '');
    closeRelatedReports(id, 'withdrawn', '作者已撤回评论。', '系统');
    addAudit(row, '作者本人', '撤回评论', '');
    changed();
    return { ...row };
  }

  function report(id, author, reason) {
    const row = commentById(id);
    checkActive(row.offeringId);
    checkStudent(author);
    check(row.status === 'published' && row.author !== author, '只能举报他人已公开的评论。');
    const text = String(reason ?? '').trim();
    check(text, '请填写举报原因。');
    const old = state.reports.find(record => record.commentId === id && record.reporter === author);
    if (old) return { ...old };
    const record = {
      id: 'r' + state.nextId++, commentId: id, reporter: author, reason: text,
      status: 'open', version: 1, createdAt: now(), closedAt: null, decision: '', resolution: '', operator: '',
    };
    state.reports.unshift(record);
    changed();
    return { ...record };
  }

  function decide(id, version, decision, reason, operator) {
    const row = commentById(id);
    const text = String(reason ?? '').trim();
    checkVersion(row, version);
    check(operator && operator.trim(), '请选择有权限的治理人员。');
    if (decision === 'remove') {
      check(row.status === 'published', '当前评论已不可下架。');
      check(text, '请填写下架原因。');
      removeComment(row, text, operator);
    } else {
      check(row.status === 'pending', '评论已处理或已撤回，请刷新待审队列。');
      check(decision === 'approve' || decision === 'reject', '请选择有效的审核决定。');
      if (decision === 'approve') {
        checkActive(row.offeringId);
        check(row.author !== 'muted', '作者当前处于禁言中，暂时无法公开这条评论。');
      } else {
        check(text, '请填写驳回原因，方便作者修改。');
      }
      setStatus(row, decision === 'approve' ? 'published' : 'rejected', text);
      addAudit(row, operator, decision === 'approve' ? '审核通过' : '驳回评论', text);
    }
    changed();
    return { ...row };
  }

  function resolveReport(id, version, decision, reason, operator) {
    const record = state.reports.find(item => item.id === id);
    check(record, '该举报已不可用。');
    checkVersion(record, version);
    check(operator && operator.trim(), '请选择有权限的治理人员。');
    check(record.status === 'open', '该举报已经处理，请刷新列表。');
    const row = commentById(record.commentId);
    const text = String(reason ?? '').trim();
    check(['remove', 'dismiss'].includes(decision), '请选择举报处理结果。');
    if (decision === 'remove') {
      check(row.status === 'published', '评论已不可下架，请刷新举报详情。');
      check(text, '请填写下架原因。');
      removeComment(row, text, operator);
    } else {
      closeReport(record, 'dismiss', text, operator);
      addAudit(row, operator, '举报处理完成，保留评论', text);
    }
    changed();
    return { ...record };
  }

  function vote(offeringId, author, style) {
    checkActive(offeringId);
    checkStudent(author);
    check(style === null || styles.includes(style), '请选择有效的上课风格。');
    const choices = state.votes[offeringId] || (state.votes[offeringId] = {});
    choices[author] = choices[author] === style ? null : style;
    changed();
    return getVotes(offeringId, author);
  }
  function getVotes(offeringId, author) {
    checkActive(offeringId);
    const choices = state.votes[offeringId] || {};
    const counts = {};
    styles.forEach((style, index) => {
      counts[style] = courseVotes[offeringId][index] + Object.values(choices).filter(value => value === style).length;
    });
    return { counts, my: choices[author] || null };
  }

  state = initialState();
  window.Demo = Object.freeze({
    offerings: Object.freeze(offerings),
    active, submit, withdraw, report, decide, resolveReport, vote, getVotes,
    getComments(offeringId) {
      return state.comments.filter(row => offeringId === undefined || row.offeringId === offeringId)
        .map(row => ({ ...row }))
        .sort((left, right) => (right.publishedAt || right.createdAt).localeCompare(left.publishedAt || left.createdAt));
    },
    getReports() { return state.reports.map(record => ({ ...record })); },
    getAudit() { return state.audit.map(record => ({ ...record })); },
    setActive(id, enabled) {
      check(offerings.some(row => row.id === id), '没有找到该任课记录。');
      check(typeof enabled === 'boolean', '请选择启用或停用。');
      if (active(id) === enabled) return;
      if (enabled) state.disabled.delete(id);
      else state.disabled.add(id);
      changed();
    },
    reset() { state = initialState(); changed(); },
  });
})();
