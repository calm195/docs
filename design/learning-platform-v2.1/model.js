// 两端原型共用的合成数据。每个写动作在校验完成后一次保存。
(() => {
  'use strict';
  const key = 'lyc.learning.v21.prototype.1';
  const channel = key + '.frame';
  const styles = ['严格', '平和', '放松'];
  const courseTypes = ['通选课', '专业必修课', '专业选修课'];
  const grades = ['regular', 'exam', 'paper', 'lab'];
  const factKeys = ['grading', 'classroomWeeks', 'labWeeks'];
  const emptyPayload = {name:'', collegeId:null, type:null, teacherId:null, courseId:null,
    grading:null, classroomWeeks:null, labWeeks:null, note:'', vote:null};
  const copy = value => JSON.parse(JSON.stringify(value));
  const byId = (rows, id) => rows.find(row => row.id === id);
  const check = (ok, message) => { if (!ok) throw new Error(message); };
  const id = prefix => prefix + '-' + (globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2)));
  const now = () => new Date().toISOString();
  const own = actor => actor === 'muted' ? 'a' : actor;
  const allowed = (actor, write = false) => check(
    ['a', 'b'].includes(actor) || (!write && actor === 'muted'),
    actor === 'muted' ? '当前账号处于禁言期，可查看目录和自己的申请。' : '当前身份无法访问学习目录，请使用已认证账号。');
  const operator = role => check(['review', 'super'].includes(role), '当前岗位无学习目录审核权限。');
  const target = (state, kind, targetId) => byId(state[{teacher:'teachers', course:'courses', offering:'offerings'}[kind]], targetId);
  const findPair = (state, p) => state.offerings.find(row => row.courseId === p.courseId && row.teacherId === p.teacherId);
  const equal = (key, a, b) => key === 'grading' && a && b
    ? grades.every(k => a[k] === b[k]) : a === b;

  function seed() {
    const row = (id, name, extra = {}) => ({id, name, enabled:true, ...extra});
    const offering = (id, teacherId, courseId, extra = {}) => ({id, teacherId, courseId, enabled:true,
      style:null, grading:null, classroomWeeks:null, labWeeks:null, version:1, ...extra});
    const application = (id, kind, owner, hour, data, extra = {}) => ({
      id, kind, owner, status:'pending', createdAt:'2026-11-30T' + hour + ':00:00+08:00',
      decidedAt:null, reason:'', result:null, targetId:null, parentId:null, version:1,
      payload:{...emptyPayload,...data}, voteState:'none', submittedOrder:1, ...extra
    });
    return {
      serial:10,
      colleges:[row('k-cs','计算机学院'),row('k-eng','工程学院'),row('k-art','艺术学院')],
      teachers:[row('t-lin','林澄',{collegeId:'k-cs'}),row('t-zhou','周宁',{collegeId:'k-eng'}),
        row('t-su','苏禾',{collegeId:'k-cs'})],
      courses:[row('c-data','数据结构',{type:'专业必修课'}),row('c-db','数据库原理',{type:'专业必修课'}),
        row('c-ethics','工程伦理',{type:'通选课'})],
      offerings:[offering('o-data-lin','t-lin','c-data',{classroomWeeks:12,style:'严格'}),
        offering('o-db-su','t-su','c-db',{classroomWeeks:16,labWeeks:0}),
        offering('o-stop','t-zhou','c-ethics',{enabled:false})],
      votes:[{owner:'a',offeringId:'o-data-lin',choice:'平和',order:2,version:1}],
      applications:[
        application('A-108','offering','b','16',{teacherId:'t-zhou',courseId:'c-data',
          grading:{regular:30,exam:50,paper:0,lab:20},classroomWeeks:12,labWeeks:0,vote:'平和',note:'按本学期课表和课程说明核对。'},{voteState:'pending'}),
        application('A-107','offering','b','15',{teacherId:'t-lin',courseId:'c-data',labWeeks:4,note:'实验安排表共四周。'}),
        application('A-106','teacher','b','14',{name:'林澄',collegeId:'k-art',note:'艺术学院课表上有一位同名教师。'}),
        application('A-105','course','a','13',{name:'数字媒体导论',type:'专业选修课'}),
        application('A-104','offering','a','12',{teacherId:'t-su',courseId:'c-db',classroomWeeks:16,note:'提交后目录已收录相同信息。'}),
        application('A-103','offering','b','11',{teacherId:'t-su',courseId:'c-db',labWeeks:4,note:'提交后该项已由运营登记。'}),
        application('A-102','offering','b','10',{teacherId:'t-zhou',courseId:'c-ethics',note:'请核对这组任课安排。'}),
        application('A-101','course','a','09',{name:'算法课',type:'专业必修课'},
          {status:'rejected',reason:'请使用选课系统中的课程全称。',decidedAt:'2026-11-30T09:30:00+08:00'}),
      ],
    };
  }

  const framedFile = location.protocol === 'file:' && window.parent !== window &&
    ['lyc-mini','lyc-admin'].includes(window.name);
  let memory = seed();
  const read = () => {
    if (!framedFile) {
      try {
        const saved = window.localStorage.getItem(key);
        if (saved) return JSON.parse(saved);
      } catch { /* 浏览器禁用存储时，在本次预览内保存。 */ }
    }
    return copy(memory);
  };
  function save(state) {
    memory = copy(state);
    if (framedFile) window.parent.postMessage({channel, action:'save', state}, '*');
    else {
      try { window.localStorage.setItem(key, JSON.stringify(state)); }
      catch { /* 单文件预览可以使用内存数据。 */ }
    }
  }
  // file: 的多文档存储因浏览器而异。总入口作为两个已知子页面的数据中转。
  if (framedFile) {
    window.addEventListener('message', event => {
      if (event.source !== window.parent || event.data?.channel !== channel || event.data.action !== 'sync') return;
      memory = copy(event.data.state);
      window.dispatchEvent(new StorageEvent('storage', {key}));
    });
    window.parent.postMessage({channel, action:'ready'}, '*');
  }
  function hostFrames(frames) {
    if (location.protocol !== 'file:') return;
    window.addEventListener('message', event => {
      if (event.data?.channel !== channel || !frames.some(frame => event.source === frame.contentWindow)) return;
      if (event.data.action === 'ready') {
        event.source.postMessage({channel, action:'sync', state:read()}, '*');
      } else if (event.data.action === 'save') {
        save(event.data.state);
        frames.filter(frame => frame.contentWindow !== event.source).forEach(frame =>
          frame.contentWindow?.postMessage({channel, action:'sync', state:read()}, '*'));
      }
    });
  }
  function change(run) {
    const state = read();
    state.serial++;
    const result = run(state);
    save(state);
    return copy(result);
  }
  function visible(state, kind, row) {
    if (!row?.enabled) return false;
    if (kind === 'teacher') return !!byId(state.colleges, row.collegeId)?.enabled;
    if (kind === 'offering') return visible(state, 'teacher', byId(state.teachers, row.teacherId)) &&
      !!byId(state.courses, row.courseId)?.enabled;
    return true;
  }
  function student(actor) {
    allowed(actor);
    const state = read(), owner = own(actor);
    return {
      colleges:state.colleges.filter(row => row.enabled),
      teachers:state.teachers.filter(row => visible(state,'teacher',row)),
      courses:state.courses.filter(row => row.enabled),
      offerings:state.offerings.filter(row => visible(state,'offering',row)).map(row => {
        const votes = state.votes.filter(x => x.offeringId === row.id);
        const mine = votes.find(x => x.owner === owner);
        return {...row, myVote:mine?.choice || null, myVoteVersion:mine?.version || 0,
          counts:Object.fromEntries(styles.map(style => [style,votes.filter(x => x.choice === style).length]))};
      }),
      applications:state.applications.filter(a => a.owner === owner),
    };
  }
  function admin(role) {
    operator(role);
    const {votes, applications, ...catalog} = read();
    return {...catalog, applications:applications.map(adminApplication)};
  }
  function adminApplication({voteState, submittedOrder, payload, ...a}) {
    const {vote, ...facts} = payload;
    return {...a, payload:facts};
  }
  function setVote(state, owner, offeringId, choice) {
    const current = state.votes.find(v => v.owner === owner && v.offeringId === offeringId);
    if (current) {
      if (current.choice !== choice) current.version = (current.version || 0) + 1;
      Object.assign(current,{choice,order:state.serial});
    } else state.votes.push({owner,offeringId,choice,order:state.serial,version:choice === null ? 0 : 1});
  }
  function vote(actor, offeringId, choice, expectedVoteVersion) {
    allowed(actor,true);
    return change(state => {
      check(visible(state,'offering',byId(state.offerings,offeringId)), '这条任课关系当前不可查看。');
      check(choice === null || styles.includes(choice), '请选择有效的上课风格。');
      const previous = state.votes.find(v => v.owner === own(actor) && v.offeringId === offeringId);
      if (expectedVoteVersion != null)
        check(expectedVoteVersion === (previous?.version || 0), '本人的投票已变化，请刷新后再选择。');
      setVote(state,own(actor),offeringId,choice);
      return {choice};
    });
  }

  function cleanText(raw, limit, required = false) {
    const value = String(raw ?? '').trim();
    check([...value].length <= limit && (!required || value), '请检查名称或核对说明的长度。');
    return value;
  }
  function num(raw, max = 2147483647) {
    if (raw === null || raw === undefined || raw === '') return null;
    const n = Number(raw);
    check(Number.isInteger(n) && n >= 0 && n <= max, '请填写有效范围内的非负整数。');
    return n;
  }
  function facts(state, kind, input) {
    const p = {...emptyPayload, note:cleanText(input.note,200)};
    if (kind !== 'offering') {
      p.name = cleanText(input.name,100,true);
      if (kind === 'teacher') {
        check(byId(state.colleges,input.collegeId)?.enabled,'请选择启用的学院。');
        p.collegeId = input.collegeId;
      } else {
        check(courseTypes.includes(input.type),'请选择课程类型。');
        p.type = input.type;
      }
      return p;
    }
    p.courseId = input.courseId;
    p.teacherId = input.teacherId;
    check(visible(state,'teacher',byId(state.teachers,p.teacherId)) && byId(state.courses,p.courseId)?.enabled,
      '请选择正式目录中启用的教师和课程。');
    p.classroomWeeks = num(input.classroomWeeks);
    p.labWeeks = num(input.labWeeks);
    if (input.grading) {
      const values = grades.map(k => num(input.grading[k],100));
      if (values.some(v => v !== null)) {
        check(values.every(v => v !== null) && values.reduce((a,b) => a+b,0) === 100,'请填写四项计分占比，合计须为 100%。');
        p.grading = Object.fromEntries(grades.map((k,i) => [k,values[i]]));
      }
    }
    p.vote = input.vote || null;
    check(p.vote === null || styles.includes(p.vote),'请选择有效的上课风格。');
    return p;
  }
  function submit(actor, input) {
    allowed(actor,true);
    return change(state => {
      const kind = input.kind, owner = own(actor);
      check(['teacher','course','offering'].includes(kind),'请选择申请类型。');
      const p = facts(state,kind,input);
      if (input.parentId) {
        const old = byId(state.applications,input.parentId);
        check(old?.owner === owner && old.kind === kind && old.status === 'rejected','只可重提本人的已驳回申请。');
      }
      const pending = kind === 'offering' && state.applications.find(a => a.owner === owner &&
        a.kind === kind && a.status === 'pending' && a.payload.teacherId === p.teacherId && a.payload.courseId === p.courseId);
      check(!pending,'本人已有待审核申请，可在「我的申请」查看进度。');
      const record = kind === 'offering' && findPair(state,p);
      const isPublic = record && visible(state,'offering',record);
      if (kind === 'offering' && input.expectedOfferingVersion != null)
        check(input.expectedOfferingVersion === (isPublic ? record.version : 0), '开课信息已变化，请刷新并重新确认本次申请。');
      if (isPublic) {
        const specified = factKeys.filter(k => p[k] !== null);
        check(specified.some(k => record[k] === null),'请至少填写一项待补充的教学信息。');
        check(specified.every(k => record[k] === null || equal(k,record[k],p[k])),'已登记的教学信息已变化，请刷新核对。');
        if (p.vote && input.expectedVoteVersion != null) {
          const previous = state.votes.find(v => v.owner === owner && v.offeringId === record.id);
          check(input.expectedVoteVersion === (previous?.version || 0),'本人的投票已变化，请刷新并重新确认选择。');
        }
      }
      const application = {id:'A-' + (100 + state.serial),kind,owner,payload:p,parentId:input.parentId || null,status:'pending',version:1,
        createdAt:now(),decidedAt:null,reason:'',targetId:null,result:null,submittedOrder:state.serial,voteState:'none'};
      if (p.vote) {
        if (isPublic) setVote(state,owner,record.id,p.vote);
        application.voteState = isPublic ? 'counted' : 'pending';
      }
      state.applications.unshift(application);
      return application;
    });
  }

  function inspectState(state, a) {
    const p = a.payload;
    let mode = 'create', message = '当前目录可以新建此条目。', offering = null, candidates = [];
    if (a.kind === 'offering') {
      offering = findPair(state,p) || null;
      if (!visible(state,'teacher',byId(state.teachers,p.teacherId)) || !byId(state.courses,p.courseId)?.enabled || (offering && !offering.enabled)) {
        mode = 'blocked'; message = '教师、课程、所属学院或已有开课已停用，请核对后处理。';
      } else if (offering) {
        candidates = [offering];
        const fields = factKeys.filter(k => p[k] !== null);
        if (fields.some(k => offering[k] !== null && !equal(k,offering[k],p[k]))) {
          mode = 'blocked'; message = '申请值与当前已登记值冲突，请核对后驳回整张申请。';
        } else if (fields.some(k => offering[k] === null)) {
          mode = 'complete'; message = '这条开课已存在，可补齐仍为空的教学信息。';
        } else {
          mode = 'existing'; message = '这组任课关系和申请中的教学信息均已收录。';
        }
      }
    } else {
      const rows = a.kind === 'teacher' ? state.teachers : state.courses;
      candidates = rows.filter(row => row.name.trim() === p.name.trim()).map(row => ({
        ...row, enabled:visible(state,a.kind,row),
        canAdopt:visible(state,a.kind,row) && (a.kind === 'teacher' ? row.collegeId === p.collegeId : row.type === p.type),
      }));
      if (candidates.length) message = '发现同名记录，请核对后选用已有条目或确认是不同对象。';
      if (a.kind === 'teacher' && !byId(state.colleges,p.collegeId)?.enabled) {
        mode = 'blocked'; message = '申请中的学院已停用。';
      }
    }
    const token = JSON.stringify([a.id,a.version,mode,candidates,offering]);
    return {mode,message,candidates,offering,token};
  }
  function inspect(role, appId) {
    operator(role);
    const state = read(), a = byId(state.applications,appId);
    check(a,'申请不存在。');
    return inspectState(state,a);
  }
  function review(role, appId, decision) {
    operator(role);
    return change(state => {
      const a = byId(state.applications,appId);
      check(a?.status === 'pending','该申请已处理，请刷新列表。');
      const view = inspectState(state,a), p = a.payload;
      if (decision.action === 'reject') {
        a.reason = String(decision.reason ?? '').trim();
        check(a.reason && [...a.reason].length <= 500,'请填写 1–500 字的驳回原因。');
        a.status = 'rejected';
        if (a.voteState === 'pending') a.voteState = 'discarded';
      } else {
        check(['approve','adopt'].includes(decision.action),'请选择审核操作。');
        check(decision.token === view.token,'审核依据已变化，请刷新后重新核对。');
        check(view.mode !== 'blocked',view.message);
        let record;
        if (decision.action === 'adopt') {
          record = target(state,a.kind,decision.targetId || view.offering?.id);
          check(record && visible(state,a.kind,record) && view.candidates.some(x => x.id === record.id && x.canAdopt !== false),'请选择归属相符的已启用正式条目。');
          check(a.kind !== 'offering' || view.mode === 'existing','当前开课信息需要先核对或补齐。');
          a.result = 'existing';
        } else if (view.mode === 'complete') {
          record = view.offering;
          for (const k of factKeys) if (record[k] === null && p[k] !== null) record[k] = p[k];
          record.version++;
          a.result = 'completed';
        } else {
          check(view.mode === 'create','相同开课已经收录，请采用已有条目。');
          if (a.kind === 'offering') {
            record = {id:id('o'),enabled:true,version:1,style:null,courseId:p.courseId,teacherId:p.teacherId,
              grading:p.grading,classroomWeeks:p.classroomWeeks,labWeeks:p.labWeeks};
            state.offerings.push(record);
          } else {
            record = {id:id(a.kind),name:p.name,enabled:true};
            if (a.kind === 'teacher') { record.collegeId = p.collegeId; state.teachers.push(record); }
            else { record.type = p.type; state.courses.push(record); }
          }
          a.result = 'created';
        }
        if (a.voteState === 'pending') {
          const current = state.votes.find(v => v.owner === a.owner && v.offeringId === record.id);
          if (current && current.order > a.submittedOrder) a.voteState = 'superseded';
          else { setVote(state,a.owner,record.id,p.vote); a.voteState = 'counted'; }
        }
        a.targetId = record.id;
        a.status = 'approved';
      }
      a.decidedAt = now();
      a.version++;
      return adminApplication(a);
    });
  }
  window.LearningDemo = Object.freeze({student,admin,inspect,review,submit,vote,hostFrames,reset:() => save(seed())});
})();
