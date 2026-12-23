<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from "vue";
import { useThemeStore } from "@/stores/theme";
import SharePreview from "@/pages/share-preview/SharePreview.vue";
import HomeHero from "@/components/HomeHero.vue";
import AppIcon from "@/components/AppIcon.vue";
import CurrentBrand from "@/components/BrandSharePreview.vue";
const art = __ART__;
const paint = window.sharePaint;
const kinds = ["brand", "wish", "box", "story", "whisper", "guide"];
const more = {
  brand: "四个栏目的介绍，扫码可进入首页。",
  wish: "公开正文节选、报答与应愿入口。",
  box: "当前阶段的参与说明。封存任务不入画。",
  story: "故事正文节选，读者能看到心愿的后续。",
  whisper: "回应方式，暖评关闭时只提示抱抱。",
  guide: "攻略分类和收藏指引。只使用获批首图。",
};
const labels = {
  normal: "正常展示",
  preparing: "海报生成中",
  disabled: "海报已关闭",
  login: "游客直接分享",
  empty: "缺少可选信息",
  long: "长标题与正文",
  loading: "读取中",
  failed: "加载失败",
  code: "取码失败",
  denied: "相册拒绝",
  invalid: "内容失效",
  guest: "游客分享",
  unverified: "已登录 · 未认证",
  pending: "已登录 · 认证审核中",
  rejected: "已登录 · 认证未通过",
  paused: "已停收",
  opened: "已开盒",
  notice: "保留公开提示",
  closed: "暖评关闭",
  hidden: "关闭海报摘录",
};
const kindsOfState = (k) => [
  "normal",
  "empty",
  ...(k === "brand" ? [] : ["long", "loading", "failed", "invalid"]),
  ["guide", "brand"].includes(k) ? "login" : "guest",
  "unverified",
  "pending",
  "rejected",
  ...({
    box: ["paused", "opened"],
    whisper: ["notice", "closed"],
    wish: ["hidden"],
    story: ["hidden"],
  }[k] || []),
  "preparing",
  "code",
  "denied",
  "disabled",
];
const kind = ref("brand"),
  state = ref("normal"),
  view = ref("detail"),
  width = ref(375),
  dark = ref(false);
const theme = useThemeStore(),
  preview = ref({}),
  jump = ref(""),
  before = ref(false),
  small = ref("center");
