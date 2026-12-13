"use strict";
const artwork = "../prototypes-v2/assets/illustrations/";
const icons = "../prototypes-v2/assets/icons/";
const names = { wish: "心愿", whisper: "悄悄话" };
const wishTabs = ["心愿广场", "还愿墙", "我的心愿"];
const wishSupplements = {
  w1: [
    { id: "book-location", body: "书架在湖边长椅旁，沿石板路走就能看到。" },
    { id: "book-labels", body: "我把登记卡和笔放在了书架第二层，换书时可以留一句话。" },
  ],
  w2: [{ id: "reading-place", body: "集合地点在图书馆二楼的植物图鉴书架旁。" }],
};
const starters = [
  [
    "w1",
    "wish",
    "物品",
    "给湖边的交换书架添一本书",
    "我带来一本散文集，希望一起把书架整理好。",
    "木棉同学",
  ],
  [
    "w2",
    "wish",
    "组队",
    "一起读完一本植物图鉴",
    "图书馆窗边的位置，适合对着照片慢慢认。",
    "阿禾",
  ],
  [
    "w3",
    "wish",
    "组队",
    "找一位晨跑搭子",
    "想从操场东门开始，每周出发两次。",
    "白帆",
  ],
  [
    "w4",
    "wish",
    "组队",
    "期末互助自习",
    "我们可以交换整理好的复习提纲。",
    "南枝",
  ],
  [
    "w5",
    "wish",
    "物品",
    "给毕业照借一台相机",
    "周六下午计划去湖边拍几张照片。",
    "柚子",
  ],
  [
    "p1",
    "whisper",
    "",
    "一场雨后，操场有青草香",
    "今天绕操场多走了一圈，忽然觉得脚步也可以慢一点。",
    "小鲤鱼a3K7p2",
  ],
  [
    "p2",
    "whisper",
    "",
    "晚自习的最后一盏灯",
    "把作业交出去的那一瞬间，终于松了一口气。",
    "小鲤鱼V4n2Q8",
  ],
  [
    "p3",
    "whisper",
    "",
    "有人也会收集车票吗",
    "抽屉里有一小叠票根，记下了许多次出发。",
    "林间",
  ],
  [
    "p4",
    "whisper",
    "",
    "想谢谢那位借伞的同学",
    "你留的小纸条，我还好好收着。",
    "小鲤鱼a3K7p2",
  ],
  [
    "p5",
    "whisper",
    "",
    "窗台上的薄荷发芽了",
    "第一片叶子很小，颜色却很亮。",
    "五山同学",
  ],
];
function newState() {
  const posts = Object.fromEntries(
    starters.map(([id, kind, cat, title, body, author]) => [
      id,
      {
        id,
        kind,
        cat,
        title,
        body,
        author,
        hidden: false,
        held: false,
        liked: false,
        own: ["w1", "p1"].includes(id),
        comments: [],
        draft: null,
        log: [],
      },
    ]),
  );
  return {
    posts,
    kind: "wish",
    wishTab: "心愿广场",
    category: "全部",
    resourceCategory: "全部分类",
    resourceQuery: "",
    resourceTab: "资料广场",
    query: "",
    page: 0,
    shown: [],
    seen: [],
    fail: false,
    detail: null,
    back: "plaza",
    target: "w1",
    owner: "w1",
    ref: "w1",
    alias: "anonymous",
    custom: "木棉同学",
    customPending: "",
    newAccount: false,
    role: "审核员",
    adminFilter: "全部",
    exported: false,
    composer: null,
    pending: { w1: "book-labels" },
    focus: null,
    expanded: false,
    nextComment: 1,
  };
}
let state = newState();
const storageKey = "liyuanci.community.prototype.20261210.v1";
let lastRead;
function businessSnapshot() {
  return JSON.stringify({
    posts: state.posts,
    custom: state.custom,
    customPending: state.customPending,
    nextComment: state.nextComment,
  });
}
let lastBusiness = businessSnapshot();
function hydrateData(data) {
  const fresh = newState();
  for (const post of Object.values(fresh.posts)) {
    const saved = data?.posts?.[post.id];
    if (!saved) continue;
    for (const k of ["title", "body"])
      if (typeof saved[k] === "string") post[k] = saved[k];
    for (const k of ["hidden", "held", "liked"]) post[k] = saved[k] === true;
    if (
      typeof saved.draft?.title === "string" &&
      typeof saved.draft?.body === "string"
    )
      post.draft = { title: saved.draft.title, body: saved.draft.body };
    if (Array.isArray(saved.log))
      post.log = saved.log.filter((entry) => typeof entry === "string");
    if (Array.isArray(saved.comments))
      post.comments = saved.comments
        .filter(
          (c) =>
            c &&
            Number.isSafeInteger(c.id) &&
            c.id > 0 &&
            typeof c.body === "string" &&
            typeof c.author === "string" &&
            ["pending", "approved", "rejected"].includes(c.status),
        )
        .map((c) => ({
          id: c.id,
          reply: c.reply === true,
          status: c.status,
          body: c.body,
          author: c.author,
        }));
  }
  state.posts = fresh.posts;
  state.custom = typeof data?.custom === "string" ? data.custom : fresh.custom;
  state.customPending =
    typeof data?.customPending === "string" ? data.customPending : "";
  state.nextComment = Math.max(
    1,
    ...Object.values(state.posts).flatMap((p) =>
      p.comments.map((c) => c.id + 1),
    ),
  );
  for (const post of Object.values(state.posts))
    if (!allowed(post)) losePublicAccess(post);
}
function readBusiness() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === lastRead) return false;
    hydrateData(raw ? JSON.parse(raw) : null);
    lastRead = raw;
    lastBusiness = businessSnapshot();
    return true;
  } catch {
    return false;
  }
}
function saveBusiness() {
  const raw = businessSnapshot();
  if (raw === lastBusiness) return;
  lastBusiness = raw;
  try {
    localStorage.setItem(storageKey, raw);
    lastRead = raw;
  } catch {
    notice("本页样例已更新。浏览器存储不可用，跨页后可能丢失本次操作。");
  }
}
const screen = document.querySelector("#screen");
const scenarios = {
  plaza: "在两个广场换批。进入详情发回复，在运营端通过后回到详情刷新。",
  identity: "切换两种署名，核对预览。模拟重登或注销重新注册，比较编码。",
  mine: "运营隐藏后从这里查看原文、改稿。审核通过后再核对公共入口。",
  reference: "先从运营端隐藏样例，再查看收藏、关联故事和旧分享。",
  resources: "切换学习平台和资料广场，按资料分类与搜索词核对筛选效果。",
  moderation: "选中一条内容并隐藏。切换作者与读者视角后，再恢复公开。",
};
function view() {
  const item = location.hash.slice(1);
  return Object.hasOwn(scenarios, item) ? item : "plaza";
}
function safe(x) {
  return String(x ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function btn(label, action, style = "c-btn", attrs = "") {
  return `<button class="${style}" data-action="${action}" ${attrs}>${safe(label)}</button>`;
}
function tab(label, action, value, chosen) {
  return btn(
    label,
    action,
    "",
    `data-value="${safe(value)}" aria-pressed="${value === chosen}"`,
  );
}
function notice(msg) {
  document.querySelector("#status").textContent = msg;
}
function allowed(p) {
  return !p.hidden && !p.held;
}
function catalog(kind = state.kind) {
  return Object.values(state.posts).filter((p) => p.kind === kind);
}

function readable() {
  return catalog().filter(
    (p) =>
      allowed(p) &&
      (state.category === "全部" || p.cat === state.category) &&
      (!state.query || `${p.title} ${p.body}`.includes(state.query)),
  );
}
function restart() {
  state.seen = [];
  state.shown = [];
  state.page = 0;
  takeBatch();
}
function takeBatch() {
  const more = readable()
    .filter((p) => !state.seen.includes(p.id))
    .slice(0, 2);
  if (!more.length) return false;
  state.shown = more.map((p) => p.id);
  state.seen.push(...state.shown);
  state.page++;
  return true;
}
function go(name) {
  if (location.hash === `#${name}`) {
    render();
    return;
  }
  location.hash = name;
}
function viewDetail(id, back) {
  state.detail = id;
  state.back = back;
  state.composer = null;
  state.focus = null;
  state.expanded = false;
  render();
}
function tag(text) {
  return `<span class="c-tag">${safe(text)}</span>`;
}
function like(p) {
  const active = p.liked ? "thumb-up-active.svg" : "thumb-up.svg";
  return `<button class="c-like" data-action="like" data-id="${p.id}" aria-label="${p.liked ? "取消点赞" : "点赞"}" aria-pressed="${p.liked}"><img alt="" src="${icons}${active}">${p.liked ? 9 : 8}</button>`;
}
function publicCard(p) {
  return `<article class="c-card"><div class="c-between"><span class="c-meta">${safe(p.author)}</span>${tag(p.cat || "悄悄话")}</div><h3>${btn(p.title, "open", "", `data-id="${p.id}"`)}</h3><p class="c-sub">${safe(p.body)}</p><div class="c-between">${p.kind === "wish" ? like(p) : '<span class="c-meta">公开悄悄话</span>'}${btn("查看详情", "open", "c-link", `data-id="${p.id}"`)}</div></article>`;
}
function storyCard(p, label) {
  const reference = p.held
    ? '<p class="c-meta">关联内容暂时不可见</p>'
    : btn("原心愿 · " + p.title, "open", "c-link", `data-id="${p.id}"`);
  return `<article class="c-card"><p class="c-meta">${safe(label)}</p><h3>一本书找到了新主人</h3><p>午后，书架上已经有了好几本新的交换书。</p>${reference}</article>`;
}
function myWishList() {
  const p = state.posts.w1;
  if (state.newAccount) return '<div class="c-empty">还没有发布心愿</div>';
  if (p.held) return '<div class="c-empty">该心愿受治理限制，当前不可编辑。</div>';
  return `<article class="c-card">${tag(p.hidden ? "运营隐藏" : "公开可见")}<h3>${safe(p.title)}</h3><p class="c-sub">${safe(p.body)}</p>${btn("管理心愿", "my-wish", "c-link")}</article>`;
}
function plaza() {
  let tabs = "";
  if (state.kind === "wish") {
    tabs = `<div class="c-tabs c-wish-tabs" role="group" aria-label="心愿分栏">${wishTabs.map((name) => tab(name, "wish-tab", name, state.wishTab)).join("")}</div>`;
    if (state.wishTab === "还愿墙")
      return tabs + '<h2 class="c-title">还愿墙</h2>' + storyCard(state.posts.w1, "还愿故事") + btn("查看已有引用与旧链接", "wall", "c-link");
    if (state.wishTab === "我的心愿")
      return tabs + '<h2 class="c-title">我的心愿与进展</h2>' + myWishList();
  }
  const visible = state.shown.map((id) => state.posts[id]).filter(allowed),
    hasNext = readable().some((p) => !state.seen.includes(p.id));
  return `${tabs}<div class="c-hero"><div><p class="c-meta">鲤愿池社区</p><h2 class="c-title">${names[state.kind]}广场</h2></div><img src="${artwork}${state.kind === "wish" ? "entry-wish" : "entry-whisper"}.png" alt=""></div>
<form class="c-search" data-form="search"><input name="query" value="${safe(state.query)}" aria-label="搜索${names[state.kind]}" placeholder="搜索${names[state.kind]}" maxlength="80"><button class="c-btn">搜索</button></form>
${state.kind === "wish" ? `<div class="c-chips">${["全部", "求助", "组队", "物品", "脱单", "技能交换", "其他"].map((c) => tab(c, "category", c, state.category)).join("")}</div>` : ""}<div class="c-listhead"><h3>${state.query ? "搜索结果" : "广场动态"}</h3>${hasNext ? btn("换一批 ↻", "next", "c-link") : state.seen.length ? btn("已看完 · 重新开始", "restart", "c-link") : ""}</div>
${visible.map(publicCard).join("") || '<div class="c-empty">当前条件下没有可展示的内容</div>'}${hasNext ? `<div class="c-note">${btn(state.fail ? "已模拟断网 · 取消" : "模拟下次换批失败", "fail", "c-link")}</div>` : ""}`;
}
const rootName = "小鲤鱼V4n2Q8";
function openEditor(p, root) {
  if (!state.composer) return "";
  return `<form data-form="comment" class="c-card"><label class="c-field">${state.composer === "reply" ? "回复 " + root : "写评论"}<textarea name="body" required maxlength="500" placeholder="写下想说的话"></textarea></label><div class="c-actions"><button class="c-solid">提交审核</button>${btn("取消", "cancel-editor", "c-btn", 'type="button"')}</div></form>`;
}
function comments(p) {
  const root = p.kind === "whisper" ? rootName : "阿禾";
  const visible = p.comments.filter((c) => c.status === "approved");
  const rootText = `<p class="c-meta">${root}</p><p>喜欢这种让人慢下来的小事。</p>`;
  return `<div class="c-listhead"><h3>评论</h3>${btn("刷新当前详情", "refresh", "c-link")}</div><div class="c-actions">${btn("写评论", "comment", "c-btn")}${btn("回复 " + root, "reply", "c-btn")}</div>${openEditor(p, root)}
${Number.isInteger(state.pending[p.id]) ? '<p class="c-notice">已受理，可刷新查看审核进度</p>' : ""}<div class="c-card"><p class="c-meta">木棉</p><p>下次也想试试。</p></div>${btn(state.expanded ? "收起其他楼层" : "展开其他楼层", "expand", "c-link")}${
    state.expanded
      ? `<div class="c-card">${rootText}<div class="c-thread">${
          visible
            .filter((c) => c.reply)
            .map((c) => commentHtml(c, root))
            .join("") || '<span class="c-meta">暂无公开回复</span>'
        }</div></div>${visible
          .filter((c) => !c.reply)
          .map((c) => commentHtml(c, root))
          .join("")}`
      : ""
  }`;
}
function commentHtml(c, root) {
  return `<div id="reply-${c.id}" tabindex="-1" class="c-card ${state.focus === c.id ? "c-focus" : ""}"><b class="c-meta">${safe(c.author)}</b><p class="c-words">${c.reply ? "回复 " + root + "：" : ""}${safe(c.body)}</p></div>`;
}
function ownWish(p) {
  return p?.kind === "wish" && p.own && !state.newAccount;
}
function supplements(p) {
  const items = wishSupplements[p.id];
  if (!items) return "";
  const mine = ownWish(p);
  const pendingId = state.pending[p.id];
  const canLocate = mine && items.some((item) => item.id === pendingId);
  const entries = items.map((item) => {
    const focused = mine && state.focus === item.id;
    return `<article id="reply-${item.id}" tabindex="-1" class="c-supplement${focused ? " c-focus" : ""}"><div class="c-between"><span class="c-meta">${safe(p.author)}</span>${focused ? tag("刚发表") : ""}</div><p class="c-words">${safe(item.body)}</p></article>`;
  });
  return `<section class="c-supplements" aria-label="作者补充"><div class="c-listhead"><h3>作者补充</h3>${canLocate ? btn("定位刚发表的补充", "refresh", "c-link") : ""}</div>${entries.join("")}</section>`;
}
function detail(p) {
  return `${btn("‹ 返回", "back", "c-link")}${allowed(p) ? `<article class="c-card"><p class="c-meta">${names[p.kind]} · ${safe(p.author)}</p><h2 class="c-title">${safe(p.title)}</h2><p class="c-words">${safe(p.body)}</p>${p.kind === "wish" ? like(p) : ""}</article>${supplements(p)}${comments(p)}` : '<div class="c-empty"><h2 class="c-title">内容暂时不可见</h2></div>'}`;
}
function identity() {
  let code = state.newAccount ? "小鲤鱼b6Y2v9" : "小鲤鱼a3K7p2";
  return `<h2 class="c-title">我的署名</h2><p class="c-sub">${state.newAccount ? "新注册账号 · 独立样例" : "当前账号 · 悄悄话"}</p><div class="c-card"><h3>选择署名</h3><div class="c-chips">${tab("完全匿名", "alias", "anonymous", state.alias)}${tab("自定义昵称", "alias", "named", state.alias)}</div><p class="c-sub">同一匿名昵称可在不同帖子中被认出。</p><h3>预览</h3><div class="c-preview">${safe(state.alias === "anonymous" ? code : state.newAccount ? "新同学" : state.custom)}</div></div>${!state.newAccount ? `<form data-form="nickname" class="c-card"><h3>自定义昵称</h3><label class="c-field">昵称<input name="name" value="${safe(state.customPending || state.custom)}" minlength="2" maxlength="20" required></label><div class="c-actions"><button class="c-btn">提交昵称审核</button>${state.customPending ? btn("模拟昵称审核通过", "approve-nickname", "c-link", 'type="button"') : ""}</div>${state.customPending ? '<p class="c-sub">新昵称等待审核，当前署名仍可使用。</p>' : ""}</form>` : ""}<div class="c-note"><p class="c-meta">账号生命周期演示</p><div class="c-actions">${btn("模拟退出后重登", "relogin")}${btn(state.newAccount ? "返回原账号样例" : "模拟注销后重新注册", "reregister", "c-link")}</div></div>`;
}
function mine() {
  const p = state.posts[state.owner];
  if (p.held)
    return `<h2 class="c-title">我的内容</h2><div class="c-tabs">${tab("我的心愿", "owner", "w1", state.owner)}${tab("我的悄悄话", "owner", "p1", state.owner)}</div><div class="c-empty">该样例另受治理限制，当前不可编辑。</div>`;
  return `<h2 class="c-title">我的内容</h2><div class="c-tabs">${tab("我的心愿", "owner", "w1", state.owner)}${tab("我的悄悄话", "owner", "p1", state.owner)}</div><div class="c-card">${tag(p.held ? "治理限制" : p.hidden ? "运营隐藏" : "公开可见")}<h3>${safe(p.title)}</h3><p class="c-words">${safe(p.body)}</p></div><form data-form="edit" class="c-card"><h3>修改${names[p.kind]}</h3><label class="c-field">标题<input name="title" value="${safe(p.draft?.title ?? p.title)}" required maxlength="80"></label><label class="c-field">正文<textarea name="body" required maxlength="500">${safe(p.draft?.body ?? p.body)}</textarea></label><button class="c-solid" ${p.draft ? "disabled" : ""}>${p.draft ? "修改待审核" : "提交修改审核"}</button></form>${p.hidden ? '<p class="c-notice">运营隐藏期间仍可在这里查看和编辑。</p>' : ""}`;
}
function reference() {
  const p = state.posts[state.ref];
  return `<h2 class="c-title">已有引用与旧链接</h2><div class="c-tabs">${tab("心愿", "ref", "w1", state.ref)}${tab("悄悄话", "ref", "p1", state.ref)}</div>${p.kind === "wish" ? `${storyCard(p, "还愿墙 · 我的故事")}<article class="c-card"><h3>我已有的收藏</h3>${p.held ? "关联内容暂时不可见" : btn(p.title, "open", "c-link", `data-id="${p.id}"`)}${allowed(p) ? `<p class="c-sub">${safe(p.body)}</p>` : ""}</article>` : ""}<article class="c-card"><h3>曾收到的分享</h3><p class="c-sub">点击旧链接，读取目标当前的公共状态。</p>${btn("打开旧分享链接", "open", "c-btn", `data-id="${p.id}"`)}</article>`;
}
function management() {
  const rows = Object.values(state.posts).filter(
    (i) =>
      state.adminFilter === "全部" ||
      (state.adminFilter === "运营隐藏" && i.hidden),
  );
  const p = rows.find((item) => item.id === state.target) || rows[0];
  if (state.target !== (p?.id ?? null)) {
    state.target = p?.id ?? null;
    state.exported = false;
  }
  const pending = Object.values(state.posts).flatMap((i) =>
    i.comments
      .filter((c) => c.status === "pending")
      .map((c) => ({ post: i, c })),
  );
  const detailPanel = p
    ? `<section class="c-card"><p class="c-meta">内容详情 · ${names[p.kind]}</p><h3>${safe(p.title)}</h3><p class="c-words">${p.held ? "素材受治理限制" : safe(p.body)}</p><p>${tag(p.hidden ? "运营隐藏" : "运营可见")} ${p.held ? tag("治理限制") : ""}</p><form data-form="visibility"><label class="c-field">操作原因<input name="reason" required maxlength="120" placeholder="填写本次操作原因"></label><button class="${p.hidden ? "c-solid" : "c-warn"}">${p.hidden ? "恢复运营可见" : "隐藏此" + names[p.kind]}</button></form><div class="c-note">${btn(p.held ? "解除模拟治理限制" : "模拟治理限制", "hold", "c-link")}</div>${p.draft && !p.held ? `<div class="c-note"><h3>作者修改待审</h3><p class="c-words">${safe(p.draft.title)}<br>${safe(p.draft.body)}</p>${btn("通过本次修改", "approve-edit")}</div>` : ""}${p.id === "w1" && state.role === "超级管理员" ? `<div class="c-note">${btn("预览公众号草稿素材", "export", "c-btn", p.held ? "disabled" : "")}${state.exported && !p.held ? `<pre>${safe(p.title)}\n${safe(p.body)}\n\n还愿故事 · 一本书找到了新主人\n午后，书架上已经有了好几本新的交换书。</pre>` : ""}</div>` : ""}${p.log.length ? `<div class="c-note"><h3>操作记录</h3>${p.log.map((x) => `<p class="c-meta">${safe(x)}</p>`).join("")}</div>` : ""}</section>`
    : '<section class="c-card"><h3>内容详情</h3><p class="c-empty">当前筛选下没有可查看的记录</p></section>';
  return `<h2 class="c-title">内容管理</h2><p class="c-sub">心愿与悄悄话的可见性、素材和审核操作</p><div class="c-actions"><span class="c-meta">演示岗位</span><div class="c-chips">${["审核员", "超级管理员"].map((x) => tab(x, "role", x, state.role)).join("")}</div></div><div class="c-grid"><section class="c-card"><h3>记录</h3><div class="c-chips">${["全部", "运营隐藏"].map((x) => tab(x, "filter", x, state.adminFilter)).join("")}</div><div class="c-opslist">${rows.map((i) => `<button class="c-opsitem" data-action="target" data-id="${i.id}" aria-pressed="${i.id === p.id}"><span>${names[i.kind]}<br><b>${safe(i.title)}</b></span>${tag(i.hidden ? "运营隐藏" : i.held ? "治理限制" : "公开")}</button>`).join("") || '<p class="c-sub">没有符合条件的记录</p>'}</div></section>${detailPanel}</div><section class="c-card"><h3>评论审核</h3>${pending.map(({ post, c }) => `<div class="c-note"><p class="c-meta">${safe(post.title)} · ${c.reply ? "楼内回复" : "根评论"}</p><p class="c-words">${safe(c.body)}</p><div class="c-actions">${btn("通过评论", "approve-comment", "c-btn", `data-id="${post.id}" data-value="${c.id}"`)}${btn("驳回", "reject-comment", "c-link", `data-id="${post.id}" data-value="${c.id}"`)}</div></div>`).join("") || '<p class="c-sub">没有待审评论。可在广场详情提交一条回复。</p>'}</section>`;
}
const materials = [
  {
    category: "考研资料",
    title: "数学复习笔记",
    summary: "按章节梳理常用公式与例题。",
  },
  {
    category: "四六级",
    title: "六级听力练习清单",
    summary: "四周练习安排和听力复盘方法。",
  },
  {
    category: "四六级",
    title: "四级写作复习笔记",
    summary: "整理常见写作主题和连接词。",
  },
];
function resources() {
  const tabs =
    '<div class="c-tabs">' +
    ["学习平台", "资料广场"]
      .map((x) => tab(x, "resource-tab", x, state.resourceTab))
      .join("") +
    "</div>";
  if (state.resourceTab === "学习平台")
    return (
      tabs +
      '<h2 class="c-title">学习平台</h2><div class="c-card"><h3>课程与教师</h3><p>查课程、看开课老师，按学习目标找资料。</p></div>'
    );
  const results = materials.filter(
    (m) =>
      (state.resourceCategory === "全部分类" ||
        state.resourceCategory === m.category) &&
      (m.title + " " + m.summary).includes(state.resourceQuery),
  );
  return (
    tabs +
    `<h2 class="c-title">资料广场</h2><form class="c-search" data-form="resource-search"><input name="query" aria-label="搜索资料标题或简介" placeholder="搜索资料标题或简介" value="${safe(state.resourceQuery)}"><button class="c-btn">搜索</button></form><div class="c-chips">${["全部分类", "考研资料", "四六级"].map((x) => tab(x, "resource-category", x, state.resourceCategory)).join("")}</div><div class="c-listhead"><h3>资料列表</h3><span class="c-meta">${results.length} 份资料</span></div>${results.map((m) => `<article class="c-card">${tag(m.category)}<h3>${m.title}</h3><p class="c-sub">${m.summary}</p></article>`).join("") || '<div class="c-empty">没有符合条件的资料</div>'}`
  );
}
function shortcuts() {
  const key = location.hash.slice(1);
  if (key.startsWith("post/")) {
    const id = key.slice(5),
      post = state.posts[id];
    if (Object.hasOwn(state.posts, id)) {
      state.detail = id;
      state.back = "plaza";
      state.kind = post.kind;
    } else {
      state.detail = null;
    }
    return;
  }
  if (key === "wishes" || key === "whispers") {
    state.kind = key === "wishes" ? "wish" : "whisper";
    state.wishTab = "心愿广场";
    state.category = "全部";
    state.query = "";
    state.detail = null;
    restart();
  }
}
function homeKind() {
  return { "#home-wish": "wish", "#home-whisper": "whisper" }[location.hash];
}
function preview(kind) {
  const post = catalog(kind).find(allowed);
  const label = names[kind];
  if (!post) return `<p class="c-preview-empty">暂无公开${label}</p>`;
  return `<a class="c-preview-item" href="community.html#post/${post.id}" target="_top"><span class="c-preview-name">${safe(post.author)}</span><strong>${safe(post.title)}</strong><span class="c-preview-body">${safe(post.body)}</span><span class="c-preview-arrow" aria-hidden="true">›</span></a>`;
}
function render() {
  const kind = homeKind();
  document.body.classList.toggle("c-embedded", Boolean(kind));
  if (kind) {
    screen.innerHTML = preview(kind);
    return;
  }

  const v = view(),
    ops = v === "moderation";
  document.querySelector("#plaza-shortcuts").hidden = v !== "plaza";
  document.querySelector("#scenario").textContent = scenarios[v];
  document.querySelector("#surface").classList.toggle("c-admin", ops);
  document.querySelector(".c-appbar span:first-child").textContent = ops
    ? "鲤愿池 · 运营工作台"
    : "鲤愿池";
  const currentPost = state.back === v ? state.posts[state.detail] : null;
  const authorView = ["identity", "mine"].includes(v) || (v === "plaza" && (
    currentPost ? allowed(currentPost) && ownWish(currentPost) : state.kind === "wish" && state.wishTab === "我的心愿"
  ));
  document.querySelector("#role-label").textContent = ops
    ? "管理端 · " + state.role
    : authorView
      ? "小程序 · 作者"
      : "小程序 · 读者";
  document.querySelectorAll("[data-view]").forEach((a) => {
    if (a.dataset.view === v) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const pages = {
    plaza,
    identity,
    mine,
    reference,
    resources,
    moderation: management,
  };
  screen.innerHTML = `<div class="c-page">${location.hash.startsWith("#post/") && !Object.hasOwn(state.posts, location.hash.slice(6)) ? '<p class="c-empty">内容暂时不可见</p>' : state.detail && state.back === v ? detail(state.posts[state.detail]) : pages[v]()}</div>`;
}
function losePublicAccess(p) {
  delete state.pending[p.id];
  if (state.detail === p.id) {
    state.composer = null;
    state.focus = null;
    state.expanded = false;
  }
}
function approveOrReject(p, id, approved) {
  const c = p.comments.find((x) => x.id === id);
  if (!c || c.status !== "pending") return;
  c.status = approved ? "approved" : "rejected";
  notice(approved ? "已通过，可回到原详情刷新。" : "已驳回。");
}
function focusPublicEntry(id) {
  state.focus = id;
  requestAnimationFrame(() => {
    const node = document.getElementById(`reply-${id}`);
    if (node) {
      node.focus({ preventScroll: true });
      node.scrollIntoView({ block: "center" });
    }
  });
}
function refresh(p) {
  state.focus = null;
  const id = state.pending[p.id],
    c = p.comments.find((x) => x.id === id);
  if (!allowed(p)) {
    losePublicAccess(p);
    notice("内容暂时不可见");
    return;
  }
  if (ownWish(p) && wishSupplements[p.id]?.some((entry) => entry.id === id)) {
    delete state.pending[p.id];
    focusPublicEntry(id);
    notice("已定位到刚发表的作者补充。");
    return;
  }
  if (!c) {
    notice("已刷新");
    return;
  }
  if (c.status === "pending") {
    notice("评论审核中");
    return;
  }
  delete state.pending[p.id];
  if (c.status === "rejected") {
    notice("本次评论未通过审核");
    return;
  }
  state.expanded = true;
  focusPublicEntry(c.id);
  notice("已展开所在楼层，并定位到刚发送的评论。");
}
screen.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-action]");
  if (!b || b.disabled) return;
  readBusiness();
  const a = b.dataset.action,
    val = b.dataset.value,
    id = b.dataset.id,
    p = state.posts[id || state.detail || state.target];
  notice("");
  switch (a) {
    case "wall":
      state.ref = "w1";
      go("reference");
      return;
    case "my-wish":
      state.owner = "w1";
      go("mine");
      return;
    case "wish-tab":
      state.wishTab = val;
      break;
    case "resource-category":
      state.resourceCategory = val;
      break;
    case "resource-tab":
      state.resourceTab = val;
      break;
    case "category":
      state.category = val;
      restart();
      break;
    case "next":
      if (state.fail) {
        state.fail = false;
        notice("网络暂时不可用，保留当前一批。可再次点击换一批。");
      } else {
        takeBatch();
      }
      break;
    case "restart":
      restart();
      break;
    case "fail":
      state.fail = !state.fail;
      break;
    case "open":
      viewDetail(id, view());
      return;
    case "back":
      state.detail = null;
      state.composer = null;
      state.focus = null;
      if (location.hash.startsWith("#post/")) {
        go(state.kind === "wish" ? "wishes" : "whispers");
        return;
      }
      break;
    case "like":
      if (allowed(p)) p.liked = !p.liked;
      break;
    case "comment":
    case "reply":
      if (allowed(p)) state.composer = a;
      break;
    case "cancel-editor":
      state.composer = null;
      break;
    case "expand":
      state.expanded = !state.expanded;
      break;
    case "refresh":
      refresh(p);
      break;
    case "alias":
      state.alias = val;
      break;
    case "approve-nickname":
      state.custom = state.customPending;
      state.customPending = "";
      notice("昵称审核通过，可切换至自定义昵称预览。");
      break;
    case "relogin":
      notice("重新登录同一账号，保存的昵称与匿名编码仍可使用。");
      break;
    case "reregister":
      state.newAccount = !state.newAccount;
      state.pending = {};
      state.focus = null;
      state.alias = "anonymous";
      notice(
        state.newAccount
          ? "已切换到独立的新注册账号样例，系统分配新码。"
          : "已返回原账号的演示场景。",
      );
      break;
    case "owner":
      state.owner = val;
      break;
    case "ref":
      state.ref = val;
      break;
    case "role":
      state.role = val;
      state.exported = false;
      break;
    case "filter":
      state.adminFilter = val;
      state.exported = false;
      break;
    case "target":
      state.target = id;
      state.exported = false;
      break;
    case "hold":
      {
        const item = state.posts[state.target];
        item.held = !item.held;
        if (item.held) losePublicAccess(item);
        state.exported = false;
        notice(item.held ? "已模拟独立治理限制。" : "已解除模拟治理限制。");
      }
      break;
    case "approve-edit":
      {
        const item = state.posts[state.target];
        if (item.draft && !item.held) {
          Object.assign(item, item.draft);
          item.draft = null;
          notice(
            item.hidden ? "修改已通过，公共入口继续隐藏。" : "修改已通过。",
          );
        }
      }
      break;
    case "export":
      state.exported = true;
      break;
    case "approve-comment":
    case "reject-comment":
      approveOrReject(p, Number(val), a === "approve-comment");
      break;
  }
  saveBusiness();
  render();
});
screen.addEventListener("submit", (e) => {
  const f = e.target.closest("form[data-form]");
  if (!f) return;
  e.preventDefault();
  readBusiness();
  const data = new FormData(f),
    read = (k) => String(data.get(k) || "").trim();
  notice("");
  switch (f.dataset.form) {
    case "resource-search":
      state.resourceQuery = read("query");
      break;
    case "search":
      state.query = read("query");
      restart();
      break;
    case "comment":
      {
        const p = state.posts[state.detail];
        if (!allowed(p)) {
          losePublicAccess(p);
          break;
        }
        if (!read("body")) {
          notice("请填写评论");
          return;
        }
        const c = {
          id: state.nextComment++,
          reply: state.composer === "reply",
          status: "pending",
          author: p.kind === "wish" ? "木棉同学" : "小鲤鱼a3K7p2",
          body: read("body"),
        };
        p.comments.push(c);
        state.pending[p.id] = c.id;
        state.focus = null;
        state.composer = null;
        notice("已受理，等待审核。");
      }
      break;
    case "nickname":
      if (!read("name")) {
        notice("请填写昵称");
        return;
      }
      state.customPending = read("name");
      notice("昵称已提交审核");
      break;
    case "edit":
      {
        const p = state.posts[state.owner];
        if (p.held || p.draft) break;
        if (!read("title") || !read("body")) {
          notice("请填写标题和正文");
          return;
        }
        p.draft = { title: read("title"), body: read("body") };
        notice("修改已提交审核");
      }
      break;
    case "visibility":
      {
        const p = state.posts[state.target];
        if (!read("reason")) {
          notice("请填写操作原因");
          return;
        }
        p.hidden = !p.hidden;
        p.log.unshift(
          `${state.role} · ${p.hidden ? "运营隐藏" : "恢复运营可见"} · ${read("reason")}`,
        );
        if (p.hidden) losePublicAccess(p);
        state.exported = false;
        notice(
          p.hidden
            ? "已隐藏。作者可在我的内容查看和编辑。"
            : p.held
              ? "已解除运营隐藏，治理限制仍生效。"
              : "已恢复运营可见。",
        );
      }
      break;
  }
  saveBusiness();
  render();
});
document.querySelector("#reset").addEventListener("click", () => {
  readBusiness();
  state = newState();
  saveBusiness();
  restart();
  render();
  notice("本页样例已重置。");
});
document.querySelectorAll("[data-view]").forEach((a) =>
  a.addEventListener("click", () => {
    if (a.dataset.view === view()) {
      state.detail = null;
      state.focus = null;
      state.composer = null;
      render();
    }
    notice("");
  }),
);
document.querySelector("#plaza-shortcuts").addEventListener("click", (event) => {
  if (event.target.closest("a")?.hash === location.hash) {
    shortcuts();
    render();
  }
});
window.addEventListener("hashchange", () => {
  shortcuts();
  state.composer = null;
  notice("");
  render();
});
function refreshShared() {
  if (readBusiness()) {
    render();
  }
}
window.addEventListener("storage", (e) => {
  if (e.key === null || e.key === storageKey) refreshShared();
});
window.addEventListener("pageshow", refreshShared);
window.addEventListener("focus", refreshShared);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshShared();
});
readBusiness();
restart();
shortcuts();
render();
