// 本地交互稿。仅在内存切换演示身份，不接收真实账号或密码。
(() => {
  const d=document, el=id=>d.getElementById(id)
  const paths={
    home:'M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z',
    users:'M14 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M17 4a4 4 0 0 1 0 7m2 4q3 1 3 5',
    pairs:'M2 8 12 3l10 5v10l-10 4-10-4ZM2 8l10 4 10-4M12 12v10M7 5.5l10 4.5v4',
    school:'m2 9 10-5 10 5-10 5Zm4 2v6q6 5 12 0v-6m4-2v7',
    folder:'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
    wish:'m12 2.6 3 6.1 6.8 1-4.9 4.7 1.2 6.7-6.1-3.2-6.1 3.2 1.2-6.7-4.9-4.7 6.8-1Z',
    chat:'M21 11.5a9 8.5 0 0 1-13 7.6L3 21l1.4-5a9 8.5 0 1 1 16.6-4.5ZM8 12h.1M12 12h.1M16 12h.1',
    book:'M12 6q-4-2.5-10-1v14q6-1.5 10 1 4-2.5 10-1V5q-6-1.5-10 1Zm0 0v14',
    calendar:'M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18M8 3v4m8-4v4M8 15h2m4 0h2',
    shield:'M12 2q4 3 8 3v7q0 6-8 10-8-4-8-10V5q4 0 8-3ZM8.5 12l2.5 2.5 4.5-5',
    gear:'M9.5 4.3 10 2h4l.5 2.3 2.7 1.4 2.3-.6 2 3.5-1.7 1.7v3.4l1.7 1.7-2 3.5-2.3-.6-2.7 1.4L14 22h-4l-.5-2.3-2.7-1.4-2.3.6-2-3.5 1.7-1.7v-3.4L2.5 8.6l2-3.5 2.3.6ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7Zm6 10h4v4h-4Z',
    toggle:'M3 6h18M3 12h10M3 18h18m0-9-4 3 4 3',
    key:'M14 11a6 6 0 1 1-5-5 6 6 0 0 1 5 5Zm0 0h8v4m-4-4v3m-11-3h.1',
    logout:'M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m-1-8h13m-5-5 5 5-5 5',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
    moon:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
    auto:'M2 4h20v14H2zM12 18v3m-5 0h10',
    plus:'M12 5v14M5 12h14',check:'M4 12l5 5L20 6',close:'M6 6l12 12M6 18 18 6',
    edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',chevron:'M9 6l6 6-6 6',
    eye:'M2 12Q12-4 22 12 12 28 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    refresh:'M20 9a8.5 8.5 0 1 0 .2 5M20 4v5h-5',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2',
    copy:'M8 8h13v13H8zM4 16H3V3h13v1',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    trend:'M2 18l7-7 5 4 8-10m-7 0h7v7',alert:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v6m0 3v.2',
    userplus:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21a7 7 0 0 1 14 0m3-13v6m-3-3h6',
    heart:'M12 21 4 13C-2 6 6 0 12 7c6-7 14-1 8 6Z',
    layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
    fire:'M12 2c4 6-1 8 3 10 2-1 3-4 3-4 7 10-2 14-6 14S-1 17 7 8l1 4c4-3 4-6 4-10Z'
  }
  const icon=(name,size=18)=>`<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${paths[name]||paths.plus}"/></svg>`
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const stack=[]
  const notices=el('notices')
  function toast(text,type='success'){
    const n=d.createElement('div')
    n.className='toast '+type
    n.innerHTML=icon(type==='error'?'alert':'check')+`<span>${esc(text)}</span><button aria-label="关闭提示">${icon('close',15)}</button>`
    n.querySelector('button').onclick=()=>n.remove()
    notices.append(n)
    setTimeout(()=>n.remove(),3500)
  }
  function close(){
    const row=stack.pop()
    if(!row)return
    const {box,focus,onClose}=row
    box.close()
    ;(stack.at(-1)?.box||d.body).append(notices)
    box.remove()
    const to=focus?.isConnected?focus:stack.at(-1)?.box.querySelector('button')||el('page')
    to.focus({preventScroll:true})
    onClose?.()
  }
  function discard(action) {
    modal({title:'放弃本次修改？',body:'已填写但未保存的内容将丢失。',footer:'<button class="btn" data-close>继续编辑</button><button class="btn danger" data-drop>放弃修改</button>',onOpen(box){box.querySelector('[data-drop]').onclick=()=>{close();action()}}})
  }
  function modal({title,body,footer='',drawer=false,dirty,locked,onOpen,onClose}){
    const box=d.createElement('dialog'),label='dialog-title-'+stack.length
    stack.push({box,focus:d.activeElement,onClose,dirty,locked})
    box.className=drawer?'drawer':''
    box.setAttribute('aria-labelledby',label)
    box.innerHTML=`<div class="modalhead"><h2 id="${label}">${esc(title)}</h2><button class="round" aria-label="关闭" data-close>${icon('close',20)}</button></div><div class="modalbody" tabindex="0">${body}</div><div class="modalfoot">${footer}</div>`
    const cancel=()=>{if(stack.at(-1)?.box===box){if(locked?.())toast('请先核实上次操作的结果。','error');else if(dirty?.())discard(close);else close()}}
    box.addEventListener('cancel',e=>{e.preventDefault();cancel()})
    box.addEventListener('click',e=>{if(e.target.closest('[data-close]'))cancel()})
    d.body.append(box)
    box.append(notices)
    box.showModal()
    onOpen?.(box)
    return box
  }
  const roles={super:['超级管理员'],review:['审核岗','r'],crisis:['危机岗','c'],recommend:['仅首页推荐','p'],activity:['仅活动管理','a'],banner:['仅轮播配置','b'],mixed:['审核岗与危机岗','r','c'],empty:['无业务岗位']}
  const tree=[
    ['home','首页','*','home'],
    ['users','用户管理',[
      ['users','用户列表','rc'],['identity','身份审核','r'],['','随机资料',[['avatars','头像列表'],['nicknames','昵称配置']]],
      ['feedback','反馈建议','r'],['receipt','注销回执查询']]],
    ['pairs','包分配',[['pairs','活动列表','r'],['tasks','每日任务库','r'],['traits','特质标签图云','r']]],
    ['school','学习平台',[['courses','课程列表','r'],['teachers','学院老师','r'],['offerings','任课关系','r'],['topics','专题入口','r'],['applications','目录申请审核','r']]],
    ['folder','资料管理',[['resources','资料列表','r'],['categories','分类管理','r'],['shortcuts','专题入口','r']]],
    ['wish','心愿管理',[['wishes','心愿列表','r'],['stories','还愿故事','r'],['wishReview','审核管理','r']]],
    ['chat','悄悄话管理',[['whispers','悄悄话列表','r'],['whisperReview','审核管理','r']]],
    ['book','攻略管理',[['guides','攻略列表','c'],['recommendations','首页推荐列表','p'],['guideReview','审核管理','r']]],
    ['calendar','活动管理',[['events','活动列表','a'],['submissions','活动投稿','rcpab'],['assets','素材管理','b'],['banners','轮播配置','b']]],
    ['shield','安全管理',[['words','敏感词库','r'],['','举报管理',[['reports','举报列表','rc'],['reportTypes','举报类型']]],['appeals','申诉管理','rc'],['care','关怀援助配置'],['crisis','危机处置','c']]],
    ['gear','系统管理',[['policy','认证限制配置'],['manual','模块使用说明'],['accounts','后台账号管理'],['dictionaries','展示字典']]]
  ]
  const routes={}
  function nav(items,parents=[]){
    return items.map(([id,name,access='',pic])=>{
      if(Array.isArray(access)){
        const links=nav(access,[...parents,name])
        if(!links)return ''
        const open=current!=='home'&&!!routes[current]?.path.includes(name)
        return `<div class="branch${open?' opened':''}"><button class="nrow" aria-expanded="${open}">${id?icon(id,19):''}${name}<span class="caret">${icon('chevron',15)}</span></button><div class="sub" ${open?'':'hidden'}>${links}</div></div>`
      }
      const allowed=access==='*'||isSuper()||roles[role].slice(1).some(r=>access.includes(r))
      routes[id]={name,path:[...parents,name],allowed}
      return allowed?`<a class="nrow" href="#${id}" ${id===current?'aria-current="page"':''}>${pic?icon(pic,19):''}${name}</a>`:''
    }).join('')
  }
  let role='super',current='',theme='light',scenario='normal',loggedIn=true
  // 文件协议禁用 sessionStorage 时仍可在本页完整演示。
  const remember=(key,value)=>{try{sessionStorage.setItem('lyc-demo-'+key,value)}catch{}}
  const recall=key=>{try{return sessionStorage.getItem('lyc-demo-'+key)}catch{return null}}
  if(Object.hasOwn(roles,recall('role')))role=recall('role')
  if(['light','dark','auto'].includes(recall('theme')))theme=recall('theme')
  const mobile=matchMedia('(max-width:760px)'),dark=matchMedia('(prefers-color-scheme: dark)')
  const isSuper=()=>role==='super'
  const themeNames={light:'浅色',dark:'深色',auto:'跟随系统'}
  function applyTheme(value){
    theme=value;remember('theme',theme)
    d.documentElement.dataset.theme=theme==='auto'?(dark.matches?'dark':'light'):theme
    const control=el('theme')
    if(control){
      control.innerHTML=icon({light:'sun',dark:'moon',auto:'auto'}[theme],20)
      control.title='主题 · '+themeNames[theme]
      control.setAttribute('aria-label',control.title)
    }
  }
  dark.onchange=()=>applyTheme(theme)
  function sidebar(open=false){
    d.body.classList.toggle('menu',mobile.matches&&open)
    el('shade').hidden=!mobile.matches||!open
    el('workspace').inert=mobile.matches&&open
    el('toggle')?.setAttribute('aria-expanded',mobile.matches?String(open):String(!d.body.classList.contains('smallside')))
  }
  function header(){
    const path=routes[current]?.allowed?routes[current].path:['无权访问']
    el('topbar').innerHTML=`<button class="round" id="toggle" aria-label="切换导航" aria-controls="rail">${icon('toggle',20)}</button>
      <div class="crumb">${path.map((s,i)=>i===path.length-1?`<span>${s}</span>`:`<span class="muted trail">${s}</span><span class="trail">${icon('chevron',14)}</span>`).join('')}</div>
      <div class="tools"><button class="round" id="theme"></button><i class="divider"></i><button class="identity" id="identity" title="切换演示岗位"><img src="../comment-experience-2026-12-15/avatars/me.svg" alt=""><span>${roles[role][0]}</span></button><i class="divider"></i>
      <button class="tool" id="password">${icon('key',17)}更改密码</button><button class="tool" id="exit">${icon('logout',17)}退出登录</button></div>`
    el('theme').onclick=()=>modal({title:'外观主题',body:`<div class="theme-choice">${Object.entries(themeNames).map(([k,v])=>`<button class="btn ${k===theme?'primary':''}" data-theme-key="${k}">${v}</button>`).join('')}</div>`,
      onOpen(box){box.querySelectorAll('[data-theme-key]').forEach(btn=>btn.onclick=()=>{applyTheme(btn.dataset.themeKey);close()})}})
    applyTheme(theme)
    el('identity').onclick=settings
    el('password').onclick=()=>protect(()=>window.passwordDemo())
    el('exit').onclick=()=>protect(()=>modal({title:'退出登录？',body:'本次演示会话将结束。',footer:'<button class="btn" data-close>取消</button><button class="btn primary" id="confirmExit">退出登录</button>',onOpen(){el('confirmExit').onclick=logout}}))
    el('toggle').onclick=()=>{
      if(mobile.matches){sidebar(true);el('rail').querySelector('a').focus()}
      else {d.body.classList.toggle('smallside');sidebar()}
    }
    sidebar()
    d.title=path.join(' · ')+' · 鲤源池管理端'
  }
  function settings(){
    sidebar()
    const scenes={normal:'正常数据',zero:'新增均为零',fail:'统计首次读取失败',switch:'下次切换周期失败',refresh:'下次更新失败',wish:'心愿榜读取失败',chat:'悄悄话榜读取失败'}
    const options=(a,v)=>Object.keys(a).map(k=>`<option value="${k}" ${k===v?'selected':''}>${Array.isArray(a[k])?a[k][0]:a[k]}</option>`).join('')
    modal({title:'原型设置',body:`<div class="fields"><label class="field">演示岗位<select id="demoRole">${options(roles,role)}</select></label>
      <label class="field">首页场景<select id="demoScene">${options(scenes,scenario)}</select></label><p class="note">所有记录均为虚构。应用设置后将回到首页，换岗会清空本次模拟修改。</p></div>`,
      footer:'<button class="btn" data-close>取消</button><button class="btn primary" id="applyDemo">应用设置</button>',onOpen(){
        el('applyDemo').onclick=()=>{
          const next=el('demoRole').value,view=el('demoScene').value
          close()
          protect(()=>{if(next!==role){reset();role=next;remember('role',role)}scenario=view;go('home',true)})
        }
      }})
  }
  function protect(action){
    if(stack.some(layer=>layer.locked?.()))return toast('请先核实上次操作的结果。','error')
    if(window.pageDirty?.()||stack.some(layer=>layer.dirty?.()))discard(action)
    else action()
  }
  function reset(){
    while(stack.length)close()
    window.catalogReset?.();window.safetyReset?.();window.libraryReset?.();window.bannerReset?.()
    window.catalogTarget=window.safetyTarget=null
    notices.replaceChildren()
    scenario='normal'
  }
  function logout(){
    reset()
    loggedIn=false;remember('auth','off')
    window.pageDispose?.()
    window.pageDispose=window.pageDirty=null
    d.body.classList.add('login')
    el('nav').replaceChildren()
    el('topbar').replaceChildren()
    history.replaceState(null,'','#login')
    window.loginDemo(()=>{loggedIn=true;remember('auth','on');d.body.classList.remove('login');go('home',true)})
  }
  // 只收录旧菜单路径与白名单视图。口令、回执、正文、自由检索词均不写入地址。
  const legacy={
    '/':'home','/users':'users','/identity':'identity','/identity/history':'identity/1','/random-profiles':'avatars','/feedback':'feedback',
    '/matchmaking':'pairs','/matchmaking/task-library':'tasks','/matchmaking/traits':'traits',
    '/learning/courses':'courses','/learning/teachers':'teachers','/learning/offerings':'offerings','/learning/topics':'topics',
    '/learning/applications':'applications','/resources':'resources','/resource-categories':'categories','/learning/shortcuts':'shortcuts',
    '/content/wishes':'wishes','/moderation':'wishReview','/content/whispers':'whispers','/whispers/reviews':'whisperReview',
    '/guides/governance':'guides','/guides/recommendations':'recommendations','/guides/reviews':'guideReview',
    '/operations/events':'events','/operations/submissions':'submissions','/operations/banner-assets':'assets',
    '/operations/home-hero':'banners','/operations/home-banners':'banners/other',
    '/wordlists':'words','/wordlists/drafts/new':'words','/wordlists/builtin':'words/1','/wordlists/history':'words/2',
    '/safety':'reports','/safety/penalties':'reports','/safety/reports':'reports','/whispers/reports':'reports/whisper','/report-types':'reportTypes',
    '/safety/appeals':'appeals','/crisis':'crisis','/whispers/crises':'crisis/whisper','/whispers/evidence':'crisis/whisperEvidence',
    '/evidence-deletion':'crisis/evidence','/content-publishing-policy':'policy','/module-guide':'manual',
    '/accounts':'accounts','/dictionaries':'dictionaries','/password':'home/password','/deletion-receipts':'home/deletion'
  }
  function pin(part=''){
    const name=current+(part?'/'+part:'')
    if(name!==location.hash.slice(1))history.replaceState(null,'','#'+name)
  }
  function render(raw){
    const [path,query='']=raw.split('?')
    const params=new URLSearchParams(query)
    const teaching=params.get('source')==='learning-comments'
    const wordId=!legacy[path]&&path.match(/^\/wordlists\/([^/]+)$/)?.[1]
    const normalized=wordId?'words/2':teaching&&path==='/moderation'?'courses/teaching':
      teaching&&path==='/safety/reports'?'reports/teaching':legacy[path]||path
    const [id,sub='']=normalized.split('/')
    let part=sub
    const v=wordId||params.get('version')
    if(id==='words'&&v)part=/^\d+$/.test(v)?'v'+v:'v0'
    if(id==='identity'&&params.get('tab')==='processed')part='1'
    const restricted=['deletion','cleanup','evidence','whisperEvidence'].includes(part)&&!isSuper()

    while(stack.length)close()
    window.pageDispose?.()
    window.pageDirty=window.pageDispose=null
    current=id
    const panel=el('page')
    panel.replaceChildren()
    el('nav').innerHTML=nav(tree)
    header()
    if(restricted||!Object.hasOwn(routes,id)||!routes[id].allowed){el('topbar').querySelector('.crumb').textContent='无权访问';panel.innerHTML='<div class="panel empty-box">当前岗位无法查看此页。<a href="#home">返回首页</a></div>'}
    else if(id==='home'){
      window.dashboardPage(scenario);scenario='normal'
      if(part==='password')window.passwordDemo()
      if(part==='deletion')modal({title:'选择查询事项',body:'<div class="fields"><a href="#crisis/cleanup">跟进案件证据清理 → 危机处置</a><a href="#receipt">凭匿名注销回执查询 → 用户管理</a></div>'})
      pin()
    }
    else if(['receipt','reports','crisis','care'].includes(id))window.safetyPage(id,part,params.get('report'))
    else if(['resources','stories'].includes(id))window.libraryPage(id)
    else if(id==='banners')window.bannerPage(part==='other'?'other':'fixed')
    else window.catalogPage(id,part)
    window.scrollTo(0,0)
    el('nav').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
    if(!stack.length)panel.focus({preventScroll:true})
  }
  function go(id,force=false){
    if(!loggedIn)return
    if(id===current&&!force&&location.hash==='#'+id){sidebar();return}
    const action=()=>{if(location.hash!=='#'+id)history.pushState(null,'','#'+id);render(id)}
    if(force)action()
    else protect(action)
  }
  function init(){
    el('nav').addEventListener('click',e=>{
      const b=e.target.closest('button')
      if(!b)return
      const open=b.getAttribute('aria-expanded')!=='true'
      b.setAttribute('aria-expanded',open)
      b.parentElement.classList.toggle('opened',open)
      b.nextElementSibling.hidden=!open
    })
    d.addEventListener('click',e=>{
      const a=e.target.closest('a[href^="#"]')
      if(a&&!e.metaKey&&!e.ctrlKey){
        e.preventDefault()
        if(a.hash==='#page'){el('page').focus();return}
        go(a.hash.slice(1))
      }
    })
    el('demo').innerHTML=icon('sliders')+'原型设置<small>模拟数据</small>'
    el('demo').onclick=settings
    el('shade').onclick=()=>{sidebar();el('toggle').focus()}
    d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!stack.length&&d.body.classList.contains('menu'))el('shade').click()})
    mobile.onchange=()=>{d.body.classList.remove('smallside');sidebar()}
    window.onhashchange=()=>{
      let target=location.hash.slice(1)||'home'
      if(target==='page')target=current
      if(!loggedIn)return
      if(window.pageDirty?.()||stack.some(row=>row.dirty?.()||row.locked?.())){
        history.replaceState(null,'','#'+current)
        go(target)
      }else render(target)
    }
    history.scrollRestoration='manual'
    if(location.hash==='#login'||recall('auth')==='off')logout()
    else render(location.hash.slice(1)||'home')
  }
  window.UI={pin,esc,icon,toast,modal,close,go,logout,init,isSuper,title:id=>routes[id]?.name,can:id=>!!routes[id]?.allowed}
})()