const d = computed(() => paint.sample(kind.value, state.value));
const brand = computed(() => kind.value === "brand");
const ready = computed(
  () => !["loading", "invalid", "failed"].includes(state.value),
);
const blocked = computed(() => !ready.value || state.value === "guest");
const noPoster = computed(() => state.value === "disabled");
const cardTitle = computed(() =>
  brand.value
    ? "鲤愿池 · 在校园里，遇见同路人"
    : kind.value === "box"
      ? d.value.invite + " · " + d.value.title
      : d.value.title,
);
const pages = computed(() => ({
  detail: brand.value ? "品牌页" : "站内详情",
  share: "分享面板",
  friend: "好友打开",
  ...(kind.value === "whisper" ? {} : { timeline: "朋友圈单页" }),
  poster: "海报预览",
  scan: "扫码打开",
}));
const home = computed(
  () =>
    jump.value === "首页" ||
    (!jump.value && brand.value && ["friend", "scan"].includes(view.value)),
);
const live = computed(() => !jump.value && !home.value);
const choices = ["许个心愿", "说说悄悄话", "找个搭子"];
const fallback = computed(
  () =>
    ({
      brand: "好友卡和海报码直达首页。朋友圈单页只展示品牌介绍。",
      wish: "打开原心愿，登录后可直接分享，应愿资格另行核对。",
      box: "打开原心愿，按这期任务盒的最新状态参与。",
      story: "以只读方式打开故事，可继续逛还愿墙。",
      whisper: "详情分享保留公开提示，广场转发仍用通用卡。",
      guide: "只用当前公开标题和原首图，缺图回退品牌封面。",
    })[kind.value],
);
let seq = 0;
watch(
  d,
  async (item) => {
    const run = ++seq;
    preview.value = {};
    if (!ready.value) return;
    let images;
    try {
      images = await paint.render(item, {
        pond: art.pond,
        guide:
          item.kind === "guide" && item.state !== "empty" ? art.pavilion : null,
        box:
          item.kind === "box"
            ? item.state === "opened"
              ? art.openBox
              : art.box
            : null,
      });
    } catch {
      if (run === seq) preview.value = { failed: true };
      return;
    }
    if (run === seq) preview.value = images;
  },
  { immediate: true },
);
watch(dark, (value) => theme.setMode(value ? "dark" : "light"));
watch(
  d,
  () => {
    document.querySelector(".phone .screen")?.scrollTo(0, 0);
  },
  { flush: "post" },
);
function change(v) {
  jump.value = "";
  small.value = "center";
  if (["poster", "share"].includes(v) && blocked.value) v = "detail";
  if (v === "poster" && noPoster.value) v = "share";
  if (v !== "detail" || !brand.value) before.value = false;
  view.value = Object.hasOwn(pages.value, v) ? v : "detail";
}
function pick(s, requested) {
  const name = kindsOfState(kind.value).includes(s) ? s : "normal";
  state.value = name;
  before.value = false;
  change(
    requested ||
      (["code", "denied", "preparing"].includes(name)
        ? "poster"
        : noPoster.value
          ? "share"
          : ["failed", "loading", "invalid"].includes(name)
            ? "scan"
            : brand.value ||
                blocked.value ||
                ["login", "unverified", "pending", "rejected"].includes(name)
              ? "detail"
              : "friend"),
  );
}
function load() {
  const [name, params] = location.hash.slice(1).split("?");
  kind.value = kinds.includes(name) ? name : "brand";
  const q = new URLSearchParams(params);
  pick(q.get("state"), q.get("view"));
  if ([320, 375, 390, 430].includes(Number(q.get("width"))))
    width.value = Number(q.get("width"));
  dark.value = q.get("theme") === "dark";
}
function reset() {
  const was = state.value;
  pick(
    "normal",
    was === "code" ? "poster" : was === "guest" ? "share" : view.value,
  );
}
function save() {
  if (!preview.value.poster || state.value === "code" || blocked.value) return;
  const a = document.createElement("a");
  a.download = "鲤愿池-" + d.value.name + "-海报示意.png";
  a.href = preview.value.poster;
  a.click();
}
function choose(k) {
  if (location.hash === "#" + k) load();
  else location.hash = k;
}
function leave() {
  if (jump.value) jump.value = "";
  else change("detail");
}
function escape(e) {
  if (e.key !== "Escape") return;
  const btn = [...document.querySelectorAll(".app-sheet-close")].at(-1);
  if (btn) btn.click();
  else if (view.value === "poster") change("share");
  else leave();
}
load();
onMounted(() => {
  window.uni.reLaunch = () => change("friend");
  window.addEventListener("hashchange", load);
  window.addEventListener("keydown", escape);
});
onUnmounted(() => {
  window.removeEventListener("hashchange", load);
  window.removeEventListener("keydown", escape);
});
</script>
<template>
  <header class="desk">
    <div class="identity">
      <img :src="art.logo" alt="" />鲤愿池<span class="slash">/</span
      >分享设计<small>R1 · 待确认</small>
    </div>
    <div class="settings">
      <a href="./admin.html">管理端配置 ↗</a>
      <select
        aria-label="场景状态"
        :value="state"
        @change="pick($event.target.value)"
      >
        <option v-for="s in kindsOfState(kind)" :value="s" :key="s">
          {{ s === "empty" && brand ? "单栏目" : labels[s] }}
        </option>
      </select>
      <select aria-label="视口宽度" v-model.number="width">
        <option v-for="n in [320, 375, 390, 430]" :value="n" :key="n">
          {{ n }} px
        </option>
      </select>
      <button @click="dark = !dark">{{ dark ? "浅色" : "深色" }}</button>
      <button @click="pick('normal')">重置</button>
    </div>
  </header>
  <nav class="tabs">
    <button
      v-for="k in kinds"
      :key="k"
      :aria-pressed="kind === k"
      @click="choose(k)"
    >
      {{ paint.sample(k).name }}
    </button>
  </nav>
  <div class="mobile-tabs">
    <button
      v-for="(s, id) in { left: '原生卡片', center: '小程序', right: '海报' }"
      :key="id"
      :aria-pressed="small === id"
      @click="small = id"
    >
      {{ s }}
    </button>
  </div>
  <main class="workspace" :style="{ '--device': width + 'px' }">
    <section class="aside left" :class="{ present: small === 'left' }">
      <div class="panel-head">
        <strong>微信原生卡片</strong
        ><button
          v-if="!['whisper', 'guide'].includes(kind)"
          @click="
            before = !before;
            if (brand && before) {
              jump = '';
              view = 'detail';
            }
          "
        >
          {{ before ? "查看新版" : "对比旧版" }}
        </button>
      </div>
      <button
        v-if="preview.native && !blocked"
        class="native"
        @click="change('friend')"
      >
        <div class="wechat-logo"><img :src="art.logo" alt="" />鲤愿池</div>
        <div class="wechat-title">
          {{
            before && brand
              ? "鲤愿池 · 心愿与还愿故事"
              : before && kind === "box"
                ? d.title + " · " + d.time + " · " + d.invite
                : cardTitle
          }}
        </div>
        <img
          :src="before ? art.old : preview.native"
          alt="好友收到的小程序卡片"
          class="cover"
        />
        <div class="wechat-foot"><span>◉</span> 小程序</div>
      </button>
      <div v-else class="unavailable">
        {{
          preview.failed
            ? "本地绘制失败，请用新版浏览器重新打开。"
            : blocked
              ? "当前不可生成这条内容的分享卡片。"
              : "准备卡片中…"
        }}
      </div>
      <div class="caption">
        {{
          ["unverified", "pending", "rejected"].includes(state)
            ? "不检查学生认证。点页面里的分享，直接选择好友卡片或海报。"
            : state === "login"
              ? "游客可直接分享品牌或公开攻略。"
              : fallback
        }}
      </div>
      <div class="steps">
        <button
          v-for="(label, id) in pages"
          :key="id"
          :disabled="
            (noPoster && id === 'poster') ||
            (blocked && ['poster', 'share'].includes(id)) ||
            (!ready && id === 'friend')
          "
          :aria-pressed="view === id"
          @click="change(id)"
        >
          {{ label }}
        </button>
      </div>
    </section>
    <section class="center" :class="{ present: small === 'center' }">
      <div class="phone" :class="{ dark }" :style="theme.variables">
        <div v-if="home" class="target home">
          <div class="target-nav"><button @click="leave">‹</button>鲤愿池</div>
          <p>嗨，今天也有好运气</p>
          <HomeHero />
          <div class="shortcuts">
            <button v-for="(t, i) in choices" :key="t" @click="jump = t">
              <AppIcon
                :name="['entry-wish', 'entry-whisper', 'entry-buddy'][i]"
                :size="108"
              />{{ t }}
            </button>
          </div>
          <div class="end">已抵达首页 · 后续操作沿用现有首页</div>
          <button class="return" @click="leave">返回分享预览</button>
        </div>
        <div v-else-if="jump" class="target">
          <div class="target-nav">
            <button @click="leave">‹</button>{{ jump }}
          </div>
          <div class="end">演示到此处，后续沿用原页面及访问权限。</div>
          <button class="return" @click="leave">返回分享预览</button>
        </div>
        <div v-else-if="before && brand && view === 'detail'" class="old">
          <CurrentBrand />
        </div>
        <SharePreview
          v-else
          :item="d"
          :view="view"
          :cover="preview.native || ''"
          :poster="preview.poster || ''"
          :friend-title="cardTitle"
          @change="change"
          @reset="reset"
          @jump="jump = $event"
          @save="save"
        />
      </div>
      <div class="under">
        <select
          aria-label="小程序场景"
          :value="view"
          @change="change($event.target.value)"
        >
          <option
            v-for="(label, id) in pages"
            :key="id"
            :value="id"
            :disabled="
              (noPoster && id === 'poster') ||
              (blocked && ['poster', 'share'].includes(id))
            "
          >
            {{ label }}
          </option>
        </select>
        <button v-if="live && view === 'timeline'" @click="change('detail')">
          模拟前往小程序 ›
        </button>
        <button
          v-else-if="
            live &&
            !blocked &&
            view !== 'share' &&
            view !== 'poster' &&
            !(kind === 'story' && view !== 'detail')
          "
          @click="change('share')"
        >
          打开分享面板 ›
        </button>
        <button v-else @click="leave">
          返回{{ brand ? "品牌页" : "详情" }} ›
        </button>
      </div>
    </section>
    <section class="aside right" :class="{ present: small === 'right' }">
      <div class="panel-head">
        <strong>分享海报</strong><span>单张 PNG · 1080 × 1620</span>
      </div>
      <template
        v-if="
          preview.poster &&
          !blocked &&
          !['code', 'preparing'].includes(state) &&
          !noPoster
        "
      >
        <button class="poster" @click="change('poster')">
          <img alt="带码海报示意，点击打开图片预览" :src="preview.poster" />
        </button>
        <div class="caption">
          {{
            state === "hidden"
              ? "已关闭公开摘录，只展示公开信息和参与指引。"
              : state === "empty"
                ? "省略缺失字段，保留打开原文的指引。"
                : "海报另有" + more[kind]
          }}
        </div>
        <div class="tools">
          <button @click="change('scan')">模拟扫码</button
          ><button @click="save">下载海报样图 ↓</button>
        </div>
      </template>
      <div v-else class="unavailable">
        {{
          preview.failed
            ? "未生成样图。"
            : state === "code"
              ? "取码失败，不输出无效海报。"
              : state === "disabled"
                ? "该类海报已关闭，仍可转发原生卡片。"
                : blocked
                  ? "当前不可生成海报。"
                  : "正在合成…"
        }}
      </div>
      <div class="note">
        示意码不可扫 · 转发仅演示<span v-if="brand || kind === 'guide'">
          · 待接取码接口</span
        >
      </div>
    </section>
  </main>
</template>
