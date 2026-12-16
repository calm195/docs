(() => {
  const {icon,toast}=UI,by=id=>document.getElementById(id)
  // 12 月 16 日的模拟快照，月图末点直接汇总 12 月的日值。
  const daily=[
    [42,58,49,72,80,62,59,68,84,73,92,106,89,61,68,88,79,86,112,99,81,71,89,96,82,99,118,105,87,96],
    [25,33,28,42,46,36,29,34,45,39,61,58,43,36,30,49,56,43,65,63,50,39,43,55,48,67,78,59,56,64],
    [22,28,23,29,46,37,34,45,38,32,39,58,45,32,28,41,35,49,53,41,33,31,40,44,35,48,60,57,39,47],
    [38,45,39,59,53,50,44,60,64,55,62,78,66,52,58,61,51,64,77,67,56,46,58,69,62,72,84,74,65,73],
    [7,12,10,13,18,11,8,14,9,16,12,17,13,11,7,15,18,12,20,11,12,8,13,19,12,17,19,12,10,16],
    [14,16,21,16,24,27,20,18,28,22,26,33,23,17,22,29,23,27,32,24,19,23,17,29,21,27,37,29,22,25]
  ]
  const monthly=[
    [820,532,973,1107,959,1272,864,1120,2047,1521,1937],
    [418,305,652,718,590,865,505,731,1364,994,1248],
    [523,424,575,672,530,696,411,618,1028,886,973],
    [904,657,986,1040,970,1245,935,1102,1652,1403,1800],
    [132,89,158,147,135,220,110,166,278,212,280],
    [288,126,352,408,327,511,268,415,591,439,548]
  ].map((values,i)=>values.concat(daily[i].slice(-16).reduce((sum,n)=>sum+n,0)))
  const series=['新增注册','首次认证','心愿','悄悄话','攻略','资料']
  const metrics=[
    [['总注册数','users',28642],['总认证数','shield',19783],['当日注册','userplus',96],['当日认证','check',64]],
    [['心愿数目','wish',12586],['悄悄话数目','chat',24719],['攻略数目','book',3628],['资料数目','folder',8916]]
  ]
  const wishes=[
    '想找个一起去图书馆备战期末的搭子','在毕业前，拍一张全班都在的合照','想去看一次海边的日出','希望今年能顺利通过英语六级','收集一百句给未来自己的话','一起去操场夜跑，坚持打卡一个月','找一位喜欢弹吉他的同学合奏','希望考研结束后能睡个好觉','一起为校园里的小猫搭个窝','周末组队去白云山看晚霞'
  ]
  const whispers=[
    '今天在湖边看到了今年最美的晚霞','食堂二楼新开的窗口也太好吃了吧','还有谁在图书馆和期末周作斗争','想把最近听到的一首歌分享给你们','谢谢捡到我校园卡的那位同学','原来大学四年真的会过得这么快','想知道大家都是怎么安排寒假的','校道两旁的异木棉又开了','下课铃响的时候，刚好赶上日落','今晚的月亮好圆，记得抬头看看'
  ]
  const heat=[[9862,8540,7962,7352,6973,6217,5334,4930,4162,3671],[12480,10927,9686,8342,7130,6823,6341,5772,4831,4022]]
  const pretty=n=>n.toLocaleString('en-US')
  const pad=n=>String(n).padStart(2,'0')
  const dates=Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,10,17+i)).toISOString().slice(0,10))
  const months=Array.from({length:12},(_,i)=>'2026-'+pad(i+1))
  const line=(coords)=>{
    let path='M'+coords[0]
    for(let i=1;i<coords.length;i++){
      const [x0,y0]=coords[i-1],[x1,y1]=coords[i],step=(x1-x0)*.36
      const slope=(a,b)=>a*b>0?Math.sign(a)*Math.min(Math.abs(a),Math.abs(b))*.36:0
      const prev=slope(y0-(coords[i-2]?.[1]??y0),y1-y0),next=slope(y1-y0,(coords[i+1]?.[1]??y1)-y1)
      path+=` C${x0+step} ${y0+prev} ${x1-step} ${y1-next} ${x1} ${y1}`
    }
    return path
  }
  const swatch=i=>`<i class="series-dot c${i}"></i>`
  function panel(i,zero){
    const cards=metrics[i].map(([name,ic,n],j)=>`<div class="kpi"><dt><span class="kpi-icon c${j}">${icon(ic,16)}</span>${name}</dt><dd>${pretty(zero&&!i&&j>1?0:n)}</dd></div>`).join('')
    return `<section class="panel viz-card"><dl class="kpis">${cards}</dl>
      <div class="graph-head"><h2 id="title-${i}">${i?'内容新增趋势':'用户增长趋势'}</h2>
      <div class="legend">${series.slice(i?2:0,i?6:2).map((s,j)=>`<span>${swatch(j)}${s}</span>`).join('')}</div></div>
      <div class="plot" id="plot-${i}" role="slider" tabindex="0" aria-labelledby="title-${i}" aria-valuemin="1" aria-description="左右方向键逐期读数，Home 和 End 到达首尾，Esc 收起"></div></section>`
  }
  function ranking(i,failed){
    const body=failed?`<div class="empty-box">暂时无法读取榜单 <button class="link" data-reload="${i}">重新加载</button></div>`:
      `<table aria-label="${i?'悄悄话':'心愿'}热点"><thead><tr><th>排名</th><th>${i?'悄悄话内容':'心愿内容'}</th>${i?'':'<th>支持数</th>'}<th>热度</th></tr></thead>
        <tbody>${(i?whispers:wishes).map((name,j)=>`<tr><td><span class="ordinal n${j+1}">${j+1}</span></td><td><span title="${name}">${name}</span></td>${i?'':`<td>${pretty([1256,1067,971,887,813,761,692,576,520,407][j])}</td>`}<td>${pretty(heat[i][j])}</td></tr>`).join('')}</tbody></table>`
    return `<div class="rank-head"><h2>${icon('fire',21)}${i?'悄悄话':'心愿'}热点 <b>TOP 10</b></h2><span>近 7 天</span></div>${body}`
  }
  window.dashboardPage=(scene='normal')=>{
    let period='month', stamp=15*3600+30*60, alive=true, pending=0,loaded=false, waiting=false
    let selected=[],pins=[],error='',failure=scene,failedRank=scene==='wish'?0:scene==='chat'?1:-1
    const zero=scene==='zero'
    const time=()=>[Math.floor(stamp/3600),Math.floor(stamp/60)%60,stamp%60].map(pad).join(':')
    const page=by('page')
    page.innerHTML=`<div class="pagehead overview"><div class="actions"><h1>数据总览</h1><span class="stamp" id="stamp" role="status"></span><button id="refresh" class="round" title="刷新数据" aria-label="刷新数据">${icon('refresh',16)}</button></div>
      <div class="date-switch"><span id="rangeLabel"></span><div class="seg" role="group" aria-label="趋势周期"><button data-period="month">最近一月</button><button data-period="year">最近一年</button></div></div></div>
      <div id="graphs" class="board"><div class="panel dash-placeholder">正在读取统计…</div></div>
      <div class="board rankings">${[0,1].map(i=>`<section class="panel rank" id="rank-${i}">${ranking(i,failedRank===i)}</section>`).join('')}</div>`
    page.querySelectorAll('[data-reload]').forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.reload);by('rank-'+i).innerHTML=ranking(i,false);failedRank=-1;toast('榜单已更新')})
    function top(){
      const buttons=page.querySelectorAll('[data-period]')
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(period===b.dataset.period)))
      by('rangeLabel').innerHTML=icon('calendar',16)+(period==='month'?'2026.11.17 – 2026.12.16':'2026.01 – 2026.12')
      by('stamp').classList.toggle('error',!!error)
      by('stamp').textContent=error?(loaded?(error.startsWith('切换')?'切换失败 · ':'更新失败 · 上次成功 ')+time():'读取失败'):loaded?(time()+' 更新'):'读取中'
      by('refresh').title=error?(error.startsWith('切换')?'重试切换周期':'重试'):'刷新数据'
      by('refresh').setAttribute('aria-label',by('refresh').title)
    }
    function plot(i){
      const box=by('plot-'+i)
      const w=Math.round(box.clientWidth),h=box.clientHeight
      if(w<100||!h)return
      const year=period==='year',ts=year?months:dates,n=ts.length,rows=(year?monthly:daily).slice(i?2:0,i?6:2)
      const values=zero?rows.map(row=>row.map(()=>0)):rows
      const max=zero?4:year?(i?2000:2400):(i?100:120)
      const left=year?42:32,right=w-13,bottom=h-28,high=12
      const x=k=>left+k*(right-left)/(n-1),y=v=>bottom-(bottom-high)*v/max
      const markers=w<360?3:w<455?4:6
      let svg=`<svg width="100%" height="100%" aria-hidden="true" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">`
      for(let k=0;k<=4;k++){
        const v=max*k/4
        svg+=`<text x="${left-10}" y="${y(v)+4}" text-anchor="end">${pretty(v)}</text><path d="M${left} ${y(v)}H${right}" stroke="var(--line)" stroke-dasharray="${k?'4 4':'none'}"/>`
      }
      for(let j=0;j<markers;j++){
        const k=Math.round(j*(n-1)/(markers-1))
        const label=year?Number(ts[k].slice(5))+'月':ts[k].slice(5).replace('-','/')
        svg+=`<text x="${j===markers-1?w-2:x(k)}" y="${h-3}" text-anchor="${j===markers-1?'end':'middle'}">${label}</text>`
      }
      values.forEach((r,j)=>{
        const c=`var(--c${j})`,p=line(r.map((v,k)=>[x(k),y(v)])),key='fill-'+i+'-'+j
        svg+=`<linearGradient id="${key}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c}" stop-opacity="${i?.085:.17}"/><stop offset="1" stop-color="${c}" stop-opacity=".006"/></linearGradient>
          <path fill="url(#${key})" d="${p} L${right} ${bottom} H${left} Z"/>
          <path stroke="${c}" stroke-width="2.5" fill="none" d="${p}"/><circle cx="${right}" cy="${y(r[n-1])}" r="4" stroke="var(--paper)" stroke-width="1.6" fill="${c}"/>`
      })
      box.innerHTML=svg+'<g class="crosshair"></g></svg><div class="plot-tip" hidden></div>'
      box.setAttribute('aria-valuemax',n)
      const pointer=box.querySelector('.crosshair'),tip=box.querySelector('.plot-tip')
      function show(k,visible=true){
        k=Math.max(0,Math.min(n-1,k))
        selected[i]=visible?k:null
        const when=ts[k].replace('-',' 年 ').replace('-',' 月 ')+(year?' 月':' 日')
        const label=j=>series[j+(i?2:0)]
        const unit=j=>i?['条','条','篇','份'][j]:'人'
        const data=j=>pretty(values[j][k])+' '+unit(j)
        const at=k===n-1?'截至 '+time():''
        box.setAttribute('aria-valuenow',k+1)
        box.setAttribute('aria-valuetext',[when,at,...values.map((r,j)=>label(j)+' '+data(j))].join(' '))
        tip.hidden=!visible
        if(!visible){pointer.replaceChildren();return}
        pointer.innerHTML=`<path d="M${x(k)} ${high}V${bottom}" stroke="var(--quiet)" stroke-dasharray="3 3"/>`+values.map((r,j)=>`<circle cx="${x(k)}" cy="${y(r[k])}" r="4.6" fill="var(--paper)" stroke="var(--c${j})" stroke-width="2.5"/>`).join('')
        tip.innerHTML=`<b>${when}</b>${at?`<small>${at}</small>`:''}${values.map((r,j)=>`<span>${swatch(j)}${label(j)}<strong>${data(j)}</strong></span>`).join('')}`
        const top=box.getBoundingClientRect().top
        tip.style.top=w<375&&top>tip.offsetHeight+80&&x(k)>w-tip.offsetWidth-15&&x(k)<tip.offsetWidth+12?(-tip.offsetHeight-4)+'px':'2px'
        tip.style.left=Math.min(w-tip.offsetWidth,Math.max(0,x(k)+tip.offsetWidth+16<w?x(k)+14:x(k)-tip.offsetWidth-14))+'px'
      }
      const index=e=>Math.round((e.clientX-box.getBoundingClientRect().left-left)/(right-left)*(n-1))
      const hide=()=>{pins[i]=false;show(n-1,false)}
      box.onpointermove=e=>{if(e.pointerType!=='touch')show(index(e))}
      box.onpointerleave=e=>{if(e.pointerType!=='touch')hide()}
      box.onclick=e=>{const k=Math.min(n-1,Math.max(0,index(e)));if(pins[i]&&selected[i]===k)hide();else{show(k);pins[i]=true}}
      box.onblur=hide
      box.onfocus=()=>show(selected[i]??n-1)
      box.onkeydown=e=>{
        const k=selected[i]??n-1
        const keys={ArrowLeft:k-1,ArrowRight:k+1,ArrowUp:k+1,ArrowDown:k-1,Home:0,End:n-1,Escape:null}
        if(e.key in keys){e.preventDefault();if(e.key==='Escape')hide();else show(keys[e.key])}
      }
      show(selected[i]??n-1,selected[i]!=null)
    }
    const observer=new ResizeObserver(entries=>entries.forEach(e=>{if(alive&&loaded)plot(Number(e.target.id.slice(-1)))}))
    function refresh(target=period,mode='auto'){
      if(mode==='auto'&&(!loaded||waiting||document.hidden))return
      const seq=++pending
      waiting=true
      if(mode!=='auto')by('refresh').classList.add('spinning')
      setTimeout(()=>{
        if(!alive||seq!==pending)return
        waiting=false
        by('refresh').classList.remove('spinning')
        if(mode!=='init'&&mode!=='period'&&failedRank>=0){
          by('rank-'+failedRank).innerHTML=ranking(failedRank,false)
          failedRank=-1
        }
        if(failure==='fail'||(failure==='switch'&&target!==period)||(failure==='refresh'&&loaded)){
          error=target!==period?'切换失败，仍显示原周期。':'统计读取失败，请重试。'
          failure=''
          if(!loaded){
            by('graphs').innerHTML='<div class="panel dash-placeholder">未能读取统计 <button id="retry" class="link">重新加载</button></div>'
            by('retry').onclick=()=>refresh(period,'retry')
          }
          if(mode!=='auto')toast(error,'error')
          by('refresh').onclick=()=>refresh(target,'retry')
          top();return
        }
        const keepRetry=mode==='auto'&&error.startsWith('切换失败')
        if(!keepRetry)error=''
        const changed=target!==period
        if(changed){selected=[];pins=[]}
        period=target
        if(loaded)stamp=Math.min(86399,stamp+(mode==='auto'?30:1))
        if(!loaded){
          by('graphs').innerHTML=panel(0,zero)+panel(1,zero)
          loaded=true
          for(const i of [0,1])observer.observe(by('plot-'+i))
        }
        for(const i of [0,1])if(changed||selected[i]!=null)plot(i)
        top()
        if(!keepRetry)by('refresh').onclick=()=>refresh(period,'manual')
        if(mode==='manual'||mode==='retry')toast('统计已更新')
      },mode==='init'?120:mode==='auto'?950:380)
    }
    top()
    refresh(period,'init')
    by('refresh').onclick=()=>refresh(period,'manual')
    page.querySelectorAll('[data-period]').forEach(b=>b.onclick=()=>refresh(b.dataset.period,'period'))
    const hideTips=e=>{
      if(!e.target.closest?.('.plot'))for(const i of [0,1])if(selected[i]!=null)by('plot-'+i)?.onblur?.()
    }
    document.addEventListener('pointerdown',hideTips)
    const resume=()=>refresh()
    const timer=setInterval(resume,30000)
    window.addEventListener('focus',resume)
    window.pageDispose=()=>{alive=false;observer.disconnect();document.removeEventListener('pointerdown',hideTips);clearInterval(timer);window.removeEventListener('focus',resume)}
  }
})()
