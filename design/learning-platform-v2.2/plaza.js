(() => {
  'use strict';

  const zones = [
    { id: 'cet', name: '四六级', categories: ['四六级'] },
    { id: 'postgrad', name: '考研保研', categories: ['保研资格', '考研资料'] },
    { id: 'civil_service', name: '考公', categories: ['国考', '省考'] },
    { id: 'enlistment', name: '入伍', categories: ['入伍'] }
  ];
  const categories = ['课程', '评优资格', '评优材料', '保研资格', '考研资料', '国考', '省考', '四六级', '入伍', '学科竞赛'];
  const kinds = ['课件', '笔记', '期中试卷', '期末试卷', '其他'];
  const topics = {
    award: { name: '评优', leaves: ['评优资格', '评优材料'] },
    postgraduate: { name: '保研考研', leaves: ['保研资格', '考研资料'] },
    civil_service: { name: '考公', leaves: ['国考', '省考'] }
  };
  const guideLeaves = ['评优资格', '保研资格'];
  const materials = [
    {id:'ds-notes', title:'线性表与树 · 复习笔记', category:'课程', courseId:'c2', kind:'笔记', summary:'梳理线性表、栈与树的常见操作。', counts:{有效:12,年代久远:2}},
    {id:'ds-slides', title:'数据结构课程课件', category:'课程', courseId:'c2', kind:'课件', summary:'课程通用的章节课件与知识提纲。', counts:{有效:3}},
    {id:'art-notes', title:'艺术与生活随堂笔记', category:'课程', courseId:'c1', kind:'笔记', summary:'课程通用的作品赏析与课堂笔记。'},
    {id:'art-review', title:'艺术赏析课堂讲义', category:'课程', courseId:'c1', offeringId:'o1', kind:'课件', summary:'人文学院林澄老师本次开课的课堂讲义。'},
    {id:'art-final', title:'艺术与生活期末复习自测卷', category:'课程', courseId:'c1', offeringId:'o2', kind:'期末试卷', summary:'艺术学院林澄老师班级的期末综合自测卷。', counts:{有效:8,不全:2}},
    {id:'ds-mid', title:'期中模拟试卷', category:'课程', courseId:'c2', kind:'期中试卷', summary:'覆盖线性表与树，课程通用。'},
    {id:'ds-lab', title:'链表实验讲义', category:'课程', courseId:'c2', offeringId:'o3', kind:'课件', summary:'陈予老师开课使用的链表实现与课堂练习。'},
    {id:'award-notice', title:'学院评优说明样例', category:'评优资格', summary:'用于核对评优资格说明与院系通知出处。'},
    {id:'award-list', title:'评优材料清单样例', category:'评优材料', summary:'参考用清单，包含申请表和材料整理示例。'},
    {id:'rec-guide', title:'推免通知检索指引', category:'保研资格', summary:'如何从院校正式渠道查询推免通知。'},
    {id:'grad-math', title:'考研数学复习提纲', category:'考研资料', summary:'数学复习的专题安排和参考练习。',external:true},
    {id:'national', title:'国考行测练习清单', category:'国考', summary:'按题型整理的练习清单。'},
    {id:'provincial', title:'省考申论练习提纲', category:'省考', summary:'按专题整理的申论写作提纲。'},
    {id:'english', title:'四六级听力复习提纲', category:'四六级', summary:'英语听力训练与复习提纲。'},
    {id:'military', title:'入伍信息查询指引', category:'入伍', summary:'资料样例，具体政策以正式通知为准。'},
    {id:'contest', title:'学科竞赛备赛笔记', category:'学科竞赛', summary:'竞赛备赛的时间安排与复习笔记。'}
  ];
  const feedback = ['有效','链接失效','年代久远','不全'];
  const pageSize = 6;
  const responses = new Map();
  const byId = (list, id) => list.find(item => item.id === id);
  const state = () => window.Learn.state;
  const courseOf = id => byId(state().courses, id);
  const selectedZone = r => byId(zones, r.zone);
  function ownerResponse(id) {
    const key = window.Learn.user + '/' + id;
    if (!responses.has(key)) responses.set(key, {id,favorite:false,feedback:'',downloaded:false});
    return responses.get(key);
  }
  function tally(m, choice) {
    let n = m.counts?.[choice] || 0;
    for (const entry of responses.values()) if (entry.id===m.id && entry.feedback===choice) n++;
    return n;
  }
  function teacherName(o) {
    const t = byId(state().teachers, o.teacherId);
    const college = byId(state().colleges, t?.collegeId);
    return (t?.name || '教师待补充') + ' · ' + (college?.name || '学院待补充');
  }
  function context(m) {
    if (!m.courseId) return m.category;
    const c = courseOf(m.courseId);
    const o = byId(state().offerings, m.offeringId);
    return [c?.name, o ? teacherName(o) + ' · 教师专属' : '课程通用', m.kind].filter(Boolean).join(' · ');
  }
  function matches(m, r) {
    const term = (r.q || '').trim().toLowerCase();
    const permitted = selectedZone(r)?.categories;
    if (permitted && !permitted.includes(m.category)) return false;
    return (!r.category || r.category === m.category) && (!r.courseId || r.courseId === m.courseId) &&
      (!r.scope || (r.scope === 'common' ? m.courseId && !m.offeringId : r.scope === m.offeringId)) &&
      (!r.kind || r.kind === m.kind) && (!term || (m.title + '\n' + m.summary).toLowerCase().includes(term));
  }
  function searchBox(r, ui) {
    return '<div class="m-search"><input type="search" data-m-field="resourceQuery" aria-label="搜索资料标题或简介" placeholder="搜索资料标题或简介" maxlength="100" value="' +
      ui.h(r.draftQuery ?? r.q ?? '') + '">' + ui.button('resource-search', '搜索', '', 'm-secondary') + '</div>';
  }
  function choiceButtons(action, items, value, ui) {
    return '<div class="m-chips">' + items.map(([id, label]) =>
      ui.button(action, label, id, 'm-chip', 'aria-pressed="' + (id === (value || '')) + '"')).join('') + '</div>';
  }
  function showList(r, ui) {
    const rows = materials.filter(m => matches(m, r));
    const limit = r.limit || pageSize;
    if (!rows.length) return ui.empty('未找到相关资料，可更换关键词或查看其他分类。');
    return ui.rows(rows.slice(0,limit).map(m => ui.row('resource-detail', m.id, m.title, context(m), tally(m,'有效')+'人认为本资料有效'))) +
      (rows.length > limit ? ui.button('resource-more', '加载更多') : '');
  }
  function courseFilters(r, ui) {
    const courses = state().courses.filter(c=>c.enabled);
    const offerings = state().offerings.filter(o => o.enabled && o.courseId===r.courseId);
    return '<div class="m-fields">' + ui.select('课程','resourceCourse',[['','全部课程'],...courses.map(c=>[c.id,c.name])],r.courseId) +
      ui.select('资料归属','resourceScope',[['','全部归属'],['common','仅课程通用'],...offerings.map(o=>[o.id,teacherName(o)])],r.scope) +
      ui.select('用途','resourceKind',[['','全部用途'],...kinds],r.kind) + '</div>';
  }
  function plaza(r, ui) {
    const cats = selectedZone(r)?.categories || categories;
    const hasFilters = r.zone || r.category || r.q || r.draftQuery;
    const filters = searchBox(r,ui) +
      choiceButtons('resource-category', [['',r.zone ? '分区内全部' : '全部分类'], ...cats.map(c=>[c,c])],r.category,ui) +
      (r.category==='课程' ? courseFilters(r,ui) : '') +
      (hasFilters ? ui.button('resource-reset','重置筛选','','m-textbutton') : '');
    const zoneButtons = zones.map(z=>ui.button('resource-zone',z.name,z.id,'m-secondary','aria-pressed="' +
      (z.id===r.zone) + '"' + (z.id===r.zone ? ' style="background:var(--m-green);color:white"' : ''))).join('');
    return ui.tabs('plaza') + ui.hero('资料广场','搜索标题或简介，也可以从常用分区开始。') +
      '<div class="m-fields" role="group" aria-label="快捷分区">' + zoneButtons + '</div>' +
      ui.panel(filters) + showList(r,ui) + ui.button('resource-contribution','＋','','m-primary',
        'aria-label="资料投稿" style="position:sticky;bottom:10px;justify-self:end;border-radius:50%;width:43px;height:43px;font-size:20px"') +
      '<dialog id="resource-contribution" aria-labelledby="resource-contribution-title"><h3 id="resource-contribution-title">资料投稿</h3>' +
      ui.note('添加资料负责人微信，备注“资料投稿”。') + ui.note('投稿二维码暂未配置。') +
      ui.button('resource-close-contribution','关闭') + '</dialog>';
  }
  function topic(r,ui) {
    const group = topics[r.id];
    if (!group) return ui.empty('专题入口无效。');
    return ui.hero(group.name,'选择方向，查看说明及相关资料。') +
      ui.rows(group.leaves.map(leaf => ui.row('resource-leaf',leaf,leaf,guideLeaves.includes(leaf) ? '资格说明与关联资料' : '浏览该方向资料')));
  }
  function guide(leaf,ui) {
    if (leaf === '保研资格') return ui.panel(ui.head(leaf) + ui.note('资格说明待补充，请以学校或学院正式通知为准。'));
    return ui.panel(ui.head(leaf) + ui.note('本示例展示从学院通知核对资格与材料的方式，具体条件以所在学院的正式通知为准。') +
      '<dl class="m-keyvalue"><dt>适用范围</dt><dd>示例信息工程学院本科生</dd><dt>适用学年</dt><dd>2026–2027 学年（示例）</dd>' +
      '<dt>信息出处</dt><dd>示例学院学生工作办公室《评优说明样例》</dd><dt>更新时间</dt><dd>2026-11-20（示例）</dd></dl>');
  }
  function results(r,ui) {
    const group = topics[r.group];
    const c = courseOf(r.courseId);
    const o = byId(state().offerings,r.scope);
    const title = r.category || (o ? teacherName(o) + '专属资料' : r.kind || '课程资料');
    const header = guideLeaves.includes(r.category) ? guide(r.category,ui) :
      ui.panel(ui.note(group?.name || c?.name || '学习资料') + ui.head(title) +
        ui.note(r.scope==='common' ? '适用于本课程各位开课教师。' : r.courseId ? '具体归属见每份资料。' : '查看该方向的学习资料。'));
    return header + ui.panel(ui.head('在当前范围内搜索') + searchBox(r,ui)) + showList(r,ui);
  }
  function material(r,ui) {
    const m = byId(materials,r.id);
    if (!m) return ui.empty('此资料暂不可查看。');
    const mine = ownerResponse(m.id);
    const buttons = feedback.map(choice=>ui.button('resource-feedback',choice + ' ' + tally(m,choice),choice,'m-chip',
      'aria-pressed="' + (mine.feedback===choice) + '"')).join('');
    const delivery = m.external ? ui.button('resource-get','复制下载信息（模拟）') :
      ui.button('resource-get',(mine.downloaded ? '重新下载' : '下载并保存') + '（模拟）') +
      (mine.downloaded ? ui.button('resource-share','转发文件（模拟）') : '');
    return ui.panel(ui.note(m.kind || m.category) + ui.head(m.title) + ui.note(context(m)) + '<p>' + ui.h(m.summary) + '</p>' +
      ui.button('resource-favorite',mine.favorite ? '已收藏' : '收藏资料','','m-secondary','aria-pressed="' + mine.favorite + '"')) +
      ui.panel(ui.head('获取资料') + ui.note(m.external ? '外链资料 · 含提取码' : m.title + '.pdf') + '<div class="m-actions">' + delivery + '</div>') +
      ui.panel(ui.head('资料反馈') + '<div class="m-chips" role="group" aria-label="资料反馈">' + buttons + '</div>' + ui.note('可选一项，再次点击已选项可取消。')) +
      (r.notice ? '<p class="m-note" role="status">' + ui.h(r.notice) + '</p>' : '');
  }
  function search(r) {
    r.q = (r.draftQuery ?? r.q ?? '').trim();
    r.limit = pageSize;
  }
  function act(button, r, ui) {
    const action = button.dataset.mAction;
    const id = button.dataset.id;
    switch (action) {
      case 'resource-topic': ui.open('topic',{id}); return;
      case 'resource-leaf': ui.open('resourceResults',{group:r.id,category:id}); return;
      case 'resource-detail': ui.open('material',{id}); return;
      case 'resource-zone':
        r.zone = r.zone===id ? '' : id;
        Object.assign(r,{category:'',courseId:'',scope:'',kind:''}); search(r); break;
      case 'resource-category': Object.assign(r,{category:id,courseId:'',scope:'',kind:''}); search(r); break;
      case 'resource-reset': Object.assign(r,{zone:'',category:'',courseId:'',scope:'',kind:'',q:'',draftQuery:'',limit:pageSize}); break;
      case 'resource-more': r.limit=(r.limit || pageSize)+pageSize; break;
      case 'resource-search': search(r); break;
      case 'resource-contribution': document.getElementById('resource-contribution').showModal(); return;
      case 'resource-close-contribution': button.closest('dialog').close(); return;
      case 'resource-favorite': {
        const item=ownerResponse(r.id);
        item.favorite=!item.favorite; r.notice=item.favorite ? '已收藏资料。' : '已取消收藏。'; break;
      }
      case 'resource-feedback': {
        const item=ownerResponse(r.id);
        item.feedback=item.feedback===id ? '' : id; r.notice=item.feedback ? '反馈已记录。' : '反馈已取消。'; break;
      }
      case 'resource-get':
        if (byId(materials,r.id)?.external) r.notice='已模拟复制外链及提取码。';
        else { ownerResponse(r.id).downloaded=true; r.notice='已模拟保存文件，可体验转发操作。'; }
        break;
      case 'resource-share': r.notice='已模拟打开文件转发。'; break;
      default: return;
    }
    ui.draw();
  }
  function input(e,r) {
    if (e.target.dataset.mField==='resourceQuery') r.draftQuery=e.target.value;
  }
  function change(e,r,ui) {
    const key=e.target.dataset.mField;
    const value=e.target.value;
    if (key==='resourceCourse') { r.courseId=value; r.scope=''; }
    else if (key==='resourceScope') r.scope=value;
    else if (key==='resourceKind') r.kind=value;
    else return;
    search(r); ui.draw();
  }
  const pages={plaza,topic,resourceResults:results,material};
  window.LearningResources = {render:(r,ui)=>pages[r.page](r,ui),act,input,change,reset:()=>responses.clear()};
})();
