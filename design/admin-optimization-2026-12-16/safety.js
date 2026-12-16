// 管理端评审原型。所有状态仅在当前页面内存中演示。
(() => {
  const dom = (root, sel) => root.querySelector(sel)
  const bind = (root, sel, callback) => {
    const button = dom(root, sel)
    if (button) button.onclick = callback
  }
  const each = (root, sel, callback) => root.querySelectorAll(sel).forEach((el, i) => {
    el.onclick = () => callback(el, i)
  })
  const esc = value => window.UI.esc(String(value))
  const icon = name => window.UI.icon(name, 17)
  const header = (title, note, controls = '') =>
    `<div class="pagehead"><div><h1>${title}</h1><p>${note}</p></div>${controls ? `<div class="actions">${controls}</div>` : ''}</div>`
  const pill = (text, style = '') => `<span class="badge ${style}">${esc(text)}</span>`
  const btn = (name, label, style = '', glyph = '') =>
    `<button type="button" data-sf="${name}" class="btn ${style}">${glyph ? icon(glyph) : ''}${label}</button>`
  const cancel = '<button class="btn" data-close>取消</button>'
  const tabs = (name, labels, active) =>
    `<div class="tabs sf-tabs" role="group" aria-label="${name}">${labels.map((label, i) =>
      `<button data-sf-tab="${i}" aria-pressed="${active === i}" class="${active === i ? 'active' : ''}">${label}</button>`).join('')}</div>`
  const options = (choices, selection) => choices.map(label =>
    `<option${selection === label ? ' selected' : ''}>${label}</option>`).join('')
  const field = (key, title, data, attrs = '') =>
    `<label class="field">${title}<input name="${key}" value="${esc(data[key])}" ${attrs} required></label>`
  const table = (columns, rows) =>
    `<div class="table-wrap sf-table"><table><thead><tr>${columns.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows ||
     `<tr><td class="sf-empty" colspan="${columns.length}">当前筛选下没有记录</td></tr>`}</tbody></table></div>`
  function labelCells(panel){
    const columns=Array.from(panel.querySelectorAll("th"),cell=>cell.textContent)
    panel.querySelectorAll("tr").forEach(row=>row.querySelectorAll("td:not([colspan])").forEach((cell,i)=>cell.dataset.label=columns[i]))
  }
  const detail = pairs => `<dl class="sf-info">${pairs.map(([k,v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
  const now = () => new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16)

  // 两个发布场景共用经过核验的渠道，已发送的样卡持有独立副本。
  const initialChannels = {
    version: 6,
    lineName: '24 小时援助渠道',
    line: '示例渠道 · 全天值班专线（演示）',
    schoolName: '校心理中心预约方式',
    appointment: '示例校务平台 → 心理中心 → 在线预约',
    lineSource: 'https://example.invalid/support',
    schoolSource: 'https://example.invalid/campus',
    verified: '2026-12-10',
    message: '需要时，可以选择适合自己的方式联系支持人员。预约时间以校心理中心确认为准。'
  }
  let active={...initialChannels}
  const sentCard = {...initialChannels, version:5, verified:'2026-12-01', appointment:'示例校务平台 → 校园服务 → 预约'}
  function preview(draft, mode) {
    const card = mode !== 0
    return `<div class="sf-preview">
      <div class="sf-preview-top">
        <div class="sf-stamp">${icon(card?'shield':'eye')}</div>
        <div><b>${card ? '关怀与援助' : '解忧与公共援助'}</b>
          <div class="muted">${card ? '仅接收人登录后可见' : '无需登录，所有人可见'}</div></div>
      </div>
      ${card ? `<p class="sf-copy">${esc(draft.message)}</p>` : ''}
      ${[[draft.lineName,draft.line,draft.lineSource],[draft.schoolName,draft.appointment,draft.schoolSource]]
        .map(([k,v,source])=>`<div class="sf-channel"><b>${esc(k||'待填写')}</b><p>${esc(v || '待填写')}</p><small>来源　${esc(source || '待填写')}</small></div>`).join('')}
        <small>资料版本 ${draft.version}　·　核验于 ${esc(draft.verified || '待填写')}</small>
      </div>`
  }
  function care(page){
    const {modal, close, toast, isSuper} = window.UI
    let draft = {...active}, mode = 0, conflict=false
    const changed = () => Object.keys(active).filter(key=>key !== 'version' && active[key]!==draft[key])
    window.pageDirty = () => changed().length > 0
    page.innerHTML = header('关怀援助配置', '统一维护援助渠道，分别核对公共目录和本人关怀卡。',
      btn('restore','撤销修改')+btn('publish','核对并发布','primary','check'))+
      `<div id="sf-issue" role="alert" hidden></div>
      <div class="sf-grid"><form class="panel sf-form" autocomplete="off">
        <div class="sf-row"><h2>援助渠道</h2><span id="sf-version"></span></div>
        <section class="sf-section">
          <h3>24 小时援助渠道</h3>
          <div class="duo">${field('lineName','渠道名称',draft,'maxlength="40"')}
          ${field('line','联系方式',draft,'maxlength="160"')}</div>
          ${field('lineSource','核验来源',draft,'type="url" pattern="https://.+" placeholder="https://"')}
        </section>
        <section class="sf-section">
          <h3>校心理中心预约</h3>
          ${field('schoolName','渠道名称',draft,'maxlength="40"')}
          ${field('appointment','预约方式',draft,'maxlength="160"')}
          ${field('schoolSource','核验来源',draft,'type="url" pattern="https://.+" placeholder="https://"')}
          ${field('verified','渠道核验日期',draft,'type="date" max="'+now().slice(0,10)+'"')}
        </section>
        <section class="sf-section">
          <h3>关怀文案</h3><p class="muted">仅用于新发的本人关怀卡。</p>
          <label class="field"><textarea aria-label="关怀文案" name="message" maxlength="500" required rows="4">${esc(draft.message)}</textarea></label>
        </section>
      </form>
      <aside class="panel sf-aside"><div class="sf-row"><h2>内容预览</h2>${pill('示例资料')}</div>
        <div id="sf-preview-tabs"></div><div id="sf-preview-content"></div>
        <p class="sf-help muted" id="sf-preview-caption"></p>
        <label class="sf-ack sf-help" id="sf-other" hidden><input type="checkbox">模拟其他账号访问这张旧卡</label>
        <details class="sf-demo"><summary>模拟发布结果</summary>
          <label class="field">下次提交<select><option value="ok">正常发布</option>
            <option value="conflict">其他管理员先更新了预约方式</option>
            <option value="error">发布失败</option></select></label>
        </details>
      </aside></div>`
    const form=dom(page,'.sf-form')
    const publish=dom(page,'[data-sf=publish]')
    const restore=dom(page,'[data-sf=restore]')
    const issue=dom(page,'#sf-issue'), simulation=dom(page,'.sf-demo select')
    const other=dom(page,'#sf-other'), outsider=dom(other,'input')
    outsider.onchange=showPreview
    const current=()=>({...draft,version:active.version+Number(window.pageDirty())})
    function showPreview() {
      other.hidden=mode!==2
      dom(page,'#sf-preview-content').innerHTML=mode===2&&outsider.checked
        ?'<div class="sf-note">无法查看此卡片。仅接收人登录后可查看。</div>':preview(mode===2?sentCard:current(),mode)
      dom(page,'#sf-version').innerHTML=pill(window.pageDirty()?'有修改待发布':'已发布 · 版本 '+active.version,window.pageDirty()?'warn':'ok')
      dom(page,'#sf-preview-caption').textContent=[
        '更新后，访客下次查看目录时可见最新信息。',
        '新发卡片采用发布后的资料，已有卡片保留原文。',
        '此处为已发出的示例卡片，修改不会覆盖其内容。'
      ][mode]
      publish.disabled=restore.disabled=!window.pageDirty()
      if(!window.pageDirty()){issue.hidden=true;conflict=false}
    }
    function switchMode(next) {
      mode=next
      const view=dom(page,'#sf-preview-tabs')
      view.innerHTML=tabs('预览内容',['公共目录','本人关怀卡','已发旧卡'],mode)
      each(view,'[data-sf-tab]',(_,i)=>{switchMode(i);dom(view,'.active').focus({preventScroll:true})})
      showPreview()
    }
    switchMode(0)
    form.oninput=e=>{
      const input=e.target
      input.setCustomValidity('')
      draft[input.name]=input.value.trim()
      showPreview()
    }
    form.onsubmit=e=>{e.preventDefault();publish.click()}
    restore.onclick=()=>modal({
      title:'撤销本次修改？',body:'还原到最近一次发布的内容，未发布的修改将丢失。',
      footer:cancel+btn('undo','撤销修改','danger'),
      onOpen:el=>bind(el,'[data-sf=undo]',()=>{close(); care(page);toast('已还原到已发布版本')})
    })
    publish.onclick=()=>{
      if(!isSuper()||!window.pageDirty())return
      if(conflict){compare();return}
      for(const input of form.elements) {
        if(!input.value.trim()) input.setCustomValidity('请填写此项')
        else if(input.type==='url'){
          try{if(new URL(input.value).protocol!=='https:')throw Error()}catch{ input.setCustomValidity('请填写完整的 HTTPS 来源地址') }
        }
      }
      if(!form.reportValidity())return
      const proposal=current()
      const copyOnly=changed().every(k=>k==='message')
      modal({
        title:'核对发布内容',
        body:`<div class="sf-confirm"><p>版本 ${active.version} → ${proposal.version}　·　${copyOnly?'仅更新新卡片文案':'同步更新公共目录和新卡片'}</p>
          <h3>公共目录</h3>${preview(proposal,0)}
          <h3>本人关怀卡</h3>${preview(proposal,1)}
          <p>已发卡片保留原文。此次发布不会发送通知或补发卡片。</p>
          <label class="sf-ack"><input type="checkbox">已核验渠道、来源及服务时段，确认援助专线全天可用</label></div>`,
        footer:cancel+btn('commit','确认发布','primary'),
        onOpen:el=>{
          const commit=dom(el,'[data-sf=commit]')
          commit.disabled=true
          dom(el,'.sf-ack input').onchange=e=>commit.disabled=!e.target.checked
          commit.onclick=()=>{
            if(!isSuper() || commit.disabled)return
            commit.disabled=true
            const result=simulation.value
            simulation.value='ok'
            if(result!=='ok'){
              close()
              issue.hidden=false
              if(result==='error'){
                issue.textContent='发布失败，当前生效版本 '+active.version+' 未变。输入已保留，可重新核对并发布。'
                issue.scrollIntoView?.({block:'center'})
                return
              }
              active={...active,version:active.version+1,appointment:'示例校务平台 → 服务大厅 → 心理预约（版本 '+(active.version+1)+'）'}
              conflict=true
              issue.textContent='版本有变化，当前修改尚未发布。请再次点击“核对并发布”比较预约方式。'
              showPreview();compare()
              return
            }
            active=proposal
            close();care(page);toast('版本 '+active.version+' 已发布，已发卡片保持原样')
          }
        }
      })
    }
    function compare(){
      modal({
        title:'预约方式已被其他管理员修改',
        body:`<div class="sf-form"><p>你的修改尚未发布。请比较两份预约方式，选定后重新核对两处预览。其他修改会保留。</p>
          ${detail([['线上版本 '+active.version,esc(active.appointment)],['我的草稿',esc(draft.appointment)]])}
          <label class="field">采用的预约方式<select><option value="">请选择</option>
            <option value="live">使用最新线上内容</option><option value="draft">保留我的草稿</option></select></label>
          </div>`,
        footer:cancel+btn('merge','返回核对','primary'),
        onOpen:el=>{
          const choice=dom(el,'select'), merge=dom(el,'[data-sf=merge]')
          merge.disabled=true
          choice.onchange=()=>merge.disabled=!choice.value
          merge.onclick=()=>{
            if(merge.disabled||!isSuper())return
            if(choice.value==='live')draft.appointment=form.elements.appointment.value=active.appointment
            conflict=false;issue.hidden=true;close();showPreview()
            toast(window.pageDirty()?'已合并修改，请重新核对并发布':'已采用最新线上版本')
          }
        }
      })
    }
  }

  function receipt(page) {
    const labels=['清理中','已完成','回执过期','查询失败','已受理']
    const resultText=[
      '注销申请已受理，数据仍在清理。可稍后使用同一回执查询。',
      '系统已确认本次注销清理完成。',
      '回执已过期，暂时查不到进度。不能据此判断清理是否完成。',
      '暂时无法查询，请稍后重试。',
      '注销申请已登记，等待开始清理。'
    ]
    page.innerHTML=header('注销回执查询','仅凭用户主动提供的完整匿名回执查询账号注销进度。')+
      `<section class="panel sf-receipt">
        <div class="sf-stamp">${icon('shield')}</div><h2>凭回执查进度</h2>
        <p class="muted">仅查询已有申请，不会发起注销。以下样本仅用于本地演示，请勿填写真实回执。</p>
        <form autocomplete="off">
          <label class="field">匿名注销回执<input type="password" placeholder="选择下方样本，或输入无效内容测试" autocomplete="new-password" maxlength="160" required></label>
          <div class="actions"><button class="btn primary" type="submit">${icon('search')}查询进度</button>
          <button class="btn" type="reset">清空</button></div>
        </form>
        <div id="sf-status" role="status"></div>
        <div class="sf-samples"><b>演示样本</b><div class="actions">${labels.map((s,i)=>btn('mock-'+i,s)).join('')}</div></div>
      </section>`
    const form=dom(page,'form'), input=dom(form,'input'), output=dom(page,'#sf-status')
    let example=-1
    const clear=()=>{example=-1;output.replaceChildren()}
    input.oninput=clear
    form.onreset=clear
    window.pageDispose=()=>{input.value='';clear()}
    form.onsubmit=e=>{
      e.preventDefault()
      if(!window.UI.isSuper())return
      const valid=example>=0&&input.value==='离线样本-'+example
      output.innerHTML=`<div class="sf-status">${pill(valid?labels[example]:'无效回执',!valid || [2,3].includes(example)?'bad':example===1?'ok':'warn')}
        <p>${valid?resultText[example]:'请核对完整回执。证据任务号、姓名和学号无法用于查询。'}</p></div>`
    }
    each(page,'.sf-samples button',(_,i)=>{example=i;input.value='离线样本-'+i;form.requestSubmit()})
  }

  const reports=[
    [
      ['心愿评论','广告引流','待处理','“更多资料请到我的主页领取。”'],
      ['心愿评论','广告引流','已成立','“进群领取优惠名额。”',true],
      ['学习资料','重复发布','不成立','两个学期的复习笔记，适用范围不同。']
    ],
    [
      ['悄悄话回复','人身攻击','待处理','“你的想法太幼稚了。”'],
      ['悄悄话','广告引流','已成立','引导至站外报名，内容已隐藏。']
    ],
    [
      ['授课体验评论','无关内容','待处理','“有人要拼车吗？”'],
      ['授课体验评论','无关内容','无违规结案','“这门课的讨论环节很有帮助。”']
    ]
  ]
  const crises=[
    [
      ['心愿评论','待接手','已投递','评论中的求助片段 · 演示文字'],
      ['学习资料','处理中','投递中','资料描述中的求助片段 · 演示文字'],
      ['攻略评论','已结案','已投递','攻略评论中的求助片段 · 演示文字']
    ],
    [
      ['私密胶囊','待接手','已投递','仅限本案的胶囊片段 · 演示文字'],
      ['悄悄话','处理中','待重试','悄悄话中的求助片段 · 演示文字'],
      ['悄悄话回复','已转普通复核','已投递','回复中的求助片段 · 演示文字']
    ]
  ]
  function records(groups,crisis){
    return groups.map((group,source)=>group.map((fields,i)=>{
      const [type,issue,status,excerpt,appeal]=fields
      const state=crisis?issue:status
      const time='2026-12-16 '+['14:36','12:05','09:42'][i]
      const version=['待处理','待接手'].includes(state)?1:state==='处理中'?2:3
      const history=[time+'　'+(crisis?'案件已隔离':'已收到举报')]
      if(crisis&&version>1)history.push('12-16 12:08　人工接手')
      if(version===3)history.push('12-16 13:15　'+state)
      return {type,issue,status:state,delivery:status,excerpt,appeal,time,version,history,source,
        objectVersion:version+2,contentVersion:i+1,restricted:state==='已成立',penalty:appeal?'警告':'',
        code:(crisis?'C':'R')+'-'+(source+1)+'20'+(6-i)}
    }))
  }
  const initialJobs=[
    {code:'E-508',source:1,time:'2026-12-16 13:40',status:'清理中'},
    {code:'E-507',source:0,time:'2026-12-16 11:38',status:'暂时查不到'},
    {code:'E-506',source:0,time:'2026-12-15 18:10',status:'已完成'}
  ]
  let reportGroups,crisisGroups,jobs,crisisTarget
  window.safetyReset=()=>{
    active={...initialChannels}
    reportGroups=records(reports,false)
    crisisGroups=records(crises,true)
    jobs=initialJobs.map(job=>({...job}))
    crisisTarget=null
    window.safetyTarget=null
  }
  window.safetyReset()

  function inbox(page,crisis,part,report) {
    const {modal,close,toast,isSuper}=window.UI
    const names=crisis?['常规','悄悄话']:['常规','悄悄话','授课体验评论']
    const groups=crisis?crisisGroups:reportGroups
    const filters=groups.map(()=>({state:'全部状态',query:''}))
    let source=crisis&&crisisTarget?crisisTarget.source:['whisper','whisperEvidence'].includes(part)?1:((crisis&&part==='cleanup'&&isSuper())||(!crisis&&part==='teaching'))?2:0, jobSource='全部来源', focusJob=''
    const appealState=()=>window.catalogAppealState?.()||'申诉中'
    const canEscalate=()=>window.UI.can?.('crisis')??isSuper()
    const taskLabel=status=>pill(status,status==='已完成'?'ok':status==='暂时查不到'?'bad':'warn')
    const taskHint=status=>({
      '已受理':'清理请求已登记，等待任务启动。',
      '清理中':'正在清理，请稍后刷新进度。',
      '暂时查不到':'查询失败，请稍后重试。不能据此判断清理完成。',
      '已完成':'清理完成。'
    }[status])
    function openJob(job){
      if(!isSuper())return
      source=2;jobSource=names[job.source];focusJob=job.code
      render()
    }
    function taskList(panel){
      if(!isSuper())return
      const visible=jobs.filter(j=>jobSource==='全部来源'||names[j.source]===jobSource)
      panel.innerHTML=`<div class="sf-row"><div><h2>证据清理进度</h2>
        <p class="muted">仅显示未过期任务。请从获授权案件的具体证据发起清理。</p></div>
        <label class="field">任务来源<select>${options(['全部来源','常规','悄悄话'],jobSource)}</select></label></div>
        ${table(['任务编号','来源','受理时间','进度','提示','操作'],visible.map(job=>`
        <tr class="${job.code===focusJob?'sf-focus':''}"><td><b>${job.code}</b></td><td>${names[job.source]}</td><td>${job.time}</td>
        <td>${taskLabel(job.status)}</td><td>${taskHint(job.status)}</td>
        <td>${job.status==='已完成'?'—':'<button class="link" data-job="'+job.code+'">'+(job.status==='暂时查不到'?'重试':'刷新进度')+'</button>'}</td></tr>`).join(''))}
        <p class="muted sf-help">演示时，刷新可模拟下一阶段的任务进度。</p>`
      labelCells(panel)
      dom(panel,'select').onchange=e=>{jobSource=e.target.value;focusJob='';taskList(panel)}
      each(panel,'[data-job]',el=>{
        if(!isSuper())return
        const job=visible.find(j=>j.code===el.dataset.job)
        job.status=job.status==='清理中'?'已完成':'清理中'
        focusJob=job.code;taskList(panel);toast(job.code+' · '+job.status)
      })
    }

    function confirmAction(item,label,note,action) {
      const {version,objectVersion}=item
      const levels=['轻微 · 警告并移除违规内容','一般 · 禁言 7 天','严重 · 永久封禁']
      const penalty=label==='给予账号处罚'
      let dirty=false
      modal({
        title:label+'？',
        body:`<div class="sf-form"><b>${names[source]} · ${item.code} · 版本 ${version}</b>
          ${crisis?'':`<span class="muted">正文版本 ${item.contentVersion} · 对象版本 ${objectVersion}</span>`}
          <p>${note}</p>
          ${penalty?`<label class="field">违规等级与措施<select><option value="">请核对后选择</option>${options(levels)}</select></label>`:''}
          <label class="field">${label==='记录跟进'?'跟进摘要':'处理理由'}<textarea rows="4" required maxlength="240" placeholder="请填写必要说明，不要记录身份信息或复制证据正文"></textarea></label></div>`,
        footer:cancel+btn('submit',label,label==='记录跟进'||label==='接手案件'?'primary':'danger'),
        dirty:()=>dirty,
        onOpen:el=>{
          const reason=dom(el,'textarea'), submit=dom(el,'[data-sf=submit]'), level=dom(el,'select')
          function validate() {
            dirty=Boolean(reason.value||level?.value)
            submit.disabled=!reason.value.trim()||(penalty&&!level.value)
          }
          validate()
          reason.oninput=validate
          if(level)level.onchange=validate
          submit.onclick=()=>{
            if(submit.disabled||!reason.value.trim())return
            if(item.source!==source||item.version!==version||item.objectVersion!==objectVersion||!el.isConnected||
              (label==='发起证据清理'&&!isSuper())||(label==='升级危机'&&!canEscalate())){
              submit.disabled=true;toast('权限或案件状态有变化，请重新查看案件','error');return
            }
            submit.disabled=true;dirty=false
            close();close()
            action(reason.value.trim(),level?.value)
          }
        }
      })
    }

    function inspect(item){
      const {type,issue,status,time,version,delivery,history,appeal,code}=item
      const actions=crisis?({
        '待接手':[['接手案件','处理中','接手后由你跟进本案。关怀投递与人工处置分别记录。']],
        '处理中':[
          ['记录跟进','处理中','本条摘要保留在当前案件的授权时间线中。'],
          ['结案','已结案','结案后继续保留隔离状态。'],
          ['标记误报','已转普通复核','转交普通复核，内容不会自动公开。']
        ]
      }[status]||[]):status!=='待处理'?[]:source===2?[
        ['下架并结案','已下架','本条授课体验评论将停止展示。'],
        ['无违规结案','无违规结案','保留评论并结束本次举报处理。']
      ]:[
        ['确认举报','已成立','确认本次举报成立。内容限制与账号处罚分别处理。'],
        ['驳回举报','不成立','保持内容原状，结束本次举报处理。']
      ]
      const controls=!crisis&&source<2
      if(controls){
        if(status==='已成立'&&!item.penalty)actions.push(['给予账号处罚',status,'仅对该举报所指正文的作者执行所选措施。'])
        if(item.restricted)actions.push(['解除普通限制',status,'仅解除本项普通限制。其他处罚、危机隔离及隐私保护仍然有效，内容不会自动公开。'])
        else actions.push([source===0?'下线违规内容':'设置普通限制',status,'将限制本条内容的展示，保留原有举报处理结果。'])
        if(canEscalate()&&!item.crisisCase)actions.push(['升级危机',status,'按原来源创建危机案件并隔离相关内容。举报结论与危机处置分别记录。'])
      }
      const caseEvidence=item.job?'<p class="muted">已提交清理，证据不再展示。</p>':
        `<div class="sf-evidence">${esc(item.excerpt)}</div>`
      modal({
        title:(crisis?'危机案件':'举报详情')+' · '+code,drawer:true,
        body:`<div class="sf-drawer">
          ${detail([['来源',names[source]+' · '+type],['状态',pill(status)],['受理时间',time],['案件版本',version],
            ...(crisis?[['关怀投递',delivery]]:[['举报类型',issue],['正文版本',item.contentVersion],['对象版本',item.objectVersion]]),
            ...(controls?[['普通限制',item.restricted?'限制中':'未限制']]:[])])}
          ${crisis?'<div class="sf-note">关怀投递和人工接手分别记录。结案后内容仍然隔离。</div>':''}
          <section class="sf-section"><h3>${crisis?'本案限定证据':'举报证据'}</h3>${caseEvidence}
          ${controls&&item.crisisCase&&canEscalate()?btn('related','查看危机案件','','arrow'):''}
          ${crisis&&isSuper()?(item.job?btn('task','查看清理进度','','clock'):btn('clean','发起证据清理','danger','trash')):''}</section>
          ${item.penalty&&!appeal?`<section class="sf-section"><h3>处罚回执</h3>${detail([['本案处罚',item.penalty],['状态','已受理']])}</section>`:''}
          ${appeal?`<section class="sf-section"><h3>处罚及申诉</h3>${detail([['用户','橙子汽水'],['原处罚','警告'],['状态',esc(appealState())]])}
            ${btn('appeal','查看申诉','','arrow')}</section>`:''}
          <section class="sf-section"><h3>案件时间线</h3>
          <ol class="sf-timeline">${history.map(line=>'<li>'+esc(line)+'</li>').join('')}</ol></section></div>`,
        footer:'<button class="btn" data-close>关闭</button>'+actions.map(([label],i)=>btn('op-'+i,label,i===0?'primary':'')).join(''),
        onOpen:el=>{
          each(el,'[data-sf^="op-"]',(_,i)=>{
            const [label,state,note]=actions[i]
            confirmAction(item,label,note,(reason,level)=>{
              if(label==='升级危机'){
                const started=now(), branch=crisisGroups[source]
                item.crisisCase={type,status:'待接手',delivery:'投递中',source,
                  code:'C-'+(source+1)+'2'+String(branch.length+4).padStart(2,'0'),
                  time:started,excerpt:item.excerpt,version:1,history:[started+'　举报升级，案件已隔离']}
                branch.unshift(item.crisisCase)
                item.history.push(started+'　升级危机 · '+reason)
                item.version++
                crisisTarget=item.crisisCase
                window.UI.go('crisis')
                return
              }
              if(['下线违规内容','设置普通限制','解除普通限制'].includes(label)){
                item.restricted=label!=='解除普通限制';item.objectVersion++
              }else if(level){
                item.penalty=level
                if(level.startsWith('轻微'))item.restricted=true
                item.objectVersion++
              }else{
                item.status=state;item.version++
              }
              item.history.push(now()+'　'+(level||label)+' · '+reason)
              render();inspect(item);toast('处理已记录 · '+state)
            })
          })
          bind(el,'[data-sf=appeal]',()=>{close();window.catalogTarget='appeal';window.UI.go('appeals')})
          bind(el,'[data-sf=related]',()=>{if(canEscalate()){close();crisisTarget=item.crisisCase;window.UI.go('crisis')}})
          bind(el,'[data-sf=task]',()=>{close();openJob(item.job)})
          bind(el,'[data-sf=clean]',()=>confirmAction(item,'发起证据清理',
            '仅清理本案选中的证据。受理后无法撤销，任务进度可在危机处置中查询。',()=>{
              item.job={code:'E-'+(506+jobs.length),source,time:now(),status:'已受理'}
              jobs.unshift(item.job);item.excerpt='';item.version++
              item.history.push(now()+'　证据清理已受理')
              openJob(item.job);toast('证据清理已受理')
            }))
        }
      })
    }

    function render(){
      UI.pin(['','whisper',crisis?'cleanup':'teaching'][source])
      const labels=crisis&&isSuper()?[...names,'证据清理']:names
      page.innerHTML=(crisis?
        header('危机处置','按来源查看获授权的案件，分别跟进人工处置和关怀投递。'):
        header('举报列表','按来源核对举报证据，查看对应的处罚和申诉记录。'))+
        `<section class="panel sf-inbox">${tabs('来源',labels,source)}<div id="sf-list"></div></section>`
      each(page,'[data-sf-tab]',(_,i)=>{source=i;focusJob='';render();dom(page,'.sf-tabs .active').focus({preventScroll:true})})
      const panel=dom(page,'#sf-list')
      if(crisis&&source===2){taskList(panel);return}
      const rows=groups[source], filter=filters[source]
      const states=[...new Set(['全部状态',...rows.map(r=>r.status),filter.state])]
      const data=rows.filter(r=>(filter.state==='全部状态'||r.status===filter.state)&&r.code.toLowerCase().includes(filter.query.toLowerCase()))
      panel.innerHTML=`<form class="sf-filter">
        <label class="field">案件编号<input type="search" value="${esc(filter.query)}" placeholder="输入编号" maxlength="40"></label>
        <label class="field">处理状态<select>${options(states,filter.state)}</select></label>
        <div class="actions"><button type="submit" class="btn primary">${icon('search')}查询</button>${btn('reset','重置')}</div></form>
        ${table(['案件编号','内容类型',crisis?'关怀投递':'举报类型','处理状态','受理时间','操作'],data.map(item=>
          `<tr><td><b>${item.code}</b></td><td>${item.type}</td><td>${crisis?item.delivery:item.issue}</td>
          <td>${pill(item.status,/^待/.test(item.status)?'warn':item.status==='处理中'?'':'ok')}${item.appeal?' '+pill(appealState(),appealState()==='申诉中'?'warn':''):''}</td>
          <td>${item.time}</td><td><button class="link" data-inspect>${['待接手','待处理','处理中'].includes(item.status)?'查看并处理':'查看详情'}</button></td></tr>`
        ).join(''))}
        <p class="muted sf-help">共 ${data.length} 件 · ${names[source]}${crisis?'　仅显示获授权案件':''}</p>`
      labelCells(panel)
      const form=dom(panel,'form')
      form.onsubmit=e=>{
        e.preventDefault();filter.query=dom(form,'input').value.trim();filter.state=dom(form,'select').value;render()
      }
      bind(form,'[data-sf=reset]',()=>{filter.query='';filter.state='全部状态';render()})
      each(panel,'[data-inspect]',(_,i)=>inspect(data[i]))
    }
    render()
    if(!crisis&&report){
      const match=groups[source].find(r=>r.code===report)
      if(match)inspect(match)
      else toast('当前来源未收录这条演示记录。','error')
    }else if(!crisis&&window.safetyTarget==='report'){
      window.safetyTarget=null;inspect(reportGroups[0][1])
    }
    if(crisis&&crisisTarget&&canEscalate()){
      const target=crisisTarget
      crisisTarget=null
      inspect(target)
    }
  }

  window.safetyPage=(id,part,report)=>{
    const page=document.querySelector('#page')
    if(window.UI.can?.(id)===false||((id==='care'||id==='receipt')&&!window.UI.isSuper())){
      page.innerHTML='<section class="panel">当前账号没有访问权限。</section>'
      return
    }
    if(id==='care')care(page)
    else if(id==='receipt')receipt(page)
    else {
      inbox(page,id==='crisis',part,report)
      if(['whisperEvidence','evidence'].includes(part))UI.toast('请先打开获授权的案件，再选择具体证据。')
    }
  }
})()
