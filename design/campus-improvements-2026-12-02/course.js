(() => {
  const element = (id) => document.getElementById(id);
  const reviews = [
    { id: 1, body: '课堂用校园建筑解释采光，课后可以自己找一处做观察。' },
    { id: 2, mine: true, body: '第一次画街区平面图时，老师逐组讲解了比例。' },
    { id: 3, body: '小组调研需要提前安排半天，汇报时可以带手绘图。' },
    { id: 4, body: '阅读材料和当堂讨论对应得上，课前读完更容易参与。' },
    { id: 5, body: '每个小组都能收到一次具体的作业反馈。' },
    { id: 6, body: '最后一次外出观察让我重新留意日常经过的街巷。' },
  ];
  const pageSize = 5;
  const reported = new Set();
  let reportTarget = null;
  let withdrawn = false;
  let unconfirmed = false;
  let full = false;
  let limit = pageSize;
  let failedPage = '';
  let noticeTimer;

  function dismiss() {
    clearTimeout(noticeTimer);
    element('course-feedback').hidden = true;
    element('feedback-copy').textContent = '';
  }

  function showNotice(message, kind, milliseconds) {
    dismiss();
    const feedback = element('course-feedback');
    feedback.dataset.kind = kind;
    element('feedback-copy').setAttribute('role', kind === 'error' ? 'alert' : 'status');
    feedback.hidden = false;
    element('feedback-copy').textContent = message;
    noticeTimer = setTimeout(dismiss, milliseconds);
  }

  function render() {
    const data = reviews.filter((review) => !review.mine || !withdrawn);
    const ready = failedPage !== 'first';
    const items = ready ? data.slice(0, limit) : [];
    element('reviews-heading').textContent = full ? '公开评论' : '授课体验';
    element('page-name').textContent = full ? '全部评论' : '课程详情';
    element('review-total').textContent = ready ? data.length + ' 条公开评论' : '';
    element('reviews').replaceChildren(...items.map(reviewRow));
    element('all').hidden = !ready || full || data.length <= pageSize;
    element('all').textContent = '查看全部 ' + data.length + ' 条评论';
    element('more').hidden = !full || !!failedPage || items.length >= data.length;
    element('retry').hidden = !failedPage;
    element('retry').textContent = failedPage === 'next' ? '重试加载下一页' : '重新读取授课体验';
    element('verify').hidden = !unconfirmed;
    element('receipt').hidden = !withdrawn || full;
    element('back').hidden = !full;
  }

  function reviewRow(review) {
    const row = document.createElement('li');
    const head = document.createElement('div');
    head.className = 'course-row';
    const author = document.createElement('strong');
    author.textContent = review.mine ? '我' : '匿名同学';
    head.append(author);
    if (review.mine || !reported.has(review.id)) {
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'review-action';
      action.textContent = review.mine ? '撤回' : '举报';
      if (review.mine) {
        action.disabled = unconfirmed;
        action.addEventListener('click', () => element('withdraw').showModal());
      } else {
        action.addEventListener('click', () => {
          reportTarget = review.id;
          element('reasons').reset();
          element('send-report').disabled = true;
          element('report').showModal();
        });
      }
      head.append(action);
    }
    const body = document.createElement('p');
    body.textContent = review.body;
    row.append(head, body);
    return row;
  }

  function startScenario() {
    const scenario = element('scenario').value;
    dismiss();
    withdrawn = false;
    unconfirmed = false;
    reported.clear();
    reportTarget = null;
    full = scenario === 'next';
    limit = pageSize;
    failedPage = ['first', 'next'].includes(scenario) ? scenario : '';
    render();
    if (failedPage) showNotice('授课体验暂时无法读取，请重试。', 'error', 3000);
  }

  function finishWithdrawal() {
    unconfirmed = false;
    withdrawn = true;
    render();
    showNotice('评论已撤回。', 'success', 1500);
  }

  element('scenario').addEventListener('change', startScenario);
  element('reset').addEventListener('click', startScenario);
  element('dismiss').addEventListener('click', dismiss);
  element('retry').addEventListener('click', () => {
    if (failedPage === 'next') limit += pageSize;
    failedPage = '';
    dismiss();
    render();
  });
  element('all').addEventListener('click', () => {
    full = true;
    render();
  });
  element('more').addEventListener('click', () => {
    limit += pageSize;
    render();
  });
  element('back').addEventListener('click', () => {
    full = false;
    limit = pageSize;
    failedPage = '';
    dismiss();
    render();
  });
  element('reasons').addEventListener('change', () => {
    element('send-report').disabled = !element('reasons').elements.reason.value;
  });
  element('reasons').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!reportTarget || !element('reasons').elements.reason.value) return;
    reported.add(reportTarget);
    element('report').close();
    render();
    showNotice('举报已提交，等待平台核查。', 'success', 1500);
  });
  element('confirm-withdraw').addEventListener('click', () => {
    element('withdraw').close();
    if (element('scenario').value === 'uncertain') {
      unconfirmed = true;
      render();
      showNotice('尚未确认撤回结果，请核实本次操作。', 'uncertain', 4000);
    } else {
      finishWithdrawal();
    }
  });
  element('verify').addEventListener('click', finishWithdrawal);
  element('receipt').addEventListener('click', () => element('history').showModal());
  for (const button of document.querySelectorAll('[data-close]')) {
    button.addEventListener('click', () => element(button.dataset.close).close());
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) dismiss(); });
  window.addEventListener('pagehide', dismiss);
  startScenario();
})();
