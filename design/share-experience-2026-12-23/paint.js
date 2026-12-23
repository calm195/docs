// 评审用离线合成器。只接收样例与本地素材，码位始终带有“示意”标记。
(() => {
  const features = [
    { name: "心愿广场", text: "找搭子、发心愿，回应同学的期待", icon: "fish" },
    { name: "悄悄话", text: "说说心事，给彼此一个抱抱", icon: "chat" },
    { name: "校园攻略", text: "看同学整理的生活与学习经验", icon: "book" },
    { name: "还愿墙", text: "读一读心愿实现后的故事", icon: "heart" },
  ];
  const setup = {
    brand: {
      name: "品牌分享",
      title: "鲤愿池",
      slogan: "在校园里，遇见同路人",
      intro: "找个搭子、说说心事，读一篇同学写的校园攻略。",
      items: features,
      invite: "打开鲤愿池",
      label: "首页",
    },
    wish: {
      name: "校园心愿",
      title: "想找一位晚自习搭子",
      body: "下周想在五山校区图书馆复习高数，晚饭后到闭馆前。有同样复习计划的同学，可以一起专注学习，休息时互相讲一道题。",
      meta: ["五山校区", "组队"],
      reward: "一句真诚感谢",
      topic: "#期末复习",
      time: "12 月 13 日 22:00 截止",
      invite: "看看如何应愿",
      label: "心愿广场",
    },
    box: {
      name: "任务盒",
      title: "请给平常的一周加一点新鲜感",
      body: "最近每天都在宿舍、教室和食堂之间打转。想试一件没做过的小事，最好在校园里就能完成。",
      topic: "#给我一道小任务",
      time: "5 月 18 日 20:00 开盒",
      invite: "来挂一张任务卡",
      label: "心愿广场",
      help: "想一件在校园里就能完成的小事，写给愿主。开盒前，愿主也看不到你写的内容。",
    },
    story: {
      name: "还愿故事",
      title: "寻找一起晨读的同学",
      body: "第一天，湖边只有两个人，两本书。后来多了一把折叠椅，几杯豆浆，还有等我们读完这一页才肯走的校园猫。现在，我们每周三都在同一棵树下见。",
      meta: ["五山校区", "组队"],
      topic: "#晨读计划",
      time: "11 月 15 日还愿",
      invite: "读完整故事",
      label: "还愿墙",
    },
    whisper: {
      name: "悄悄话",
      title: "傍晚的风刚刚好",
      body: "今天绕了点路，沿着小池塘慢慢走回宿舍。落叶在石板路上擦出一点声音，风也刚刚好。最近有点忙，终于发现哪怕只留给自己十分钟，也能慢慢把今天放下。🍂",
      help: "想回应这条心事？可以送一个抱抱，或在暖评里留一句鼓励。",
      invite: "读这条悄悄话",
      label: "悄悄话广场",
    },
    guide: {
      name: "校园攻略",
      title: "第一次来五山，怎么逛校园？",
      body: "从正门沿湖往北走，过桥就能看到湖心亭。傍晚从亭子返回，沿途的树荫适合停下来拍照。",
      meta: ["生活"],
      help: "打开攻略阅读图文，点收藏后可在「我的收藏」里随时找回。",
      invite: "打开图文攻略",
      label: "校园攻略",
    },
  };
  const segments = (s) =>
    Array.from(
      new Intl.Segmenter("zh", { granularity: "grapheme" }).segment(s),
      (v) => v.segment,
    );
  function sample(kind, state = "normal") {
    const d = { ...setup[kind], kind, state };
    if (state === "long" && kind !== "brand") {
      d.title += "，给每一个喜欢校园、愿意停下来听听彼此故事的你 🌿";
      d.body = d.body + " " + "和你分享这一刻。👩🏽‍🎓".repeat(12);
    }
    if (state === "empty") {
      d.meta = [];
      d.topic = "";
      d.reward = "";
      if (kind === "wish" || kind === "story") d.time = "";
      if (kind === "brand") d.items = features.slice(0, 1);
    }
    if (kind === "whisper") {
      const units = segments(d.body.trim().replace(/\s+/g, " "));
      d.excerpt = units.slice(0, 60).join("") + (units.length > 60 ? "…" : "");
      if (state === "closed")
        d.help = "这条心事已关闭暖评。你仍可以读完原文，送一个抱抱。";
      if (state === "notice") d.notice = "未经证实";
    }
    if (kind === "box" && state === "paused")
      Object.assign(d, {
        invite: "一起等开盒",
        help: "暂时不收新任务。等到开盒，再回来看看大家写下的小任务。",
      });
    if (kind === "box" && state === "opened")
      Object.assign(d, {
        time: "5 月 18 日 20:00 已开盒",
        invite: "来看看任务卡",
        help: "盒子已经打开。到原心愿看看公开的任务卡和愿主的完成反馈。",
      });
    if (kind === "guide" && state === "empty") d.invite = "打开校园攻略";
    if (kind === "wish" || kind === "story")
      d.excerpt = state === "hidden" ? "" : d.body;
    return d;
  }
  const load = (src) =>
    new Promise((yes, no) => {
      const i = new Image();
      i.onload = () => yes(i);
      i.onerror = no;
      i.src = src;
    });
  const amber = "#ae492e",
    ink = "#2f302b",
    dim = "#605d53",
    teal = "#24695f";
  const sans = '"PingFang SC","Microsoft YaHei",sans-serif',
    song = '"Songti SC","STSong","Noto Serif CJK SC",serif';
  function surface(w, h) {
    const el = document.createElement("canvas");
    el.width = w * 3;
    el.height = h * 3;
    const c = el.getContext("2d");
    c.scale(3, 3);
    c.textBaseline = "middle";
    function rect(x, y, w, h, r, fill) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fillStyle = fill;
      c.fill();
    }
    function txt(s, x, y, size, color = ink, weight = 400, family = sans) {
      c.font = weight + " " + size + "px " + family;
      c.fillStyle = color;
      c.fillText(s, x, y);
    }
    function lines(
      s,
      x,
      y,
      width,
      size,
      gap,
      limit,
      color = ink,
      weight = 400,
      family = sans,
    ) {
      if (!s) return 0;
      c.font = weight + " " + size + "px " + family;
      const a = [""];
      for (const ch of segments(s)) {
        let i = a.length - 1;
        if (c.measureText(a[i] + ch).width <= width) {
          a[i] += ch;
          continue;
        }
        if (i + 1 === limit) {
          const units = segments(a[i]);
          while (
            units.length &&
            c.measureText(units.join("") + "…").width > width
          )
            units.pop();
          a[i] = units.join("") + "…";
          break;
        }
        // 标点跟随前一个字，短末行尽量均分。每一行仍按实测字宽截断。
        if ("，。、？！：；）”」".includes(ch)) {
          const prev = segments(a[i]);
          const last = prev.pop();
          a[i] = prev.join("");
          a.push(last + ch);
        } else a.push(ch);
      }
      if (a.length === 2 && !a[1].endsWith("…") && segments(a[1]).length <= 3) {
        const first = segments(a[0]),
          end = segments(a[1]);
        const split = first.lastIndexOf("，") + 1;
        if (split >= first.length * 0.48 && split <= first.length * 0.72) {
          const tail = first.slice(split).concat(end);
          if (c.measureText(tail.join("")).width <= width) {
            first.splice(split);
            end.splice(0, end.length, ...tail);
          }
        }
        while (first.length > end.length + 1) {
          if (c.measureText(first.at(-1) + end.join("")).width > width) break;
          end.unshift(first.pop());
        }
        if ("，。、？！：；）”」".includes(end[0]) && first.length)
          end.unshift(first.pop());
        if (c.measureText(end.join("")).width <= width)
          a.splice(0, 2, first.join(""), end.join(""));
      }
      a.forEach((line, i) =>
        txt(line, x, y + i * gap, size, color, weight, family),
      );
      return a.length;
    }
    function picture(image, x, y, w, h, focus = 0.5) {
      const scale = Math.max(w / image.width, h / image.height);
      const sw = w / scale,
        sh = h / scale;
      c.drawImage(
        image,
        (image.width - sw) * focus,
        (image.height - sh) / 2,
        sw,
        sh,
        x,
        y,
        w,
        h,
      );
    }
    function dash(y) {
      c.save();
      c.setLineDash([3, 4]);
      c.strokeStyle = "#d7cbb9";
      c.beginPath();
      c.moveTo(24, y);
      c.lineTo(336, y);
      c.stroke();
      c.restore();
    }
    // 手绘占位图与真实微信码隔离，示意文字会一起留在下载的 PNG 上。
    function mark(x, y) {
      c.save();
      c.translate(x, y);
      rect(-45, -45, 90, 90, 45, "white");
      c.strokeStyle = "#40564f";
      c.lineWidth = 2.2;
      c.lineCap = "round";
      for (let j = 0; j < 43; j++) {
        c.rotate((2 * Math.PI) / 43);
        for (let i = 0; i < 4; i++) {
          if ((i * j + 3 * j + i) % 7 === 1) continue;
          c.beginPath();
          c.moveTo(20 + i * 5, 0);
          c.lineTo(20 + i * 5 + ((i * 7 + j * 3) % 5), 0);
          c.stroke();
        }
      }
      c.restore();
      rect(x - 17, y - 17, 34, 34, 17, "#fceae1");
      txt("示意", x - 12, y, 12, amber, 700);
    }
    function pill(text, x, y, bg = "#f9ede2", fg = amber) {
      c.font = "600 13px " + sans;
      const width = c.measureText(text).width + 21;
      rect(x, y - 12, width, 24, 12, bg);
      txt(text, x + 10, y, 13, fg, 600);
      return width + 7;
    }
    return {
      c,
      rect,
      txt,
      lines,
      picture,
      dash,
      mark,
      pill,
      png: () => el.toDataURL("image/png"),
    };
  }
  function sheet(d, art, tall) {
    const { c, rect, txt, lines, picture, dash, mark, pill, png } = surface(
      360,
      tall ? 540 : 288,
    );
    const { kind: k } = d,
      brand = k === "brand",
      box = k === "box",
      guide = k === "guide",
      whisper = k === "whisper",
      story = k === "story";
    const accent = whisper || story ? teal : amber;
    const paper = whisper || story ? "#f3f9f4" : "#fffbf4";
    rect(0, 0, 360, 540, 0, paper);
    if (guide && art.guide && !tall) {
      picture(art.guide, 0, 0, 360, 288);
      return png();
    }
    if (!tall && guide) return sheet(sample("brand"), art, false);
    const head = brand ? (tall ? 187 : 185) : tall ? 143 : 105;
    const photo = guide && art.guide ? art.guide : tall ? art.hero : art.cover;
    picture(photo, -12, -9, 384, head + 20, 0.73);
    const veil = c.createLinearGradient(0, head * 0.49, 0, head + 12);
    veil.addColorStop(0, paper + "00");
    veil.addColorStop(1, paper);
    rect(0, head * 0.49, 360, head * 0.51 + 15, 0, veil);
    if (box && art.box) {
      rect(0, 0, 360, head + 12, 0, paper);
      c.drawImage(art.box, 176, -3, head * 1.27, head * 1.05);
    }
    if (guide || photo !== art.pond) {
      const shade = c.createLinearGradient(0, 0, 245, 0);
      shade.addColorStop(0, paper);
      shade.addColorStop(1, paper + "00");
      rect(0, 0, 245, head + 12, 0, shade);
    }
    if (brand) {
      txt("鲤愿池", 23, 65, 40, "#792e20", 800, song);
      lines(d.slogan, 25, 113, 167, 16, 24, 2, "#774735", 650);
      if (!tall) {
        lines(d.intro, 25, 204, 309, 16, 24, 3, ink, 500);
        return png();
      }
      const count = lines(d.intro, 25, 192, 310, 15, 22, 3, dim);
      const start = 192 + 22 * count + 15,
        step = Math.min(52, (413 - start) / Math.max(1, d.items.length));
      d.items.forEach((v, i) => {
        const y = start + i * step;
        txt("0" + (i + 1), 25, y, 14, i % 2 ? teal : amber, 700, song);
        txt(v.name, 55, y, 15, ink, 700);
        lines(v.text, 128, y, 207, 12, 16, 2, dim);
      });
    } else {
      txt("鲤愿池", 23, 30, 17, accent, 800, song);
      rect(24, 50, 20, 2, 1, accent);
      txt(d.name, 23, head - 20, tall ? 29 : 24, accent, 800, song);
      const start = tall ? 163 : 128;
      const rows = lines(
        d.title,
        23,
        start,
        314,
        tall ? 24 : 22,
        tall ? 33 : 29,
        2,
        ink,
        750,
      );
      let y = start + (rows - 1) * (tall ? 33 : 29) + (tall ? 40 : 36);
      if (box) {
        txt(d.time, 24, y, tall ? 18 : 16, accent, 700);
        if (tall) lines(d.help, 24, y + 46, 312, 16, 27, 4, dim);
        else txt(d.invite, 24, 249, 17, ink, 650);
      } else if (whisper) {
        lines(
          d.excerpt,
          24,
          y,
          312,
          tall ? 16 : 14,
          tall ? 25 : 21,
          tall ? 4 : 3,
          dim,
        );
        if (d.notice) txt(d.notice, 24, tall ? 344 : 266, 13, "#8c5c10", 600);
        if (tall) lines(d.help, 24, 375, 312, 14, 21, 2, teal, 600);
      } else if (guide) {
        pill(d.meta?.[0] || "校园攻略", 24, y);
        lines(d.help, 24, y + 46, 310, 16, 26, 3, dim);
      } else {
        let x = 24;
        for (const tag of d.meta || [])
          x += pill(tag, x, y, story ? "#deefe9" : "#f8e9db", accent);
        if (d.topic) txt(d.topic, x + 2, y, 14, teal, 600);
        if (tall) {
          const top = y + (x > 24 || d.topic ? 39 : 0);
          if (d.excerpt)
            lines(d.excerpt, 24, top, 312, 16, 25, story ? 5 : 4, dim);
          else
            lines(
              story
                ? "心愿后来怎么样了？扫码读一读愿主亲自写下的后续。"
                : "扫码读完整心愿。想帮忙的话，在详情页点「我来应愿」，写下你的想法。",
              24,
              top,
              310,
              16,
              26,
              3,
              dim,
            );
          if (d.reward) txt("报答  ·  " + d.reward, 24, 380, 14, dim, 600);
          if (d.time) txt(d.time, 24, 405, 15, accent, 650);
        } else {
          txt(
            story ? "来看心愿的后续" : d.time || d.invite,
            24,
            247,
            16,
            accent,
            650,
          );
        }
      }
      if (!tall) return png();
    }
    dash(428);
    txt(d.invite, 24, 471, 19, accent, 700);
    txt("微信扫码或长按识别小程序码", 24, 502, 13, dim, 500);
    mark(291, 484);
    return png();
  }
  async function render(d, assets) {
    const pond = await load(assets.pond);
    const art = { pond, hero: pond, cover: pond };
    for (const key of ["hero", "cover", "guide", "box"]) {
      if (assets[key] && assets[key] !== assets.pond)
        art[key] = await load(assets[key]);
    }
    return { native: sheet(d, art, false), poster: sheet(d, art, true) };
  }
  window.sharePaint = {
    sample,
    render,
    renderBrand: (opts) => render({ ...sample("brand"), ...opts }, opts),
    renderWish: (opts) =>
      render(
        sample("wish", opts.excerpt === false ? "hidden" : "normal"),
        opts,
      ),
  };
})();
