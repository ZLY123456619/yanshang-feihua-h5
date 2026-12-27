/* 《檐上飞花》10页素雅电子画册交互脚本（已设置禁止滑动翻页） */
(function () {
  "use strict";

  const TOTAL = 10;
  let currentPage = 1;
  let eraseInited = false;
  let eraseDone = false;
  let galIdx = 0;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const SITES = {
    quanzhou: {
      tag: "福建泉州 · 闽南源流",
      title: "泉州通淮关岳庙",
      body: "屋脊飞翘，彩瓷双龙和戏曲人物排得很密，是闽南地区保留得比较完好的剪瓷雕庙宇。",
      url: "https://baike.baidu.com/item/%E6%B3%89%E5%B7%9E%E9%80%9A%E6%B7%AE%E5%85%B3%E5%B2%B3%E5%BA%99",
      linkText: "关岳庙百科",
    },
    zhangzhou: {
      tag: "福建漳州 · 渡海港口",
      title: "漳州东山关帝庙",
      body: "清代不少泉漳和潮汕的匠人从这里过海去台湾，把剪瓷雕手艺和彩碗带到了对岸。",
      url: "https://baike.baidu.com/item/%E4%B8%9C%E5%B1%B1%E5%85%B3%E5%B8%9D%E5%BA%99",
      linkText: "关帝庙百科",
    },
    taipei: {
      tag: "台湾台北 · 匠派传承",
      title: "台北大龙峒保安宫",
      body: "早期由同安移民合建，重修时请来泉漳匠师施作剪黏，屋脊双龙至今颜色依旧鲜亮。",
      url: "https://baike.baidu.com/item/%E5%A4%A7%E9%BE%99%E5%B3%92%E4%BF%9D%E5%AE%89%E5%AE%AB",
      linkText: "保安宫百科",
    },
    lukang: {
      tag: "台湾彰化 · 港口古刹",
      title: "鹿港龙山寺",
      body: "台湾现存较完整的清代泉州匠派古刹之一，当年的海贸带来了上好的釉彩瓷碗。",
      url: "https://baike.baidu.com/item/%E9%B9%BF%E6%B8%AF%E9%BE%99%E5%B1%B1%E5%AF%BA",
      linkText: "龙山寺百科",
    },
  };

  const TOOLS = {
    bowl: {
      title: "薄釉彩瓷碗",
      img: "assets/IMG-03_ref_blue_white_bowl.jpg",
      desc: "老匠人常挑薄胎彩釉碗作原料，高温烧出来的青花、红釉、绿釉不怕海风日晒，比普通颜料耐久得多。",
    },
    shears: {
      title: "弯口铁剪",
      img: "assets/IMG-04_cutting_shears.jpg",
      desc: "铁剪的嘴微微带弯，方便顺着碗身弧度一点点啃剪，剪出来的花瓣自带立体翘度。",
    },
    plaster: {
      title: "牡蛎壳灰塑",
      img: "assets/IMG-05_plaster_base.jpg",
      desc: "沿海潮湿多台风，匠人先用铁线搭骨架，再把牡蛎壳灰拌麻筋糊成底胎，干透后非常结实。",
    },
    shards: {
      title: "分色碎瓷片",
      img: "assets/IMG-17_ceramic_shards_pack.jpg",
      desc: "剪好的瓷片按颜色和形状分类放好：青花做浪花、红釉拼牡丹、孔雀绿剪叶子，拼起来像立体贴画。",
    },
  };

  const STEPS = {
    knock: {
      img: "assets/IMG-03_ref_blue_white_bowl.jpg",
      title: "先挑薄胎彩碗，轻轻敲成大块瓷片",
      desc: "早期多用窑厂的次品碗或旧彩碗。青花、胭脂红、孔雀绿等高温釉色非常耐海风，贴在屋顶几十年依然透亮。",
    },
    cut: {
      img: "assets/IMG-04_cutting_shears.jpg",
      title: "拿弯口铁剪顺着弧度修出形状",
      desc: "花瓣要圆鼓、龙鳞要整齐、叶子带微弯。一片片仔细修剪，再趁灰胎还没干透的时候赶紧嵌进去。",
    },
  };

  const MOTIFS = [
    {
      img: "assets/IMG-12_motif_phoenix.jpg",
      title: "凤栖牡丹 · 富贵长春",
      desc: "闽台古厝和庙宇常见的正脊题材。孔雀绿瓷片作凤羽，红釉瓷片作花瓣，寓意家宅和美、福寿绵长。",
      src: "插画复刻：凤栖牡丹立体瓷浮雕",
    },
    {
      img: "assets/IMG-13_ref_liushi_dragon.jpg",
      title: "苍龙清供 · 启文护宅",
      desc: "拍自台湾新北十四张刘氏家庙启文堂的龙边墙堵。游龙配插花宝瓶，寓意平安富贵、子孙兴旺。",
      src: "实拍来源：Wikimedia Commons · 丘崈（CC0）",
    },
    {
      img: "assets/IMG-14_ref_qiyou_jiqing.jpg",
      title: "祈求吉庆 · 谐音祝福",
      desc: "作品里人物手执军旗、绣球、方戟与古磬，连起来正好谐音“祈求吉庆”，是很典型的民间彩瓷表达。",
      src: "实拍来源：Wikimedia Commons · 丘崈（CC0）",
    },
  ];

  const GALLERY = [
    {
      src: "assets/IMG-07_ref_quanzhou_guanyue.jpg",
      title: "泉州通淮关岳庙 · 剪瓷雕屋脊",
      desc: "三川殿屋脊双龙戏珠、层叠燕尾，是闽南地区代表性的剪瓷雕实景。",
      lic: "Wikimedia Commons · Ariel Steiner（CC BY-SA 2.5）",
    },
    {
      src: "assets/IMG-08_ref_hsinchu_chenghuang.jpg",
      title: "台湾新竹都城隍庙 · 三川殿剪黏",
      desc: "蓝天下的双龙和宝塔非常华丽，整体格局和泉州古庙看得出是一脉相承。",
      lic: "Wikimedia Commons · Deepblue5042（CC BY-SA 3.0）",
    },
    {
      src: "assets/IMG-09_ref_penghu_dragon.jpg",
      title: "澎湖天后宫 · 双龙剪粘特写",
      desc: "拉近看能清楚见到一片片绿釉弧形瓷鳞，层层叠嵌在龙身上。",
      lic: "Wikimedia Commons · 舟集工作室（CC BY-SA 4.0）",
    },
    {
      src: "assets/IMG-11_ref_jintang_jiannian.jpg",
      title: "台南佳里金唐殿 · 何金龙剪黏",
      desc: "色彩鲜亮、动态夸张，展现了技艺渡海到台湾后的地方特色。",
      lic: "Wikimedia Commons · 王綉敏（CC BY-SA 4.0）",
    },
    {
      src: "assets/IMG-13_ref_liushi_dragon.jpg",
      title: "十四张刘氏家庙启文堂 · 龙边剪黏",
      desc: "宗祠墙堵里的祥龙与清供宝瓶，寄托着平安与护宅的心愿。",
      lic: "Wikimedia Commons · 丘崈（CC0）",
    },
    {
      src: "assets/IMG-14_ref_qiyou_jiqing.jpg",
      title: "谢振发 · 《祈求吉庆》剪黏",
      desc: "旗、球、戟、磬四件器物组成谐音祝福，在两岸门堵上都很常见。",
      lic: "Wikimedia Commons · 丘崈（CC0）",
    },
  ];

  const PRESETS = {
    phoenix: {
      quoteTitle: "凤栖牡丹",
      quoteText: "丹凤栖檐迎暖日，花开富贵映朱门。",
      items: [
        { src: "assets/sprites/phoenix_cutout.png", x: 50, y: 31, w: 30, rot: 0 },
        { src: "assets/sprites/shard_09.png", x: 25, y: 38, w: 15, rot: -6 },
        { src: "assets/sprites/shard_10.png", x: 75, y: 38, w: 15, rot: 6 },
      ],
    },
    cloud: {
      quoteTitle: "祥云青花",
      quoteText: "一湾碧波连两岸，青花瓷韵入云端。",
      items: [
        { src: "assets/sprites/shard_01.png", x: 50, y: 33, w: 18, rot: 12 },
        { src: "assets/sprites/shard_09.png", x: 29, y: 37, w: 17, rot: -8 },
        { src: "assets/sprites/shard_10.png", x: 71, y: 37, w: 17, rot: 8 },
        { src: "assets/sprites/shard_11.png", x: 16, y: 40, w: 13, rot: -10 },
        { src: "assets/sprites/shard_12.png", x: 84, y: 40, w: 13, rot: 10 },
      ],
    },
    flora: {
      quoteTitle: "红花翠叶",
      quoteText: "碎瓷点作檐上花，风雨百年不褪色。",
      items: [
        { src: "assets/sprites/shard_07.png", x: 50, y: 34, w: 17, rot: 0 },
        { src: "assets/sprites/shard_03.png", x: 34, y: 42, w: 15, rot: -22 },
        { src: "assets/sprites/shard_04.png", x: 66, y: 42, w: 15, rot: 22 },
        { src: "assets/sprites/shard_05.png", x: 20, y: 46, w: 14, rot: -14 },
        { src: "assets/sprites/shard_06.png", x: 80, y: 46, w: 14, rot: 14 },
      ],
    },
  };

  // 画布等比适配屏幕
  function fitStage() {
    const scale = Math.min(window.innerWidth / 640, window.innerHeight / 1260);
    $("#stage").style.transform = `scale(${scale.toFixed(4)})`;
  }
  window.addEventListener("resize", fitStage);
  fitStage();

  // 翻页（禁止滑动翻页，仅按钮触发）
  function goToPage(n) {
    const target = Math.max(1, Math.min(TOTAL, Number(n)));
    if (target === currentPage) return;
    currentPage = target;
    $$(".page").forEach((el) => el.classList.toggle("active", Number(el.dataset.page) === target));
    $("#page-indicator").textContent = `${target} / ${TOTAL}`;
    if (target === 5 && !eraseInited) initEraseCanvas();
  }
  window.__H5 = { goToPage, getPage: () => currentPage };

  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (g) goToPage(g.dataset.goto);
    if (e.target.closest("[data-close-info]")) closeInfo();
    if (e.target.closest("[data-close-gal]")) closeGallery();
  });

  // 背景音乐控制
  $("#btn-music").addEventListener("click", () => {
    const on = window.bgmPlayer.toggle();
    $("#btn-music").classList.toggle("on", on);
  });
  const tryStartMusic = (e) => {
    if (e.target && e.target.closest("#btn-music")) return;
    window.bgmPlayer.autoStart((on) => $("#btn-music").classList.toggle("on", on));
  };
  document.addEventListener("pointerdown", tryStartMusic, { passive: true });
  document.addEventListener("click", tryStartMusic, { passive: true });

  // 通用弹窗
  function openInfo(html) {
    $("#info-body").innerHTML = html;
    $("#info-modal").classList.add("open");
    $("#info-modal").setAttribute("aria-hidden", "false");
  }
  function closeInfo() {
    $("#info-modal").classList.remove("open");
    $("#info-modal").setAttribute("aria-hidden", "true");
  }
  $("#btn-close-info").addEventListener("click", closeInfo);

  // P02 地图点选
  $$(".pin").forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = SITES[btn.dataset.site];
      if (!s) return;
      btn.classList.add("seen");
      $("#site-tag").textContent = s.tag;
      $("#site-title").textContent = s.title;
      $("#site-body").textContent = s.body;
      const a = $("#site-link");
      a.href = s.url;
      a.textContent = `${s.linkText} ↗`;
    });
  });

  // P03 器物弹窗
  $$(".tool-card").forEach((card) => {
    card.addEventListener("click", () => {
      const t = TOOLS[card.dataset.tool];
      if (!t) return;
      openInfo(`<h3>${t.title}</h3><img src="${t.img}" class="photo-tone" alt="${t.title}" /><p>${t.desc}</p>`);
    });
  });

  // P04 步骤切换
  $$(".step-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = STEPS[btn.dataset.step];
      if (!d) return;
      $$(".step-btn").forEach((b) => b.classList.toggle("active", b === btn));
      $("#step-img").src = d.img;
      $("#step-title").textContent = d.title;
      $("#step-desc").textContent = d.desc;
    });
  });

  // P05 涂抹擦除画布
  function drawPlasterMask() {
    const cvs = $("#erase-canvas");
    const ctx = cvs.getContext("2d", { willReadFrequently: true });
    eraseDone = false;
    cvs.classList.remove("cleared");
    $("#erase-tip").classList.remove("hide");
    $("#erase-pct").textContent = "0%";
    $("#erase-fill").style.width = "0%";
    $("#erase-done-note").textContent = "以灰为骨，嵌瓷成花";

    const fillFallback = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#E6DEC9";
      ctx.fillRect(0, 0, cvs.width, cvs.height);
    };

    if (window.ERASE_BASE_DATA) {
      const im = new Image();
      im.onload = () => {
        ctx.globalCompositeOperation = "source-over";
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        ctx.drawImage(im, 0, 0, cvs.width, cvs.height);
      };
      im.onerror = fillFallback;
      im.src = window.ERASE_BASE_DATA;
    } else {
      fillFallback();
    }
  }

  function initEraseCanvas() {
    if (eraseInited) return;
    eraseInited = true;
    const cvs = $("#erase-canvas");
    const ctx = cvs.getContext("2d", { willReadFrequently: true });
    drawPlasterMask();

    let drawing = false;
    let last = null;
    let tick = 0;

    function pt(e) {
      const r = cvs.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * cvs.width,
        y: ((e.clientY - r.top) / r.height) * cvs.height,
      };
    }

    function eraseAt(p) {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 84;
      ctx.beginPath();
      if (last) { ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); }
      else { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.5, p.y + 0.5); }
      ctx.stroke();
      ctx.restore();
      last = p;
    }

    function updatePct() {
      try {
        const d = ctx.getImageData(0, 0, cvs.width, cvs.height).data;
        let cleared = 0, total = 0;
        for (let i = 3; i < d.length; i += 64) {
          total++;
          if (d[i] < 100) cleared++;
        }
        const pct = Math.min(100, Math.round((cleared / total) * 100));
        $("#erase-pct").textContent = `${pct}%`;
        $("#erase-fill").style.width = `${pct}%`;
        if (pct >= 62 && !eraseDone) {
          eraseDone = true;
          cvs.classList.add("cleared");
          $("#erase-tip").classList.add("hide");
          $("#erase-done-note").textContent = "已全部擦开，彩瓷牡丹盛放";
        }
      } catch (e) {}
    }

    cvs.addEventListener("pointerdown", (e) => {
      if (eraseDone) return;
      drawing = true;
      last = null;
      $("#erase-tip").classList.add("hide");
      cvs.setPointerCapture(e.pointerId);
      eraseAt(pt(e));
      updatePct();
    });
    cvs.addEventListener("pointermove", (e) => {
      if (!drawing || eraseDone) return;
      eraseAt(pt(e));
      tick++;
      if (tick % 4 === 0) updatePct();
    });
    const stop = () => {
      if (!drawing) return;
      drawing = false;
      last = null;
      updatePct();
    };
    cvs.addEventListener("pointerup", stop);
    cvs.addEventListener("pointercancel", stop);

    $("#btn-erase-reset").addEventListener("click", drawPlasterMask);
    $("#btn-erase-show").addEventListener("click", () => {
      eraseDone = true;
      cvs.classList.add("cleared");
      $("#erase-tip").classList.add("hide");
      $("#erase-pct").textContent = "100%";
      $("#erase-fill").style.width = "100%";
      $("#erase-done-note").textContent = "已展示彩瓷牡丹成品";
    });
  }

  // P06 左右图片对比
  const cmpBox = $("#compare-box");
  let cmpDrag = false;
  function moveCompare(e) {
    const r = cmpBox.getBoundingClientRect();
    const p = Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100));
    $("#cmp-clip").style.clipPath = `inset(0 ${100 - p}% 0 0)`;
    $("#cmp-line").style.left = `${p}%`;
  }
  cmpBox.addEventListener("pointerdown", (e) => {
    cmpDrag = true;
    cmpBox.setPointerCapture(e.pointerId);
    moveCompare(e);
  });
  cmpBox.addEventListener("pointermove", (e) => { if (cmpDrag) moveCompare(e); });
  cmpBox.addEventListener("pointerup", () => { cmpDrag = false; });
  cmpBox.addEventListener("pointercancel", () => { cmpDrag = false; });

  // 弹出式 6 图画廊
  function renderGallery() {
    const item = GALLERY[galIdx];
    $("#gal-count").textContent = `${galIdx + 1} / ${GALLERY.length}`;
    $("#gal-img").src = item.src;
    $("#gal-img").alt = item.title;
    $("#gal-title").textContent = item.title;
    $("#gal-desc").textContent = item.desc;
    $("#gal-lic").textContent = item.lic;
    $$(".gal-dot").forEach((d, i) => d.classList.toggle("active", i === galIdx));
  }
  function openGallery(start = 0) {
    galIdx = (start + GALLERY.length) % GALLERY.length;
    renderGallery();
    $("#gallery-modal").classList.add("open");
    $("#gallery-modal").setAttribute("aria-hidden", "false");
  }
  function closeGallery() {
    $("#gallery-modal").classList.remove("open");
    $("#gallery-modal").setAttribute("aria-hidden", "true");
  }
  $("#gal-dots").innerHTML = GALLERY.map((_, i) => `<button type="button" class="gal-dot" data-g="${i}" aria-label="第${i + 1}张"></button>`).join("");
  $("#gal-dots").addEventListener("click", (e) => {
    const d = e.target.closest("[data-g]");
    if (!d) return;
    galIdx = Number(d.dataset.g);
    renderGallery();
  });
  $("#gal-prev").addEventListener("click", () => { galIdx = (galIdx - 1 + GALLERY.length) % GALLERY.length; renderGallery(); });
  $("#gal-next").addEventListener("click", () => { galIdx = (galIdx + 1) % GALLERY.length; renderGallery(); });
  $("#btn-close-gal").addEventListener("click", closeGallery);
  $("#btn-open-gallery-1").addEventListener("click", () => openGallery(0));
  $("#btn-open-gallery-2").addEventListener("click", () => openGallery(3));

  // P08 祥瑞切换
  $$(".m-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = MOTIFS[Number(btn.dataset.m)];
      if (!m) return;
      $$(".m-tab").forEach((b) => b.classList.toggle("active", b === btn));
      $("#motif-img").src = m.img;
      $("#motif-title").textContent = m.title;
      $("#motif-desc").textContent = m.desc;
      $("#motif-src").textContent = m.src;
    });
  });

  // P09 屋脊纹样试搭切换
  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    $$(".p-btn").forEach((b) => b.classList.toggle("active", b.dataset.preset === key));
    $("#roof-deco-layer").innerHTML = p.items.map(
      (it) => `<img class="rd-item" src="${it.src}" alt="" style="left:${it.x}%;top:${it.y}%;width:${it.w}%;transform:translate(-50%,-50%) rotate(${it.rot}deg);" />`
    ).join("");
    $("#preset-quote").innerHTML = `<strong>${p.quoteTitle}</strong><span>${p.quoteText}</span>`;
  }
  $$(".p-btn").forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
  applyPreset("phoenix");

  // P10 素材来源弹窗
  $("#btn-credits").addEventListener("click", () => {
    openInfo(`
      <h3>素材来源与致谢</h3>
      <p style="font-size:17px;">本作品使用 18 张图片（11 张定制插画 + 7 张公开授权古建与博物实拍）及古箫循环背景音乐：</p>
      <ul class="src-list">
        <li><a href="https://commons.wikimedia.org/wiki/File:Bowl_with_dragons_above_waves,_anonymous,_c._1700_-_c._1724.jpeg" target="_blank" rel="noopener noreferrer">荷兰国立博物馆《清康熙青花海水龙纹碗》</a>（CC0）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:Quanzhou_Tonghuai_Guanyue_Miao_2005-08-11.jpg" target="_blank" rel="noopener noreferrer">泉州通淮关岳庙</a> — Ariel Steiner（CC BY-SA 2.5）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:%E6%96%B0%E7%AB%B9%E9%83%BD%E5%9F%8E%E9%9A%8D%E5%BB%9F%E4%B8%89%E5%B7%9D%E6%AE%BF%E5%89%AA%E7%B2%98.JPG" target="_blank" rel="noopener noreferrer">新竹都城隍庙三川殿</a> — Deepblue5042（CC BY-SA 3.0）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE%EF%BD%9C%E9%9B%99%E9%BE%8D%E5%89%AA%E7%B2%98%E4%B9%8B%E4%B8%80.jpg" target="_blank" rel="noopener noreferrer">澎湖天后宫双龙剪粘</a> — 舟集工作室（CC BY-SA 4.0）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:%E5%8F%B0%E5%8D%97%E4%BD%B3%E9%87%8C%E5%8D%80%E9%87%91%E5%94%90%E6%AE%BF%E5%B1%8B%E8%A7%92%E5%89%AA%E7%B2%98.jpg" target="_blank" rel="noopener noreferrer">台南佳里金唐殿剪黏</a> — 王綉敏（CC BY-SA 4.0）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:%E5%8D%81%E5%9B%9B%E5%BC%B5%E5%8A%89%E6%B0%8F%E5%AE%B6%E5%BB%9F%E5%95%9F%E6%96%87%E5%A0%82%E9%BE%8D%E9%82%8A%E5%89%AA%E9%BB%8F.jpg" target="_blank" rel="noopener noreferrer">十四张刘氏家庙龙边剪黏</a> — 丘崈（CC0）</li>
        <li><a href="https://commons.wikimedia.org/wiki/File:%E8%AC%9D%E6%8C%AF%E7%99%BC%E6%89%80%E4%BD%9C%E7%A5%88%E6%B1%82%E5%90%89%E6%85%B6%E5%89%AA%E9%BB%8F.jpg" target="_blank" rel="noopener noreferrer">谢振发《祈求吉庆》</a> — 丘崈（CC0）</li>
        <li>背景音乐：古箫曲《古箫吟风曲》（淡入淡出循环版）</li>
      </ul>
    `);
  });

  // 预绘制擦除页底图
  initEraseCanvas();
})();
