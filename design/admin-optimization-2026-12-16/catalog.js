// 交互稿只保留本次预览的合成记录。分组里的同名菜单按业务标识各自维护。
(() => {
  const portraits = ['leaf', 'me', 'sky', 'peach'].map(n => '../comment-experience-2026-12-15/avatars/' + n + '.svg')
  const art = ['library', 'pavilion'].map(n => '../community-optimization-2026-12-10/guide-markdown-' + n + '.png')
  const names = '橙子汽水 南风知意 纸飞机 四月天 早起的木棉 松果拿铁 星河入梦 青绿山茶 荔枝冰 柚子皮 山谷来信 盐味面包 小小宇宙 学五的猫 路过南湖 北巷春'.split(' ')
  const C = {}
  function add(key, desc, headings, rows, config={}) {
    C[key] = {desc, headers:headings.split(' '), rows:rows.map(r=>r.split('|')), ...config}
  }
  const time = i => '12 月 ' + (16 - i) + ' 日  ' + ['14:23','11:48','10:05','09:30'][i%4]
  const users = names.map((n,i)=>[n,['五山校区','大学城校区','广州国际校区'][i%3],i%5===3?'未认证':'已认证', time(i), i===4?'禁言中':'正常'].join('|'))
  add('users','查看用户资料、认证状态与处罚历史。','用户昵称 校区 学生认证 注册时间 账号状态',users)
  add('identity','待审核按首次申请时间排列，已处理记录只读。','申请人 学号 首次申请 状态',[
    '林同学|20•••••016|12 月 14 日 09:12|待审核','陈同学|20•••••037|12 月 15 日 17:56|待审核','郑同学|20•••••094|12 月 16 日 10:32|待审核',
    ...Array.from('姜刘蔡黄吴高陆齐谢',(v,i)=>v+'同学|20•••••1'+(i+12)+'|12 月 16 日 1'+(1+Math.floor(i/4))+':'+(10+i%4*10)+'|待审核'),
    '苏同学|20•••••313|12 月 15 日 11:20|已通过','徐同学|20•••••426|12 月 14 日 14:44|已驳回'
  ],{review:true, tabs:['待审核','已处理']})
  add('avatars','为随机资料准备头像，至少保留一个启用项。','头像名称 状态',[
    '森林来信|启用','花间小憩|启用','晴空漫游|启用','初夏蜜桃|停用'
  ],{create:'上传头像',images:portraits})
  add('nicknames','每次从两个词库各选一项，组合成新的昵称。','词条 词库 状态',[
    '快乐的|形容词|启用','自由的|形容词|启用','勇敢的|形容词|启用','闪光的|形容词|启用','温柔的|形容词|停用','小海星|名词|启用','橘子|名词|启用','小鱼|名词|启用','微风|名词|启用'
  ],{tabs:['形容词','名词'],create:'新增词条'})
  add('feedback','回复后自动办结，提交者会收到一条站内通知。','反馈内容 提交人 提交时间 处理状态',[
    '想在课程列表按学分筛选|南风知意|今天 14:26|待处理','希望可以直接查看收藏过的攻略|山谷来信|今天 11:42|待处理','资料区能否补充四六级听力练习？|松果拿铁|昨天 18:21|待处理','悄悄话的图片加载有些慢|纸飞机|昨天 13:07|已处理'
  ],{tabs:['待处理','已处理'],action:'回复',responses:{3:'谢谢反馈，我们会检查图片加载速度。'}})
  add('pairs','管理活动报名、配对结果和每期任务。','配对活动 报名人数 配对周期 状态',[
    '冬日同行计划|128 人|12.19 – 12.25|报名中','十一月的交换日记|96 人|11.16 – 11.22|已结束','图书馆学习搭子|86 人|10.12 – 10.18|已结束'
  ],{create:'新建配对活动'})
  add('tasks','维护配对活动中可以选用的每日任务。','任务内容 任务类型 最早可分配日 状态',[
    '分享一首最近常听的歌|线上|第 1 天|启用','在校园里寻找同一种颜色|线下|第 2 天|启用','写一张明信片给未来的自己|线下|第 4 天|启用','一起完成一次清晨散步|线下|第 3 天|停用'
  ],{create:'新建任务'})
  add('traits','字号表示当前选择人数。点击词条查看使用情况。','词条 分类 使用人数 审核状态',
    '热爱摄影 慢热 好奇心 乐观 随和 爱笑 有耐心 爱运动 细心 阅读 自律 坦诚 旅行 美食探索 热爱音乐 幽默 松弛 有规划 善于倾听 独立'.split(' ').map((t,i)=>[t,i%4?'性格':'兴趣',14+(i*43)%152,i===2?'待审核':'已通过'].join('|')),{tabs:['热度词云','标签列表'],review:true})
  const courses=['高等数学（上）','大学英语','数据结构','线性代数','中国建筑史','摄影鉴赏','大学物理','离散数学','程序设计基础','概率论','电路原理','材料力学']
  add('courses','维护课程类型和学分，查看关联的任课信息。','课程名称 课程类型 学分 使用状态',
    courses.map((n,i)=>[n,i===5?'通选课':i%3?'专业必修课':'专业选修课',[4,2,3,5][i%4],i===10?'停用':'启用'].join('|')),{create:'新增课程'})
  add('teaching','复核学生对具体课程和任课教师的评价。','授课体验 课程 任课教师 核对状态',[
    '例题很多，希望课后能提供解题思路。|高等数学（上）|陈老师|待审核','每次实验结束都有反馈，很受用。|数据结构|许老师|待审核','老师在讨论课上分享了原始文献。|中国建筑史|王老师|已通过'
  ],{review:true})
  add('teachers','按学院查找教师，维护任课归属。','教师姓名 所属学院 任课数量 状态',[
    '陈老师|数学学院|3 门|启用','许老师|计算机科学与工程学院|2 门|启用','王老师|建筑学院|1 门|启用','林老师|数学学院|2 门|启用'
  ],{create:'新建教师'})
  add('offerings','核对课程与任课教师的对应关系，维护教学安排。','课程名称 任课教师 教学安排 状态',[
    '高等数学（上）|陈老师|课堂 16 周|启用','数据结构|许老师|课堂 12 周 · 实验 4 周|启用','中国建筑史|王老师|课堂 16 周|启用','线性代数|林老师|课堂 14 周|启用'
  ],{create:'新建任课关系'})
  add('topics','维护学习平台的专题分类与资格说明。','专题名称 所属分组 关联分类 状态',[
    '评优资格|评优|评优资格|已发布','评优材料|评优|评优材料|已发布','保研资格|保研考研|保研资格|已发布','考研资料|保研考研|考研资料|已发布','国考|考公|国考|已发布','省考|考公|省考|已发布'
  ],{action:'配置'})
  add('shortcuts','管理资料广场四个快捷分区。一个分区可关联多个分类。','快捷分区 关联分类 状态',[
    '四六级|四六级|启用','考研保研|考研资料、保研资格|启用','考公|国考、省考|启用','入伍|入伍|启用'
  ],{action:'配置'})
  add('categories','分类可由学习专题和资料快捷分区共同引用。','分类名称 分类用途 状态',
    '课程 评优资格 评优材料 保研资格 考研资料 国考 省考 四六级 入伍'.split(' ').map((c,i)=>c+'|'+(i?'普通资料':'课程资料')+'|启用'),{create:'新增分类'})
  add('applications','核对学生提交的目录信息，对比当前内容与申请值。','申请对象 申请类型 提交时间 状态',[
    '高等数学（上）|学分更正|今天 10:22|待审核','中国建筑史 · 王老师|教学安排更正|昨天 18:32|待审核','电影与文学|新增课程|昨天 11:24|待审核','李老师|新增教师|12 月 14 日|已通过','数据结构 · 陈老师|新增任课关系|12 月 12 日|已驳回'
  ],{tabs:['待审核','已处理'],review:true})
  add('wishes','浏览心愿进展与互动，查看当前公开的正文。','心愿标题 愿主 应愿人数 状态',[
    '想找一位晨跑搭子|南风知意|8 人|已公开','毕业前在西湖边拍一组合照|松果拿铁|3 人|已还愿','借一本线性代数的复习笔记|纸飞机|1 人|已还愿','一起打卡图书馆|星河入梦|5 人|已公开',
    ...['想听一次草坪音乐会','寻找丢失的蓝色相机包','一起做一份校园植物地图','想学会骑自行车','给旧书找个新主人','拍下学校的第一缕晨光','想试试手冲咖啡','一起练习英语口语','借一把尤克里里','找一位羽毛球搭子'].map((label,i)=>[label,names[i+6],(1+i%4)+' 人','已还愿'].join('|'))
  ])
  add('whispers','查看主帖、暖评与当前可见范围。','悄悄话 标识 互动 状态',[
    '今天的晚霞像草莓味的云|小鲤鱼 Q3NX8P|23 次抱抱|已公开','考完最后一门，终于能好好休息|小鲤鱼 C2XT7A|16 次抱抱|已公开','感谢陌生人的小小善意|小鲤鱼 NA4PK9|12 次抱抱|已公开'
  ])
  function review(key,desc,types,items){
    add(key,desc,'送审内容 内容类型 提交时间 审核状态',items.map((t,i)=>[t,types[i%types.length],time(i),i===items.length-1?'已通过':'待审核'].join('|')),{tabs:['全部',...types],review:true})
  }
  review('wishReview','按内容类型核对对应案件。',['心愿','应愿留言','心愿评论与补充','私聊消息','还愿故事'],['想一起练习英语口语','可以带上自己的拍立得吗？','补充一下，集合点在图书馆南门。','周五晚上有空吗？','谢谢大家，今天顺利找到了小猫！','求推荐适合自习的教室'])
  review('whisperReview','仅展示进入复核的内容，审核结果和实际公开状态分别记录。',['帖子','暖评','昵称','私密胶囊'],['在校车上听见一首老歌','今天也要开心呀！','晴空橘子','写给明年初夏的自己','又是周末啦'])
  review('guideReview','审核攻略稿件、评论与回复。',['攻略稿件','评论与回复'],['第一次参加校园定向需要准备什么','路线图标得很清楚，感谢分享！','校园夜跑路线合集'])
  const guides=['图书馆自习选座指南','五山校区步行地图','期末周的复习节奏','校园摄影取景地']
  add('guides','管理已公开的攻略、评论与回复。','公开内容 类型 互动 状态',
    [...guides.map((g,i)=>g+'|攻略|'+(76-i*9)+' 次收藏|已公开'),'南门也有一处入口哦|评论与回复|3 条回复|已公开'],{tabs:['攻略','评论与回复']})
  add('recommendations','管理小程序首页的推荐内容及展示数量。','攻略标题 基础热度 推荐加分 推荐状态',
    guides.map((g,i)=>[g,182-i*32,i<2?'+100':'0',i<2?'已推荐':'未推荐'].join('|')))
  add('events','设置活动开放时段、征集说明和投稿方式。','征集活动 投稿方式 开放时段 状态',[
    '十二月的校园光影|站内投稿|12.01 – 12.30|征集中','校园明信片设计征集|站内投稿|12.10 – 12.25|征集中','校运会志愿者招募|外部渠道|11.01 – 11.10|已结束'
  ],{create:'新建活动'})
  add('submissions','按活动核对稿件，记录处理结果。','投稿标题 所属活动 投稿时间 状态',[
    '湖畔的黄昏|十二月的校园光影|今天 14:25|待处理','木棉印记|校园明信片设计征集|今天 10:18|待处理','阳光落进书架|十二月的校园光影|昨天 18:23|已采纳'
  ],{review:true})
  add('assets','管理轮播和固定首图使用的图片，核对版本与引用。','素材名称 当前引用 状态',[
    '午后图书馆|固定首图|可使用','湖心亭|普通轮播|可使用',
    '锦鲤池塘|暂无引用|可使用'
  ],{images:[...art,'../prototypes-v2/assets/illustrations/pond.jpg']})
  add('words','核对自定义词条、内置规则与发布版本。','名称 适用范围 更新时间 状态',[
    '广告引流|评论与回复|今天 09:18|已启用','重复刷屏|全站内容|昨天 15:20|已启用','站外推广|私聊消息|昨天 10:05|已停用'
  ],{tabs:['自定义词库','内置词库','发布记录']})
  add('builtin','', '内置规则 适用范围 状态',['垃圾信息|全站内容|已启用','不当言论|公开内容|已启用'])
  add('history','', '发布版本 变更摘要 发布时间 状态',['版本 16|调整广告引流规则|今天 09:18|当前版本','版本 15|新增刷屏规则|昨天 15:20|历史版本'])
  add('reportTypes','停用类型不再供新举报选用，历史举报保留原名称。','类型名称 状态',['垃圾广告|启用','人身攻击|启用','泄露隐私|启用','其他|启用'],{create:'新增类型'})
  add('appeals','核对原处置及用户提交的申诉理由。','申诉人 原处置 申诉原因 状态',[
    '橙子汽水|警告 · 广告引流|希望复核原评论语境|申诉中','晴空橘子|警告 · 重复刷屏|内容误发|已撤销'
  ],{review:true})
  add('policy','单独设置不同内容的发布认证要求，既有审核规则继续生效。','发布行为 认证限制',['发布心愿|需要认证','发布悄悄话|需要认证','发布评论|无需认证','提交校园攻略|需要认证'])
  add('manual','编辑操作说明，草稿不会覆盖当前发布版本。','模块名称 当前版本 状态',['心愿|版本 4|已发布','悄悄话|版本 2|已发布','学习平台|版本 3|已发布'])
  add('accounts','管理角色和社区运营授权。','后台账号 角色 社区授权 账号状态',[
    '活动小组|无|活动配置|启用','内容复核组|审核运营|无|启用','校园运营组|超级管理员|全部|启用','安全值班组|危机运营|无|启用',
    '内容策划组|无|攻略推荐|启用','视觉设计组|无|轮播配置|启用','目录审核组|审核运营|无|启用','周末值班组|危机运营|无|停用',
    '身份复核组|审核运营|无|启用','投稿管理组|无|活动配置|启用','内容核验组|审核运营|无|启用','夜间值班组|危机运营|无|停用'
  ],{create:'创建后台账号'})
  add('dictionaries','统一两端展示名称和排序，修改名称不改变业务权限。','展示名称 字典类型 顺序 状态',[
    '已认证|认证状态|1|启用','待审核|认证状态|2|启用','已上架|资料状态|1|启用','已下架|资料状态|2|启用','有用|资料反馈|1|启用'
  ])

  const base = JSON.stringify(C)
  const view = {}
  window.catalogAppealState = () => C.appeals.rows[0].at(-1)
  window.catalogReset = () => {
    Object.assign(C,JSON.parse(base))
    for (const key in view) delete view[key]
    window.catalogTarget = null
  }
  window.catalogPage = (id,part='') => {
    const {esc:e,icon,modal,toast,close,isSuper,title} = window.UI
    if(id==='assets')C.assets.rows.forEach(row=>{row[1]=window.assetUsage(row[0])})
    const item=C[id], page=document.querySelector('#page')
    const target=window.catalogTarget
    window.catalogTarget=null
    if(target) delete view[id]
    const state=view[id] ||= {tab:0,text:'',status:'',number:1,sub:target==='teaching'&&id==='courses'}
    const versionLink=id==='words'&&/^v\d+$/.test(part)
    const tab=versionLink?2:(item.tabs&&/^\d+$/.test(part)&&item.tabs[+part]?+part:0)
    const sub=(target==='teaching'||part==='teaching')&&id==='courses'
    const version=versionLink?'版本 '+part.slice(1):null
    if(state.tab!==tab||state.sub!==sub)Object.assign(state,{tab,sub,text:'',status:'',number:1})
    state.version=version
    if(versionLink&&!C.history.rows.some(row=>row[0]===state.version)){state.version=null;toast('未找到对应版本，已返回发布记录。','error')}
    const pinTab=()=>UI.pin(state.sub?'teaching':state.version?'v'+state.version.split(' ')[1]:state.tab||'')
    const btn=(key,text,style='btn')=>'<button type="button" class="'+style+'" data-cat="'+key+'">'+text+'</button>'
    const cancel='<button class="btn" data-close>取消</button>'
    const opts=(items,selected)=>items.map(v=>'<option'+(selected===v?' selected':'')+'>'+e(v)+'</option>').join('')
    const badge=v=>'<span class="badge '+(/停用|驳回|禁言|封禁/.test(v)?'bad':/待|中$/.test(v)?'warn':/正常|启用|公开|通过|发布|已认证|上架/.test(v)?'ok':'')+'">'+e(v)+'</span>'
    const field=(label,control)=>'<label class="field">'+label+control+'</label>'
    const input=(label,key,val='',attrs='required')=>field(label,'<input name="'+key+'" value="'+e(val)+'" '+attrs+'>')
    const select=(label,key,items,val)=>field(label,'<select name="'+key+'">'+opts(items,val)+'</select>')
    const area=(label,key,val='',required=false)=>field(label,'<textarea rows="4" name="'+key+'" '+(required?'required':'')+'>'+e(val)+'</textarea>')
    const pending=row=>/^待|申诉中/.test(row.at(-1))
    const switchTab=(n,sub=false)=>{
      state.version=null
      Object.assign(state,{tab:n,text:'',status:'',number:1,sub})
      render()
      page.querySelector('[data-cat="tab'+n+'"]')?.focus({preventScroll:true})
    }
    const random=['avatars','nicknames'].includes(id)
    let key,spec,root
    const live=['users','identity','accounts','wishes'].includes(id)
    let refreshJob=0, refreshVersion=0
    const clock=()=>new Date().toLocaleTimeString('zh-CN',{hour12:false})
    const syncTools=()=>'<div class="cat-sync"><span>更新于 <time>'+clock()+'</time></span>'+btn('refresh',icon('refresh',15)+'刷新','link')+btn('change','模拟变更','link')+'</div>'
    function locate(index){
      return root.querySelector('[data-cat="row'+index+'"]')
    }
    function contains(r){
      return inTab(r)&&(!state.status||state.status===r.at(-1))&&r.join(' ').toLowerCase().includes(state.text.trim().toLowerCase())
    }
    // 保持原有表格和对话框，只替换返回值发生变化的单元格。
    function refresh(intent='auto',dialog,index){
      if(!root?.isConnected||refreshJob&&intent==='auto') return
      const simulate=intent==='change'
      if(simulate&&index===undefined){
        const first=root.querySelector('[data-cat^="row"]')
        if(!first) return toast('当前没有可模拟变更的记录。','error')
        index=+first.dataset.cat.slice(3)
      }
      clearTimeout(refreshJob)
      const before=spec.rows.map(row=>row.slice())
      const version=++refreshVersion
      const trigger=dialog?.querySelector('[data-cat="change"]')
      if(trigger) trigger.disabled=true
      refreshJob=setTimeout(()=>{
        refreshJob=0
        if(!root.isConnected||version!==refreshVersion||dialog&&!dialog.isConnected) return
        root.querySelector('.cat-sync time').textContent=clock()
        if(simulate){
          const row=spec.rows[index], previous=before[index]
          if(!row||previous.some((v,j)=>v!==row[j])) return
          const col=id==='users'?2:id==='accounts'?2:id==='identity'?3:2
          const old=row[col]
          if(id==='identity'&&!pending(row)){
            if(trigger) trigger.disabled=false
            return toast('该申请已经处理，历史记录只读。','error')
          }
          const next=id==='users'?(old==='已认证'?'未认证':'已认证'):
            id==='accounts'?(old==='活动配置'?'轮播配置':'活动配置'):
            id==='identity'?'已通过':(parseInt(old,10)+1)+' 人'
          row[col]=next
          const rowButton=locate(index)
          const cell=rowButton?.closest('tr').cells[col]
          if(!contains(row)||!rowButton){
            const wrap=root.querySelector('.table-wrap')
            const x=wrap?.scrollLeft||0
            const focus=document.activeElement?.dataset.cat
            draw()
            if(root.querySelector('.table-wrap')) root.querySelector('.table-wrap').scrollLeft=x
            if(focus?.startsWith('row')) (root.querySelector('[data-cat="'+focus+'"]')||root.querySelector('input')).focus({preventScroll:true})
          } else if(cell){
            if(col===row.length-1) cell.innerHTML=badge(next)
            else cell.textContent=next
            rowButton.textContent=actionName(row)
          }
          const active=dialog||document.querySelector('dialog [data-cat-index="'+index+'"]')?.closest('dialog')
          if(active){
            const notice=active.querySelector('.cat-conflict')
            if(notice){
              notice.textContent=id==='identity'?'其他审核员已通过此申请，当前内容保留供核对，请关闭后在已处理中查看。':
                spec.headers[col]+'已由“'+old+'”变更为“'+next+'”。当前窗口保留原内容，请关闭后重新查看。'
              notice.hidden=false
              active.querySelectorAll('[data-cat]').forEach(b=>b.disabled=true)
            }
          }else toast(row[0]+' · '+spec.headers[col]+'已更新为'+next)
        }else if(intent==='refresh') toast('已刷新，列表无变化')
      },1000)
    }
    if(live){
      const focus=()=>refresh()
      const period=setInterval(focus,30000)
      window.addEventListener('focus',focus)
      window.pageDispose=()=>{
        ++refreshVersion
        clearInterval(period)
        clearTimeout(refreshJob)
        window.removeEventListener('focus',focus)
      }
    }
    function render(){
      key=state.sub?'teaching':id==='words'?['words','builtin','history'][state.tab]:id
      spec=C[key]
      let actions=''
      if(random) actions+=btn('draw',icon('refresh')+'随机试抽')
      if(id==='courses') actions+=btn('teaching',state.sub?icon('back')+'返回课程列表':'授课体验评论复核'+icon('arrow'))
      if(key==='words') actions+=btn('import',icon('plus')+'导入词条','btn primary')
      if(key==='teachers') actions+=btn('college','学院管理')
      if(spec.create) actions+=btn('new',icon('plus')+spec.create,'btn primary')
      page.innerHTML='<section class="cat-main"><div class="pagehead"><div><h1>'+(state.sub?'授课体验评论复核':title(id))+'</h1><p>'+(spec.desc||item.desc)+'</p></div><div class="actions">'+actions+'</div></div><div class="panel">'+
        (item.tabs?'<div class="tabs">'+item.tabs.map((t,n)=>btn('tab'+n,t,state.tab===n?'active':'')).join('')+'</div>':'')+
        '<div class="cat-tools"><label>'+icon('search')+'<input type="search" aria-label="搜索" placeholder="搜索'+spec.headers[0]+'" value="'+e(state.text)+'"></label><select aria-label="状态筛选"><option value="">全部'+(key==='policy'?'要求':'状态')+'</option>'+opts([...new Set(spec.rows.filter(inTab).map(r=>r.at(-1)))],state.status)+'</select>'+btn('reset','重置','link')+(live?syncTools():'')+'</div><div class="cat-content"></div></div></section>'
      root=page.firstElementChild
      root.querySelector('input').oninput=ev=>{state.text=ev.target.value;state.number=1;draw()}
      root.querySelector('select').onchange=ev=>{state.status=ev.target.value;state.number=1;draw()}
      root.onclick=ev=>{
        const action=ev.target.closest('[data-cat]')?.dataset.cat
        if(!action) return
        if(action.startsWith('tab')) return switchTab(+action.slice(3))
        if(action.startsWith('row')) return detail(+action.slice(3))
        if(action==='versions'){
          const i=spec.rows.findIndex(v=>v[0]===state.version)
          state.version=null
          draw()
          locate(i)?.focus()
          return
        }
        if(action==='new') return edit()
        if(action==='college') return college()
        if(action==='import') return importWords()
        if(action==='draw') return tryDraw()
        if(action==='refresh'||action==='change') return refresh(action)
        if(action==='teaching') return switchTab(0,!state.sub)
        if(action==='reset') return switchTab(state.tab,state.sub)
        state.number+=action==='next'?1:-1
        draw()
        root.querySelector('[data-cat="'+action+'"]:not(:disabled)')?.focus({preventScroll:true})
      }
      draw()
    }
    function inTab(r){
      if(!item.tabs||['words','traits'].includes(id)) return true
      if(['feedback','applications','identity'].includes(id)) return pending(r)===!state.tab
      return item.tabs[state.tab]==='全部'||r[1]===item.tabs[state.tab]
    }
    function actionName(row){
      if(key==='history') return '版本详情'
      if(key==='feedback') return pending(row)?'回复':'查看回复'
      if(spec.review) return pending(row)?(key==='appeals'?'处理':'审核'):'查看结果'
      return spec.action||({users:'查看',assets:'预览',policy:'调整',manual:'维护说明',recommendations:'设置',dictionaries:'编辑'}[key])||'详情'
    }
    function draw(){
      pinTab()
      const version=key==='history'&&spec.rows.find(v=>v[0]===state.version)
      root.querySelector('.cat-tools').hidden=!!version
      if(version){
        root.querySelector('.cat-content').innerHTML='<div class="fields"><div class="actions">'+btn('versions',icon('back')+'返回发布记录','link')+'</div>'+
          '<h2>'+e(version[0])+'　'+badge(version.at(-1))+'</h2><dl class="cat-record"><dt>发布人</dt><dd>审核运营</dd><dt>发布时间</dt><dd>'+e(version[2])+'</dd><dt>变更摘要</dt><dd>'+e(version[1])+'</dd><dt>内置词库</dt><dd>沿用原有规则</dd></dl></div>'
        root.querySelector('[data-cat="versions"]').focus()
        return
      }
      const rows=spec.rows.filter(contains)
      const cloud=key==='traits'&&!state.tab
      const size=cloud?30:10, total=Math.max(1,Math.ceil(rows.length/size))
      state.number=Math.min(state.number,total)
      const data=rows.slice((state.number-1)*size,state.number*size)
      const rowKey=r=>'row'+spec.rows.indexOf(r)
      let content
      if(!rows.length) content='<div class="empty-box">'+icon('search',27)+'<h2>没有匹配记录</h2>请调整搜索词或切换筛选条件。</div>'
      else if(cloud) content='<div class="cat-cloud">'+data.map(r=>btn(rowKey(r),'<span style="font-size:'+Math.round(14+r[2]/7)+'px">'+r[0]+'</span> <small>'+r[2]+'</small>','cat-word')).join('')+'</div>'
      else if(spec.images||['shortcuts','topics'].includes(key)){
        content='<div class="cat-grid '+key+'">'+data.map(r=>{
          const i=spec.rows.indexOf(r)
          return '<article class="cat-card">'+(spec.images?'<img src="'+e(spec.images[i])+'" alt="">':'<small>'+(key==='topics'?r[1]:'分区 0'+(i+1))+'</small>')+
            '<h3>'+e(r[0])+'</h3>'+(r.length>2?'<p class="muted">'+(key==='assets'?'引用 · ':'关联 ')+e(r.at(-2))+'</p>':'')+
            '<div>'+badge(r.at(-1))+btn(rowKey(r),actionName(r)+icon('chevron',14),'link')+'</div></article>'
        }).join('')+'</div>'
      } else content='<div class="table-wrap" tabindex="0" aria-label="数据列表"><table><thead><tr>'+[...spec.headers,'操作'].map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+
        data.map(r=>'<tr>'+r.map((v,n)=>'<td>'+(n===r.length-1?badge(v):n===0?'<div class="cat-name">'+(key==='users'?'<img src="'+portraits[spec.rows.indexOf(r)%4]+'" alt="">':'')+e(v)+'</div>':e(v))+'</td>').join('')+'<td>'+btn(rowKey(r),actionName(r),'link')+'</td></tr>').join('')+'</tbody></table></div>'
      root.querySelector('.cat-content').innerHTML=content+'<div class="cat-pages"><span>共 '+rows.length+' 条</span><div class="actions"><button class="btn" data-cat="prev" aria-label="上一页" '+(state.number===1?'disabled':'')+'>'+icon('back',16)+'</button>'+state.number+' / '+total+'<button class="btn" data-cat="next" aria-label="下一页" '+(state.number===total?'disabled':'')+'>'+icon('arrow',16)+'</button></div></div>'
    }

    function sheet(name,body,buttons,handle,drawer=false,setup,record){
      let dirty=false,unverified=false
      const watch=live&&record!==undefined&&(id!=='identity'||pending(spec.rows[record]))
      if(watch) body+='<div class="cat-watch" data-cat-index="'+record+'"><span>正在核对列表变更</span>'+btn('change','模拟变更','link')+'</div><div class="note cat-conflict" role="alert" hidden></div>'
      const canVerify=key==='feedback'&&record!==undefined&&pending(spec.rows[record])
      if(canVerify) body+='<label class="muted"><input type="checkbox" data-lost-response>模拟回复后未收到确认</label><div class="note cat-conflict" role="alert" hidden></div>'
      modal({title:name,body:'<div class="fields">'+body+'<div role="alert" class="form-error"></div></div>',footer:cancel+buttons,drawer,dirty:()=>dirty,locked:()=>unverified,onOpen:el=>{
        setup?.(el)
        el.addEventListener('input',()=>{dirty=true})
        const error=message=>{
          const errorNode=el.querySelector('.form-error')
          errorNode.textContent=message
          errorNode.scrollIntoView({block:'nearest'})
        }
        el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{
          if(b.dataset.cat==='change') return refresh('change',el,record)
          const values={}
          for(const control of el.querySelectorAll('[name]:not(:disabled)')){
            if(!control.reportValidity()||(control.required&&!control.value.trim())){control.focus();return error('请填写完整的'+control.parentElement.firstChild.textContent)}
            values[control.name]=control.value.trim()
          }
          if(canVerify&&el.querySelector('[data-lost-response]').checked){
            unverified=true
            const note=el.querySelector('.cat-conflict')
            note.textContent='本次回复结果待核实。请核实原操作，避免重复发送。'
            note.hidden=false
            el.querySelectorAll('textarea,input').forEach(node=>node.disabled=true)
            b.textContent='核实原操作'
            b.onclick=()=>{
              unverified=false
              handle(b.dataset.cat,values,error,el)
            }
            return
          }
          handle(b.dataset.cat,values,error,el)
        })
      }})
    }
    function finish(msg){
      ++refreshVersion
      clearTimeout(refreshJob)
      refreshJob=0
      close()
      const restore=document.activeElement?.dataset.cat
      render()
      const focus=root.querySelector('[data-cat="'+restore+'"]')||root.querySelector('input')
      focus.focus({preventScroll:true})
      toast(msg)
    }
    function tryDraw(){
      const pick=items=>items[Math.floor(Math.random()*items.length)]
      const sample=()=>{
        const face=pick(C.avatars.rows.filter(r=>r.at(-1)==='启用'))
        const nickname=C.nicknames.tabs.map(t=>pick(C.nicknames.rows.filter(r=>r[1]===t&&r.at(-1)==='启用'))[0]).join('')
        return '<img src="'+e(C.avatars.images[C.avatars.rows.indexOf(face)])+'" alt=""><h2>'+e(nickname)+'</h2><p class="muted">头像 · '+e(face[0])+'</p>'
      }
      modal({title:'随机试抽',body:'<div class="cat-sample">'+sample()+'</div>',footer:'<button class="btn" data-close>关闭</button>'+btn('again',icon('refresh')+'再抽一次','btn primary'),onOpen:el=>{el.querySelector('[data-cat]').onclick=()=>el.querySelector('.cat-sample').innerHTML=sample()}})
    }
    function detail(i){
      const r=spec.rows[i], status=r.at(-1)
      if(key==='history'){state.version=r[0];draw();return}
      if(['topics','shortcuts','dictionaries','manual','recommendations','policy'].includes(key)) return edit(i)
      const isReview=(spec.review||key==='feedback')&&pending(r)
      let body=(spec.images?'<img class="cat-full" src="'+e(spec.images[i])+'" alt="'+e(r[0])+'">':'')+
        '<dl class="cat-record">'+r.map((v,n)=>'<dt>'+spec.headers[n]+'</dt><dd>'+(n===r.length-1?badge(v):e(v))+'</dd>').join('')+'</dl>'
      let buttons=''
      const note=s=>'<div class="note">'+s+'</div>'
      if(key==='users'){
        body+='<h3>处罚历史</h3>'+note(i===0?'心愿评论 · 广告引流<br>警告 · '+e(C.appeals.rows[0].at(-1)):'暂无记录')
        if(i===0) buttons+=btn('report','回查举报')
        if(isSuper()) buttons+=btn('restrict','调整限制')
      }
      if(key==='applications'){
        const diff=[['4 学分','5 学分'],['课堂 16 周','课堂 12 周，实验 4 周'],['未收录','通选课 · 2 学分'],['未收录','外国语学院'],['未收录','课堂 16 周']][i]
        body+='<div class="duo">'+note((pending(r)?'当前目录':'申请时目录')+'<br>'+diff[0])+note('申请内容<br>'+diff[1])+'</div>'
      }
      if(key==='appeals') body+=note(i===0?'心愿评论 · 广告引流<br>原处置为警告，用户申请结合上下文复核。':'重复刷屏 · 用户已撤回重复内容。')
      if(key==='courses') body+='<h3>关联任课</h3>'+note(C.offerings.rows.filter(v=>v[0]===r[0]).map(v=>e(v[1]+' · '+v[2])).join('<br>')||'暂无任课教师')
      if(key==='pairs'){
        body+='<h3>报名与分配</h3>'+note('参与报名 '+e(r[1])+'，'+(status==='报名中'?'尚未分配':'已完成分配'))+'<h3>每日任务</h3>'+note(C.tasks.rows.filter(v=>v.at(-1)==='启用').map(v=>e(v[0])).join('<br>'))
        if(status==='报名中') buttons+=btn('assign','自动分配','btn primary')
      }
      if(key==='assets') body+=note('当前版本 2 · '+e(r[1])+(r[1]==='暂无引用'?'':'仍在使用，替换前将继续保留。'))
      if(key==='whispers'||key==='wishes'||key==='guides') {
        body+='<h3>互动记录</h3>'+note(key==='whispers'?'小鲤鱼 LA7Q2P · 送你一个拥抱':'南湖来信 · 谢谢分享！')
      }
      if(key==='guideReview'&&r[1]==='攻略稿件'){
        body+='<h3>送审正文</h3>'+(i===0?'<p>第一次参加定向，可以先把线路拆成三段，和队友约好集合点。</p><img class="cat-full" src="'+art[0]+'" alt="校内图书馆"><p>从图书馆出发，沿湖边走到亭子。到达后记得核对路线卡上的标记。</p><img class="cat-full" src="'+art[1]+'" alt="湖心亭"><p>返程可以一起检查打卡记录，再去终点登记。</p>':'<p>出发前与同伴约好集合点，从操场慢跑一圈热身。</p>')
      }
      if(key==='words') buttons+=btn('toggle',status==='已停用'?'启用词条':'停用词条')
      if(spec.responses?.[i]) body+='<h3>'+(key==='feedback'?'已发送回复':'处理记录')+'</h3>'+note(e(spec.responses[i]))
      if(key==='feedback'&&!isReview) body+=note('处理人 · '+(i===3?'内容复核组　昨天 15:24':(spec.agent?.[i]||'内容复核组')+'　刚刚')+'<br>仅提交者收到一次站内通知。')
      if(/Review$/.test(key)||key==='teaching') body+=note('实际状态 · '+(r[1]==='私密胶囊'?'未解锁，仅限本次复核':status==='已通过'?(r[1]==='昵称'?'已启用':'已公开'):(r[1]==='昵称'?'未启用':'未公开')))
      if(isReview){
        const reply=key==='feedback', appeal=key==='appeals'
        body+=area(reply?'回复内容':'处理说明（驳回时必填）','reason','',reply)
        buttons+=reply?btn('pass','回复并办结','btn primary'):btn('reject',appeal?'维持原处置':'驳回')+btn('pass',appeal?'撤销原处置':key==='submissions'?'采纳':'通过','btn primary')
      }else if(spec.create) buttons+=btn('edit',key==='avatars'?'替换或启停':'编辑','btn primary')
      sheet(title(id)+' · '+actionName(r),body,buttons,(act,v,error)=>{
        if(act==='toggle'){
          const next=status==='已停用'?'启用':'停用'
          return sheet('确认'+next+'词条？',note('词条“'+e(r[0])+'”将在'+e(r[1])+'范围内'+next+'。'),btn('confirm','确认'+next,'btn primary'),()=>{
            r[2]='刚刚'
            r[3]='已'+next
            const versions=C.history.rows
            versions[0][3]='历史版本'
            versions.unshift(['版本 '+(15+versions.length),next+'词条“'+r[0]+'”','刚刚','当前版本'])
            close();finish('已'+next+'，可在发布记录查看')
          })
        }
        if(act==='report'){close();window.safetyTarget='report';window.UI.go('reports');return}
        if(act==='edit'){close();return edit(i)}
        if(act==='restrict') return sheet('调整用户限制',select('账号状态','state',['正常','禁言中','已封禁'],status)+area('操作原因','reason','',true),btn('confirm','确认调整','btn danger'),(_,o)=>{r[r.length-1]=o.state;close();finish('用户限制已更新')})
        if(act==='assign') return sheet('确认自动分配？',note('将结束报名并按现有规则分配 '+e(r[1])+'。请先核对报名名单。'),btn('confirm','确认分配','btn primary'),()=>{r[r.length-1]='已分配';close();finish('已完成分配')})
        if(act==='reject'&&!v.reason) return error('请填写处理说明。')
        const pass=act==='pass'
        if(pass&&key==='applications'){
          if(i===0){
            const course=C.courses.rows.find(x=>x[0]===r[0])
            if(!course||course[2]!=='4') return error('当前课程已变更，请回到课程列表核对。')
            course[2]='5'
          }
          if(i===1) C.offerings.rows[2][2]='课堂 12 周，实验 4 周'
          if(i===2) C.courses.rows.push([r[0],'通选课','2','启用'])
        }
        r[r.length-1]=key==='feedback'?'已处理':key==='appeals'?(pass?'已撤销':'已维持'):pass?(key==='submissions'?'已采纳':'已通过'):'已驳回'
        ;(spec.responses||={})[i]=v.reason||r.at(-1)
        ;(spec.agent||={})[i]=isSuper()?'校园运营组':'内容复核组'
        finish(key==='feedback'?'反馈已办结，站内通知已发送':'处理结果已保存')
      },true,null,i)
    }

    function edit(i){
      const fresh=i===undefined
      const row=spec.rows[i]||[]
      const extra=spec.extra?.[i]||{}
      const enabled=['启用','停用']
      const lists={
        nicknames:[null,[C.nicknames.tabs[state.tab]],enabled],
        courses:[null,['通选课','专业必修课','专业选修课'],null,enabled],
        teachers:[null,Array.from(new Set(C.teachers.rows.map(t=>t[1]).concat(C.teachers.colleges||[]))),null,enabled],
        offerings:[C.courses.rows.map(x=>x[0]),C.teachers.rows.map(x=>x[0]),null,enabled],
        events:[null,['站内投稿','外部渠道'],null,['草稿','征集中','已结束']],
        tasks:[null,['线上','线下'],null,enabled],
        pairs:[null,null,null,['报名中','已结束']],
        accounts:[null,['审核运营','危机运营','超级管理员','无'],['无','攻略推荐','活动配置','轮播配置','全部'],enabled],
        categories:[null,['普通资料','课程资料'],enabled],
        policy:[null,['需要认证','无需认证']],
        recommendations:[null,null,null,['已推荐','未推荐']],
        topics:[null,null,null,['已发布','停用']]
      }
      const controls=spec.headers.map((h,n)=>{
        const options=lists[key]?.[n]||(n===spec.headers.length-1?enabled:null)
        if(options&&key!=='manual') return select(h,n,options,row[n])
        const fixed=(['topics','shortcuts','manual','policy'].includes(key)||key==='dictionaries'&&n===1||key==='recommendations'&&n<2||key==='teachers'&&n===2||key==='pairs'&&n===1)
        const attrs=fixed?'readonly':h==='学分'?'type="number" min="1" step="1"':h==='顺序'?'type="number" min="1" required':'required'
        return input(h,n,row[n]||(h==='报名人数'?'0 人':h==='任课数量'?'0 门':''),attrs)
      })
      let body=controls.join('')
      if(key==='avatars') body+=field('头像文件','<input type="file" accept="image/png,image/jpeg" name="photo" '+(fresh?'required':'')+'>')
      if(key==='shortcuts'||key==='topics'){
        const idx=key==='topics'?2:1
        body=controls[0]+(idx===2?controls[1]:'')+'<h3>关联资料分类</h3><div class="duo">'+C.categories.rows.filter(c=>c[1]==='普通资料').map(c=>'<label><input type="checkbox" value="'+e(c[0])+'" '+(row[idx].split('、').includes(c[0])?'checked':'')+'>'+e(c[0])+'</label>').join('')+'</div>'+controls.at(-1)
        if(key==='topics'&&row[0].includes('资格')) body+=area('资格说明','info',extra.info||'请对照本学年学院通知核对申请资格。')
      }
      if(key==='courses'){
        const credits=Array.from({length:15},(_,n)=>String(n+1))
        const other=row[2]&&row[2]!=='待补充'&&!credits.includes(row[2])
        body=controls[0]+controls[1]+
          select('学分（选填）','2',['暂不填写',...credits,'其他学分'],other?'其他学分':row[2])+
          input('其他学分','custom',other?row[2]:'','required type="number" step="1" min="1" placeholder="输入正整数"')+
          select('通选课学分类别（选填）','category',['待补充','人文','科学','艺术'],extra.category)+controls[3]
      }
      if(key==='events') body+=area('征集说明','info',extra.info,'required')+area('投稿要求','rules',extra.rules)+input('联系方式（选填）','contact',extra.contact,'')
      if(key==='accounts') body+=area('授权说明','info',extra.info)+input('负责人（选填）','owner',extra.owner,'')
      if(key==='manual') body=controls.slice(0,2).join('')+area('使用说明','info',extra.info||'进入'+row[0]+'，查看最新内容。',true)
      if(key==='dictionaries') body+='<div class="note">此前版本 · '+e(extra.old||row[0])+'<br>修改后，两端历史记录保留原展示名称。</div>'
      const buttons=(key==='manual'?btn('draft','保存草稿'):'')+btn('save',key==='manual'?'发布说明':'保存','btn primary')
      sheet(fresh?spec.create:title(id)+' · 编辑',body,buttons,(act,v,error,el)=>{
        const values=spec.headers.map((h,n)=>v[n])
        if(key==='courses') values[2]=v.custom||(v[2]==='暂不填写'?'待补充':v[2])
        if(['topics','shortcuts'].includes(key)){
          const categories=Array.from(el.querySelectorAll(':checked[type=checkbox]')).map(c=>c.value)
          if(!categories.length) return error('请至少选择一个关联分类。')
          values[key==='topics'?2:1]=categories.join('、')
        }
        if(random&&values.at(-1)==='停用'&&!spec.rows.some((r,n)=>n!==i&&r.at(-1)==='启用'&&(key==='avatars'||r[1]===values[1]))) return error('每类至少保留一个启用项。')
        if(key==='courses'&&spec.rows.some((r,n)=>n!==i&&r[0]===values[0])) return error('课程名称已存在。')
        if(key==='manual'){
          values[2]=act==='draft'?'有草稿':'已发布'
          if(act==='save') values[1]='版本 '+(+row[1].split(' ')[1]+1)
        }
        const save=src=>{
          const idx=fresh?spec.rows.length:i
          if(src) spec.images[idx]=src
          if(fresh) spec.rows.push(values)
          else spec.rows[idx]=values
          ;(spec.extra||={})[idx]={...v,old:row[0]}
          if(fresh){state.text='';state.status='';state.number=Math.ceil(spec.rows.filter(inTab).length/10)}
          finish(act==='draft'?'草稿已保存':'已保存')
        }
        if(v.photo){
          const file=el.querySelector('[name="photo"]').files[0]
          if(!['image/png','image/jpeg'].includes(file.type)) return error('请选择 PNG 或 JPEG 图片。')
          const reader=new FileReader()
          reader.onload=()=>{if(el.isConnected&&el.open!==false) save(reader.result)}
          reader.onerror=()=>error('图片读取失败。')
          reader.readAsDataURL(file)
        }else save()
      },false,el=>{
        if(key!=='courses') return
        const sync=()=>{
          const visible=(key,show)=>{
            const control=el.querySelector('[name="'+key+'"]')
            control.disabled=!show
            control.parentElement.hidden=!show
          }
          visible('custom',el.querySelector('[name="2"]').value==='其他学分')
          visible('category',el.querySelector('[name="1"]').value==='通选课')
        }
        el.addEventListener('change',sync)
        sync()
      },i)
    }
    function college(){
      const names=[...new Set(C.teachers.rows.map(r=>r[1]).concat(C.teachers.colleges||[]))]
      sheet('学院管理','<p>'+names.map(e).join('、')+'</p>'+input('新增学院名称','name'),btn('save','新增学院','btn primary'),(_,v,error)=>{
        if(names.includes(v.name)) return error('学院已存在。')
        ;(C.teachers.colleges||=[]).push(v.name)
        finish('学院已新增')
      })
    }
    function importWords(){
      sheet('导入词条',select('适用范围','scope',['全站内容','公开内容','评论与回复'])+area('自定义词条（每行一个）','words','',true)+'<div class="note">已存在的词条自动略过。新增词条默认停用。</div>',btn('save','确认导入','btn primary'),(_,v,error)=>{
        const words=[...new Set(v.words.split('\n').map(w=>w.trim()).filter(w=>w&&!spec.rows.some(r=>r[0]===w)))]
        if(!words.length) return error('没有可新增的词条。')
        spec.rows.unshift(...words.map(w=>[w,v.scope,'刚刚','已停用']))
        finish('已导入 '+words.length+' 个词条')
      })
    }
    render()
    if(target==='appeal'&&id==='appeals') detail(0)
  }
})()
