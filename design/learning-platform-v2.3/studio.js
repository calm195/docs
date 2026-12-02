(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const session = { account: 'a', mode: 'pass' };
  window.ReviewShell = session;
  const settings = byId('demo-settings');
  const wide = window.matchMedia('(min-width: 731px)');
  settings.open = wide.matches;
  wide.addEventListener('change', event => { settings.open = event.matches; });

  function updateOfferingControl() {
    const id = Mini.offeringId();
    const button = byId('toggle-offering');
    const readable = ['a', 'b', 'muted'].includes(session.account);
    button.disabled = !id || !readable;
    button.textContent = button.disabled ? '无可操作记录' : Demo.active(id) ? '模拟停用' : '恢复启用';
  }
  function paint() {
    const admin = location.hash === '#admin';
    byId('student-stage').hidden = admin;
    byId('admin-root').hidden = !admin;
    byId('nav-admin').toggleAttribute('aria-current', admin);
    byId('nav-mini').toggleAttribute('aria-current', !admin);
    byId(admin ? 'nav-admin' : 'nav-mini').setAttribute('aria-current', 'page');
    if (admin) {
      Admin.render();
    } else {
      Mini.render();
      updateOfferingControl();
    }
  }
  byId('demo-account').addEventListener('change', event => {
    session.account = event.target.value;
    Mini.clearSession();
    paint();
  });
  byId('demo-mode').addEventListener('change', event => { session.mode = event.target.value; });
  byId('toggle-offering').addEventListener('click', () => {
    const id = Mini.offeringId();
    if (id) Demo.setActive(id, !Demo.active(id));
  });
  window.addEventListener('mininavigate', updateOfferingControl);
  window.addEventListener('demochange', paint);
  window.addEventListener('hashchange', () => {
    paint();
    window.scrollTo(0, 0);
  });
  const dialog = byId('reset-dialog');
  byId('reset-preview').addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'reset') return;
    session.account = byId('demo-account').value = 'a';
    session.mode = byId('demo-mode').value = 'pass';
    Mini.reset();
    Admin.reset();
    Demo.reset();
  });
  paint();
})();
