// 离线评审用的合成内容。文件、工作簿和二维码都用本地示例，页面不读取外部资源。
(() => {
  const stories = [
    ['毕业前在西湖边拍一组合照','想把一起上课四年的朋友都拍进一张照片。如果周五傍晚你在西湖边，能帮我们按一下快门吗？','约好的那天有点阴，快拍完时晚霞却亮了起来。谢谢帮我们拍照的同学，连大家笑场的那几秒也留了下来。'],
    ['想听一次草坪音乐会','想找两三个也喜欢弹琴的同学，在草坪上唱几首喜欢的歌。','原本只有一把吉他，最后还有同学带来了小提琴。收拾东西时，有人问下周还来不来。'],
    ['借一本线性代数的复习笔记','上个月请假错过了几节课，想借一份笔记补上例题。','笔记已经送还。学姐还用铅笔在几道容易错的题旁做了标记，帮了我大忙。'],
    ['寻找丢失的蓝色相机包','昨天把蓝色相机包落在了图书馆附近，里面有几卷没冲洗的胶卷。','在服务台领到相机包了。谢谢把它送过去的同学，旅行的照片都还在！'],
    ['一起做一份校园植物地图','想把秋天拍到的校园植物标注在地图上，缺几位认得树种的朋友。','我们走了三趟，把二十多棵树的位置都标出来了。最意外的是认出了宿舍楼下的无患子。'],
    ['想学会骑自行车','一直不敢独自练车，想找位有耐心的同学在周末陪我练习。','今天第一次自己绕操场骑完一圈。谢谢陪我慢慢走了两个下午的小伙伴。'],
    ['给旧书找个新主人','毕业想把一套绘本送给同样喜欢画画的人。','绘本送到了读书会，接下来会在活动室里传阅。很开心它们有了新的去处。'],
    ['拍下学校的第一缕晨光','想找一位早起的摄影爱好者，一起记录刚醒来的校园。','我们等了两次，终于拍到阳光透过树梢的瞬间。还一起吃到了食堂第一笼包子。'],
    ['想试试手冲咖啡','想体验一次手冲，希望有人能教我怎么控制水流。','第一次冲出来有点淡，第二次调整了研磨度，好喝多了。谢谢同学带来的两种豆子。'],
    ['一起练习英语口语','希望每周找个晚上和同学聊聊英文电影。','我们从喜欢的电影聊到寒假计划，聊了整整一小时。这是第一次敢开口说这么久。'],
    ['借一把尤克里里','想在社团告别会上弹一首歌，想借一把琴练习。','表演顺利结束，琴也送还了。最后一段全场都在跟着唱，是我最喜欢的一段。'],
    ['找一位羽毛球搭子','刚开始打羽毛球，想找人一起练习发球和接球。','约到了同样是新手的同学，两人一起练完了发球。已经约好下周继续。']
  ].map(([title,wish,text],i)=>({id:i+1,title,wish,text,at:stamp(i)}))
  const categories = ['课程','评优资格','评优材料','保研资格','考研资料','国考','省考','四六级','入伍']
  const courses = {'高等数学（上）':'陈老师','数据结构':'许老师','中国建筑史':'王老师','线性代数':'林老师'}
  const labels = ['草稿','已上架','已下架']
  const sources = ['外部下载链接','上传文件']
  const sampleFile = '期末复习提纲.pdf · 1.2 MiB'
  function stamp(i) {
    return '2026-12-'+String(16-i).padStart(2,'0')+' '+['14:26','13:06','10:32','09:05'][i%4]
  }
  function now(){
    return new Date().toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16)
  }
  function blank(){
    return {title:'',category:'',text:'',course:'',teacher:'',kind:'',source:sources[0],url:'',code:'',file:''}
  }
  const seed = [
    ['高数期末复习提纲','课程','极限与微积分的知识梳理，附典型例题。','高等数学（上）'],
    ['英语六级听力训练 · 冬季版','四六级','按题型整理的听力练习与复盘笔记。'],
    ['数据结构实验笔记','课程','二叉树遍历、图与排序算法的实验记录。','数据结构'],
    ['推免申请材料核对表','保研资格','按申请环节列出常用材料与准备建议。'],
    ['考研数学错题整理模板','考研资料','可按章节记录错题、知识点和复习计划。'],
    ['综合测评填报示例','评优材料','包含实践活动及获奖证明的整理示例。'],
    ['中国建筑史课堂速记','课程','各时期建筑特征与常见名词索引。','中国建筑史'],
    ['英语四级翻译练习','四六级','按主题整理的翻译练习。'],
    ['省考申论练习纸','省考','打印时可选择标准方格版面。'],
    ['国考行测复习时间表','国考','按模块划分的复习与模拟练习安排。'],
    ['入伍申请准备清单','入伍','整理报名所需材料的分类表。'],
    ['评优资格核对表','评优资格','汇总个人活动记录与学分信息。']
  ]
  function resource([title,category,text,course=''],i,status){
    const file = i%3===0
    return {...blank(),title,category,text,course,teacher:i===2?courses[course]:'',kind:course?'笔记':'',
      id:i+1,at:stamp(i),version:1,status,feedback:status==='草稿'?0:Math.max(0,26-i*2),
      source:sources[+file],url:file?'':'https://example.invalid/material/'+(i+1),file:file?(i?title+'.pdf · 2.1 MiB':sampleFile):''}
  }
  let materials, filters, qrVersion, lastID
  function clearFilter(){
    return {text:'',category:'',status:'',page:1}
  }
  window.libraryReset=()=>{
    materials=seed.map((item,i)=>resource(item,i,labels[[1,0,1,2][i%4]]))
    filters={stories:clearFilter(),resources:clearFilter()}
    qrVersion=2
    lastID=materials.length
  }
  window.libraryReset()
  const get=(el,s)=>el.querySelector(s)
  const esc=v=>window.UI.esc(String(v))
  const icon=(name,size=16)=>window.UI.icon(name,size)
  const button=(action,text,style='btn',disabled=false)=>
    `<button type="button" data-lib="${action}" class="${style}" ${disabled?'disabled':''}>${text}</button>`
  const dismiss=label=>`<button type="button" class="btn" data-close>${label}</button>`
  const cancel=dismiss('取消')
  const badge=(label,style='')=>`<span class="badge ${style}">${esc(label)}</span>`
  const status=row=>badge(row.status,row.status==='已上架'?'ok':row.status==='已下架'?'warn':'')
  const options=(values,selected,placeholder='')=>
    (placeholder?`<option value="">${placeholder}</option>`:'')+values.map(v=>`<option${selected===v?' selected':''}>${esc(v)}</option>`).join('')
  const select=(name,label,names,selected,placeholder='')=>`<label class="field">${label}<select name="${name}">${options(names,selected,placeholder)}</select></label>`
  const act=(el,name,handler)=>{const b=get(el,'[data-lib="'+name+'"]');if(b)b.onclick=handler}
  const meta=values=>`<dl class="lib-meta">${values.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`
  const categoryName=r=>r.course?[r.course,r.teacher||'课程通用',r.kind].join(' · '):r.category
  window.libraryPage=id=>{
    const {modal,close,toast}=window.UI
    const isStory=id==='stories', state=filters[id]
    const page=document.getElementById('page')
    const header=isStory?
      ['还愿故事','只展示当前公开的故事，按还愿时间倒序排列。','<a href="#wishReview" class="btn">前往审核管理 '+icon('arrow')+'</a>']:
      ['资料列表','维护资料归属、来源及上下架状态。',button('qr','投稿二维码')+button('import','批量导入')+button('new',icon('plus')+'新建资料','btn primary')]
    page.innerHTML=`<section class="lib-page"><div class="pagehead"><div><h1>${header[0]}</h1><p>${header[1]}</p></div>
      <div class="actions">${header[2]}</div></div><div class="panel">
      <div class="lib-tools"><label class="lib-search">${icon('search')}<input type="search" autocomplete="off"
       aria-label="${isStory?'搜索原心愿标题或故事内容':'搜索资料标题或简介'}" maxlength="100"
       placeholder="${isStory?'搜索原心愿标题或故事内容':'搜索资料标题或简介'}" value="${esc(state.text)}"></label>
       ${isStory?'':`<select aria-label="资料分类">${options(categories,state.category,'全部分类')}</select>
       <select aria-label="上架状态">${options(labels,state.status,'全部状态')}</select>`}
       ${button('reset','重置','link')}</div><div class="lib-result"></div></div></section>`
    const root=page.firstElementChild, body=get(root,'.lib-result'), input=get(root,'input')
    const [category,stage]=root.querySelectorAll('select')
    function filter(){
      Object.assign(state,{text:input.value,category:category?.value||'',status:stage?.value||'',page:1})
      draw()
    }
    input.oninput=filter
    if(!isStory){category.onchange=filter;stage.onchange=filter}
    act(root,'reset',()=>{
      input.value=''
      if(!isStory){category.value='';stage.value=''}
      filter()
      input.focus({preventScroll:true})
    })
    act(root,'new',()=>editor())
    act(root,'import',batch)
    act(root,'qr',qr)
    const rowActions=r=>
      button('detail','查看详情','link')+(r.status==='已上架'?button('offline','下架','link lib-negative'):
       button('edit','编辑','link')+button('publish','上架','link'))
    function draw(){
      const offset=get(body,'.table-wrap')?.scrollLeft||0
      const key=state.text.trim().toLowerCase()
      const records=(isStory?stories:materials).filter(r=>
        (!state.status||r.status===state.status)&&(!state.category||r.category===state.category)&&
        (r.title+' '+r.text).toLowerCase().includes(key))
      const limit=10,total=Math.max(1,Math.ceil(records.length/limit))
      state.page=Math.min(state.page,total)
      const rows=records.slice((state.page-1)*limit,state.page*limit)
      const headers=isStory?['原心愿','故事摘要','还愿时间','操作']:['资料名称','分类 / 归属','状态','当前反馈','更新时间','操作']
      const cells=r=>isStory?
        [`<b>${esc(r.title)}</b>`,`<span class="lib-excerpt">${esc(r.text)}</span>`,esc(r.at),button('detail','查看故事','link')]:
        [`<b>${esc(r.title)}</b><small>${r.file?'文件':'外链'} · ${esc(r.text||'暂无简介')}</small>`,
         esc(r.category)+(r.course?'<small>'+esc(categoryName(r))+'</small>':''),status(r),r.feedback+' 条',esc(r.at),'<div class="actions">'+rowActions(r)+'</div>']
      body.innerHTML=!rows.length?`<div class="empty-box">${icon('search',26)}<h2>没有匹配记录</h2>请调整搜索词或重置筛选。</div>`:
        `<div class="table-wrap" tabindex="0" aria-label="${header[0]}"><table class="${isStory?'lib-stories':''}"><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>
         ${rows.map(r=>`<tr data-key="${r.id}">${cells(r).map((cell,i)=>`<td data-label="${headers[i]}">${cell}</td>`).join('')}</tr>`).join('')}
         </tbody></table></div><div class="lib-pages"><span role="status">共 ${records.length} 条</span><div class="actions">
         ${button('prev',icon('back')+'上一页','btn',state.page===1)}${state.page} / ${total}
         ${button('next','下一页'+icon('arrow'),'btn',state.page===total)}</div></div>`
      if(rows.length)get(body,'.table-wrap').scrollLeft=offset
      body.querySelectorAll('tbody tr').forEach((tr,i)=>{
        const row=rows[i]
        act(tr,'detail',()=>isStory?readStory(row):detail(row))
        act(tr,'edit',()=>editor(row))
        act(tr,'publish',()=>changeStatus(row))
        act(tr,'offline',()=>changeStatus(row))
      })
      for(const name of ['prev','next'])act(body,name,()=>{
        state.page+=name==='prev'?-1:1
        draw()
        const target=get(body,'[data-lib="'+name+'"]:enabled')||get(body,'.lib-pages button:enabled')
        target?.focus({preventScroll:true})
        root.scrollIntoView({block:'start'})
      })
    }
    function readStory(row){
      modal({title:'还愿故事',drawer:true,body:`<article class="lib-story">
        <div class="actions">${badge('已公开','ok')}<span class="muted">${row.at} 还愿</span></div>
        <h2>${esc(row.title)}</h2><p>${esc(row.text)}</p>
        <details open><summary>回看原心愿</summary><h3>${esc(row.title)}</h3><p>${esc(row.wish)}</p></details></article>`,
        footer:dismiss('返回列表')})
    }
    function detail(row){
      const online=row.status==='已上架'
      modal({title:'资料详情',drawer:true,
        body:`<div class="fields"><div class="actions">${status(row)}<span class="muted">内容版本 ${row.version}</span></div>
        <h2>${esc(row.title)}</h2><p class="lib-copy">${esc(row.text||'暂无简介')}</p>
        ${meta([['资料分类',row.category],...(row.course?[['适用范围',categoryName(row)]]:[]),['资料来源',row.source],
          ...(row.file?[['当前文件',row.file]]:[['下载链接',row.url],['提取码',row.code||'未设置']]),
          ['更新于',row.at],['当前反馈',row.feedback+' 条'],...(row.status==='已下架'&&row.reason?[['下架理由',row.reason]]:[])])}
        <p class="note">反馈只统计当前内容版本。保存内容变更后需重新上架。</p></div>`,
        footer:dismiss('关闭')+button('edit',online?'下架后编辑':'编辑')+button('status',online?'下架':'上架',online?'btn danger':'btn primary'),
        onOpen:el=>{
          act(el,'edit',()=>{close();online?changeStatus(row,true):editor(row)})
          act(el,'status',()=>{close();changeStatus(row)})
        }})
    }
    function finish(message,row,created=false){
      const original=get(body,'[data-key="'+row.id+'"]')
      const index=Array.from(body.querySelectorAll('tbody tr')).indexOf(original)
      close()
      const opener=document.activeElement?.dataset.lib
      draw()
      const target=get(body,'[data-key="'+row.id+'"]')||body.querySelectorAll('tbody tr')[Math.max(0,index)]||get(body,'tbody tr:last-child')
      const hidden=created&&!get(body,'[data-key="'+row.id+'"]')
      const focus=created?get(root,opener==='import'?'[data-lib=import]':'[data-lib=new]'):
        target?.querySelector('[data-lib="'+opener+'"]')||target?.querySelector('button')
      ;(focus||input).focus({preventScroll:true})
      toast(message+(hidden?'，可在第一页重置筛选后查看':''))
    }
    function changeStatus(row,thenEdit=false){
      const offline=row.status==='已上架'
      let reason=''
      modal({title:offline?'确认下架':'确认上架',dirty:()=>Boolean(reason),
        body:`<div class="fields"><h3>${esc(row.title)}</h3>
        ${offline?`<p>下架后学生暂时无法查看这份资料。${thenEdit?'取消编辑也会保留下架状态。':''}</p>
        <label class="field">下架理由（1–500 字）<textarea maxlength="500" rows="4" required></textarea></label>`:'<p>上架后，已认证学生可查看这份资料。</p>'}</div>`,
        footer:cancel+button('commit',offline?'确认下架':'确认上架',offline?'btn danger':'btn primary'),
        onOpen:el=>{
          const field=get(el,'textarea')
          if(field)field.oninput=()=>{reason=field.value.trim();field.setCustomValidity('')}
          act(el,'commit',()=>{
            if(offline&&!reason){field.setCustomValidity('请填写下架理由');field.reportValidity();return}
            Object.assign(row,{status:offline?'已下架':'已上架',reason,at:now()})
            finish('资料'+row.status,row)
            if(thenEdit)editor(row)
          })
        }})
    }
    function editor(row){
      const base=row||blank()
      let dirty=false,pending=false,file=base.file,conflict=false
      const modes=['正常保存','保存失败后重试','提交结果待核实',...(row?['其他人修改了简介']:[])]
      modal({title:row?'编辑资料':'新建资料',dirty:()=>dirty,locked:()=>pending,
        body:`<form class="lib-editor fields" novalidate autocomplete="off">
          <section class="fields"><h3>基本信息</h3>
            <label class="field">标题（1–100 字）<input name="subject" value="${esc(base.title)}" maxlength="100" required placeholder="填写资料标题"></label>
            ${select('category','资料分类',categories,base.category,'请选择已启用分类')}
            <div class="lib-binding fields" hidden>
              <h3>课程资料归属</h3>${select('course','所属课程',Object.keys(courses),base.course,'请选择课程')}
              <div class="duo">${select('scope','适用范围',['课程通用','指定开课'],base.teacher?'指定开课':'课程通用')}
              ${select('kind','资料用途',['课件','笔记','期中试卷','期末试卷','其他'],base.kind,'请选择用途')}</div>
              ${select('teacher','开课教师',[],base.teacher,'请选择教师')}
            </div>
            <label class="field">简介（可选）<textarea name="description" maxlength="2000" rows="5" placeholder="介绍资料内容、适用范围及使用方法">${esc(base.text)}</textarea></label>
            <small class="lib-count muted"></small>
          </section>
          <section class="fields"><h3>获取方式</h3>
            ${select('source','资料来源',sources,base.source)}
            <div class="lib-link fields">
              <label class="field">下载链接（HTTP 或 HTTPS）<input name="url" type="url" value="${esc(base.url)}" placeholder="https://"></label>
              <label class="field">提取码（可选）<input name="code" value="${esc(base.code)}"></label>
            </div>
            <div class="lib-upload fields" hidden>
              <p class="lib-filename"></p>
              <div class="actions">${button('file','选择示例文件')}${button('detach','移除','link')}</div>
              <p class="muted">单个文件不超过 20 MiB。此处仅模拟选择与上传。</p>
            </div>
          </section>
          <p class="note">${row?'内容变更后，旧版反馈将清除。保存后仍需单独上架。':'保存为草稿后，可从列表上架。上架前学生无法查看。'}</p>
          <details class="lib-demo"><summary>演示保存状态</summary>${select('mode','下次提交时',modes,modes[0])}</details>
        </form><div class="lib-alert form-error" role="alert"></div>`,
        footer:cancel+button('save',row?'确认保存':'保存草稿','btn primary'),
        onOpen:el=>{
          const form=get(el,'form'),f=form.elements, alert=get(el,'.lib-alert')
          const save=get(el,'[data-lib=save]'),label=save.textContent
          const field=name=>f.namedItem(name)
          const value=name=>field(name).value.trim()
          function message(text,control){
            alert.textContent=text
            if(control){
              control.setAttribute('aria-invalid','true')
              control.focus({preventScroll:true})
              control.scrollIntoView({block:'center'})
              const tip=document.createElement('span')
              tip.className='form-error lib-tip'
              tip.textContent=text
              control.after(tip)
            }else alert.scrollIntoView({block:'nearest'})
          }
          function clear(){
            alert.textContent=''
            form.querySelectorAll('.lib-tip').forEach(node=>node.remove())
            form.querySelectorAll('[aria-invalid]').forEach(node=>node.removeAttribute('aria-invalid'))
            save.textContent=label
          }
          const count=()=>{get(form,'.lib-count').textContent=value('description').length+' / 2000'}
          function sync(){
            const course=value('course')
            get(form,'.lib-binding').hidden=value('category')!=='课程'
            field('teacher').parentElement.hidden=value('scope')!=='指定开课'
            const teacher=field('teacher')
            if(teacher.dataset.course!==course){
              teacher.dataset.course=course
              teacher.innerHTML=options(course?[courses[course]]:[],course===base.course?base.teacher:'',course?'请选择开课教师':'请先选择课程')
            }
            get(form,'.lib-link').hidden=value('source')===sources[1]
            get(form,'.lib-upload').hidden=value('source')===sources[0]
            get(form,'.lib-filename').textContent=file||'尚未选择文件'
            get(el,'[data-lib=detach]').hidden=!file
            get(el,'[data-lib=file]').textContent=file?'更换示例文件':'选择示例文件'
            count()
          }
          act(el,'file',()=>{file=file===sampleFile?'学习资料汇编.pdf · 820 KiB':sampleFile;dirty=true;clear();sync()})
          act(el,'detach',()=>{file='';dirty=true;clear();sync()})
          form.oninput=ev=>{if(ev.target.name!=='mode')dirty=true;clear();count()}
          form.onchange=sync
          sync()
          function apply(changes){
            const material=row||{id:++lastID,status:'草稿',version:0}
            const changed=Object.keys(changes).some(k=>changes[k]!==material[k])
            if(changed)Object.assign(material,changes,{version:material.version+1,feedback:0,at:now()})
            if(!row)materials.unshift(material)
            finish(pending?'已核实，资料已保存':!changed?'资料内容未变':row?'已保存，资料尚未上架':'草稿已保存',material,!row)
          }
          function submit(){
            if(pending)return
            clear()
            const title=value('subject'),category=value('category'),course=category==='课程',specific=course&&value('scope')==='指定开课'
            const link=value('source')===sources[0]
            if(!title)return message('请填写资料标题。',field('subject'))
            if(!category)return message('请选择资料分类。',field('category'))
            if(course&&!value('course'))return message('请选择所属课程。',field('course'))
            if(course&&!value('kind'))return message('请选择资料用途。',field('kind'))
            if(specific&&!value('teacher'))return message('请选择这门课程的开课教师。',field('teacher'))
            if(link){
              let valid=false
              try{valid=/^https?:\/\//i.test(value('url'))&&!!new URL(value('url')).hostname}catch{}
              if(!valid)return message('请输入完整的 HTTP 或 HTTPS 下载链接。',field('url'))
            }else if(!file)return message('请选择资料文件。',get(el,'[data-lib=file]'))
            const changes={title,category,text:value('description'),course:course?value('course'):'',kind:course?value('kind'):'',
              teacher:specific?value('teacher'):'',source:value('source'),url:link?value('url'):'',code:link?value('code'):'',file:link?'':file}
            const mode=conflict?3:field('mode').selectedIndex
            field('mode').selectedIndex=0
            if(mode===1){
              save.textContent='重试保存'
              return message('保存失败，已保留填写内容。请重试。')
            }
            if(mode===2){
              pending=true
              Array.from(f).forEach(control=>control.disabled=true)
              save.textContent='核实本次操作'
              save.onclick=()=>apply(changes)
              return message('提交结果待核实。请核实本次操作，避免重复保存。')
            }
            if(mode===3){
              if(!conflict){
                const changedText=('新增了第二章的补充材料。'+row.text).slice(0,2000)
                Object.assign(row,{text:changedText,version:row.version+1,feedback:0,at:now()})
                conflict=true
                draw()
              }
              const latest=row.text
              return modal({title:'资料版本已变化',body:`<div class="fields"><p>另一位管理员修改了简介。选择要保留的内容，再核对并保存。</p>
                <div class="note lib-copy"><b>最新版本 · ${row.version}</b><p>${esc(latest)}</p></div>
                <div class="note lib-copy"><b>我的输入</b><p>${esc(changes.text||'未填写简介')}</p></div></div>`,
                footer:button('local','保留我的输入')+button('latest','采用最新简介','btn primary'),
                onOpen:box=>{
                  act(box,'local',()=>{conflict=false;dirty=true;close()})
                  act(box,'latest',()=>{conflict=false;field('description').value=latest;dirty=true;count();close()})
                }})
            }
            apply(changes)
          }
          save.onclick=submit
          form.onsubmit=event=>{event.preventDefault();submit()}
        }})
    }

    function batch(){
      const rows=[
        ['线性代数期末练习题','课程','矩阵与向量空间的典型练习题。','线性代数'],
        ['翻译练习 · 科技与生活','四六级','翻译专题练习。'],
        ['高等数学章节笔记','课程','按章节整理知识要点与习题。','高等数学（上）'],
        ['申论写作练习册','省考','写作练习与复盘提纲。'],
        ['复习进度周计划','考研资料','学习计划模板。'],
        ['入伍申请材料整理表','入伍','整理报名材料。'],
        ['数据结构复习卡片','课程','算法知识速查卡片。','数据结构']
      ]
      let checked=false,dirty=false
      modal({title:'批量导入资料',dirty:()=>dirty,
        body:`<div class="fields">
          <div class="note">工作簿支持 .xlsx，最多 200 条、900 KiB。离线预览使用示例工作簿。</div>
          ${select('book','示例工作簿',['学习资料汇总.xlsx','课程待匹配.xlsx'])}
          <div class="actions">${button('check','预检工作簿')}<span class="muted">7 条 · 16 KiB</span></div>
          <div class="lib-preview fields" aria-live="polite"></div>
          <div class="fields"><h3>导入方式</h3>
            <label><input type="radio" name="strategy" value="draft" checked>保存为草稿</label>
            <label><input type="radio" name="strategy" value="publish">导入并上架</label>
            <p class="note lib-impact">导入后可在资料列表逐条核对并上架。</p>
          </div></div>`,
        footer:cancel+button('apply','确认导入草稿','btn primary',true),
        onOpen:el=>{
          const book=get(el,'select'),preview=get(el,'.lib-preview'),commit=get(el,'[data-lib=apply]'),check=get(el,'[data-lib=check]')
          const publish=()=>get(el,'[name=strategy]:checked').value==='publish'
          book.onchange=()=>{
            checked=false;commit.disabled=true;preview.replaceChildren();check.textContent='预检工作簿'
          }
          check.onclick=()=>{
            const incomplete=book.selectedIndex===1
            const current=get(preview,'select')?.value
            checked=!incomplete||!!current
            dirty=true
            commit.disabled=!checked
            check.textContent='重新预检'
            preview.innerHTML=`<h3>预检结果</h3><p>${checked?badge('7 条均已通过','ok'):badge('第 4 行需匹配课程','warn')}</p>
              <ol class="lib-batch">${rows.map(([title,category,,course],i)=>`<li>
              <div><b>${i+2}. ${title}</b><small class="muted">${category}${course?' · '+course:''}</small></div>
              ${i===2&&!checked?badge('待匹配','warn'):badge('通过','ok')}
              ${i===2&&incomplete?select('course','匹配课程',['高等数学（上）'],current,'选择已有课程'):''}</li>`).join('')}</ol>`
            const match=get(preview,'select')
            if(match)match.onchange=()=>{
              checked=false;commit.disabled=true
              get(preview,'p').textContent='课程匹配已调整，请重新预检。'
            }
          }
          el.querySelectorAll('[name=strategy]').forEach(radio=>radio.onchange=()=>{
            commit.textContent=publish()?'确认导入并上架':'确认导入草稿'
            get(el,'.lib-impact').textContent=publish()?'上架后，已认证学生可查看本批次资料。':'导入后可在资料列表逐条核对并上架。'
          })
          commit.onclick=()=>{
            if(!checked)return
            const online=publish()
            const apply=()=>{
              const imported=rows.map((item,i)=>({...resource(item,i,online?'已上架':'草稿'),id:++lastID,at:now(),
                source:sources[0],url:'https://example.invalid/samples/'+lastID,file:'',feedback:0}))
              materials.unshift(...imported)
              finish(online?'已导入并上架 7 条资料':'已导入 7 条草稿',imported[0],true)
            }
            if(!online)return apply()
            modal({title:'确认导入并上架',body:'本批次 7 条资料将同时向已认证学生开放。',
              footer:dismiss('返回核对')+button('yes','确认上架','btn primary'),
              onOpen:box=>act(box,'yes',()=>{close();apply()})})
          }
        }})
    }

    function qr(){
      // 仅示意版式，不编码可跳转的内容。
      function pattern(version){
        let path=''
        for(let x=0;x<21;x++)for(let y=0;y<21;y++){
          if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue
          if((x*y+x+3*y+version*5)%11<5)path+='M'+x+' '+y+'h1v1h-1Z'
        }
        return `<svg class="lib-qr" role="img" aria-label="不可扫描的二维码示意图" viewBox="-2 -2 25 25" shape-rendering="crispEdges" fill="#192135">
          <path d="${path}"/>${[[0,0],[14,0],[0,14]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path fill-rule="evenodd" d="M0 0h7v7H0ZM1 1h5v5H1ZM2 2h3v3H2Z"/></g>`).join('')}</svg>`
      }
      let changed=false
      modal({title:'资料投稿二维码',dirty:()=>changed,body:`<div class="fields">
        <div class="lib-sample"></div><p class="note">示意图不可扫描。可用示例图片预览更换效果。</p>
        <div class="actions">${button('sample','选择示例图片')}<small class="muted">PNG 或 JPEG，最大 2 MiB、400 万像素</small></div></div>`,
        footer:cancel+button('confirm','更换二维码','btn primary',true),
        onOpen:el=>{
          const sample=get(el,'.lib-sample'),pick=get(el,'[data-lib=sample]'),confirm=get(el,'[data-lib=confirm]')
          function update(){
            sample.innerHTML=pattern(qrVersion+Number(changed))+`<p>${changed?'待更换 · 示例图片.png':'当前版本 '+qrVersion}</p>`
            pick.textContent=changed?'撤销选择':'选择示例图片'
            confirm.disabled=!changed
          }
          pick.onclick=()=>{changed=!changed;update()}
          confirm.onclick=()=>{qrVersion++;close();toast('资料投稿二维码已更新')};update()
        }})
    }
    draw()
  }
})()
