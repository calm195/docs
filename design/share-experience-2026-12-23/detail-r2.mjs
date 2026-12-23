// 仅供 R2.2 详情评审。复用 R1 的组件、样例和交互，保留原版源文件和离线定稿。
export function detailDraft(source, id) {
  if (id.endsWith("/Studio.vue")) {
    return source
      .replace(/import CurrentBrand .*\n/, "")
      .replace(/<div v-else-if="before && brand .*?<\/div>/s, "")
      .replace('const kinds = ["brand", ', "const kinds = [")
      .replace('const kind = ref("brand")', 'const kind = ref("wish")')
      .replace('kinds.includes(name) ? name : "brand"', 'kinds.includes(name) ? name : "wish"')
      .replace("分享设计<small>R1", "详情页<small>R2.2")
      .replace("以只读方式打开故事，可继续逛还愿墙。", "好友、扫码和站内打开的故事都可以继续分享。")
      .replace("!(kind === 'story' && view !== 'detail')", "view !== 'timeline'");
  }
  const start = source.indexOf('<view v-if="receiving && !browsing" class="trail">');
  const article = source.indexOf('<view class="article">', start);
  const actions = source.indexOf('<view v-if="!(receiving && k', article);
  const end = source.indexOf('\n        </view>\n        <button', actions);
  if (start < 0 || article < 0 || actions < 0 || end < 0)
    throw new Error("详情模板已变更，请重新核对 R1。");
  const tools = `<view class="actions">
            <button v-if="isBox" class="secondary" @click="navigate('收藏')">
              <AppIcon name="star" :size="30" />收藏
            </button>
            <button v-else-if="k === 'story'" @click="browsing ? navigate('更多操作') : modal = 'more'">更多操作</button>
            <button v-else @click="navigate('更多操作')">更多操作</button>
            <button :class="isBox ? 'secondary' : ''" class="share" @click="share">
              <AppIcon name="send" :size="32" />{{
                isBox || k === 'wish' ? '分享心愿' : k === 'story' ? '分享故事' : '分享'
              }}
            </button>
          </view>
          <view v-if="isBox" class="actions">
            <button @click="navigate('更多操作')">更多操作</button>
            <button @click="navigate('活动规则')">活动规则</button>
          </view>`;
  const moreSheet = `<AppSheet v-if="modal === 'more'" title="更多操作" @close="modal = ''">
      <button v-for="label in ['举报此内容', '屏蔽发布者']" :key="label" class="option" @click="navigate(label)">
        <view class="option-text">{{ label }}</view>
        <AppIcon name="chevron" :size="32" />
      </button>
    </AppSheet>
    <AppSheet
      v-else-if="modal"`;
  return (source.slice(0, start) + source.slice(article, actions) + tools + source.slice(end))
    .replace(/const receiving = .*\n/, "")
    .replace('<AppSheet\n      v-if="modal"', moreSheet)
    .replace(".trail,\n", "")
    .replace(/\.trail \{[^}]+\}/, "");
}
