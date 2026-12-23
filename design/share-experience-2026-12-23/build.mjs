// 使用主小程序的组件、主题和插画，编译为清除业务依赖的离线评审稿。
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";

const detailDraft = process.argv.includes("--detail-r2")
  ? (await import("./detail-r2.mjs")).detailDraft
  : null;
const dir = fileURLToPath(new URL(".", import.meta.url));
const mini = resolve(dir, "../../../liyuanci-miniprogram-uniapp");
const fromMini = (path) =>
  pathToFileURL(resolve(mini, "node_modules", path)).href;
const { build } = await import(fromMini("vite/dist/node/index.js"));
const { default: vue } = await import(
  fromMini("@vitejs/plugin-vue/dist/index.mjs")
);
const read = (path) => readFileSync(resolve(dir, path), "utf8");
function data(name) {
  const type = { png: "png", jpg: "jpeg", svg: "svg+xml" }[
    name.split(".").at(-1)
  ];
  return (
    "data:image/" +
    type +
    ";base64," +
    readFileSync(resolve(mini, "src/static", name)).toString("base64")
  );
}
const art = {
  pond: data("illustrations/pond.jpg"),
  pavilion: data("illustrations/pavilion.png"),
  logo: data("illustrations/brand-koi.png"),
  old: data("share-cover.png"),
  box: data("illustrations/box.svg"),
  openBox: data("illustrations/open-box.svg"),
};
for (const name of [
  "fish",
  "heart",
  "chat",
  "book",
  "send",
  "thumb-up",
  "gift",
  "eye",
  "star",
  "home",
  "chevron",
  "entry-wish",
  "entry-buddy",
  "entry-whisper",
])
  art["/static/icons/" + name + ".svg"] = data("icons/" + name + ".svg");
const preview = {
  name: "share-review",
  enforce: "pre",
  transform(source, id) {
    if (detailDraft && id.endsWith("/Studio.vue")) return detailDraft(source, id);
    if (detailDraft && id.endsWith("/SharePreview.vue")) source = detailDraft(source, id);
    if (id.endsWith("/BrandSharePreview.vue")) {
      source = source
        .replace(/import \{ isShareBrowseOnly \}.*\n/, "")
        .replace("isShareBrowseOnly()", "false");
    }
    if (!id.endsWith(".vue") || !id.startsWith(mini)) return;
    return source
      .replace(/<(\/?)(?:scroll-)?view\b/g, "<$1div")
      .replace(/<(\/?)text\b/g, "<$1span")
      .replace(/<image\b/g, "<img")
      .replace(/(\.capsule|\.app-sheet-heading) text/g, "$1 span")
      .replace(
        / src="\/static\/([^"]+)"/g,
        (_, path) => ' src="' + data(path) + '"',
      )
      .replace(/:src="(`\/static\/icons[^"]+)"/g, ':src="icon($1)"')
      .replace(/\x60\$\{size\}rpx\x60/g, "size/7.5+'cqw'");
  },
};
const result = await build({
  configFile: false,
  envFile: false,
  root: mini,
  logLevel: "error",
  plugins: [preview, vue({ template: { transformAssetUrls: false } })],
  resolve: {
    alias: {
      "@": resolve(mini, "src"),
      vue: resolve(mini, "node_modules/vue/dist/vue.runtime.esm-bundler.js"),
      pinia: resolve(mini, "node_modules/pinia/dist/pinia.mjs"),
    },
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    __VUE_OPTIONS_API__: true,
    __VUE_PROD_DEVTOOLS__: false,
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
  },
  build: {
    write: false,
    minify: "esbuild",
    cssMinify: false,
    lib: {
      entry: resolve(dir, "web.js"),
      name: "ShareReview",
      formats: ["iife"],
    },
  },
});
const { output } = Array.isArray(result) ? result[0] : result;
const js = output.find((o) => o.type === "chunk").code;
const css = output
  .find((o) => o.fileName.endsWith(".css"))
  .source.replace(
    /(-?\d+(?:\.\d+)?)rpx/g,
    (_, size) => Number(size) / 7.5 + "cqw",
  );
const html =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>鲤愿池 · 分享设计</title><style>' +
  css +
  read("studio.css") +
  '</style><div id="app"></div><script>window.__ART__=' +
  JSON.stringify(art) +
  ";" +
  read("paint.js") +
  ";" +
  "\n" +
  js.replace(/<\/script/gi, "<\\/script") +
  "</script></html>";
writeFileSync(resolve(dir, detailDraft ? "detail-r2.html" : "index.html"), html);
