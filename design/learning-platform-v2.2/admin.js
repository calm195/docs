(() => {
  'use strict';

  const types = ['通选课', '专业必修课', '专业选修课'];
  const categories = ['人文', '科学', '艺术'];
  const creditOptions = Array.from({length:15}, (_, i) => [i + 1, (i + 1) + '学分']);
  const gradeNames = ['平时', '考试', '论文', '实验'];
  const sections = { courses: '课程管理', applications: '学习目录申请', offerings: '开课管理' };
  const kinds = { courseEdit: '完善课程学分', courseCreate: '新增课程', teacher: '新增教师', offering: '任课关系' };
  const statuses = ['待审核', '已通过', '已驳回'];
  const pageSize = 5;
  const blanks = () => ({ q: '', type: '', credits: '', category: '', teacherId: '' });
  const fresh = () => ({
    section: 'courses', filters: blanks(), page: 1, reviewStatus: '待审核', selected: null,
    candidate: null, token: null, dialog: null, notice: '', warning: false
  });
  let ui = fresh();
  const model = () => window.Learn;
  const db = () => model().state;
  const esc = value => model().escape(String(value ?? ''));
  const lookup = (list, id) => db()[list].find(item => item.id === id);
  const root = () => document.getElementById('admin');
  const read = (scope, name) => scope.elements.namedItem(name);
  const options = (items, selected, any) => {
    const entries = any == null ? [] : [['', any]];
    for (const item of items) entries.push(Array.isArray(item) ? item : [item, item]);
    return entries.map(([value, label]) => '<option value="' + esc(value) + '"' +
      (String(value) === String(selected ?? '') ? ' selected' : '') + '>' + esc(label) + '</option>').join('');
  };
  const button = (label, action, opts = {}) => '<button type="button" class="ad-btn ' +
    (opts.style || '') + '" data-action="' + action + '"' +
    (opts.id != null ? ' data-id="' + esc(opts.id) + '"' : '') +
    (opts.disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
  const pill = status => '<span class="ad-pill ' +
    ({ '待审核': 'pending', '已通过': 'approved', '已驳回': 'rejected' }[status] || '') +
    '">' + esc(status) + '</span>';
  const teacherName = id => {
    const t = lookup('teachers', id);
    return t ? t.name + ' · ' + (lookup('colleges', t.collegeId)?.name || '学院待补充') : '教师暂不可用';
  };
  const courseName = id => lookup('courses', id)?.name || '课程暂不可用';
  const selectField = (label, name, html, hideLabel = false) => '<label class="ad-field">' + (hideLabel ? '' : label) + '<select name="' + name + '"' + (hideLabel ? ' aria-label="' + esc(label) + '"' : '') + '>' + html + '</select></label>';
  const inputField = (label, name, value, attrs = '') => '<label class="ad-field">' + label + '<input name="' + name + '" value="' + esc(value) + '" ' + attrs + '></label>';
  function creditPicker(label, selected, empty, hideLabel = false) {
    const entries = [...creditOptions];
    if (Number(selected) > 15) entries.push([selected, selected + '学分']);
    entries.push(['other', '其他学分']);
    return '<div class="ad-credit-picker">' + selectField(label, 'creditsChoice', options(entries, selected, empty), hideLabel) +
      '<input name="otherCredits" aria-label="其他学分" inputmode="numeric" placeholder="输入正整数" hidden disabled value="' + esc(selected) + '"></div>';
  }
  const chosenCredits = values => values.creditsChoice === 'other' ? values.otherCredits : values.creditsChoice;
  const checkInteger = (raw, label, min = 0) => {
    const value = String(raw ?? '').trim();
    if (value === '') return null;
    const num = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(num) || num < min) {
      throw new Error(label + (min === 1 ? '须为正整数' : '须为非负整数'));
    }
    return num;
  };
  const grades = value => value ? gradeNames.map(key => key + ' ' + value[key] + '%').join(' · ') : '待补充';
  const weeks = value => value == null ? '待补充' : value + ' 周';
  const creditValue = (key, value) => value == null || value === '' ? '待补充' : key === 'credits' ? value + '分' : value;
  const submittedDate = iso => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('zh-CN',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'});
  };
  const msg = (message, warning = false) => { ui.notice = message; ui.warning = warning; };
  const setApp = id => {
    ui.selected = id;
    ui.token = id ? model().reviewToken(id) : null;
    ui.candidate = null;
  };
  const selectedApp = () => lookup('apps', ui.selected);
  const currentOffer = app => lookup('offerings', app.targetId) || db().offerings.find(o =>
    o.courseId === app.facts.courseId && o.teacherId === app.facts.teacherId);
  const appTitle = app => {
    if (app.kind === 'courseEdit') return app.base?.name || courseName(app.targetId);
    if (app.kind === 'offering') return courseName(app.facts.courseId);
    return app.facts.name;
  };
  const candidates = app => {
    if (app.kind === 'courseCreate') return db().courses.filter(c =>
      c.enabled !== false && c.name.trim() === app.facts.name.trim() && c.type === app.facts.type);
    if (app.kind === 'teacher') return db().teachers.filter(t =>
      t.enabled !== false && t.name.trim() === app.facts.name.trim() && t.collegeId === app.facts.collegeId);
    return [];
  };
  function icon(key) {
    const paths = {
      courses: '<path d="M3 4h6a4 4 0 0 1 3 1.5A4 4 0 0 1 15 4h6v14h-6a4 4 0 0 0-3 1.5A4 4 0 0 0 9 18H3Z"/><path d="M12 5.5v14"/>',
      applications: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8.5 10h7M8.5 14h5"/>',
      offerings: '<path d="m3 8 9-5 9 5-9 5zM6 10v5c3 3 9 3 12 0v-5M21 8v7"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + paths[key] + '</svg>';
  }
  function heading(title, subtitle, action = '') {
    return '<header class="ad-heading"><div><h2>' + title + '</h2><p>' + subtitle + '</p></div>' + action + '</header>';
  }
  function courseRows() {
    const f = ui.filters;
    const items = model().filterCourses({ q: f.q, type: f.type, credits: f.credits === '' ? '' : Number(f.credits), category: f.category });
    return f.teacherId ? items.filter(c => db().offerings.some(o => o.courseId === c.id && o.teacherId === f.teacherId)) : items;
  }
  function catalog() {
    const f = ui.filters;
    const rows = courseRows();
    const pages = Math.max(1, Math.ceil(rows.length / pageSize));
    ui.page = Math.min(ui.page, pages);
    return heading('课程管理', '维护课程档案与学分，查询各类课程的登记情况。', button('＋ 新增课程', 'course-new', {style:'primary'})) +
      '<form class="ad-card ad-filters" id="ad-course-filters">' +
      inputField('课程或教师关键词', 'q', f.q, 'placeholder="输入关键词"') +
      selectField('课程类型', 'type', options(types, f.type, '全部课程类型'), true) +
      selectField('通选课学分类别', 'category', options(categories, f.category, '全部类别'), true) +
      selectField('开课教师', 'teacherId', options(db().teachers.map(t=>[t.id, teacherName(t.id)]), f.teacherId, '全部教师'), true) +
      '<div class="ad-credit-filter">' + creditPicker('学分', f.credits, '不限学分', true) + button('清空筛选','clear-filters') + '</div>' +
      '<button class="ad-btn primary">查询</button></form>' +
      '<section class="ad-card"><div class="ad-section-head"><h3>课程目录</h3><small>共 ' + rows.length + ' 门</small></div>' +
      (rows.length ? '<div class="ad-table-wrap"><table class="ad-table"><thead><tr><th>课程名称</th><th>课程类型</th><th>学分</th><th>操作</th></tr></thead><tbody>' +
        rows.slice((ui.page-1)*pageSize, ui.page*pageSize).map(c => '<tr><td><span class="ad-title">' + esc(c.name) +
        '</span></td><td>' + esc(c.type) + '</td><td>' + esc(model().creditLabel(c)) +
        '</td><td>' + button('编辑','course-edit',{style:'link', id:c.id}) + '</td></tr>').join('') + '</tbody></table></div>' :
        '<div class="ad-empty">没有符合条件的课程。<br>' + button('清空筛选','clear-filters',{style:'link'}) + '</div>') +
      '<div class="ad-foot"><span>第 ' + ui.page + ' / ' + pages + ' 页</span><div class="ad-buttons">' +
      button('上一页','prev',{style:'subtle',disabled:ui.page<=1}) + button('下一页','next',{style:'subtle',disabled:ui.page>=pages}) +
      '</div></div></section>';
  }
  function offeringList() {
    return heading('开课管理', '按开课记录维护教师、课程及已核实的教学信息。', button('＋ 新建开课','offer-new',{style:'primary'})) +
      '<section class="ad-card"><div class="ad-section-head"><h3>任课关系</h3><small>共 ' + db().offerings.length + ' 条</small></div>' +
      '<div class="ad-table-wrap"><table class="ad-table"><thead><tr><th>所属课程 / 开课教师</th><th>计分占比</th><th>课室 / 实验周数</th><th>操作</th></tr></thead><tbody>' +
      db().offerings.map(o => '<tr><td><span class="ad-title">' + esc(courseName(o.courseId)) + '</span><small>' + esc(teacherName(o.teacherId)) +
        '</small></td><td>' + esc(grades(o.grading)) + '</td><td>' + esc(weeks(o.classroom)) + ' / ' + esc(weeks(o.lab)) +
        '</td><td>' + button('编辑','offer-edit',{style:'link', id:o.id}) + '</td></tr>').join('') +
      '</tbody></table></div></section>';
  }
  function compare(app) {
    const c = lookup('courses', app.targetId);
    if (!c) return '<p class="ad-muted">目标课程已不可用。</p>';
    return '<div class="ad-actions"><div><h4>正式课程</h4><p class="ad-desc">' + esc(c.name) + ' · ' + esc(c.type) +
      '</p></div>' + button('编辑正式课程','course-edit',{style:'link', id:c.id}) + '</div>' +
      '<div class="ad-table-wrap"><table class="ad-table"><thead><tr><th>字段</th><th>提交时的值</th><th>申请值</th><th>当前正式值</th></tr></thead><tbody>' +
      [['学分','credits'],['通选类别','category']].map(([label,key]) => {
        const changed = Object.hasOwn(app.facts,key);
        const request = app.facts[key] === null ? '申请清空' : creditValue(key,app.facts[key]);
        const status = !changed ? '' : app.facts[key] === c[key] ? '已一致' : app.base?.[key] !== c[key] ? '提交后有变更' : '';
        return '<tr><th>' + label + '</th><td>' + esc(key==='category' && app.base?.type!=='通选课' ? '不适用' : creditValue(key,app.base?.[key])) +
          '</td><td>' + (changed ? '<strong>' + esc(request) + '</strong>' : '<span class="ad-muted">未申请修改</span>') +
          '</td><td>' + esc(key === 'category' && c.type !== '通选课' ? '不适用' : creditValue(key,c[key])) +
          (status ? '<small>' + status + '</small>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function createCompare(app) {
    const list = candidates(app);
    if (!list.some(c=>c.id===ui.candidate)) ui.candidate = list[0]?.id || null;
    const c = list.find(c=>c.id===ui.candidate);
    const fields = app.kind === 'teacher'
      ? '<p>' + esc(app.facts.name) + ' · ' + esc(lookup('colleges',app.facts.collegeId)?.name || '学院待补充') + '</p>'
      : '<div class="ad-table-wrap"><table class="ad-table"><thead><tr><th>字段</th><th>申请值</th>' + (c ? '<th>已有课程</th>' : '') +
        '</tr></thead><tbody>' + [['课程类型','type'],['学分','credits'],['通选类别','category']].map(([label,key])=>
        '<tr><th>' + label + '</th><td>' + esc(key === 'category' && app.facts.type !== '通选课' ? '不适用' :
          Object.hasOwn(app.facts,key) ? creditValue(key,app.facts[key]) : '原申请未填写') +
        '</td>' + (c ? '<td>' + esc(key==='category' && c.type!=='通选课' ? '不适用' : creditValue(key,c[key])) + '</td>' : '') +
        '</tr>').join('') + '</tbody></table></div>';
    return (list.length ? '<label class="ad-field">同名候选<select id="ad-candidate">' +
      options(list.map(c=>[c.id,c.name + ' · ' + (app.kind==='teacher' ? teacherName(c.id) : c.type) + ' · ' + c.id]),ui.candidate) +
      '</select></label>' : '') + fields + (c ? '<p class="ad-desc">采用已有条目会关联所选档案，保留其正式值。</p>' : '');
  }
  function offeringFacts(app) {
    const o = currentOffer(app);
    return '<div class="ad-readonly"><strong>' + esc(courseName(app.facts.courseId)) + '</strong><span>' + esc(teacherName(app.facts.teacherId)) +
      '</span><small>' + (o ? '关联开课 ' + esc(o.id) : '新增任课关系') + '</small></div>' +
      '<div class="ad-table-wrap"><table class="ad-table"><thead><tr><th>教学字段</th><th>申请值</th><th>当前值</th></tr></thead><tbody>' +
      [['计分占比','grading'],['课室周数','classroom'],['实验周数','lab']].map(([label,key])=> {
        const format = key==='grading' ? grades : weeks;
        return '<tr><th>' + label + '</th><td>' + esc(app.facts[key] == null ? '本次未填' : format(app.facts[key])) + '</td><td>' + esc(format(o?.[key])) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function detail(app) {
    if (!app) return '<section class="ad-card"><div class="ad-empty">此状态下暂无申请。</div></section>';
    const pending = app.status === '待审核';
    const outdated = pending && model().reviewToken(app.id) !== ui.token;
    const candidate = candidates(app).length > 0;
    const invalidCategory = app.kind === 'courseEdit' && Object.hasOwn(app.facts,'category') && lookup('courses',app.targetId)?.type !== '通选课';
    const facts = app.kind === 'courseEdit' ? compare(app) : app.kind === 'offering' ? offeringFacts(app) : createCompare(app);
    return '<section class="ad-card"><div class="ad-section-head"><div><small>' + kinds[app.kind] + ' · ' + esc(app.id) +
      '</small><h3>' + esc(appTitle(app)) + '</h3></div>' + pill(app.status) + '</div><div class="ad-review-body">' + facts +
      (app.note ? '<p class="ad-desc">申请说明　' + esc(app.note) + '</p>' : '') +
      (outdated ? '<div class="ad-status warn" role="status">正式资料已更新。请重新核对后处理。 ' + button('重新核对','refresh-review',{style:'subtle'}) + '</div>' : '') +
      (pending && invalidCategory ? '<div class="ad-status warn">课程现为专业课，此申请中的通选类别已不适用。</div>' : '') +
      (pending ? '<div class="ad-actions"><div class="ad-buttons">' + button(candidate ? '确认为不同条目并新建' : app.kind === 'courseEdit' ? '通过并更新课程' : app.kind === 'offering' && currentOffer(app) ? '通过并核对任课关系' : '通过并发布',
        'approve',{style:candidate ? '' : 'primary',disabled:outdated || invalidCategory}) +
        (candidate ? button('采用已有条目','adopt',{style:'primary',disabled:outdated}) : '') + '</div>' +
        button('驳回申请','reject',{style:'danger',disabled:outdated}) + '</div>' :
        '<div class="ad-readonly"><small>审核结果</small><strong>' + esc(app.status) + '</strong>' +
        (app.reason ? '<span>驳回原因　' + esc(app.reason) + '</span>' : '') +
        (app.result ? '<span>关联记录　' + esc(app.result) + '</span>' : '') + '</div>') + '</div></section>';
  }
  function reviews() {
    const list = db().apps.filter(app => app.status === ui.reviewStatus);
    if (!list.some(app=>app.id===ui.selected)) setApp(list[0]?.id || null);
    return heading('学习目录申请','核对学生提交的课程、教师和任课信息，处理后向申请人反馈结果。') +
      '<div class="ad-card ad-section-head" style="margin-bottom:14px" role="group" aria-label="申请状态"><div class="ad-buttons">' +
      statuses.map(s => button(s + ' ' + db().apps.filter(a=>a.status===s).length,'review-status',{id:s,style:s===ui.reviewStatus?'primary':''})).join('') +
      '</div></div><div class="ad-review"><section class="ad-card"><div class="ad-section-head"><h3>申请队列</h3><small>' + list.length + ' 条</small></div>' +
      '<div class="ad-review-list">' + (list.length ? list.map(a=>'<button type="button" class="ad-item" data-action="select-app" data-id="' +
        esc(a.id) + '" aria-pressed="' + (ui.selected===a.id) + '"><span class="ad-item-title">' + esc(appTitle(a)) +
        '</span><small>' + esc(kinds[a.kind]) + ' · ' + esc(a.id) + '<time datetime="' + esc(a.created) + '">' + esc(submittedDate(a.created)) + '</time></small></button>').join('') :
        '<p class="ad-empty">暂无申请</p>') + '</div></section>' + detail(selectedApp()) + '</div>';
  }
  function courseEditor(c) {
    const type = c?.type || '通选课';
    return inputField('课程名称','name',c?.name,'required maxlength="100" autocomplete="off"') +
      '<div class="ad-row">' + selectField('课程类型','type',options(types,type)) +
      creditPicker('学分（选填）', c?.credits, c?.credits == null ? '暂不填写' : '清空学分') + '</div>' +
      '<div id="ad-category-row"' + (type==='通选课' ? '' : ' hidden') + '>' +
      selectField('通选课学分类别（选填）','category',options(categories,c?.category,'待补充')) + '</div>' +
      '<p class="ad-desc" id="ad-type-hint"' + (type==='通选课' ? ' hidden' : '') + '>专业课只登记学分。保存后将清除原通选类别。</p>';
  }
  function offeringEditor(o) {
    return (o ? '<div class="ad-readonly"><small>所属课程</small><strong>' + esc(courseName(o.courseId)) +
      '</strong></div><div class="ad-readonly"><small>开课教师</small><strong>' + esc(teacherName(o.teacherId)) + '</strong></div>' :
      selectField('所属课程','courseId',options(db().courses.filter(c=>c.enabled!==false).map(c=>[c.id,c.name+' · '+c.type]),'','请选择课程')) +
      selectField('开课教师','teacherId',options(db().teachers.filter(t=>t.enabled!==false).map(t=>[t.id,teacherName(t.id)]),'','请选择教师'))) +
      '<div class="ad-row">' + inputField('课室周数','classroom',o?.classroom,'inputmode="numeric" placeholder="待补充"') +
      inputField('实验周数','lab',o?.lab,'inputmode="numeric" placeholder="待补充"') + '</div>' +
      selectField('计分方式','known',options([['unknown','待补充'],['known','已知占比']],o?.grading ? 'known' : 'unknown')) +
      '<div id="ad-grade-row"' + (o?.grading ? '' : ' hidden') + '><div class="ad-row">' +
      gradeNames.map(k=>inputField(k+'（%）',k,o?.grading?.[k],'inputmode="numeric"')).join('') +
      '</div><p class="ad-desc">四项占比合计须为 100%。</p></div>';
  }
  function dialogHtml() {
    const d = ui.dialog;
    if (!d) return '';
    let title, body, confirm;
    if (d.kind === 'course') {
      title = d.record ? '编辑课程' : '新增课程';
      body = courseEditor(d.record);
      confirm = '保存课程';
    } else if (d.kind === 'offering') {
      title = d.record ? '编辑开课' : '新建开课';
      body = offeringEditor(d.record);
      confirm = '保存开课';
    } else if (d.kind === 'reject') {
      title = '驳回申请';
      body = '<p>' + esc(appTitle(selectedApp())) + '</p><label class="ad-field">驳回原因<textarea required name="reason" maxlength="500" rows="3" placeholder="请说明需要申请人核对的事项"></textarea></label>';
      confirm = '确认驳回';
    } else {
      title = '确认新建同名条目';
      body = '<p>目录已有同名条目。请确认这是不同的课程或教师，确认后将新建独立档案。</p>';
      confirm = '确认是不同条目并发布';
    }
    return '<dialog class="ad-dialog" aria-labelledby="ad-dialog-title"><form class="ad-form" id="ad-modal-form">' +
      '<div class="ad-form-head"><h3 id="ad-dialog-title">' + title + '</h3>' + button('关闭','close-editor',{style:'link'}) +
      '</div>' + body + '<p class="ad-form-error" role="alert"></p><div class="ad-buttons end">' + button('取消','close-editor') +
      '<button type="submit" class="ad-btn ' + (d.kind==='reject' ? 'danger' : 'primary') + '">' + confirm + '</button></div></form></dialog>';
  }
  let triggerKey = null;
  function openDialog(kind, id, trigger) {
    triggerKey = {action:trigger.dataset.action,id:trigger.dataset.id};
    const record = id ? lookup(kind === 'course' ? 'courses' : 'offerings',id) : null;
    ui.dialog = {kind, record: record ? {...record} : null};
    render();
    root().querySelector('.ad-dialog input, .ad-dialog select, .ad-dialog textarea')?.focus();
  }
  function closeDialog() {
    root().querySelector('dialog')?.close();
    ui.dialog = null;
    render();
    if (triggerKey) {
      [...root().querySelectorAll('[data-action]')].find(b => b.dataset.action===triggerKey.action && b.dataset.id===triggerKey.id)?.focus();
    }
    triggerKey = null;
  }
  function render() {
    const container = root();
    if (!container) return;
    const body = ui.section==='courses' ? catalog() : ui.section==='offerings' ? offeringList() : reviews();
    container.innerHTML = '<div class="ad-shell"><aside class="ad-rail"><div class="ad-brand"><div class="ad-mark" aria-hidden="true">鲤</div><div><strong>鲤源池</strong><small>运营管理后台</small></div></div><div class="ad-rail-label">学习平台</div>' +
      '<nav class="ad-nav" aria-label="学习平台管理">' + Object.entries(sections).map(([key,label])=>
        '<button type="button" data-action="navigate" data-id="' + key + '"' + (key===ui.section?' aria-current="page"':'') + '>' + icon(key) + label + '</button>').join('') +
      '</nav></aside><div class="ad-stage"><div class="ad-topbar"><span>学习平台</span><span aria-hidden="true">/</span><b>' + sections[ui.section] +
      '</b><span class="ad-role">运营审核员</span></div><div class="ad-main">' +
      (ui.notice ? '<div class="ad-status' + (ui.warning?' warn':'') + '" role="status">' + esc(ui.notice) + '</div>' : '') +
      body + '</div></div></div>' + dialogHtml();
    if (ui.dialog) container.querySelector('dialog').showModal();
  }
  function applyFilters(form, changed) {
    const values = Object.fromEntries(new FormData(form));
    values.credits = chosenCredits(values);
    if (changed==='category' && values.category) values.type='通选课';
    if (changed==='type' && values.type!=='通选课') values.category='';
    checkInteger(values.credits,'学分',1);
    ui.filters = values;
    ui.page = 1;
    msg('');
    render();
  }
  function decide(action, extra = {}) {
    const app = model().decide(ui.selected,{action,token:ui.token,...extra});
    ui.reviewStatus = app.status;
    setApp(app.id);
    ui.dialog = null;
    msg(action==='reject' ? '申请已驳回，原因已写入本人回执。' : action==='adopt' ? '已关联已有条目，正式档案保留原值。' : '申请已通过，处理结果已写入本人回执。');
    render();
  }
  function submitEditor(form) {
    const d = ui.dialog;
    const data = Object.fromEntries(new FormData(form));
    const original = d.record;
    const ref = original ? {id:original.id,expectedVersion:original.version} : {};
    if (d.kind==='reject') { decide('reject',{reason:data.reason}); return; }
    if (d.kind==='distinct') { decide('approve',{confirmDistinct:true}); return; }
    if (d.kind==='course') {
      const row = model().saveCourse({...ref,name:data.name,type:data.type,credits:checkInteger(chosenCredits(data),'学分',1),
        category:data.type==='通选课' ? data.category || null : null});
      msg('已保存《' + row.name + '》。');
    } else {
      const grading = data.known==='known' ? Object.fromEntries(gradeNames.map(k=>[k,checkInteger(data[k],k+'占比')])) : null;
      model().saveOffering({...ref,courseId:original?.courseId || data.courseId,teacherId:original?.teacherId || data.teacherId,
        classroom:checkInteger(data.classroom,'课室周数'),lab:checkInteger(data.lab,'实验周数'),grading});
      msg('已保存开课信息。');
    }
    closeDialog();
  }
  function sameNameExists(app) {
    const list = app.kind==='courseCreate' ? db().courses : app.kind==='teacher' ? db().teachers : [];
    return list.some(item=> item.name === app.facts.name);
  }
  function action(buttonEl) {
    const {action:key,id} = buttonEl.dataset;
    switch (key) {
      case 'navigate': ui.section=id; msg(''); render(); break;
      case 'course-new': case 'course-edit': openDialog('course',id,buttonEl); break;
      case 'offer-new': case 'offer-edit': openDialog('offering',id,buttonEl); break;
      case 'close-editor': closeDialog(); break;
      case 'clear-filters': ui.filters=blanks(); ui.page=1; msg(''); render(); break;
      case 'prev': ui.page--; render(); break;
      case 'next': ui.page++; render(); break;
      case 'review-status': ui.reviewStatus=id; setApp(null); msg(''); render(); break;
      case 'select-app': setApp(id); msg(''); render(); break;
      case 'refresh-review': setApp(ui.selected); msg('已读取最新正式值，请核对申请后处理。'); render(); break;
      case 'reject': openDialog('reject',null,buttonEl); break;
      case 'approve':
        if (sameNameExists(selectedApp())) openDialog('distinct',null,buttonEl);
        else decide('approve');
        break;
      case 'adopt': decide('adopt',{targetId:ui.candidate}); break;
    }
  }
  function listen(container) {
    container.addEventListener('click', event => {
      const buttonEl = event.target.closest('button[data-action]');
      if (!buttonEl || buttonEl.disabled) return;
      try { action(buttonEl); } catch (e) { msg(e.message,true); render(); }
    });
    container.addEventListener('change', event => {
      const el = event.target;
      if (el.id==='ad-candidate') { ui.candidate=el.value; render(); return; }
      if (el.name==='creditsChoice') {
        const input = read(el.form,'otherCredits');
        input.hidden = input.disabled = el.value !== 'other';
        if (!input.hidden) { input.focus(); return; }
      }
      if (el.form?.id==='ad-course-filters' && el.tagName==='SELECT') {
        try { applyFilters(el.form,el.name); }
        catch (e) { const input=read(el.form,'otherCredits'); input.setCustomValidity(e.message); input.reportValidity(); }
      }
      if (el.form?.id!=='ad-modal-form') return;
      if (el.name==='type') {
        container.querySelector('#ad-category-row').hidden = el.value!=='通选课';
        container.querySelector('#ad-type-hint').hidden = el.value==='通选课';
        if (el.value!=='通选课') read(el.form,'category').value='';
      }
      if (el.name==='known') container.querySelector('#ad-grade-row').hidden=el.value!=='known';
    });
    container.addEventListener('input', event => { if (event.target.setCustomValidity) event.target.setCustomValidity(''); });
    container.addEventListener('cancel', event => {
      if (!event.target.matches('.ad-dialog')) return;
      event.preventDefault();
      closeDialog();
    }, true);
    container.addEventListener('submit', event => {
      event.preventDefault();
      const form = event.target;
      try {
        if (form.id==='ad-course-filters') applyFilters(form,null);
        if (form.id==='ad-modal-form') submitEditor(form);
      } catch (e) {
        if (form.id==='ad-course-filters') {
          const field=read(form,'otherCredits'); field.setCustomValidity(e.message); field.reportValidity();
        } else form.querySelector('.ad-form-error').textContent=e.message;
      }
    });
  }
  window.renderAdmin = (reset = false) => {
    if (reset) { ui = fresh(); triggerKey = null; }
    const container = root();
    if (!container || !model()) return;
    if (!container.dataset.adBound) { listen(container); container.dataset.adBound='1'; }
    render();
  };
})();
