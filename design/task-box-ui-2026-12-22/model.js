'use strict'

const BoxDemo = (() => {
  const now = Date.parse('2026-12-22T18:00:00+08:00')
  const day = 86_400_000
  const assets = '../prototypes-v2/assets/'
  const pictures = '../task-box-2026-12-22/'
  const events = [
    {
      key: 'winter',
      name: '冬日校园漫游',
      tag: '#冬日漫游',
      category: '校园探索',
      description:
        '把一次普通的校园散步，变成一场小小的探险。给愿主留一个冬日观察任务，等到开盒时，再一起看看大家为这次漫游想到了哪些新点子。',
      starts: '2026-12-20T09:00:00+08:00',
      opens: '2026-12-25T18:00:00+08:00',
      kinds: ['观察', '散步', '随手拍'],
      enabled: true,
      started: true,
      version: 2,
      created: '2026-12-18T10:00:00+08:00',
      activated: '2026-12-19T14:30:00+08:00',
    },
    {
      key: 'autumn',
      name: '冬日校园漫游',
      tag: '#初冬散步',
      category: '校园探索',
      description: '记录初冬校园里的一处小变化。',
      starts: '2026-12-01T09:00:00+08:00',
      opens: '2026-12-08T18:00:00+08:00',
      kinds: ['观察', '散步'],
      enabled: false,
      started: true,
      version: 3,
      created: '2026-11-27T10:20:00+08:00',
      activated: '2026-11-28T12:30:00+08:00',
      deactivated: '2026-12-09T12:00:00+08:00',
    },
    {
      key: 'spring',
      name: '新年的第一张明信片',
      tag: '#新年寄语',
      category: '新年心愿',
      description: '给新的一年留下一句祝福。',
      starts: '2027-01-01T09:00:00+08:00',
      opens: '2027-01-08T18:00:00+08:00',
      kinds: ['手作', '文字'],
      enabled: false,
      started: false,
      version: 1,
      created: '2026-12-21T15:15:00+08:00',
    },
  ]
  const wishes = [
    {
      key: 'walk',
      event: 'winter',
      author: '小林',
      title: '给我的校园散步出个小任务',
      body: '周五想沿着湖边走一圈。你想让我留意哪处风景？',
    },
    {
      key: 'photo',
      event: 'winter',
      author: '阿岚',
      title: '征集一个冬天的拍照题目',
      body: '我想收集校园里的冬日颜色，等开盒后按题目去拍。',
    },
    {
      key: 'leaf',
      event: 'autumn',
      author: '小池',
      title: '替我找一片特别的叶子',
      body: '留意教学楼旁的那排树，挑一片最特别的叶子。',
    },
  ]
  const ordinary = {
    key: 'book',
    author: '阿岚',
    title: '想找一位周末读书搭子',
    body: '这周想读一本散文集，一起去图书馆坐坐吧。',
  }
  function escape(value) {
    return String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]
    )
  }
  const formatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  function time(value) {
    return formatter.format(new Date(value)).replaceAll('/', '-')
  }
  function phase(event, clock = now) {
    if (clock >= Date.parse(event.opens) && (event.started || event.enabled))
      return event.enabled ? 'open' : 'closed'
    if (!event.enabled) return event.started ? 'paused' : 'draft'
    return clock < Date.parse(event.starts) ? 'scheduled' : 'collecting'
  }
  const phases = {
    draft: '未启用',
    scheduled: '已预约',
    collecting: '收集中',
    paused: '已停收',
    open: '已开盒',
    closed: '已开盒',
  }
  function eventLabel(event) {
    return event.name + ' · ' + time(event.opens).slice(0, 10) + ' 开盒'
  }
  function icon(name) {
    return '<img class="icon" alt="" src="' + assets + 'icons/' + name + '.svg">'
  }
  return {
    now,
    day,
    assets,
    pictures,
    events,
    wishes,
    ordinary,
    escape,
    time,
    phase,
    phases,
    eventLabel,
    icon,
  }
})()
