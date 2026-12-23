import { createApp, h, ref } from "vue";
import TaskPreview from "@/pages/task-box/preview/TaskPreview.vue";
import { scenes } from "@/pages/task-box/preview/samples";
// 参考图按两倍图保留半像素。其余宽度按微信模拟器的整像素布局预览，避免多行叠加偏差。
const style = document.querySelector("style");
const sheet = style.textContent;
function resize() {
  style.textContent = sheet.replace(/(-?\d+(?:\.\d+)?)rpx/g, (_, n) => {
    const px = (Number(n) * innerWidth) / 750;
    const size =
      innerWidth === 375 ? px : Math.trunc(px) || Math.sign(px) * 0.5;
    return size + "px";
  });
}
window.addEventListener("resize", resize);
resize();
const active = ref("home");
const sample = ref("regular");
const page = ref();
const app = createApp({
  render: () =>
    h(TaskPreview, {
      ref: page,
      scene: active.value,
      sample: sample.value,
      onChange: parent.describe,
    }),
});
window.uni = { pageScrollTo: ({ scrollTop }) => window.scrollTo(0, scrollTop) };
app.config.globalProperties.isPageVisible = true;
app.config.globalProperties.icon = (path) => __ICONS__[path];
app.mount("#app");
window.addEventListener("scroll", () => page.value.recordScroll(scrollY));
parent.ready(scenes, {
  select: (key, example) => {
    if (active.value === key && sample.value === example) page.value.reset();
    sample.value = example;
    active.value = key;
  },
  back: () => page.value.back(),
  role: () => page.value.changeRole(),
  open: () => page.value.reveal(),
});
