import { createApp } from "vue";
import { createPinia } from "pinia";
import Studio from "./Studio.vue";
window.uni = {
  getStorageSync: () => null,
  setStorageSync: () => {},
  setNavigationBarColor: () => {},
  setBackgroundColor: () => {},
  setBackgroundTextStyle: () => {},
};
const app = createApp(Studio);
app.use(createPinia());
app.config.globalProperties.icon = (path) => window.__ART__[path];
app.config.globalProperties.isPageVisible = true;
app.mount("#app");
