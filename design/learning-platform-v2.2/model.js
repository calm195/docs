/* 联动原型只使用本浏览器的合成数据。写操作在副本上完成校验后一次生效。 */
(() => {
  'use strict';
  const storageKey = 'liyuanci.learning.design.v22.1';
  const types = ['通选课', '专业必修课', '专业选修课'];
  const categories = ['人文', '科学', '艺术'];
  const styles = ['严格', '平和', '放松'];
  const gradeKeys = ['平时', '考试', '论文', '实验'];
  const teachingFields = ['grading', 'classroom', 'lab'];
  const creditFields = ['credits', 'category'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const has = (obj, key) => Object.hasOwn(obj, key);
  const byId = (list, id) => list.find(row => row.id === id);
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ensure = (ok, message) => { if (!ok) throw new Error(message); };
  const uid = prefix => prefix + '-' + (++sequence) + '-' + Date.now().toString(36);
  let sequence = 0;
  let user = '甲';

  function course(id, name, type, credits = null, category = null) {
    return {id, name, type, credits, category, enabled:true, version:1};
  }
  function offering(id, courseId, teacherId, fields = {}) {
    return {id, courseId, teacherId, classroom:null, lab:null, grading:null, version:1, enabled:true,
      votes:{严格:0, 平和:0, 放松:0}, mine:{}, ...fields};
  }
  function seed() {
    const courses = [
      course('c1','艺术与生活',types[0],2,'人文'), course('c2','数据结构',types[1],4),
      course('c3','环境科学',types[0],2,'科学'), course('c4','文学导读',types[0],null,'人文'),
      course('c5','建筑艺术',types[0]), course('c6','视觉传达与设计实践',types[2],3)
    ];
    const colleges = ['人文学院','艺术学院','计算机学院','环境学院','建筑学院'].map((name,i) => ({id:'d'+(i+1),name}));
    const teachers = [['林澄','d1'],['林澄','d2'],['陈予','d3'],['周宁','d4']].map(([name,collegeId],i) => ({id:'t'+(i+1),name,collegeId,enabled:true}));
    const offerings = [offering('o1','c1','t1',{classroom:12,votes:{严格:0,平和:1,放松:0},mine:{甲:'平和'}}),
      offering('o2','c1','t2',{lab:0}),offering('o3','c2','t3',{classroom:14}),offering('o4','c3','t4'),offering('o5','c4','t1')];
    const app = (n, fields) => ({id:'a'+n,owner:'甲',status:'待审核',targetId:null,result:null,base:{},note:'',reason:'',parentId:null,created:'2026-12-01T0'+(8-n)+':00:00Z',...fields});
    const apps = [
      app(1,{kind:'courseEdit',owner:'乙',targetId:'c1',base:{...courses[0]},facts:{credits:3,category:'艺术'},note:'本学期课程手册记载为艺术类，3 学分。'}),
      app(2,{kind:'courseEdit',status:'已驳回',targetId:'c4',base:{...courses[3]},facts:{credits:4},reason:'请按本学期课表核对学分。'}),
      app(3,{kind:'courseCreate',facts:{name:'环境科学',type:'通选课',category:'科学',credits:3},note:'请核对同名课程。'}),
      app(4,{kind:'teacher',status:'已通过',result:'t3',facts:{name:'陈予',collegeId:'d3'}})
    ];
    return {courses,colleges,teachers,offerings,apps,voteClock:0,voteOrders:{}};
  }
  let state;
  try { state = JSON.parse(localStorage.getItem(storageKey)); } catch { /* 无本地存储时使用内存。 */ }
  if (!state || !state.voteOrders || !Array.isArray(state.apps)) state = seed();
  function publish(next) {
    state = next;
    try { localStorage.setItem(storageKey,JSON.stringify(next)); } catch { /* 当前页仍然可用。 */ }
  }
  function change(operation) {
    const draft = clone(state);
    const result = operation(draft);
    publish(draft);
    return result;
  }
  function normalizeCourse(input) {
    const name = String(input.name ?? '').trim();
    ensure(name && [...name].length <= 100, '课程名称须为 1–100 个字。');
    ensure(types.includes(input.type), '请选择课程类型。');
    const credits = input.credits ?? null;
    const category = input.category ?? null;
    ensure(credits === null || (Number.isSafeInteger(credits) && credits > 0 && credits <= 2147483647), '学分须为正整数，未知可留空。');
    ensure(category === null || categories.includes(category), '请选择人文、科学或艺术。');
    ensure(input.type === types[0] || category === null, '只有通选课可以设置学分类别。');
    return {name,type:input.type,credits,category};
  }
  function validTeaching(facts) {
    for (const field of ['classroom','lab']) {
      const n = facts[field];
      ensure(n == null || (Number.isSafeInteger(n) && n >= 0 && n <= 2147483647), '周数须为非负整数。');
    }
    if (facts.grading == null) return;
    const group = facts.grading;
    ensure(Object.keys(group).length === 4 && gradeKeys.every(k => Number.isInteger(group[k]) && group[k] >= 0 && group[k] <= 100)
      && gradeKeys.reduce((sum,k) => sum+group[k],0) === 100, '四项计分占比须完整，总和为 100%。');
  }
  function pair(s, facts) {
    ensure(byId(s.courses,facts.courseId)?.enabled && byId(s.teachers,facts.teacherId)?.enabled, '教师或课程当前不可用。');
    return s.offerings.find(o => o.courseId === facts.courseId && o.teacherId === facts.teacherId);
  }
  function saveCourse(input) {
    return change(s => {
      const values = normalizeCourse(input);
      if (!input.id) {
        const row = course(uid('c'),values.name,values.type,values.credits,values.category);
        s.courses.push(row);
        return row;
      }
      const row = byId(s.courses,input.id);
      ensure(row && row.version === input.expectedVersion, '课程已变化，请重新打开后核对。');
      return Object.assign(row,values,{version:row.version+1});
    });
  }
  function saveOffering(input) {
    return change(s => {
      const existing = pair(s,input);
      const fields = Object.fromEntries(teachingFields.map(k => [k,input[k] ?? null]));
      validTeaching(fields);
      if (input.id) {
        ensure(existing?.id === input.id && existing.version === input.expectedVersion, '原开课信息已变化，请重新核对。');
        return Object.assign(existing,fields,{version:existing.version+1});
      }
      ensure(!existing,'这位教师已登记本课程。');
      const row = offering(uid('o'),input.courseId,input.teacherId,fields);
      s.offerings.push(row);
      return row;
    });
  }
  function creditLabel(row) {
    if (row.credits == null) return row.category ? row.category+' · 学分待补充' : '学分待补充';
    return (row.category || '') + row.credits + '分';
  }
  function filterCourses({q='',type='',credits='',category=''} = {}) {
    const term = q.trim().toLowerCase();
    return state.courses.filter(c => c.enabled && (!type || c.type === type) && (!category || c.category === category)
      && (credits === '' || credits == null || c.credits === Number(credits))
      && (c.name.toLowerCase().includes(term) || state.offerings.some(o => o.enabled && o.courseId === c.id &&
        state.teachers.some(t => t.enabled && t.id === o.teacherId && t.name.toLowerCase().includes(term)))));
  }
  function filterTeachers({q='',collegeId=''} = {}) {
    const term = q.trim().toLowerCase();
    return state.teachers.filter(t => t.enabled && (!collegeId || t.collegeId === collegeId) &&
      [t.name,byId(state.colleges,t.collegeId)?.name || ''].some(value => value.toLowerCase().includes(term)));
  }
  const orderKey = (owner,courseId,teacherId) => [owner,courseId,teacherId].join('/');
  function setVote(s,row,owner,choice,order) {
    ensure(choice === null || styles.includes(choice),'请选择有效的上课风格。');
    const key = orderKey(owner,row.courseId,row.teacherId);
    if ((s.voteOrders[key] || 0) > order) return;
    const prior = row.mine[owner];
    if (prior) row.votes[prior]--;
    if (choice) row.votes[choice]++;
    row.mine[owner] = choice;
    s.voteOrders[key] = order;
  }
  function vote(id,choice) {
    return change(s => {
      const row = byId(s.offerings,id);
      ensure(row?.enabled,'该开课已不可用。');
      setVote(s,row,user,choice,++s.voteClock);
      return row;
    });
  }
  function submit(input) {
    return change(s => {
      const {kind,targetId=null,parentId=null} = input;
      const facts = clone(input.facts || {});
      const a = {id:uid('a'),kind,targetId,parentId,owner:user,status:'待审核',base:{},facts,
        note:String(input.note || '').trim(),reason:'',result:null,created:new Date().toISOString()};
      ensure([...a.note].length <= 200,'核对说明最多 200 字。');
      const parent = byId(s.apps,parentId);
      if (parentId) ensure(parent?.owner === user && parent.status === '已驳回' && parent.kind === kind
        && (!parent.targetId || parent.targetId === targetId),'请从本人的原申请重新提交。');
      if (kind === 'courseEdit') {
        const c = byId(s.courses,targetId);
        ensure(c?.enabled && c.version === input.expectedVersion,'课程已变化，请重新核对当前学分。');
        ensure(Object.keys(facts).every(k => creditFields.includes(k)) && creditFields.some(k => has(facts,k) && facts[k] !== c[k]),'请至少修改一个学分字段。');
        ensure(c.type === types[0] || !has(facts,'category'),'专业课只能申请修改学分。');
        normalizeCourse({...c,...facts});
        for (const key of creditFields) if (has(facts,key) && facts[key] === c[key]) delete facts[key];
        a.base = {...c};
      } else if (kind === 'courseCreate') {
        a.facts = normalizeCourse(facts);
      } else if (kind === 'teacher') {
        const name = String(facts.name || '').trim();
        ensure(name && [...name].length <= 100 && byId(s.colleges,facts.collegeId),'请填写教师姓名并选择学院。');
        a.facts = {name,collegeId:facts.collegeId,collegeName:byId(s.colleges,facts.collegeId).name};
      } else {
        ensure(kind === 'offering','申请类型无效。');
        const row = pair(s,facts);
        const teacher = byId(s.teachers,facts.teacherId);
        facts.teacherName = teacher.name;
        facts.collegeName = byId(s.colleges,teacher.collegeId).name;
        facts.courseName = byId(s.courses,facts.courseId).name;
        ensure(!row || row.enabled,'原开课已停用。');
        ensure(targetId ? row?.id === targetId && row.version === input.expectedVersion : !row,'任课关系已变化，请重新核对。');
        ensure(!s.apps.some(x => x.kind === kind && x.owner === user && x.status === '待审核' && x.facts.courseId === facts.courseId && x.facts.teacherId === facts.teacherId),'本人已有这组任课关系的待审核申请。');
        validTeaching(facts);
        if (row) {
          const supplied = teachingFields.filter(k => facts[k] != null);
          ensure(supplied.length && supplied.every(k => row[k] == null),'请至少补充一项尚未登记的教学信息。');
          a.base = Object.fromEntries(teachingFields.map(k => [k,row[k]]));
        }
        if (facts.vote) {
          ensure(styles.includes(facts.vote),'风格选项无效。');
          a.voteChoice = facts.vote;
          a.voteOrder = ++s.voteClock;
          if (row) setVote(s,row,user,facts.vote,a.voteOrder);
        }
        delete facts.vote;
      }
      s.apps.unshift(a);
      return a;
    });
  }
  function tokenFor(s,a) {
    let watched = null;
    if (a.kind === 'courseEdit') {
      const c = byId(s.courses,a.targetId);
      watched = c && [c.id,c.enabled,c.type,...Object.keys(a.facts).map(k => c[k]),c.version];
    } else if (a.kind === 'offering') {
      const o = s.offerings.find(row => row.courseId === a.facts.courseId && row.teacherId === a.facts.teacherId);
      watched = [o?.id,o?.enabled,o?.version,byId(s.courses,a.facts.courseId)?.enabled,byId(s.teachers,a.facts.teacherId)?.enabled];
    } else {
      const list = a.kind === 'courseCreate' ? s.courses : s.teachers;
      watched = list.filter(r => r.name === a.facts.name);
    }
    return JSON.stringify([a.id,a.status,watched]);
  }
  function reviewToken(id) {
    const a = byId(state.apps,id);
    ensure(a,'申请不存在。');
    return tokenFor(state,a);
  }
  function approveOffering(s,a) {
    const f = a.facts;
    let row = pair(s,f);
    ensure(!a.targetId || row?.id === a.targetId,'该补充申请不能换绑任课关系。');
    ensure(!row || row.enabled,'该开课已停用。');
    if (!row) {
      row = offering(uid('o'),f.courseId,f.teacherId);
      s.offerings.push(row);
    }
    const fields = teachingFields.filter(k => f[k] != null);
    ensure(fields.every(k => row[k] == null || equal(row[k],f[k])),'已有教学信息与申请冲突，请核对或驳回。');
    if (fields.some(k => row[k] == null)) {
      fields.forEach(k => {row[k] = f[k];});
      row.version++;
    }
    if (!a.targetId && a.voteChoice) setVote(s,row,a.owner,a.voteChoice,a.voteOrder);
    return row.id;
  }
  function decide(id,cmd) {
    return change(s => {
      const a = byId(s.apps,id);
      ensure(a?.status === '待审核','申请已处理，请重新查看。');
      if (cmd.action === 'reject') {
        const reason = String(cmd.reason || '').trim();
        ensure(reason && [...reason].length <= 500,'请填写 1–500 字的驳回原因。');
        Object.assign(a,{status:'已驳回',reason});
        return a;
      }
      ensure(cmd.token === tokenFor(s,a),'正式记录已变化，请刷新审核对照并重新确认。');
      ensure(['approve','adopt'].includes(cmd.action),'审核动作无效。');
      if (a.kind === 'courseEdit') {
        const c = byId(s.courses,a.targetId);
        ensure(cmd.action === 'approve' && c?.enabled,'课程不可用。');
        ensure(c.type === types[0] || !has(a.facts,'category'),'课程现为专业课，无法发布通选类别。');
        normalizeCourse({...c,...a.facts});
        a.beforeDecision = {...c};
        a.appliedFields = Object.keys(a.facts).filter(k => a.facts[k] !== c[k]);
        if (a.appliedFields.length) Object.assign(c,a.facts,{version:c.version+1});
        a.result = c.id;
      } else if (a.kind === 'offering') {
        a.result = approveOffering(s,a);
      } else {
        const f = a.facts, isCourse = a.kind === 'courseCreate';
        const list = isCourse ? s.courses : s.teachers;
        const sameName = list.filter(r => r.name === f.name);
        if (cmd.action === 'adopt') {
          const row = byId(sameName,cmd.targetId);
          ensure(row?.enabled && (isCourse ? row.type === f.type : row.collegeId === f.collegeId),'请选择符合归属的启用条目。');
          a.result = row.id;
        } else {
          ensure(!sameName.length || cmd.confirmDistinct,'请先核对并确认同名条目是不同对象。');
          const row = isCourse ? course(uid('c'),f.name,f.type,f.credits,f.category) : {id:uid('t'),enabled:true,name:f.name,collegeId:f.collegeId};
          list.push(row);
          a.result = row.id;
        }
      }
      a.status = '已通过';
      return a;
    });
  }
  const entities = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  window.Learn = {
    get state() { return state; }, get user() { return user; },
    setUser(name) { ensure(['甲','乙'].includes(name),'请选择演示学生。'); user = name; },
    reset() { user = '甲'; publish(seed()); },
    escape: value => String(value ?? '').replace(/[&<>"']/g,ch => entities[ch]),
    creditLabel, filterCourses, filterTeachers, saveCourse, saveOffering, vote, submit, reviewToken, decide
  };
})();
