(() => {
  'use strict'
  const $ = () => window.Learn
  const state = () => $().state
  const h = (v) => $().escape(v == null ? '' : String(v))
  const courseTypes = ['通选课', '专业必修课', '专业选修课']
  const categories = ['人文', '科学', '艺术']
  const creditValues = Array.from({ length: 15 }, (_, index) => [
    String(index + 1), (index + 1) + '学分',
  ])
  const creditOptions = [['', '不限学分'], ...creditValues]
  const styles = ['严格', '平和', '放松']
  const grades = ['平时', '考试', '论文', '实验']
  const names = { courseEdit: '完善课程学分', courseCreate: '新增课程', teacher: '新增教师', offering: '任课关系' }
  const sizes = { courses: 4, teachers: 4 }
  const resourceTitles = { plaza: '资料', topic: '学习专题', resourceResults: '资料列表', material: '资料详情' }
  const titleMap = { ...resourceTitles, courses: '资料', teachers: '教师名录', course: '课程详情', teacher: '教师详情', courseEdit: '完善学分信息', courseCreate: '新增课程', teacherForm: '新增教师', offering: '任课信息申请', pick: '选择条目', profile: '个人中心', apps: '我的学习申请', app: '申请详情', wishes: '我的应愿' }
  let history, queries, limits, status, message, lastRendered, resourceRoots, activeSection
  function reset() {
    resourceRoots = { courses: { page: 'courses' }, plaza: { page: 'plaza' } }
    activeSection = 'courses'
    history = [resourceRoots.courses]
    lastRendered = null
    queries = { courses: { q: '', type: '', category: '', credits: '' }, teachers: { q: '', collegeId: '' } }
    limits = { ...sizes }
    status = ''
    message = ''
  }
  reset()
  const here = () => history[history.length - 1]
  const course = (id) => state().courses.find((c) => c.id === id)
  const teacher = (id) => state().teachers.find((t) => t.id === id)
  const offering = (id) => state().offerings.find((o) => o.id === id)
  const college = (id) => state().colleges.find((c) => c.id === id)?.name || '学院待补充'
  const active = (row) => !!row && row.enabled !== false
  const validOffering = (o) => active(o) && active(course(o.courseId)) && active(teacher(o.teacherId))
  const myApps = () => state().apps.filter((a) => a.owner === $().user)
  const app = (id) => myApps().find((a) => a.id === id)
  const credit = (c) => $().creditLabel(c)
  function open(page, data = {}) {
    message = ''
    history.push({ page, ...data })
    draw()
  }
  function root(page) {
    message = ''
    if (Object.hasOwn(resourceRoots, page)) activeSection = page
    history = [resourceRoots[page] || { page }]
    draw()
  }
  function back() {
    message = ''
    if (history.length > 1) history.pop()
    draw()
  }
  function goTop() { window.scrollTo(0, here().scrollY || 0) }
  function fail(e) {
    message = e.message || String(e)
    draw()
    const region = document.querySelector('#mini .m-alert')
    if (region) region.scrollIntoView({ block: 'nearest' })
  }
  function button(action, label, id = '', cls = 'm-secondary', attrs = '') {
    return '<button type="button" class="' + cls + '" data-m-action="' + action + '" data-id="' + h(id) + '" ' + attrs + '>' + h(label) + '</button>'
  }
  function row(action, id, name, sub = '', badge = '') {
    return '<button type="button" class="m-row" data-m-action="' + action + '" data-id="' + h(id) + '"><span class="m-rowcopy"><strong>' + h(name) + '</strong>' + (sub ? '<small class="m-sub">' + h(sub) + '</small>' : '') + '</span>' + (badge ? '<span class="m-tag' + (badge.includes('待补充') ? ' unknown' : '') + '">' + h(badge) + '</span>' : '') + '<span class="m-arrow" aria-hidden="true">›</span></button>'
  }
  const rows = (items) => '<div class="m-rows">' + items.join('') + '</div>'
  const panel = (body) => '<div class="m-section m-panel">' + body + '</div>'
  const head = (title, side = '') => '<div class="m-heading"><h3>' + h(title) + '</h3>' + side + '</div>'
  const note = (s) => '<p class="m-note">' + h(s) + '</p>'
  const empty = (s) => '<p class="m-empty">' + h(s) + '</p>'
  const fixed = (name, sub) => '<div class="m-fixed m-rowcopy"><strong>' + h(name) + '</strong><small class="m-sub">' + h(sub) + '</small></div>'
  function opts(values, value) {
    return values.map((v) => {
      const [id, label] = Array.isArray(v) ? v : [v, v]
      return '<option value="' + h(id) + '"' + (String(value ?? '') === String(id) ? ' selected' : '') + '>' + h(label) + '</option>'
    }).join('')
  }
  function select(label, key, values, value, hideLabel = false) {
    return '<label class="m-field">' + (hideLabel ? '' : h(label)) +
      '<select data-m-field="' + key + '"' + (hideLabel ? ' aria-label="' + h(label) + '"' : '') + '>' + opts(values, value) + '</select></label>'
  }
  function editCreditOptions(value, original) {
    const result = [['', original == null ? '暂不填写' : '清空学分'], ...creditValues]
    for (const credit of new Set([String(original ?? ''), String(value ?? '')])) {
      if (!result.some(([key]) => key === credit)) result.push([credit, credit + '学分'])
    }
    return result
  }
  function input(label, key, value, placeholder = '', numeric = false, maxlength = '') {
    return '<label class="m-field">' + h(label) + '<input data-m-field="' + key + '" value="' + h(value) + '" placeholder="' + h(placeholder) + '"' + (numeric ? ' inputmode="numeric"' : '') + (maxlength ? ' maxlength="' + maxlength + '"' : '') + '></label>'
  }
  function remark(value, placeholder = '填写供审核员核对的信息') {
    return '<label class="m-field">核对说明（选填）<textarea data-m-field="note" maxlength="200" placeholder="' + h(placeholder) + '">' + h(value) + '</textarea></label>'
  }
  function hero(name, copy) {
    return '<header class="m-hero"><img src="../prototypes-v2/assets/illustrations/pavilion.png" alt=""><h2>' + h(name) + '</h2><p>' + h(copy) + '</p></header>'
  }
  function facts(pairs) {
    return '<dl class="m-keyvalue">' + pairs.map(([k, v]) => '<dt>' + h(k) + '</dt><dd>' + h(v) + '</dd>').join('') + '</dl>'
  }
  function tabs(page) {
    return '<nav class="m-tabs" aria-label="资料首页">' + [['courses', '学习平台'], ['plaza', '资料广场']].map(([key, label]) => button('tab', label, key, '', key === page ? 'aria-current="page"' : '')).join('') + '</nav>'
  }
  function learningHome() {
    const topics = [['award', '评优'], ['postgraduate', '保研考研'], ['civil_service', '考公']]
    return tabs('courses') + hero('学习平台', '查课程、看开课老师，按学习目标找资料。') +
      '<nav class="m-topic-links" aria-label="学习专题">' + topics.map(([key, label]) => button('resource-topic', label, key, 'm-secondary')).join('') + '</nav>' +
      rows([row('teachers', '', '教师名录')])
  }
  const courseRow = (c) => row('course', c.id, c.name, c.type, credit(c))
  const teacherRow = (t) => row('teacher', t.id, t.name, college(t.collegeId))
  function catalog(p) {
    const isCourse = p === 'courses'
    const q = queries[p], draft = here().searchDraft || {}
    const results = isCourse ? $().filterCourses(q) : $().filterTeachers(q)
    const list = results.slice(0, limits[p]).map(isCourse ? courseRow : teacherRow)
    const selectCollege = () => '<div class="m-college-filter' + (q.collegeId ? ' has-selection' : '') + '">' +
      select('所属学院', 'collegeId', [['', '全部学院'], ...state().colleges.filter(active).map((c) => [c.id, c.name])], q.collegeId, true) + '</div>'
    return (isCourse ? learningHome() : hero('教师名录', '按姓名或所属学院查找教师。')) +
      panel('<div class="m-search"><input aria-label="' + (isCourse ? '课程或教师关键词' : '教师或学院关键词') + '" data-m-field="q" value="' + h(draft.q ?? q.q) + '" placeholder="' + (isCourse ? '搜索课程或教师' : '搜索教师姓名或学院') + '">' + button('search', '查询', '', 'm-primary') + '</div>' +
        (isCourse ? '<div class="m-fields m-course-pickers">' +
          select('课程类型', 'type', [['', '全部课程类型'], ...courseTypes], q.type, true) +
          select('通选课学分类别', 'category', [['', '全部类别'], ...categories], q.category, true) + '</div>' +
          '<div class="m-fields m-course-pickers">' + select('学分', 'credits', creditOptions, q.credits, true) +
          button('clear', '清空筛选') + '</div>' :
          '<div class="m-college-controls">' + selectCollege() + button('clear', '清空筛选') + '</div>')) +
      '<section class="m-section">' + head(isCourse ? '课程列表' : '教师列表', '<small>共 ' + results.length + ' ' + (isCourse ? '门' : '位') + '</small>') +
      (list.length ? rows(list) : empty(isCourse ? '没有符合条件的课程。可以更换或清空筛选。' : '没有符合条件的教师。可以更换学院或清空筛选。')) +
      (results.length > limits[p] ? button('more', '加载更多') : '') + '</section>'
  }
  function courseDetail(r) {
    const c = course(r.id)
    if (!active(c)) return empty('该课程当前不可查看。')
    const list = state().offerings.filter((o) => o.courseId === c.id && validOffering(o))
    if (!r.offeringId && list.length) r.offeringId = list[0].id
    const o = list.find((v) => v.id === r.offeringId)
    let body = panel(head(c.name) + facts([['课程类型', c.type], ['学分', c.credits == null ? '待补充' : c.credits + '分'], ...(c.type === '通选课' ? [['学分类别', c.category || '待补充']] : [])]) + button('editCredits', '完善学分信息', c.id)) +
      '<section class="m-section">' + head('开课教师', button('addOfferingForCourse', '＋ 补充任课教师', c.id, 'm-textbutton'))
    if (!list.length) return body + empty('暂无开课教师。') + '</section>'
    body += '<div class="m-chips">' + list.map((item) => {
      const t = teacher(item.teacherId)
      return button('showOffering', t.name + ' · ' + college(t.collegeId), item.id, 'm-chip', 'aria-pressed="' + (item.id === r.offeringId) + '"')
    }).join('') + '</div>'
    if (!o) return body + empty('原任课记录当前不可查看，请选择其他开课。') + '</section>'
    const t = teacher(o.teacherId)
    const displayWeeks = (n, lab) => n == null ? '待补充' : n === 0 && lab ? '0 周 · 无实验' : n + ' 周'
    return body + panel(head(t.name, button('teacher', '教师档案 ›', t.id, 'm-textbutton')) + note(college(t.collegeId)) +
      facts([['课室周数', displayWeeks(o.classroom)], ['实验周数', displayWeeks(o.lab, true)], ['计分占比', gradeLabel(o.grading)]]) +
      (o.classroom == null || o.lab == null || !o.grading ? button('fillOffering', '补充教学信息', o.id) : '') +
      '<div class="m-section m-split"><h4>上课风格评价</h4><div class="m-chips">' + styles.map((s) => button('vote', s + ' ' + (o.votes[s] ?? 0), s, 'm-chip', 'aria-pressed="' + (o.mine[$().user] === s) + '"')).join('') +
      '</div>' + note('每人一票。再次点击已选项可撤票。') + '</div>') + '</section>'
  }
  function gradeLabel(g) {
    return g ? grades.map((k) => k + ' ' + g[k] + '%').join(' · ') : '待补充'
  }
  function teacherDetail(r) {
    const t = teacher(r.id)
    if (!active(t)) return empty('该教师当前不可查看。')
    const os = state().offerings.filter((o) => o.teacherId === t.id && validOffering(o))
    return panel(head(t.name) + note(college(t.collegeId))) + head('开设课程', button('addOfferingForTeacher', '＋ 补充任教课程', t.id, 'm-textbutton')) +
      (os.length ? rows(os.map((o) => { const c = course(o.courseId); return row('offCourse', o.id, c.name, c.type, credit(c)) })) : empty('暂无开课记录。'))
  }
  function editCredits(id, previous) {
    const c = course(id)
    if (!active(c)) throw Error('原课程当前不可完善。')
    const f = previous?.facts || {}
    const value = (key) => Object.hasOwn(f, key) ? f[key] : c[key]
    open('courseEdit', { id, expectedVersion: c.version, base: { ...c }, parentId: previous?.id,
      draft: { credits: value('credits') ?? '', category: c.type === '通选课' ? value('category') || '' : '', note: previous?.note || '' } })
  }
  function newCourse(previous) {
    const f = previous?.facts || {}
    open('courseCreate', { parentId: previous?.id, draft: {
      name: f.name ?? (here().page === 'courses' ? queries.courses.q : ''), type: f.type || '', credits: f.credits ?? '', category: f.category || '', note: previous?.note || '' } })
  }
  function newTeacher(previous) {
    const f = previous?.facts || {}
    open('teacherForm', { parentId: previous?.id, draft: {
      name: f.name ?? (here().page === 'teachers' ? queries.teachers.q : ''), collegeId: f.collegeId || '', note: previous?.note || '' } })
  }
  function catalogMatches(isTeacher, name) {
    const term = String(name).trim().toLowerCase()
    if (!term) return ''
    const matches = (isTeacher ? state().teachers : state().courses).filter(row => active(row) && row.name.toLowerCase() === term)
    if (!matches.length) return ''
    return '<div class="m-catalog-candidates">' + head('已收录同名条目') +
      note('先打开核对。确为不同对象时，可继续申请。') +
      rows(matches.map(item => isTeacher ? teacherRow(item) : courseRow(item))) + '</div>'
  }
  function catalogForm(r) {
    const d = r.draft
    const isTeacher = r.page === 'teacherForm'
    const fields = isTeacher
      ? '<div class="m-college-filter' + (d.collegeId ? ' has-selection' : '') + '">' +
        select('所属学院（必填）', 'collegeId', [['', '请选择学院'], ...state().colleges.filter(active).map(c => [c.id, c.name])], d.collegeId) + '</div>' +
        note('找不到所属学院时，请联系运营补录。')
      : '<div class="m-fields m-catalog-fields">' +
        select('课程类型（必填）', 'type', [['', '请选择课程类型'], ...courseTypes], d.type) +
        select('学分（选填）', 'credits', editCreditOptions(d.credits), d.credits) + '</div>' +
        (d.type === '通选课' ? select('通选课学分类别（选填）', 'category', [['', '暂未登记'], ...categories], d.category) : '')
    return (r.parentId ? note('根据驳回原因修改后重新送审。') : '') +
      '<section class="m-section m-panel m-catalog-form">' +
      input(isTeacher ? '教师姓名（必填）' : '课程名称（必填）', 'name', d.name, isTeacher ? '输入教师全名' : '输入课程全称', false, 100) +
      '<div data-m-catalog-matches>' + catalogMatches(isTeacher, d.name) + '</div>' + fields + '</section>' +
      panel(remark(d.note, isTeacher ? '可填写教师姓名和学院的核对依据' : '可填写课程名称或学分的核对依据') +
        note('仅本人和审核人员可查看，最多 200 字。')) +
      '<div class="m-section m-catalog-actions">' +
      note('审核通过后将收录到' + (isTeacher ? '教师名录' : '课程目录') + '。') +
      button('submit', '提交审核', '', 'm-primary') + button('apps', '查看我的申请', '', 'm-textbutton') + '</div>'
  }
  function courseForm(r) {
    const d = r.draft
    const type = r.base.type
    if (!active(course(r.id))) return empty('该课程已停用，当前不可完善。')
    const pending = myApps().find((a) => a.kind === 'courseEdit' && a.targetId === r.id && a.status === '待审核')
    const progress = pending ? panel(head('已有待审的学分申请') + button('app', '查看审核进度', pending.id)) : ''
    const credits = select('学分（选填）', 'credits', editCreditOptions(d.credits, r.base.credits), d.credits)
    const fields = type === '通选课'
      ? '<div class="m-fields m-catalog-fields">' + credits +
        select('学分类别（选填）', 'category', [['', r.base.category ? '清空类别' : '暂未登记'], ...categories], d.category) + '</div>'
      : credits
    return progress + panel(head(r.base.name) + facts([['课程类型', type], ['当前学分', r.base.credits == null ? '待补充' : r.base.credits + '分'], ...(type === '通选课' ? [['当前类别', r.base.category || '待补充']] : [])]) + note('至少修改一项。清空已登记的字段会申请删除该值，审核通过后生效。')) +
      '<section class="m-section m-panel m-catalog-form">' + head('申请修改') + fields + '</section>' +
      panel(remark(d.note, '可填写课程名称或学分的核对依据') + note('仅本人和审核人员可查看，最多 200 字。')) +
      '<div class="m-section m-catalog-actions">' + note('审核通过后将更新课程目录。') +
      button('submit', '提交审核', '', 'm-primary') + button('apps', '查看我的申请', '', 'm-textbutton') + '</div>'
  }
  function matchingOffering(d) {
    return state().offerings.find((o) => o.courseId === d.courseId && o.teacherId === d.teacherId)
  }
  function offeringForm(courseId, teacherId, targetId = '', lockedSide = '', previous) {
    const f = previous?.facts || {}
    const o = targetId ? offering(targetId) : null
    if (targetId && (!validOffering(o) || courseId !== o.courseId || teacherId !== o.teacherId)) throw Error('原任课记录已不再可用。')
    const d = { courseId, teacherId, classroom: f.classroom ?? '', lab: f.lab ?? '', vote: '', note: previous?.note || '' }
    grades.forEach((k) => { d['grade' + k] = f.grading?.[k] ?? '' })
    const existing = matchingOffering(d)
    open('offering', { targetId, lockedSide, expectedVersion: o?.version ?? existing?.version ?? 0, knownId: o?.id || existing?.id || '', parentId: previous?.id, draft: d })
  }
  function targetRow(r, key, locked) {
    const forCourse = key === 'courseId'
    const value = forCourse ? course(r.draft[key]) : teacher(r.draft[key])
    const name = value?.name || (forCourse ? '请选择课程' : '请选择教师')
    const sub = value ? (forCourse ? value.type + ' · ' + credit(value) : college(value.collegeId)) : ''
    return '<div class="m-target"><span class="m-fieldname">' + (forCourse ? '所属课程' : '开课教师') + '</span>' +
      (locked ? fixed(name, sub) : row('pick', key, name, sub)) + '</div>'
  }
  function teachingForm(r) {
    const d = r.draft
    const o = r.targetId ? offering(r.targetId) : matchingOffering(d)
    const locked = !!r.targetId
    const targets = panel(head(locked ? '补充教学信息' : '申请任课关系') +
      targetRow(r, 'teacherId', locked || r.lockedSide === 'teacherId') + targetRow(r, 'courseId', locked || r.lockedSide === 'courseId') +
      (locked || !!(d.courseId && d.teacherId) ? '' : button(r.lockedSide === 'courseId' ? 'newTeacher' : 'newCourse', r.lockedSide === 'courseId' ? '找不到教师？新增教师' : '找不到课程？新增课程', '', 'm-textbutton')))
    if (!d.teacherId || !d.courseId) return targets
    if (!active(teacher(d.teacherId)) || !active(course(d.courseId)) || (o && !validOffering(o)) || (locked && (!o || o.courseId !== d.courseId || o.teacherId !== d.teacherId))) return targets + empty('当前对象已停用或任课关系发生变化，不能提交。')
    const pending = myApps().find((a) => a.kind === 'offering' && a.status === '待审核' && a.facts.teacherId === d.teacherId && a.facts.courseId === d.courseId)
    if (pending) return targets + panel(head('已有待审核申请') + button('app', '查看申请进度', pending.id))
    if (o?.classroom != null && o?.lab != null && o?.grading) return targets + panel(empty('这条任课记录的教学信息已齐全。') + button('offCourse', '查看课程详情', o.id))
    const weeks = (key, label) => o?.[key] != null ? facts([[label, o[key] + ' 周 · 已登记']]) : input(label, key, d[key], key === 'lab' ? '无实验填 0，未知留空' : '整数，可留空', true)
    const g = o?.grading ? facts([['已登记占比', gradeLabel(o.grading)]]) :
      '<div class="m-grades">' + grades.map((k) => input(k + '（%）', 'grade' + k, d['grade' + k], '0–100', true)).join('') + '</div>' + note('四项可一并留空，填写时合计须为 100%。')
    return targets + panel(head('教学安排') + note(o ? '请至少补充一项缺失的信息。' : '可仅申请建立任课关系。') + weeks('classroom', '课室周数') + weeks('lab', '实验周数') + '<h4>计分占比</h4>' + g) +
      panel(head('上课风格投票（选填）') + '<div class="m-chips">' + styles.map((s) => button('draftVote', s, s, 'm-chip', 'aria-pressed="' + (d.vote === s) + '"')).join('') +
        '</div>' + note(o ? '提交后计入本人的选票，未选择时保留原票。' : '新开课获批后计票。')) +
      panel(remark(d.note) + button('submit', '提交审核', '', 'm-primary'))
  }
  function picker(r) {
    const ct = r.side === 'courseId'
    const choices = ct ? $().filterCourses({ q: r.q }) : $().filterTeachers({ q: r.q })
    return head(ct ? '选择课程' : '选择教师') + '<div class="m-search"><input aria-label="查找条目" data-m-field="pickQuery" value="' + h(r.q) + '" placeholder="请输入关键词">' + button('search', '查找') + '</div>' +
      (choices.length ? rows(choices.map((v) => row('picked', v.id, v.name, ct ? v.type + ' · ' + credit(v) : college(v.collegeId)))) : empty('没有找到匹配的条目。')) +
      button(ct ? 'newCourse' : 'newTeacher', ct ? '找不到课程？新增课程' : '找不到教师？新增教师')
  }
  const count = (val, field, positive = false) => {
    if (val === '' || val == null) return null
    if (!/^\d+$/.test(String(val).trim()) || !Number.isSafeInteger(Number(val)) || (positive && Number(val) < 1)) throw Error(field + (positive ? '须为正整数。' : '须为非负整数。'))
    return Number(val)
  }
  function submit(r) {
    const d = r.draft
    const cmd = { kind: r.page, facts: {}, note: d.note.trim() }
    if (r.parentId) cmd.parentId = r.parentId
    if (r.page === 'courseCreate' || r.page === 'courseEdit') {
      const credits = count(d.credits, '学分', true)
      if (r.page === 'courseCreate') {
        if (!d.name.trim() || !courseTypes.includes(d.type)) throw Error('请填写课程名称并选择课程类型。')
        cmd.facts = { name: d.name.trim(), type: d.type, credits, category: d.type === '通选课' ? d.category || null : null }
      } else {
        cmd.targetId = r.id
        cmd.expectedVersion = r.expectedVersion
        if (credits !== (r.base.credits ?? null)) cmd.facts.credits = credits
        if (r.base.type === '通选课' && (d.category || null) !== (r.base.category ?? null)) cmd.facts.category = d.category || null
        if (!Object.keys(cmd.facts).length) throw Error('请至少修改学分或学分类别中的一项。')
      }
    } else if (r.page === 'teacherForm') {
      if (!d.name.trim() || !d.collegeId) throw Error('请填写姓名并选择学院。')
      cmd.kind = 'teacher'
      cmd.facts = { name: d.name.trim(), collegeId: d.collegeId }
    } else if (r.page === 'offering') {
      const o = r.knownId ? offering(r.knownId) : null
      if (!d.courseId || !d.teacherId) throw Error('请选择开课教师和所属课程。')
      cmd.facts = { courseId: d.courseId, teacherId: d.teacherId }
      if (r.knownId) cmd.targetId = r.knownId
      cmd.expectedVersion = r.expectedVersion
      for (const [key, name] of [['classroom', '课室周数'], ['lab', '实验周数']]) {
        const n = count(d[key], name)
        if (n != null && o?.[key] == null) cmd.facts[key] = n
      }
      if (!o?.grading && grades.some((k) => d['grade' + k] !== '')) {
        const g = Object.fromEntries(grades.map((k) => [k, count(d['grade' + k], k + '占比')]))
        if (Object.values(g).some((v) => v == null || v > 100) || Object.values(g).reduce((a,b) => a + b, 0) !== 100) throw Error('请完整填写四项计分占比，合计为 100%。')
        cmd.facts.grading = g
      }
      if (o && !['classroom', 'lab', 'grading'].some((k) => Object.hasOwn(cmd.facts, k))) throw Error('请至少补充一项当前缺失的教学信息。')
      if (d.vote) cmd.facts.vote = d.vote
    }
    const created = $().submit(cmd)
    history.pop()
    open('app', { id: created.id, submitted: true })
  }
  function profile() {
    return hero('个人中心', '学生' + $().user + ' · 已通过学生认证') + head('常用功能') + rows([
      row('apps', '', '我的学习申请', '课程、教师与任课信息的审核进度'),
      row('wishes', '', '我的应愿', '查看本人应愿记录'),
    ])
  }
  function appTitle(a) {
    const f = a.facts
    if (a.kind === 'courseEdit') return a.base?.name || course(a.targetId)?.name || '课程学分'
    if (a.kind === 'offering') return (f.courseName || course(f.courseId)?.name || '课程') + ' · ' + (f.teacherName || teacher(f.teacherId)?.name || '教师')
    return f.name || names[a.kind]
  }
  function appList() {
    const items = myApps().filter((a) => !status || status === a.status)
    return head('我的学习申请') + '<div class="m-chips">' + ['', '待审核', '已通过', '已驳回'].map((s) => button('appStatus', s || '全部', s, 'm-chip', 'aria-pressed="' + (s === status) + '"')).join('') + '</div>' +
      (items.length ? rows(items.map((a) => row('app', a.id, appTitle(a), names[a.kind], a.status))) : empty('暂无符合条件的学习申请。'))
  }
  function appDetail(r) {
    const a = app(r.id)
    if (!a) return empty('当前账号没有这条申请。')
    const f = a.facts, raw = []
    if (a.kind === 'courseCreate') raw.push(['课程名称', f.name], ['课程类型', f.type])
    if (a.kind === 'courseEdit') raw.push(['目标课程', appTitle(a)])
    if (['courseCreate','courseEdit'].includes(a.kind)) {
      if (Object.hasOwn(f, 'credits')) raw.push(['申请学分', f.credits == null ? (a.kind === 'courseEdit' ? '申请清空' : '未登记') : f.credits + '分'])
      if (Object.hasOwn(f, 'category') && (a.base?.type || f.type) === '通选课') raw.push(['申请类别', f.category || (a.kind === 'courseEdit' ? '申请清空' : '未登记')])
      if (a.kind === 'courseEdit') {
        if (Object.hasOwn(f, 'credits')) raw.push(['提交时学分', a.base.credits == null ? '待补充' : a.base.credits + '分'])
        if (Object.hasOwn(f, 'category')) raw.push(['提交时类别', a.base.category || '待补充'])
      }
    }
    if (a.kind === 'teacher') raw.push(['教师姓名', f.name], ['所属学院', f.collegeName || college(f.collegeId)])
    if (a.kind === 'offering') {
      const t = teacher(f.teacherId)
      raw.push(['开课教师', (f.teacherName || t?.name || '教师') + ' · ' + (f.collegeName || college(t?.collegeId))], ['所属课程', f.courseName || course(f.courseId)?.name || '课程'])
      for (const [key, label] of [['classroom','课室周数'],['lab','实验周数']]) if (f[key] != null) raw.push([label, f[key] + ' 周'])
      if (f.grading) raw.push(['计分占比', gradeLabel(f.grading)])
      raw.push(['本次风格投票', a.voteChoice || '未投票'])
      if (a.voteChoice) raw.push(['投票状态', voteStatus(a)])
    }
    if (a.note) raw.push(['核对说明', a.note])
    return (r.submitted && a.status === '待审核' ? '<p role="status" class="m-empty m-outcome">已提交审核，可在「我的学习申请」查看进度。</p>' : '') +
      panel(head(appTitle(a), '<span class="m-tag">' + h(a.status) + '</span>') +
        facts([['申请编号', a.id], ['申请类型', names[a.kind]], ['申请时间', new Date(a.created).toLocaleString('zh-CN', { hour12: false })]])) +
      panel(head('送审内容') + facts(raw)) +
      (a.reason ? panel(head('驳回原因') + note(a.reason)) : '') +
      '<div class="m-section">' +
      (a.status === '已驳回' ? button('resubmit', '修改后重新提交', a.id, 'm-primary') : '') +
      (a.result ? button('result', '查看已发布记录', a.id) : '') +
      (a.parentId ? button('app', '查看上一次申请', a.parentId) : '') +
      button('apps', '查看我的申请') + '</div>'
  }
  function voteStatus(a) {
    if (a.targetId) return '提交时已计票，当前选票见课程详情'
    if (a.status === '已驳回') return '本次未计票'
    if (a.status === '待审核') return '新开课获批后计票'
    const o = offering(a.result)
    const key = [a.owner, a.facts.courseId, a.facts.teacherId].join('/')
    return (state().voteOrders?.[key] || 0) > a.voteOrder ? '以本人较新的投票操作为准' : o ? '已计票' : '请查看开课详情'
  }
  function resubmit(id) {
    const a = app(id)
    if (a?.status !== '已驳回') throw Error('只能重新提交本人的已驳回申请。')
    if (a.kind === 'courseEdit') return editCredits(a.targetId, a)
    if (a.kind === 'courseCreate') return newCourse(a)
    if (a.kind === 'teacher') return newTeacher(a)
    offeringForm(a.facts.courseId, a.facts.teacherId, a.targetId || '', a.targetId ? '' : 'courseId', a)
  }
  const views = {
    courses: () => catalog('courses'), teachers: () => catalog('teachers'),
    course: courseDetail, teacher: teacherDetail, courseEdit: courseForm, courseCreate: catalogForm,
    teacherForm: catalogForm, offering: teachingForm, pick: picker, profile, apps: appList, app: appDetail,
    wishes: () => head('我的应愿') + empty('当前演示账号暂无应愿记录。'),
  }
  const resourceUI = { h, rows, row, head, hero, panel, note, empty, button, select, input, open, back, draw, tabs }
  function draw() {
    const host = document.getElementById('mini')
    if (!host || !window.Learn) return
    const r = here()
    const addToDirectory = { courses: ['newCourse', '新增课程'], teachers: ['newTeacher', '新增教师'] }[r.page]
    const mine = ['profile', 'apps', 'app', 'wishes'].includes(r.page)
    const navigation = [[activeSection,'资料','book'], ['profile','我的','user']].map(([page, name, icon]) =>
      '<button data-m-action="root" type="button" data-id="' + page + '"' + ((page === 'profile') === mine ? ' aria-current="page"' : '') + '><img src="../prototypes-v2/assets/icons/' + icon + '.svg" alt="">' + name + '</button>').join('')
    if (lastRendered) {
      lastRendered.scrollTop = host.querySelector('.m-body')?.scrollTop || 0
      lastRendered.scrollY = window.scrollY
    }
    host.innerHTML = '<div class="m-device"><header class="m-bar">' + (history.length > 1 ? button('back', '‹ 返回', '', 'm-back') : '<span></span>') +
      '<strong>' + h(titleMap[r.page]) + '</strong><span class="m-capsule" aria-hidden="true">··· ◉</span></header><div class="m-body' + (addToDirectory ? ' m-directory-body' : '') + '">' +
      (message ? '<p class="m-alert" role="alert">' + h(message) + '</p>' : '') +
      (Object.hasOwn(resourceTitles, r.page) ? window.LearningResources.render(r, resourceUI) : views[r.page](r)) +
      '</div>' + (addToDirectory ? button(addToDirectory[0], '＋ ' + addToDirectory[1], '', 'm-primary m-directory-fab', 'aria-label="' + addToDirectory[1] + '"') : '') +
      '<nav class="m-bottom" aria-label="小程序底部导航">' + navigation + '</nav></div>'
    lastRendered = r
    host.querySelector('.m-body').scrollTop = r.scrollTop || 0
    if (!host.dataset.mEvents) {
      host.dataset.mEvents = '1'
      host.addEventListener('click', click)
      host.addEventListener('change', change)
      host.addEventListener('input', fieldInput)
      host.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches('input[data-m-field]') && ['plaza', 'resourceResults'].includes(here().page)) {
          e.preventDefault()
          window.LearningResources.act({dataset:{mAction:'resource-search'}}, here(), resourceUI)
        } else if (e.key === 'Enter' && e.target.matches('input[data-m-field]') && ['courses', 'teachers', 'pick'].includes(here().page)) {
          e.preventDefault()
          try { search() } catch (error) { fail(error) }
        }
      })
    }
  }
  function fieldInput(e) {
    if (Object.hasOwn(resourceTitles, here().page)) return window.LearningResources.input(e, here())
    const key = e.target.dataset.mField
    if (!key || e.target.tagName === 'SELECT') return
    const r = here()
    if (r.draft) r.draft[key] = e.target.value
    if (key === 'name' && (r.page === 'teacherForm' || r.page === 'courseCreate')) {
      document.querySelector('#mini [data-m-catalog-matches]').innerHTML = catalogMatches(r.page === 'teacherForm', r.draft.name)
    }
    if (r.page === 'pick' && key === 'pickQuery') r.draftQuery = e.target.value
    if (queries[r.page]) r.searchDraft = { ...(r.searchDraft || {}), [key]: e.target.value }
  }
  function search() {
    const r = here()
    if (r.page === 'pick') {
      r.q = (r.draftQuery ?? r.q).trim()
    } else {
      const q = queries[r.page], d = r.searchDraft || {}
      q.q = (d.q ?? q.q).trim()
      limits[r.page] = sizes[r.page]
      r.searchDraft = {}
    }
    message = ''
    draw()
  }
  function change(e) {
    if (Object.hasOwn(resourceTitles, here().page)) return window.LearningResources.change(e, here(), resourceUI)
    const key = e.target.dataset.mField
    if (!key) return
    const r = here(), val = e.target.value
    if (e.target.tagName !== 'SELECT') return
    if (queries[r.page]) {
      const q = queries[r.page]
      q[key] = val
      if (key === 'category' && val) q.type = '通选课'
      if (key === 'type' && val && val !== '通选课') q.category = ''
      try { search() } catch (error) { fail(error) }
    } else if (r.draft) {
      r.draft[key] = val
      if (key === 'type' && val !== '通选课') r.draft.category = ''
      draw()
    }
  }
  function click(e) {
    const b = e.target.closest('[data-m-action]')
    if (!b) return
    const id = b.dataset.id, act = b.dataset.mAction, r = here()
    try {
      if (act.startsWith('resource-')) {
        window.LearningResources.act(b, r, resourceUI)
        goTop()
        return
      }
      switch (act) {
        case 'back': back(); break
        case 'root': case 'tab': root(id); break
        case 'teachers': open('teachers'); break
        case 'newCourse': newCourse(); break
        case 'newTeacher': newTeacher(); break
        case 'teacher': case 'course': case 'app': open(act, { id }); break
        case 'profile': case 'apps': case 'wishes':
          if (act === 'apps') status = ''
          open(act); break
        case 'more': limits[r.page] += sizes[r.page]; draw(); return
        case 'clear':
          queries[r.page] = r.page === 'courses' ? { q: '', type: '', category: '', credits: '' } : { q: '', collegeId: '' }
          r.searchDraft = {}; limits[r.page] = sizes[r.page]; message = ''; draw(); return
        case 'search': search(); return
        case 'showOffering': r.offeringId = id; message = ''; draw(); return
        case 'offCourse': {
          const o = offering(id)
          if (!validOffering(o)) throw Error('原任课记录当前不可查看。')
          open('course', { id: o.courseId, offeringId: o.id }); break
        }
        case 'vote': {
          const o = offering(r.offeringId)
          $().vote(o.id, o.mine[$().user] === id ? null : id)
          message = ''; draw(); return
        }
        case 'editCredits': editCredits(id); break
        case 'addOfferingForCourse': offeringForm(id, '', '', 'courseId'); break
        case 'addOfferingForTeacher': offeringForm('', id, '', 'teacherId'); break
        case 'fillOffering': {
          const o = offering(id)
          if (!validOffering(o)) throw Error('原任课记录当前不可补充。')
          offeringForm(o.courseId, o.teacherId, o.id); break
        }
        case 'draftVote': r.draft.vote = r.draft.vote === id ? '' : id; draw(); return
        case 'pick': open('pick', { side: id, q: '' }); break
        case 'picked': {
          const side = r.side
          history.pop()
          const a = here(), d = a.draft
          if (d[side] !== id) {
            d[side] = id
            for (const key of ['classroom', 'lab', 'vote', ...grades.map((k) => 'grade' + k)]) d[key] = ''
            const o = matchingOffering(d)
            a.expectedVersion = o?.version ?? 0
            a.knownId = o?.id || ''
          }
          message = ''; draw(); break
        }
        case 'submit': submit(r); break
        case 'appStatus': status = id; draw(); return
        case 'resubmit': resubmit(id); break
        case 'result': {
          const a = app(id)
          if (a.kind === 'offering') {
            const o = offering(a.result)
            if (!validOffering(o)) throw Error('发布的原任课记录当前不可查看。')
            open('course', { id: o.courseId, offeringId: o.id })
          } else open(a.kind === 'teacher' ? 'teacher' : 'course', { id: a.result })
          break
        }
      }
      goTop()
    } catch (error) { fail(error) }
  }
  window.renderMini = (clear = false) => {
    if (clear) reset()
    draw()
  }
})()
