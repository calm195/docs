(() => {
  const {modal,close,esc,icon,toast}=UI
  const $=id=>document.getElementById(id)
  const art='../prototypes-v2/assets/illustrations/'
  const pictures=[art+'pond.jpg',...['library','pavilion'].map(n=>'../community-optimization-2026-12-10/guide-markdown-'+n+'.png')]
  const names=['锦鲤池塘','午后图书馆','湖心亭']
  const defaultHero={kicker:'鲤愿池 · 把善意交给彼此',headline:'小小心愿，\n也值得被看见。',sub:'许愿有人应，悄悄话有人听。',image:0,scale:100,x:50,y:50}
  let hero,version,rows
  window.bannerReset=()=>{
    hero={...defaultHero,kicker:'鲤源池 · 校园生活',headline:'在这里，\n遇见小小的美好。',sub:'分享日常，也听见彼此。',image:1}
    version=3
    rows=[{image:2,title:'十二月的校园光影',order:1,online:true,kind:'征集活动',target:'十二月的校园光影'},
      {image:1,title:'来自母校的冬日明信片',order:2,online:false,kind:'征集活动',target:'校园明信片设计征集'}]
  }
  window.bannerReset()
  window.assetUsage=name=>{
    const index=names.indexOf(name)
    const usage=[]
    if(hero.image===index&&JSON.stringify(hero)!==JSON.stringify(defaultHero))usage.push('固定首图')
    if(rows.some(r=>r.image===index))usage.push('普通轮播')
    return usage.join('、')||'暂无引用'
  }
  const preview=(h)=>`<div class="bn-picture"><img src="${pictures[h.image]}" style="object-position:${h.x}% ${h.y}%;transform:scale(${h.scale/100});transform-origin:${h.x}% ${h.y}%" alt=""><div><span>${esc(h.kicker)}</span><b>${esc(h.headline)}</b><span>${esc(h.sub)}</span></div></div>`
  const pictureOptions=image=>names.map((n,i)=>`<option value="${i}" ${i===image?'selected':''}>${n}</option>`).join('')
  function confirmAction(title,body,label,run,danger=false){
    modal({title,body,footer:`<button class="btn" data-close>取消</button><button class="btn ${danger?'danger':'primary'}" id="bnConfirm">${label}</button>`,onOpen(){ $('bnConfirm').onclick=()=>{close();run()} }})
  }
  window.bannerPage=(tab='fixed')=>{
    const fixed=tab==='fixed'
    UI.pin(fixed?'':'other')
    $('page').innerHTML=`<div class="pagehead"><div><h1>轮播配置</h1><p>小程序首页第一张固定展示，普通轮播按设定顺序接在后面。</p></div>
      <div class="actions">${fixed?`<button class="btn" id="restoreHero">恢复默认</button><button class="btn primary" id="publishHero" disabled>${icon('check')}保存并发布</button>`:`<button class="btn primary" id="addSlide">${icon('plus')}新增轮播</button>`}</div></div>
      <div class="tabs"><button data-tab="fixed" class="${fixed?'active':''}">固定首图</button><button data-tab="other" class="${fixed?'':'active'}">普通轮播</button></div>
      <div id="bannerBody"></div>`
    document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
      if(tab===b.dataset.tab)return
      const next=()=>window.bannerPage(b.dataset.tab)
      if(window.pageDirty?.())confirmAction('放弃首图修改？','未发布的修改将丢失。','放弃修改',next,true)
      else next()
    })
    window.pageDirty=null
    if(!fixed){
      rows.sort((a,b)=>a.order-b.order)
      $('bannerBody').innerHTML=`<div class="panel"><div class="table-wrap"><table class="bn-table"><thead><tr><th>顺序</th><th>素材与标题</th><th>跳转类型</th><th>状态</th><th>操作</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${r.order}</td><td><div class="actions"><img src="${pictures[r.image]}" alt="">${esc(r.title)}</div></td><td>${r.kind}</td><td><span class="badge ${r.online?'ok':''}">${r.online?'已上线':'已下线'}</span></td>
        <td><div class="actions"><button class="link" data-edit="${i}">编辑轮播</button><button class="link" data-state="${i}">${r.online?'下线':'上线'}</button>${r.online?'':`<button class="link" data-remove="${i}">删除</button>`}</div></td></tr>`).join('')}</tbody></table>${rows.length?'':'<div class="empty-box">暂无普通轮播</div>'}</div></div>`
      $('addSlide').onclick=()=>editSlide()
      $('bannerBody').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editSlide(rows[b.dataset.edit]))
      $('bannerBody').querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{
        const r=rows[b.dataset.state],action=r.online?'下线':'上线'
        if(!r.online&&r.kind==='公众号主页')return editSlide(r,true)
        confirmAction(action+'普通轮播？','《'+esc(r.title)+'》将'+action+'，固定首图保持不变。','确认'+action,()=>{r.online=!r.online;window.bannerPage('other');toast('已'+action)})
      })
      $('bannerBody').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>confirmAction('删除轮播？','原活动与投稿仍可查看。','确认删除',()=>{rows.splice(Number(b.dataset.remove),1);window.bannerPage('other');toast('已删除轮播')},true))
      return
    }
    const draft={...hero}
    window.pageDirty=()=>JSON.stringify(hero)!==JSON.stringify(draft)
    $('bannerBody').innerHTML=`<div class="duo bn-wrap">
      <div class="panel fields"><div class="actions"><h2>首图内容</h2><span class="badge ok">已发布 · 版本 ${version}</span></div>
        <label class="field">引导文案<input id="kicker" maxlength="80" value="${esc(hero.kicker)}"></label>
        <label class="field">主标题<textarea id="headline" maxlength="120">${esc(hero.headline)}</textarea></label>
        <label class="field">副标题<input id="sub" maxlength="160" value="${esc(hero.sub)}"></label>
        <div class="note">固定首图始终排在首位，点击不跳转。发布前请核对文字与背景图。</div>
      </div>
      <div class="panel fields"><div class="bn-title"><h2>小程序裁切预览</h2><button class="link" id="pickImage">更换背景图</button></div>
        <div id="bnPreview"></div>
        <div class="bn-title"><h3>背景裁切</h3><button class="link" id="cropReset">重置裁切</button></div>
        ${[['scale','缩放'],['x','水平位置'],['y','垂直位置']].map(([id,label])=>`<label class="bn-range">${label}<input type="range" id="${id}" min="${id==='scale'?100:0}" max="${id==='scale'?300:100}" value="${draft[id]}"><output id="out${id}"></output></label>`).join('')}
      </div></div>`
    const sync=()=>{
      for(const k of ['scale','x','y']){$(k).value=draft[k];$('out'+k).textContent=draft[k]+'%'}
      $('bnPreview').innerHTML=preview(draft)
      $('publishHero').disabled=!window.pageDirty()
    }
    const reset=()=>{Object.assign(draft,{x:50,y:50,scale:100});sync()}
    $('cropReset').onclick=reset
    $('pickImage').onclick=()=>modal({title:'选择已审素材',body:`<div class="bn-picker">${names.map((n,i)=>`<button data-pick="${i}"><img src="${pictures[i]}" alt="">${n}</button>`).join('')}</div>`,onOpen(el){el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{draft.image=Number(b.dataset.pick);reset();close()})}})
    $('bannerBody').oninput=e=>{const t=e.target;draft[t.id]=t.type==='range'?Number(t.value):t.value;sync()}
    sync()
    $('publishHero').onclick=()=>{
      for(const k of ['kicker','headline','sub'])if(!draft[k].trim()){toast('请完整填写首图文案。','error');$(k).focus();return}
      confirmAction('发布固定首图？',preview(draft),'确认发布',()=>{hero={...draft};version++;window.bannerPage();toast('已发布固定首图')})
    }
    $('restoreHero').onclick=()=>confirmAction('恢复默认首图？',preview(defaultHero)+'<br>当前首图与文案将替换为小程序默认内容。普通轮播保持不变。','确认恢复默认',()=>{hero={...defaultHero};version++;window.bannerPage();toast('已恢复默认首图')})
  }
  // 与管理端正式文章地址校验保持一致，仅本地检验，不打开外链。
  function officialArticleURL(input) {
    const value = input.replace(/^[\p{White_Space}\uFEFF]+|[\p{White_Space}\uFEFF]+$/gu, '')
    if (
      /[\\\p{White_Space}\uFEFF]/u.test(value) ||
      [...value].some((ch) => ch < ' ' || ch === '\x7f')
    )
      return null
    const match = /^https:\/\/mp\.weixin\.qq\.com(?::443)?(\/[^?#]*)(?:\?([^#]*))?(?:#.*)?$/i.exec(
      value,
    )
    const path = match?.[1]
    if (!path || !match) return null
    const query = match[2] ?? ''
    if (query.includes(';')) return null
    let params
    try {
      decodeURIComponent(value)
      params = new URLSearchParams(query)
    } catch {
      return null
    }
    if (
      ['tempkey', 'preview', 'is_preview', 'appmsg_token', 'previewkey'].some((key) =>
        params.has(key),
      )
    )
      return null
    if (/^\/s\/[A-Za-z0-9_-]+$/u.test(path)) return value
    if (path !== '/s' && path !== '/mp/appmsg/show') return null
    for (const key of ['__biz', 'mid', 'idx', 'sn']) {
      const [part, ...duplicates] = params.getAll(key)
      if (!part || !/[^\p{White_Space}\uFEFF]/u.test(part) || duplicates.length) return null
    }
    return value
  }
  function editSlide(old,enable=false){
    const row=old||{title:'',image:2,kind:'征集活动',order:rows.length+1,online:false,target:''}
    let changed=false
    modal({title:old?'编辑轮播':'新增轮播',dirty:()=>changed,body:`<div class="fields"><label class="field">标题<input id="slideTitle" value="${esc(row.title)}" maxlength="60"></label>
      <div class="duo"><label class="field">跳转类型<select id="slideKind"><option>征集活动</option><option>公众号文章</option><option>公众号主页</option></select></label>
      <label class="field">展示顺序<input type="number" id="slideOrder" min="0" max="2147483647" value="${row.order}"></label></div><div id="slideTarget"></div>
      <label class="field">已审素材<select id="slideImage">${pictureOptions(row.image)}</select></label><img class="bn-demo" id="slidePreview" alt="首页裁切预览" src="${pictures[row.image]}">
      <label><input type="checkbox" id="slideOn" ${row.online||enable?'checked':''}>上线轮播</label></div>`,footer:'<button class="btn" data-close>取消</button><button id="saveSlide" class="btn primary">保存轮播</button>',
      onOpen(box){
        const target=()=>{
          const kind=$('slideKind').value
          $('slideTarget').innerHTML=kind==='征集活动'?'<label class="field">已发布活动<select id="slideLink"><option>十二月的校园光影</option><option>校园明信片设计征集</option></select></label>':
            `<label class="field">${kind==='公众号文章'?'正式文章地址':'公众号原始 ID'}<input id="slideLink" placeholder="${kind==='公众号文章'?'https://mp.weixin.qq.com/s/…':'gh_…'}"></label>${kind==='公众号主页'?'<br><label><input type="checkbox" id="slideCheck">上线前已核对该公众号关联关系</label>':''}`
          if(row.target&&row.kind===kind)$('slideLink').value=row.target
          $('slideLink').oninput=()=>{if($('slideCheck'))$('slideCheck').checked=false}
        }
        $('slideKind').value=row.kind
        target()
        $('slideKind').onchange=target
        $('slideImage').onchange=e=>{$('slidePreview').src=pictures[e.target.value]}
        box.oninput=()=>{changed=true}
        $('saveSlide').onclick=()=>{
          const next={title:$('slideTitle').value.trim(),kind:$('slideKind').value,target:$('slideLink').value.trim(),order:Number($('slideOrder').value),image:Number($('slideImage').value),online:$('slideOn').checked}
          if(!next.title||!next.target||!Number.isInteger(next.order)||next.order<0||next.order>2147483647)return toast('请填写标题、跳转目标及有效顺序。','error')
          if(next.online&&$('slideCheck')&&!$('slideCheck').checked)return toast('请先核对公众号关联关系。','error')
          if((next.kind==='公众号文章'&&!officialArticleURL(next.target))||(next.kind==='公众号主页'&&!/^gh_[A-Za-z0-9_]{1,64}$/.test(next.target)))return toast('请核对跳转目标。','error')
          if(old)Object.assign(old,next);else rows.push(next)
          close();window.bannerPage('other');toast('普通轮播已保存')
        }
      }})
  }
  window.passwordDemo=()=>{
    let pending=false
    modal({title:'更改密码',locked:()=>pending,body:`<div class="fields"><p class="note">演示使用虚构凭据。更改成功后，所有旧会话失效，需重新登录。</p>
      <label class="field">当前密码<input readonly value="••••••••••"></label><label class="field">新密码<input readonly value="••••••••••••"></label>
      <label class="field">模拟提交结果<select id="passwordResult"><option>修改成功</option><option>当前密码错误</option><option>结果待核实</option></select></label>
      <p class="form-error" id="passwordError" role="alert"></p></div>`,footer:'<button class="btn" data-close>取消</button><button class="btn primary" id="changePassword">确认修改</button>',onOpen(){
      $('changePassword').onclick=()=>{
        if($('passwordResult').value==='当前密码错误'){$('passwordError').textContent='当前密码不正确，登录会话仍有效。';return}
        if(!pending&&$('passwordResult').value==='结果待核实'){pending=true;$('passwordError').textContent='未收到确认，请核实原请求。';$('passwordResult').disabled=true;$('changePassword').textContent='核实原请求';return}
        UI.logout()
        $('loginNotice').textContent='密码已修改，请重新登录。'
      }
    }})
  }
  window.loginDemo=login=>{
    $('page').innerHTML=`<section class="panel login-form fields"><img src="${art}brand-koi.png" width="54" alt=""><h1>鲤源池管理端</h1><p class="muted" id="loginNotice">已退出演示账号。</p>
      <label class="field">账号<input readonly value="演示管理员"></label><label class="field">密码<input readonly value="••••••••••"></label>
      <button class="btn primary" id="signIn">登录演示账号</button></section>`
    $('signIn').onclick=login
    $('signIn').focus()
  }
})()
