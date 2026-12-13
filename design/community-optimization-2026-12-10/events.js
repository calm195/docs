"use strict";
const assets = "../prototypes-v2/assets/illustrations/";
const demoTime = "2026-12-10T14:00";
const modes = {
  internal: "站内投稿",
  external: "外部渠道投稿",
  info: "仅展示说明",
};
const types = {
  event: "活动征集页",
  article: "公众号文章",
  profile: "公众号主页",
};
const statuses = ["待处理", "处理中", "已采纳", "未采纳"];
const users = { a: "阿禾", b: "小满" };
const operationsStaff = {
  manager: { name: "运营甲", permissions: ["admin", "settings"] },
  operator: { name: "运营乙", permissions: [] },
  banner: { name: "轮播运营", permissions: ["admin"] },
};
const channelDomains = new Set(["campus.example.org"]);
function validChannel(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && channelDomains.has(url.hostname)
      && !url.username && !url.password && !url.port;
  } catch {
    return false;
  }
}
const art = {
  pavilion: "pavilion.png",
  koi: "brand-koi.png",
  wish: "entry-wish.png",
};
const artNames = { pavilion: "校园亭廊", koi: "鲤愿池标识", wish: "心愿插画" };
const fixedBanner = { id: "fixed", type: "fixed", title: "小小心愿，也值得被看见。" };
const initial = {
  banners: [
    {
      id: "winter",
      title: "冬日校园观察",
      type: "event",
      target: "winter",
      image: "pavilion",
      sort: 10,
      online: true,
    },
    {
      id: "article",
      title: "校园周刊 · 冬日特辑",
      type: "article",
      target: "https://mp.weixin.qq.com/s/demo-campus-weekly",
      image: "wish",
      sort: 20,
      online: true,
    },
    {
      id: "account",
      title: "鲤愿池编辑部",
      type: "profile",
      target: "gh_campus_demo",
      image: "koi",
      sort: 30,
      online: true,
    },
  ],
  events: {
    winter: {
      title: "冬日校园观察",
      summary:
        "如果给校园的冬天留一张明信片，你会写下什么？分享你在路上、操场或自习室遇到的片刻。",
      start: "2026-12-01T09:00",
      end: "2026-12-20T18:00",
      mode: "internal",
      channel: "https://campus.example.org/winter",
    },
    photo: {
      title: "冬日摄影投稿",
      summary: "记录校园的冬日光影，前往摄影社渠道提交作品。",
      start: "2026-12-01T09:00",
      end: "2026-12-20T18:00",
      mode: "external",
      channel: "https://campus.example.org/photo",
    },
    reading: {
      title: "阅读分享会",
      summary: "分享会在校园书房举办，本页提供活动安排。",
      start: "2026-12-01T09:00",
      end: "2026-12-20T18:00",
      mode: "info",
      channel: "",
    },
  },
  submissions: [],
  outbox: {},
  next: 1,
};
const sid = "lyc-design-20261210-events-v3";
function read() {
  try {
    const data = JSON.parse(localStorage.getItem(sid));
    if (data && data.events?.winter && data.banners && data.outbox) return data;
  } catch {}
  return structuredClone(initial);
}
let state = read();
function save() {
  try {
    localStorage.setItem(sid, JSON.stringify(state));
  } catch {}
}
const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? "").replace(
    /[<>&"']/g,
    (c) =>
      ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const options = (obj, chosen) =>
  Object.entries(obj)
    .map(
      ([k, v]) =>
        `<option value="${esc(k)}"${k === chosen ? " selected" : ""}>${esc(v)}</option>`,
    )
    .join("");
const btn = (action, label, primary = false) =>
  `<button type="button" class="ev-btn ${primary ? "ev-primary" : ""}" data-action="${esc(action)}">${esc(label)}</button>`;
const link = (url, label, primary = false) =>
  `<a class="ev-linkbtn ${primary ? "ev-primary" : ""}" href="${esc(url)}">${esc(label)}</a>`;
const staff = () => operationsStaff[$("role").value];
const canAccess = (page) =>
  Boolean(staff() && (page === "inbox" || staff().permissions.includes(page)));
const who = () => $("actor").value;
const signedIn = () => Object.hasOwn(users, who());
let eventId = "winter";
const campaign = () => state.events[eventId];
const outbox = (id = eventId) => state.outbox[who() + "/" + id];
const active = () => demoTime >= campaign().start && demoTime < campaign().end;
const period = () =>
  `${campaign().start.replace("T", " ")} 至 ${campaign().end.replace("T", " ")}（北京时间）`;
const ended = () => (demoTime < campaign().start ? "尚未开始" : "征集已截止");
const pill = (s) =>
  `<span class="ev-status" data-state="${esc(s)}">${esc(s)}</span>`;
let preserveFlash = false;
const nav = (h) => {
  if (location.hash === `#${h}`) render();
  else {
    preserveFlash = true;
    flash("");
    location.hash = h;
  }
};
const flash = (msg) => {
  $("flash").textContent = msg;
};
let slide = 0,
  selectedBanner = "",
  inboxStatus = "all",
  showEventEditor = false,
  scrollStart = null,
  autoPlay = true,
  displayTimer;
const failedBannerImages = new Map();
const openSlides = () => [
  fixedBanner,
  ...state.banners
    .filter((b) => b.online && failedBannerImages.get(b.id) !== b.image)
    .sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id)),
];
const bannerSource = (b) => assets + (b.type === "fixed" ? "pond.jpg" : art[b.image]);
function bannerArtwork(b, trackFailure = false) {
  const fixed = b.type === "fixed";
  return `<img src="${esc(bannerSource(b))}" ${trackFailure && !fixed ? `data-banner-image="${esc(b.id)}"` : ""} alt="">
    <span class="ev-herotext"><small>${fixed ? "鲤愿池 · 把善意交给彼此" : types[b.type]}</small><strong>${esc(b.title)}</strong><small>${fixed ? "许愿有人应，悄悄话有人听。" : "查看 ›"}</small></span>`;
}
function hero() {
  const slides = openSlides();
  slide = Math.min(slide, slides.length - 1);
  const b = slides[slide],
    fixed = b.id === "fixed",
    tag = fixed ? "div" : "button";
  let control = "";
  if (slides.length > 1)
    control = `<div class="ev-arrows"><button type="button" data-action="prev" aria-label="上一张">‹</button><span class="ev-step" aria-live="polite">${slide + 1} / ${slides.length}</span><button type="button" data-action="next" aria-label="下一张">›</button><button type="button" data-action="autoplay" aria-label="${autoPlay ? "暂停自动播放" : "继续自动播放"}">${autoPlay ? "暂停" : "播放"}</button></div>`;
  return `<section aria-label="首页轮播" id="carousel"><${tag} class="ev-hero ${esc(b.type)}"${fixed ? "" : ' type="button" data-action="open-slide"'}>${bannerArtwork(b, true)}</${tag}>${control}</section>`;
}
function home() {
  return `${hero()}
  <div class="ev-jumps"><a href="community.html#wishes"><img src="${assets}entry-wish.png" alt="">心愿广场</a><a href="community.html#whispers"><img src="${assets}entry-whisper.png" alt="">悄悄话广场</a></div>
  <section><div class="ev-cardhead"><h3>推荐攻略</h3><a href="guides.html#list">全部攻略 ›</a></div><iframe class="ev-guide" id="homeguide" title="推荐攻略" src="guides.html#homecard"></iframe></section>
  <section class="ev-card"><div class="ev-cardhead"><h4>新鲜心愿</h4><a href="community.html#wishes">去捞一捞 ›</a></div><iframe class="ev-community-preview" title="新鲜心愿内容预览" src="community.html#home-wish"></iframe></section>
  <section class="ev-card"><div class="ev-cardhead"><h4>悄悄话</h4><a href="community.html#whispers">去听一听 ›</a></div><iframe class="ev-community-preview" title="悄悄话内容预览" src="community.html#home-whisper"></iframe></section>`;
}
function activity() {
  const e = campaign(),
    pending = outbox();
  const openForm = signedIn() && e.mode === "internal" && active() && !pending;
  let action = "";
  if (!active()) action = `<p class="ev-notice">${ended()}</p>`;
  else if (e.mode === "internal" && !signedIn()) action = '<p class="ev-notice">登录后可提交活动稿件。</p>';
  else if (e.mode === "external")
    action = validChannel(e.channel)
      ? `<p class="ev-long">投稿渠道 · ${esc(e.channel)}</p>${link("#external/" + eventId, "前往投稿渠道", true)}`
      : '<p class="ev-notice">投稿渠道暂不可用。</p>';
  const unknown = pending
    ? `<div class="ev-notice">上次提交结果待核实。${btn("retry/" + eventId, "核实上次提交")}</div>`
    : "";
  const form = openForm
    ? `<form class="ev-form" id="submission-form"><label>稿件标题<input name="title" placeholder="给你的作品起个名字" required></label><label>稿件正文<textarea name="body" placeholder="写下你观察到的校园片刻" required></textarea></label><button class="ev-btn ev-primary">提交稿件</button></form>`
    : "";
  return `<div class="ev-avatar"><img class="ev-icon" src="${assets}pavilion.png" alt=""><div><span class="ev-caption">活动征集</span><h3>${esc(e.title)}</h3></div></div><div class="ev-card"><span class="ev-pill">${modes[e.mode]}</span><p>${esc(e.summary)}</p><p class="ev-caption">${esc(period())}</p></div>${action}${unknown}${form}`;
}
function mine() {
  if (!signedIn()) return '<p class="ev-notice">登录后查看个人中心。</p>';
  return `<div class="ev-avatar"><img class="ev-icon" src="${assets}profile-koi.png" alt=""><h3>${users[who()]}</h3></div><div class="ev-list"><a class="ev-item" href="#my-submissions"><strong>我的投稿</strong><span>›</span></a><a class="ev-item" href="guides.html#mine"><strong>我的攻略</strong><span>›</span></a></div>`;
}
function mineList() {
  if (!signedIn()) return '<p class="ev-notice">登录后查看我的投稿。</p>';
  const rows = state.submissions
    .filter((r) => r.user === who())
    .slice()
    .reverse();
  const pending = Object.keys(state.events)
    .filter((id) => outbox(id))
    .map(
      (id) =>
        `<div class="ev-notice">${esc(state.events[id].title)} · 上次提交待核实。${btn("retry/" + id, "核实上次提交")}</div>`,
    )
    .join("");
  const cards = rows
    .map(
      (r) =>
        `<a class="ev-item" href="#receipt/${esc(r.id)}"><div><strong>${esc(r.title)}</strong><small>${esc(r.eventTitle)} · ${esc(r.id)}</small></div>${pill(r.status)}</a>`,
    )
    .join("");
  return `<div class="ev-row"><h3>我的投稿</h3><a href="#mine">返回我的</a></div>${pending}<div class="ev-list">${cards || '<div class="ev-card"><p>暂无已受理的站内投稿。</p></div>'}</div>`;
}
function receipt(id) {
  const r = state.submissions.find((r) => r.id === id && r.user === who());
  if (!r)
    return `<p class="ev-notice">无法查看这份稿件。</p>${link("#my-submissions", "返回我的投稿")}`;
  return `<div class="ev-row"><h3>投稿详情</h3><a href="#my-submissions">我的投稿 ›</a></div><div class="ev-ticket"><div class="ev-cardhead"><h4>受理回执</h4>${pill(r.status)}</div><dl class="ev-detail"><dt>回执号</dt><dd>${esc(r.id)}</dd><dt>受理时间</dt><dd>${esc(r.at)}</dd><dt>所属活动</dt><dd>${esc(r.eventTitle)}</dd></dl></div><article class="ev-card"><h4>${esc(r.title)}</h4><p class="ev-long">${esc(r.body)}</p></article>`;
}
function destination(page, id) {
  if (page === "external") {
    const allowed = campaign().mode === "external" && active() && validChannel(campaign().channel);
    return `<div class="ev-card"><h3>${allowed ? "外部投稿渠道" : "渠道暂不可用"}</h3>${allowed ? `<p>${esc(campaign().channel)}</p><p class="ev-muted">这里模拟前往外部渠道，收件结果以该渠道为准。</p>` : ""}</div>${link("#activity/" + eventId, "返回活动")}`;
  }
  const b = state.banners.find(
    (x) => x.online && x.id === id && x.type === page,
  );
  return `<div class="ev-card"><span class="ev-pill">${types[page]}</span><h3>${esc(b?.title || "入口暂不可用")}</h3>${b ? `<p class="ev-long">${esc(b.target)}</p><p class="ev-muted">微信打开效果需在真机确认。</p>` : ""}</div>${link("#home", "返回首页")}`;
}
function adminTabs(page) {
  return `<nav class="ev-menutabs" aria-label="运营功能">${[
    ["admin", "首页轮播"],
    ["settings", "征集设置"],
    ["inbox", "稿件处理"],
  ].filter(([route]) => canAccess(route))
    .map(
      ([h, l]) =>
        `<a href="#${h}" ${page === h ? 'aria-current="page"' : ""}>${l}</a>`,
    )
    .join("")}</nav>`;
}
function bannerEditor() {
  const b = state.banners.find((x) => x.id === selectedBanner) || {
    title: "",
    type: "event",
    target: "winter",
    sort: 40,
    image: "pavilion",
    online: false,
  };
  return `<form id="banner-form" class="ev-panel">
    <h4 tabindex="-1" id="banner-editor-heading">${selectedBanner === "new" ? "新增轮播项" : "编辑轮播项"}</h4>
    <div class="ev-duo"><label>标题<input required name="title" value="${esc(b.title)}"></label><label>图片<select name="image">${options(artNames, b.image)}</select></label></div>
    <figure class="ev-banner-preview"><figcaption>首页裁切预览</figcaption><div id="banner-preview" class="ev-hero ${esc(b.type)}">${bannerArtwork(b)}</div></figure>
    <div class="ev-duo"><label>跳转类型<select id="banner-type" name="type">${options(types, b.type)}</select></label><label id="target-label"></label><label>展示顺序<input name="sort" type="number" min="1" step="1" value="${esc(b.sort)}" required></label><label>首页状态<select name="online">${options({ yes: "已上线", no: "已下线" }, b.online ? "yes" : "no")}</select></label></div>
    <div class="ev-actions"><button class="ev-btn ev-primary">保存轮播项</button>${btn("cancel-banner", "取消")}</div></form>`;
}
function targetField(type, value) {
  const el = $("target-label");
  if (!el) return;
  if (type === "event")
    el.innerHTML = `征集活动<select name="target">${options(Object.fromEntries(Object.entries(state.events).map(([id, e]) => [id, e.title])), value || "winter")}</select>`;
  else
    el.innerHTML = `${type === "profile" ? "公众号原始 ID" : "正式文章链接"}<input name="target" required value="${esc(value || "")}" placeholder="${type === "profile" ? "gh_…" : "https://mp.weixin.qq.com/s/…"}">`;
}
function carouselAdmin() {
  const rows = [...state.banners].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
  const thumbnail = (b) => `<img class="ev-banner-thumb ${esc(b.type)}" src="${esc(bannerSource(b))}" alt="${esc(b.type === "fixed" ? "固定池塘主页图" : artNames[b.image])}">`;
  return `<div class="ev-cardhead"><h3>首页轮播</h3>${btn("new-banner", "新增轮播项", true)}</div>
    <div class="ev-adminrows"><div class="ev-adminrow">${thumbnail(fixedBanner)}<div><span class="ev-type">固定展示图</span><h4>当前版本主页图</h4></div><span class="ev-pill">始终展示</span></div>
    ${rows.map((b) => `<div class="ev-adminrow">${thumbnail(b)}<div><span class="ev-type">${esc(b.sort)} · ${types[b.type]} · ${b.online ? "已上线" : "已下线"}</span><h4>${esc(b.title)}</h4></div><div class="ev-actiongroup">${btn("edit/" + b.id, "编辑")}${btn("toggle/" + b.id, b.online ? "下线" : "上线")}</div></div>`).join("")}</div>
    ${selectedBanner ? bannerEditor() : ""}`;
}
function eventSelector(route) {
  return `<label>当前活动<select data-route="${route}" aria-label="选择活动">${options(Object.fromEntries(Object.entries(state.events).map(([id, e]) => [id, e.title])), eventId)}</select></label>`;
}
function settings() {
  const e = campaign();
  if (showEventEditor)
    return `<form id="settings-form" class="ev-panel"><h3>编辑征集活动</h3><label>活动名称<input required name="title" value="${esc(e.title)}"></label><label>征集说明<textarea name="summary" required>${esc(e.summary)}</textarea></label><div class="ev-duo"><label>开始时间（北京时间）<input type="datetime-local" name="start" required value="${esc(e.start)}"></label><label>截止时间（北京时间）<input type="datetime-local" name="end" required value="${esc(e.end)}"></label></div><label>征集模式<select name="mode" id="event-mode">${options(modes, e.mode)}</select></label><label id="channel-label" class="${e.mode === "external" ? "" : "ev-hidden"}">外部渠道网址（已配置业务域名 campus.example.org）<input name="channel" value="${esc(e.channel)}" placeholder="https://"></label><div class="ev-actions"><button class="ev-btn ev-primary">保存活动</button>${btn("cancel-settings", "取消")}</div></form>`;
  return `<h3>征集设置</h3>${eventSelector("settings")}<div class="ev-card"><div class="ev-cardhead"><h4>${esc(e.title)}</h4><span class="ev-pill">${modes[e.mode]}</span></div><p>${esc(e.summary)}</p><p class="ev-caption">${esc(period())}</p>${e.mode === "external" ? `<p class="ev-long">${esc(e.channel)}</p>` : ""}<div class="ev-actions">${btn("edit-settings", "编辑活动", true)}${link("#activity/" + eventId, "查看活动")}</div></div>`;
}
function inbox() {
  const records = state.submissions
    .filter((r) => r.eventId === eventId)
    .reverse();
  const visible = inboxStatus === "all" ? records : records.filter((r) => r.status === inboxStatus);
  const filters = ["all", ...statuses].map((s) =>
    `<button type="button" data-inbox-filter="${s}" aria-pressed="${inboxStatus === s}">${s === "all" ? "全部状态" : s}</button>`
  ).join("");
  const cards = visible.map((r) => `<form class="ev-panel" data-status="${esc(r.id)}">
    <div class="ev-cardhead"><h4>${esc(r.title)}</h4>${pill(r.status)}</div>
    <p class="ev-caption">${users[r.user]} · ${esc(r.id)}</p><p class="ev-long">${esc(r.body)}</p>
    ${(r.history || []).map((entry) => `<p class="ev-caption">${esc(entry.staff)} · ${esc(entry.from)} → ${esc(entry.to)}</p>`).join("")}
    <label>处理进度<select name="status">${options(Object.fromEntries(statuses.map((s) => [s, s])), r.status)}</select></label><div><button class="ev-btn ev-primary">更新进度</button></div></form>`).join("");
  const empty = records.length ? `当前活动暂无“${inboxStatus}”稿件。` : "当前活动还没有收到站内稿件。";
  return `<div class="ev-cardhead"><h3>稿件处理</h3><span class="ev-caption">显示 ${visible.length} / ${records.length} 份</span></div>
    ${eventSelector("inbox")}
    <fieldset class="ev-queue-filter"><legend>按稿件状态筛选</legend><div>${filters}</div></fieldset>
    ${cards || `<p class="ev-card">${empty}</p>`}`;
}
function render() {
  clearTimeout(displayTimer);
  const [page, id] = (location.hash.slice(1) || "home").split("/");
  const admin = ["admin", "settings", "inbox"].includes(page);
  const unknownEvent =
    ["settings", "inbox", "activity", "external"].includes(page) &&
    id &&
    !Object.hasOwn(state.events, id);
  eventId =
    ["settings", "inbox", "activity", "external"].includes(page) &&
    Object.hasOwn(state.events, id)
      ? id
      : "winter";
  const titles = {
    home: "首页",
    activity: "征集活动",
    external: "外部渠道",
    article: "公众号文章",
    profile: "公众号主页",
    mine: "我的",
    "my-submissions": "我的投稿",
    receipt: "受理回执",
    admin: "首页轮播",
    inbox: "活动稿件",
    settings: "征集设置",
  };
  const tab = admin
    ? "admin"
    : ["mine", "my-submissions", "receipt"].includes(page)
      ? "mine"
      : ["activity", "external"].includes(page)
        ? "activity"
        : "home";
  $("heading").textContent = titles[page] || "首页";
  $("eyebrow").textContent = admin ? "管理端" : "小程序";
  document.querySelectorAll("[data-view]").forEach((a) => {
    if (a.dataset.view === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelector('[data-view="admin"]').href = staff() && !canAccess("admin") ? "#inbox" : "#admin";
  if (admin) {
    const panel = !canAccess(page)
      ? `<p class="ev-notice">${staff() ? "当前岗位没有此配置权限。" : "仅运营人员可访问活动运营台。"}</p>`
      : unknownEvent
        ? '<p class="ev-notice">活动暂不可用。</p>'
        : page === "settings"
          ? settings()
          : page === "inbox"
            ? inbox()
            : carouselAdmin();
    $("surface").innerHTML =
      `<div class="ev-oper">${adminTabs(page)}${panel}</div>`;
    if ($("banner-type"))
      targetField(
        $("banner-type").value,
        state.banners.find((b) => b.id === selectedBanner)?.target,
      );
  } else {
    let view;
    if (unknownEvent) view = '<p class="ev-notice">活动暂不可用。</p>';
    else if (page === "activity") view = activity();
    else if (page === "mine") view = mine();
    else if (page === "my-submissions") view = mineList();
    else if (page === "receipt") view = receipt(id);
    else if (["external", "article", "profile"].includes(page))
      view = destination(page, id);
    else view = home();
    $("surface").innerHTML =
      `<div class="ev-phone"><div class="ev-phonebar"><b>鲤愿池</b><span>${esc(users[who()] || "游客")}</span></div><div class="ev-screen">${view}</div><nav class="ev-footnav"><a href="#home" ${tab === "home" ? 'aria-current="page"' : ""}>首页</a><a href="community.html#wishes">心愿池</a><a href="community.html#whispers">悄悄话</a><a href="community.html#resources">资料</a><a href="#mine" ${tab === "mine" ? 'aria-current="page"' : ""}>我的</a></nav></div>`;
  }

  if (page === "home") scheduleSlide();
}
function scheduleSlide() {
  clearTimeout(displayTimer);
  if (
    !autoPlay ||
    openSlides().length < 2 ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  displayTimer = setTimeout(() => {
    if (!$("carousel")) return;
    if (
      !document.hidden &&
      !$("carousel").contains(document.activeElement) &&
      !$("carousel").matches(":hover")
    )
      turn(1);
    else scheduleSlide();
  }, 8000);
}
function checkTarget(b) {
  if (!b.title.trim()) return "请填写标题。";
  if (b.type === "event")
    return Object.hasOwn(state.events, b.target)
      ? ""
      : "请选择有效的征集活动。";
  if (b.type === "profile")
    return /^gh_[A-Za-z0-9_]+$/.test(b.target)
      ? ""
      : "请填写 gh_ 开头的公众号原始 ID。";
  try {
    const u = new URL(b.target);
    if (
      u.protocol === "https:" &&
      u.hostname === "mp.weixin.qq.com" &&
      /^\/s(\/|$)/.test(u.pathname) &&
      !u.searchParams.has("tempkey") &&
      (u.pathname.length > 3 || u.searchParams.has("__biz"))
    )
      return "";
  } catch {}
  return "请填写正式的微信文章链接。";
}
function finishRequest(req, network) {
  if (!signedIn() || !Object.hasOwn(state.events, req.eventId)) return;
  const user = who(),
    pendingKey = user + "/" + req.eventId;
  eventId = req.eventId;
  const old = state.submissions.find(
    (r) => r.key === req.key && r.user === user && r.eventId === req.eventId,
  );
  if (old) {
    delete state.outbox[pendingKey];
    save();
    nav("receipt/" + old.id);
    flash("已找到原受理回执。");
    return;
  }
  if (!active() || campaign().mode !== "internal") {
    delete state.outbox[pendingKey];
    save();
    nav("activity/" + eventId);
    flash(!active() ? ended() : "活动已调整征集模式。");
    return;
  }
  if (network === "before") {
    state.outbox[pendingKey] = req;
    save();
    render();
    flash("请求结果待核实，可使用原请求重试。");
    return;
  }
  const r = {
    ...req,
    user,
    id: "LY-" + String(state.next++).padStart(5, "0"),
    status: "待处理",
    eventTitle: campaign().title,
    at: demoTime.replace("T", " "),
  };
  state.submissions.push(r);
  if (network === "after") {
    state.outbox[pendingKey] = req;
    save();
    render();
    flash("连接中断，可核实上次提交或到“我的投稿”查询。");
    return;
  }
  delete state.outbox[pendingKey];
  save();
  nav("receipt/" + r.id);
  flash("稿件已受理。");
}
$("surface").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const f = ev.target,
    data = Object.fromEntries(new FormData(f));
  if (f.id === "submission-form") {
    const title = data.title.trim(),
      body = data.body.trim();
    if (!title || !body) {
      flash("请填写稿件标题和正文。");
      return;
    }
    if (f.dataset.requestKey) return;
    f.dataset.requestKey = crypto.randomUUID();
    f.querySelector("button").disabled = true;
    const network = $("network").value;
    $("network").value = "ok";
    finishRequest({ key: f.dataset.requestKey, eventId, title, body }, network);
    return;
  }
  if (f.id === "settings-form") {
    if (!canAccess("settings")) return;
    if (!data.title.trim() || !data.summary.trim() || data.end <= data.start) {
      flash("请填写活动名称和说明，截止时间须晚于开始时间。");
      return;
    }
    if (data.mode === "external" && !validChannel(data.channel)) {
      flash("请填写已配置业务域名的 HTTPS 网址。");
      return;
    }
    state.events[eventId] = {
      ...data,
      title: data.title.trim(),
      summary: data.summary.trim(),
      channel: data.mode === "external" ? data.channel.trim() : "",
    };
    showEventEditor = false;
    save();
    render();
    flash("活动配置已保存。");
    return;
  }
  if (f.id === "banner-form") {
    if (!canAccess("admin")) return;
    const b = {
      ...data,
      title: data.title.trim(),
      target: data.target.trim(),
      id: selectedBanner === "new" ? crypto.randomUUID() : selectedBanner,
      online: data.online === "yes",
      sort: Number(data.sort),
    };
    const error = checkTarget(b);
    if (error) {
      flash(error);
      return;
    }
    const idx = state.banners.findIndex((v) => v.id === b.id);
    if (idx < 0) state.banners.push(b);
    else state.banners[idx] = b;
    selectedBanner = "";
    save();
    render();
    flash("轮播项已保存。");
    return;
  }
  if (f.dataset.status && statuses.includes(data.status)) {
    if (!canAccess("inbox")) return;
    const r = state.submissions.find(
      (r) => r.id === f.dataset.status && r.eventId === eventId,
    );
    if (!r) return;
    if (r.status === data.status) {
      flash("处理进度未发生变化。");
      return;
    }
    (r.history ||= []).push({ staff: staff().name, from: r.status, to: data.status });
    r.status = data.status;
    save();
    render();
    flash("处理进度已更新，投稿人可在原回执中查看。");
  }
});
$("surface").addEventListener("click", (ev) => {
  const filter = ev.target.closest("[data-inbox-filter]");
  if (filter && canAccess("inbox")) {
    inboxStatus = filter.dataset.inboxFilter;
    render();
    document.querySelector('[data-inbox-filter][aria-pressed="true"]')?.focus({ preventScroll: true });
    return;
  }
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const [action, id] = el.dataset.action.split("/");
  if (action === "autoplay") {
    autoPlay = !autoPlay;
    const c = $("carousel");
    c.outerHTML = hero();
    document
      .querySelector("[data-action=autoplay]")
      .focus({ preventScroll: true });
    scheduleSlide();
    return;
  }
  if (action === "prev" || action === "next") {
    turn(action === "prev" ? -1 : 1);
    return;
  }
  if (action === "open-slide") {
    const b = openSlides()[slide];
    if (!b || b.type === "fixed") return;
    nav(b.type === "event" ? "activity/" + b.target : b.type + "/" + b.id);
    return;
  }
  if (action === "retry") {
    const req = outbox(id);
    if (req) finishRequest(req, "ok");
    return;
  }
  const isSettingsAction = ["edit-settings", "cancel-settings"].includes(action);
  if (!canAccess(isSettingsAction ? "settings" : "admin")) return;
  if (action === "new-banner") selectedBanner = "new";
  if (action === "edit") selectedBanner = id;
  if (action === "cancel-banner") selectedBanner = "";
  if (action === "edit-settings") showEventEditor = true;
  if (action === "cancel-settings") showEventEditor = false;
  if (action === "toggle") {
    const b = state.banners.find((v) => v.id === id);
    if (!b) return;
    if (!b.online) {
      const error = checkTarget(b);
      if (error) {
        flash(error);
        return;
      }
    }
    b.online = !b.online;
    flash(b.online ? "轮播项已上线。" : "已从首页轮播移除。");
    save();
  }
  render();
  if (action === "new-banner" || action === "edit") $("banner-editor-heading")?.focus();
});
$("surface").addEventListener("error", (event) => {
  const image = event.target;
  const id = image.dataset?.bannerImage;
  if (!id || !$("carousel")?.contains(image)) return;
  const failed = state.banners.find((banner) => banner.id === id);
  if (!failed) return;
  failedBannerImages.set(id, failed.image);
  $("carousel").outerHTML = hero();
  scheduleSlide();
}, true);
function turn(n) {
  const all = openSlides();
  slide = (slide + all.length + n) % all.length;
  const c = $("carousel");
  if (!c) return;
  const activeAction = document.activeElement?.dataset.action;
  c.outerHTML = hero();
  if (activeAction === "prev" || activeAction === "next")
    document
      .querySelector(`[data-action="${activeAction}"]`)
      ?.focus({ preventScroll: true });
  scheduleSlide();
}
$("surface").addEventListener(
  "touchstart",
  (e) => {
    scrollStart = e.target.closest("#carousel")
      ? [e.touches[0].clientX, e.touches[0].clientY]
      : null;
  },
  { passive: true },
);
$("surface").addEventListener(
  "touchend",
  (e) => {
    if (scrollStart) {
      const x = e.changedTouches[0].clientX - scrollStart[0],
        y = e.changedTouches[0].clientY - scrollStart[1];
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) turn(x < 0 ? 1 : -1);
    }
    scrollStart = null;
  },
  { passive: true },
);
$("surface").addEventListener("input", (e) => {
  if (e.target.form?.id === "banner-form" && e.target.name === "title")
    $("banner-preview").querySelector("strong").textContent = e.target.value;
});
$("surface").addEventListener("change", (e) => {
  if (e.target.dataset.route) {
    showEventEditor = false;
    nav(e.target.dataset.route + "/" + e.target.value);
    return;
  }
  if (e.target.id === "banner-type") targetField(e.target.value, "");
  if (e.target.form?.id === "banner-form" && ["image", "type"].includes(e.target.name)) {
    const fields = Object.fromEntries(new FormData(e.target.form));
    const preview = $("banner-preview");
    preview.className = "ev-hero " + fields.type;
    preview.innerHTML = bannerArtwork(fields);
  }
  if (e.target.id === "event-mode")
    $("channel-label").classList.toggle(
      "ev-hidden",
      e.target.value !== "external",
    );
});
for (const id of ["actor", "role"])
  $(id).addEventListener("change", () => {
    flash("");
    selectedBanner = "";
    showEventEditor = false;
    render();
  });
$("reset-events").addEventListener("click", () => {
  if (!window.confirm("恢复活动、轮播和投稿样例至初始状态？")) return;
  state = structuredClone(initial);
  failedBannerImages.clear();
  save();
  slide = 0;
  selectedBanner = "";
  inboxStatus = "all";
  showEventEditor = false;
  autoPlay = true;
  $("actor").value = "a";
  $("role").value = "manager";
  $("network").value = "ok";
  nav("home");
  flash("活动样例已重置。");
});
window.addEventListener("hashchange", () => {
  if (!preserveFlash) flash("");
  preserveFlash = false;
  render();
});
window.addEventListener("storage", (e) => {
  if (e.key === sid) {
    state = read();
    render();
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) {
    state = read();
    render();
  }
});
window.addEventListener("message", (e) => {
  const f = $("homeguide");
  if (
    !f ||
    e.source !== f.contentWindow ||
    e.data?.type !== "liyuanci.homecard.height"
  )
    return;
  const height = Number(e.data.height);
  if (Number.isFinite(height) && height > 0)
    f.style.height = Math.min(height + 4, 2000) + "px";
});
render();
