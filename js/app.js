/* ============================================================================
 * 《檐上飞花》闽台剪瓷雕与剪黏同源工艺 H5 交互核心脚本
 * 覆盖：等比舞台缩放 / 12页翻页状态机 / 交互区防误滑锁 / P01-P12全互动 / Canvas 2D藏书票
 * ============================================================================ */
(function () {
  "use strict";

  const TOTAL_PAGES = 12;
  const STAGE_W = 640;
  const STAGE_H = 1260;

  // 页面目录清单
  const TOC_PAGES = [
    { page: 1, title: "封面 · 檐上惊鸿", act: "第一幕" },
    { page: 2, title: "渡海 · 一脉相传", act: "第一幕" },
    { page: 3, title: "开箱 · 匠艺四宝", act: "第二幕" },
    { page: 4, title: "敲瓷 · 碎作繁花", act: "第二幕" },
    { page: 5, title: "剪瓷 · 因弧就势", act: "第二幕" },
    { page: 6, title: "嵌片 · 灰塑生花", act: "第二幕" },
    { page: 7, title: "对照 · 双岸飞檐", act: "第三幕" },
    { page: 8, title: "辨析 · 同艺异彩", act: "第三幕" },
    { page: 9, title: "解读 · 檐上祥瑞", act: "第三幕" },
    { page: 10, title: "工坊 · 饰我飞檐", act: "第四幕" },
    { page: 11, title: "共鸣 · 灯火双岸", act: "第四幕" },
    { page: 12, title: "尾页 · 檐上吉兆", act: "第四幕" },
  ];

  // P02 地图四处坐标数据
  const MAP_SITES = {
    quanzhou: {
      tag: "左岸源流 · 福建泉州",
      title: "泉州通淮关岳庙",
      body: "福建省文物保护单位。三川殿屋脊高耸飞翘，彩瓷双龙、戏曲人物牌头繁密华丽，是闽南“剪瓷雕”极具代表性的活态样本。",
    },
    zhangzhou: {
      tag: "左岸源流 · 福建漳州",
      title: "漳州东山关帝庙",
      body: "闽粤交界剪瓷雕重镇。清代以降，大批漳泉与潮汕匠师自此携弯口铁剪与彩瓷碗东渡黑水沟，将飞檐技艺播撒全岛。",
    },
    taipei: {
      tag: "右岸传承 · 台湾台北",
      title: "台北大龙峒保安宫",
      body: "清代由同安移民集资兴建，重修时邀泉漳名匠驻场施作剪黏，屋脊双龙与八仙人物历经海风依旧熠熠生辉。",
    },
    lukang: {
      tag: "右岸传承 · 台湾彰化",
      title: "鹿港龙山寺",
      body: "台湾保存最完整的清代泉州匠派古刹之一，“一府二鹿”海贸往来带来精良釉碗，成就了剪黏工艺在台湾的繁华落地。",
    },
  };

  // P03 匠艺四宝科普
  const TOOL_INFO = {
    bowl: {
      title: "壹 · 选瓷：薄胎釉面青花碗",
      img: "assets/IMG-03_ref_blue_white_bowl.jpg",
      body: "早期剪瓷雕匠人常精选清代民窑薄釉彩碗或窑厂残次瓷器作原料：青花靛、胭脂红、孔雀绿、描金黄等高温釉色历经百年日晒雨淋与海峡咸雾而不褪色，远胜普通彩绘。",
    },
    shears: {
      title: "贰 · 钳剪：传统锻铁弯口瓷剪",
      img: "assets/IMG-04_cutting_shears.jpg",
      body: "不同于平面马赛克的平直切割，剪瓷雕讲究“因弧就势”。匠人手持特制锻铁弯口瓷剪，顺着碗腹圆弧逐小口啃剪，令一片花瓣或龙鳞天生带有饱满弧度与反光。",
    },
    plaster: {
      title: "叁 · 塑骨：铁线骨架与牡蛎壳灰",
      img: "assets/IMG-05_plaster_base.jpg",
      body: "沿海古建多台风高湿，匠人以粗铜/铁丝扎出骨架，再以煅烧牡蛎壳灰拌麻筋、红糖水捣制成黏韧“灰塑”胎底。其固化后坚如石块且透气耐潮，守护彩瓷百年不坠。",
    },
    palette: {
      title: "肆 · 彩釉：分色分类 · 依色排布",
      img: "assets/IMG-17_ceramic_shards_pack.jpg",
      body: "敲碎与修剪后的瓷片按色泽、弧度分格盛放：青花绘浪与鳞、胭脂红作牡丹花瓣、孔雀绿裁翠叶、描金黄点龙睛花蕊，宛如立体版的矿物工笔调色盘。",
    },
  };

  // P05 裁剪部位
  const SNIP_DATA = {
    petal: {
      img: "assets/sprites/shard_03.png",
      title: "碗腹深弧 → 胭脂牡丹瓣",
      desc: "利用瓷碗腹部天然圆鼓弧度，弯口铁剪沿釉边逐小口啃剪，嵌上屋脊便自带饱满立体光影。",
    },
    scale: {
      img: "assets/sprites/shard_07.png",
      title: "碗壁弧段 → 描金龙鳞片",
      desc: "取规整弧片剪成鱼鳞状，由龙尾向龙头层层叠压嵌贴，正午日光下鳞甲闪耀如活龙腾云。",
    },
    leaf: {
      img: "assets/sprites/shard_05.png",
      title: "碗沿微曲 → 孔雀翠叶",
      desc: "借碗沿轻盈外撇的曲线剪出锯齿叶缘，叶尖微翘，令屋脊花枝在蓝天衬托下生动欲飞。",
    },
  };

  // P07 双岸实证文案
  const EV_TEXT = {
    ridge: "<strong>燕尾翘脊弧：</strong>左右两幅实拍均采用闽南标志性“三川燕尾脊”，脊尾如燕双叉优雅上扬，借飞檐轻盈弧势消解砖石庙宇的厚重感，并称谓“剪瓷雕”与“剪黏”。",
    dragon: "<strong>双龙护珠构图：</strong>泉州通淮关岳庙与新竹都城隍庙均严守中轴对称，屋脊正中塑双龙抢珠或七层宝塔，展现跨越海峡的共同空间审美与护宅祈安信仰。",
    penghu: "<strong>澎湖双龙微距：</strong>已为您弹出澎湖天后宫屋顶绿釉双龙剪粘高清特写，近看四爪古制龙身与片片弧面瓷鳞咬合细节。",
  };

  // P08 两大匠派对比数据
  const SCHOOL_DATA = {
    minnan: [
      { label: "地域分布", value: "泉州、漳州、厦门及晋江南安古厝群" },
      { label: "技艺称谓", value: "“剪瓷雕”——强调以剪代刀、雕瓷成景" },
      { label: "代表特征", value: "用料朴雅端庄，青花与灰塑白留白相映" },
      { label: "抗风智慧", value: "牡蛎壳灰扎实收边，造型稳健耐台风" },
    ],
    taiwan: [
      { label: "地域分布", value: "台南、鹿港、大稻埕、新竹及澎湖古庙" },
      { label: "技艺称谓", value: "“剪黏”——点明先剪瓷、后黏灰之工序" },
      { label: "代表特征", value: "何金龙/洪坤福脉络，彩釉艳丽且具戏剧张力" },
      { label: "在地演进", value: "后期融入彩色薄玻璃，夜灯下折射愈加流光" },
    ],
  };

  // P10 装饰精灵清单（ID 与 CANVAS_ASSETS.shards 下标精确对应）
  const WORKSHOP_ITEMS = [
    { id: "phoenix", label: "凤栖牡丹", cat: "hero", src: "assets/sprites/phoenix_cutout.png", defaultW: 29, isPhoenix: true },
    { id: "s01", idx: 0, label: "青花甲", cat: "sky", src: "assets/sprites/shard_01.png", defaultW: 13 },
    { id: "s02", idx: 1, label: "青花乙", cat: "sky", src: "assets/sprites/shard_02.png", defaultW: 13 },
    { id: "s03", idx: 2, label: "牡丹瓣甲", cat: "flora", src: "assets/sprites/shard_03.png", defaultW: 13 },
    { id: "s04", idx: 3, label: "牡丹瓣乙", cat: "flora", src: "assets/sprites/shard_04.png", defaultW: 13 },
    { id: "s05", idx: 4, label: "翠叶甲", cat: "flora", src: "assets/sprites/shard_05.png", defaultW: 12 },
    { id: "s06", idx: 5, label: "翠叶乙", cat: "flora", src: "assets/sprites/shard_06.png", defaultW: 12 },
    { id: "s07", idx: 6, label: "金龙鳞甲", cat: "sky", src: "assets/sprites/shard_07.png", defaultW: 14 },
    { id: "s08", idx: 7, label: "金龙鳞乙", cat: "sky", src: "assets/sprites/shard_08.png", defaultW: 14 },
    { id: "s09", idx: 8, label: "祥云甲", cat: "sky", src: "assets/sprites/shard_09.png", defaultW: 15 },
    { id: "s10", idx: 9, label: "祥云乙", cat: "sky", src: "assets/sprites/shard_10.png", defaultW: 15 },
    { id: "s11", idx: 10, label: "青花浪甲", cat: "sky", src: "assets/sprites/shard_11.png", defaultW: 14 },
    { id: "s12", idx: 11, label: "青花浪乙", cat: "sky", src: "assets/sprites/shard_12.png", defaultW: 14 },
  ];

  // 经典推荐构图（基于屋脊框 588×558 精确贴合燕尾脊中轴）
  const CLASSIC_PRESET = [
    { itemId: "phoenix", x: 50, y: 31, scale: 1.0, rot: 0, flip: false },
    { itemId: "s09", x: 26, y: 36, scale: 0.95, rot: -6, flip: false },
    { itemId: "s10", x: 74, y: 36, scale: 0.95, rot: 6, flip: false },
    { itemId: "s03", x: 35, y: 46, scale: 0.88, rot: -22, flip: false },
    { itemId: "s04", x: 65, y: 46, scale: 0.88, rot: 22, flip: false },
    { itemId: "s05", x: 23, y: 49, scale: 0.85, rot: -15, flip: false },
    { itemId: "s06", x: 77, y: 49, scale: 0.85, rot: 15, flip: false },
    { itemId: "s11", x: 14, y: 37, scale: 0.78, rot: -10, flip: false },
    { itemId: "s12", x: 86, y: 37, scale: 0.78, rot: 10, flip: false },
  ];

  // P12 藏书票祝福语
  const BLESSINGS = [
    { short: "花开富贵", line1: "丹凤栖檐迎暖日", line2: "花开富贵映朱门" },
    { short: "双岸平安", line1: "一轮明月照海峡", line2: "两厢燕尾共平安" },
    { short: "匠艺常青", line1: "碎瓷千片巧成艺", line2: "匠心百载守常青" },
    { short: "檐上生花", line1: "仰观古厝迎风笑", line2: "指尖生花寄吉兆" },
  ];

  // Global state
  const state = {
    currentPage: 1,
    visitedSites: new Set(),
    bowlTaps: 0,
    bowlShattered: false,
    peonySealed: false,
    motifIdx: 0,
    placedPieces: [],
    selectedUid: null,
    uidSeq: 1,
    roofSnapshotDataUrl: null,
    nightLit: false,
    blessingIdx: 0,
    signer: "",
    bookmarkNo: "NO.2026-" + String(Math.floor(1000 + Math.random() * 8999)),
  };

  // Cached Canvas Image objects (Data URIs -> zero taint!)
  const cachedImgs = { blankRoof: null, bookmarkFrame: null, phoenix: null, shards: [] };

  // ── Helper UI Functions ──
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg, ms = 1800) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), ms);
  }

  function openModal(html) {
    $("#modal-body").innerHTML = html;
    $("#modal").classList.add("open");
    $("#modal").setAttribute("aria-hidden", "false");
  }
  function closeModal() {
    $("#modal").classList.remove("open");
    $("#modal").setAttribute("aria-hidden", "true");
  }

  // ── Stage Responsive Scaling (640×1260 logical canvas) ──
  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isDesktop = vw >= 960;
    const padX = isDesktop ? 24 : 0;
    const padY = isDesktop ? 24 : 0;
    const scale = Math.min((vw - padX) / STAGE_W, (vh - padY) / STAGE_H);
    const stage = $("#stage");
    stage.style.transform = `scale(${scale.toFixed(4)})`;
    window.__STAGE_SCALE = scale;
  }
  window.addEventListener("resize", fitStage);
  fitStage();

  // ── Page Navigation State Machine ──
  function goToPage(n) {
    const target = Math.max(1, Math.min(TOTAL_PAGES, Number(n)));
    if (target === state.currentPage) return;
    window.soundEngine.autoUnlock();

    const prev = state.currentPage;
    state.currentPage = target;

    $$(".page").forEach((el) => {
      const p = Number(el.dataset.page);
      el.classList.remove("active", "prev");
      if (p === target) el.classList.add("active");
      else if (p < target) el.classList.add("prev");
    });

    $("#top-progress").style.width = `${(target / TOTAL_PAGES) * 100}%`;
    const pad = String(target).padStart(2, "0");
    $("#hud-page-label").textContent = `${pad} / 12 · 目录`;

    $$(".toc-item").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.page) === target);
    });

    // Trigger page entry side effects
    if (target === 11) {
      startNightParticles();
      if (!state.nightLit && prev === 10) {
        setTimeout(() => lightUpNight(true), 600);
      }
    }
    if (target === 12) {
      buildRoofSnapshot(() => renderBookmarkCanvas());
    }
    if (target !== 10) {
      selectPiece(null);
    }
  }

  // Expose minimal debug hook for verification
  window.__H5 = { goToPage, getState: () => state };

  // Global button bindings: data-goto
  document.addEventListener("click", (e) => {
    const gotoBtn = e.target.closest("[data-goto]");
    if (gotoBtn) {
      window.soundEngine.playChime(659.25, 0.045, 0.22);
      goToPage(gotoBtn.dataset.goto);
      return;
    }
    if (e.target.closest("[data-close-modal]")) closeModal();
    if (e.target.closest("[data-close-toc]")) toggleToc(false);
  });

  // TOC Drawer
  function initToc() {
    const list = $("#toc-list");
    list.innerHTML = TOC_PAGES.map(
      (item) => `
        <button type="button" class="toc-item ${item.page === 1 ? "active" : ""}" data-page="${item.page}">
          <span class="t-num">P${String(item.page).padStart(2, "0")}</span>
          <span>${item.title}</span>
          <span class="t-act">${item.act}</span>
        </button>`
    ).join("");
    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".toc-item");
      if (!btn) return;
      toggleToc(false);
      goToPage(btn.dataset.page);
    });
    $("#btn-toc").addEventListener("click", () => toggleToc(true));
    $("#btn-close-toc").addEventListener("click", () => toggleToc(false));
    $("#btn-toc-credits").addEventListener("click", () => {
      toggleToc(false);
      openCreditsModal();
    });
  }
  function toggleToc(open) {
    $("#toc-drawer").classList.toggle("open", open);
    $("#toc-drawer").setAttribute("aria-hidden", String(!open));
  }

  // Audio Toggle
  $("#btn-audio").addEventListener("click", () => {
    const on = window.soundEngine.toggle();
    $("#btn-audio").classList.toggle("on", on);
    showToast(on ? "已开启古箫配乐与工艺音效" : "已静音");
  });

  // Auto-start ancient xiao BGM on first user gesture (unless user clicked #btn-audio directly)
  const onFirstGesture = (e) => {
    if (e.target && e.target.closest("#btn-audio")) return;
    window.soundEngine.autoStartOnce((on) => {
      $("#btn-audio").classList.toggle("on", on);
    });
  };
  document.addEventListener("pointerdown", onFirstGesture, { passive: true });
  document.addEventListener("touchstart", onFirstGesture, { passive: true });
  document.addEventListener("click", onFirstGesture, { passive: true });

  $("#btn-close-modal").addEventListener("click", closeModal);

  // Swipe / Wheel / Keyboard Navigation (strictly locked inside [data-lock-swipe="true"])
  let swipeStartY = null;
  let swipeLocked = false;
  const stageEl = $("#stage");

  stageEl.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    swipeLocked = !!e.target.closest('[data-lock-swipe="true"], .toc-drawer, .modal');
    swipeStartY = swipeLocked ? null : e.touches[0].clientY;
  }, { passive: true });

  stageEl.addEventListener("touchend", (e) => {
    if (swipeStartY === null || swipeLocked) return;
    const dy = swipeStartY - e.changedTouches[0].clientY;
    swipeStartY = null;
    if (Math.abs(dy) > 62) {
      goToPage(dy > 0 ? state.currentPage + 1 : state.currentPage - 1);
    }
  }, { passive: true });

  let wheelLock = false;
  window.addEventListener("wheel", (e) => {
    if (wheelLock || $("#modal").classList.contains("open") || $("#toc-drawer").classList.contains("open")) return;
    if (e.target.closest(".tray-grid, .toc-list, .modal-card")) return;
    if (Math.abs(e.deltaY) < 35) return;
    wheelLock = true;
    goToPage(e.deltaY > 0 ? state.currentPage + 1 : state.currentPage - 1);
    setTimeout(() => { wheelLock = false; }, 520);
  }, { passive: true });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowDown" || e.key === "PageDown") goToPage(state.currentPage + 1);
    if (e.key === "ArrowUp" || e.key === "PageUp") goToPage(state.currentPage - 1);
    if (e.key === "Escape") { closeModal(); toggleToc(false); }
  });

  // ── P02: Taiwan Strait Map Pins ──
  function initMap() {
    $$(".map-pin").forEach((pin) => {
      pin.addEventListener("click", () => {
        const key = pin.dataset.site;
        const info = MAP_SITES[key];
        if (!info) return;
        state.visitedSites.add(key);
        pin.classList.add("visited");
        window.soundEngine.playChime(784, 0.055, 0.3);
        $("#map-card-tag").textContent = info.tag;
        $("#map-card-title").textContent = info.title;
        $("#map-card-body").textContent = info.body;
        $("#map-progress").textContent = `已探访 ${state.visitedSites.size} / 4`;
        if (state.visitedSites.size === 4) {
          showToast("两岸四处代表古庙已全部探访！");
        }
      });
    });
  }

  // ── P03: Tool Cards Modal ──
  function initTools() {
    $$(".tool-card").forEach((card) => {
      card.addEventListener("click", () => {
        const info = TOOL_INFO[card.dataset.tool];
        if (!info) return;
        card.classList.add("seen");
        window.soundEngine.playChime(659.25, 0.05, 0.25);
        openModal(`
          <h3>${info.title}</h3>
          <img class="modal-pic photo-warm" src="${info.img}" alt="${info.title}" />
          <p>${info.body}</p>
        `);
      });
    });
  }

  // ── P04: Porcelain Bowl Tap & Shatter ──
  function initBowl() {
    const burstLayer = $("#shard-burst-layer");
    // Pre-build 12 real transparent shard elements arranged in a blooming wreath
    const wreath = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const dist = i % 2 === 0 ? 176 : 132;
      const tx = Math.cos(ang) * dist;
      const ty = Math.sin(ang) * dist * 0.78;
      const img = document.createElement("img");
      img.src = `assets/sprites/shard_${String(i + 1).padStart(2, "0")}.png`;
      img.className = "burst-shard";
      img.alt = "";
      img.dataset.tx = tx.toFixed(1);
      img.dataset.ty = ty.toFixed(1);
      img.dataset.rot = String((i * 37) % 360 - 180);
      burstLayer.appendChild(img);
      wreath.push(img);
    }

    function spawnRipple(clientX, clientY) {
      const rect = $("#bowl-arena").getBoundingClientRect();
      const s = window.__STAGE_SCALE || 1;
      const x = (clientX - rect.left) / s;
      const y = (clientY - rect.top) / s;
      const r = document.createElement("span");
      r.className = "tap-ripple";
      r.style.left = `${x}px`;
      r.style.top = `${y}px`;
      $("#tap-ripple-layer").appendChild(r);
      setTimeout(() => r.remove(), 750);
    }

    function updateBeads() {
      $$("#tap-beads .bead").forEach((b) => {
        b.classList.toggle("lit", Number(b.dataset.b) <= state.bowlTaps);
      });
      $("#tap-count-label").textContent = `叩击进度 ${state.bowlTaps} / 3`;
    }

    function resetBowl() {
      state.bowlTaps = 0;
      state.bowlShattered = false;
      updateBeads();
      const bv = $("#bowl-visual");
      bv.classList.remove("crack-1", "crack-2", "shattered", "shake");
      $("#bowl-tap-prompt").classList.remove("hide");
      $("#bowl-tap-prompt").textContent = "轻叩碗身";
      $("#shatter-quote").classList.remove("show");
      wreath.forEach((el) => {
        el.classList.remove("bloom");
        el.style.transform = "translate(0px, 0px) scale(0.3) rotate(0deg)";
      });
    }

    $("#bowl-btn").addEventListener("click", (e) => {
      if (state.bowlShattered) return;
      state.bowlTaps = Math.min(3, state.bowlTaps + 1);
      updateBeads();
      spawnRipple(e.clientX, e.clientY);
      const bv = $("#bowl-visual");
      bv.classList.remove("shake");
      void bv.offsetWidth;
      bv.classList.add("shake");

      if (state.bowlTaps === 1) {
        window.soundEngine.playPorcelainTap(1);
        bv.classList.add("crack-1");
        $("#bowl-tap-prompt").textContent = "初闻清音，再叩一击";
      } else if (state.bowlTaps === 2) {
        window.soundEngine.playPorcelainTap(2);
        bv.classList.add("crack-2");
        $("#bowl-tap-prompt").textContent = "冰裂将开，最后一叩";
      } else {
        state.bowlShattered = true;
        window.soundEngine.playShatter();
        bv.classList.add("shattered");
        $("#bowl-tap-prompt").classList.add("hide");
        wreath.forEach((el, idx) => {
          setTimeout(() => {
            el.classList.add("bloom");
            el.style.transform = `translate(${el.dataset.tx}px, ${el.dataset.ty}px) scale(1) rotate(${el.dataset.rot}deg)`;
          }, idx * 24);
        });
        setTimeout(() => $("#shatter-quote").classList.add("show"), 420);
      }
    });

    $("#btn-reset-bowl").addEventListener("click", resetBowl);
  }

  // ── P05: Snip Tabs ──
  function initSnip() {
    $$(".snip-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const info = SNIP_DATA[btn.dataset.snip];
        if (!info) return;
        $$(".snip-tab").forEach((b) => b.classList.toggle("active", b === btn));
        window.soundEngine.playSnip();
        const img = $("#mag-img");
        img.classList.remove("pop");
        img.src = info.img;
        void img.offsetWidth;
        img.classList.add("pop");
        $("#mag-title").textContent = info.title;
        $("#mag-desc").textContent = info.desc;
      });
    });
  }

  // ── P06: Peony Plaster-to-Porcelain Reveal ──
  function initPeony() {
    const slider = $("#peony-slider");
    const stage = $("#peony-stage");

    function applyPct(val) {
      const p = Math.max(0, Math.min(100, Math.round(val)));
      slider.value = String(p);
      $("#peony-top-clip").style.clipPath = `inset(0 ${100 - p}% 0 0)`;
      $("#peony-divider").style.left = `${p}%`;
      $("#peony-pct").textContent = `${p}%`;

      const step = p < 25 ? 0 : p < 55 ? 1 : p < 90 ? 2 : 3;
      $$("#stage-pills .s-pill").forEach((el) => el.classList.toggle("active", Number(el.dataset.s) === step));

      if (p >= 96) {
        $("#peony-status-msg").textContent = "已成就彩瓷盛放牡丹！";
        if (!state.peonySealed) {
          state.peonySealed = true;
          $("#peony-shimmer").classList.remove("play");
          void $("#peony-shimmer").offsetWidth;
          $("#peony-shimmer").classList.add("play");
          $("#peony-seal").classList.add("stamped");
          window.soundEngine.playSealComplete();
          showToast("艺成！牡丹满嵌彩瓷盛放");
        }
      } else {
        $("#peony-status-msg").textContent = "拖动至 100% 点亮「艺成」朱印";
      }
    }

    slider.addEventListener("input", () => applyPct(slider.value));

    let dragging = false;
    function moveFromEvent(e) {
      const rect = stage.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      applyPct(pct);
    }
    stage.addEventListener("pointerdown", (e) => {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      moveFromEvent(e);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      moveFromEvent(e);
    });
    stage.addEventListener("pointerup", () => { dragging = false; });
    stage.addEventListener("pointercancel", () => { dragging = false; });

    applyPct(28);
  }

  // ── P07: Real-Photo Twin-Shore Curtain Compare ──
  function initCurtain() {
    const box = $("#curtain-box");
    const clip = $("#curtain-left-clip");
    const bar = $("#curtain-bar");
    let pct = 50;

    function setSplit(val) {
      pct = Math.max(4, Math.min(96, val));
      clip.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      bar.style.left = `${pct}%`;
    }

    let dragging = false;
    function move(e) {
      const rect = box.getBoundingClientRect();
      setSplit(((e.clientX - rect.left) / rect.width) * 100);
    }
    box.addEventListener("pointerdown", (e) => {
      dragging = true;
      box.setPointerCapture(e.pointerId);
      move(e);
    });
    box.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      move(e);
    });
    box.addEventListener("pointerup", () => { dragging = false; });
    box.addEventListener("pointercancel", () => { dragging = false; });

    $$(".ev-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.ev;
        $$(".ev-card").forEach((b) => b.classList.toggle("active", b === btn));
        $("#ev-detail-box").innerHTML = EV_TEXT[key];
        window.soundEngine.playChime(698, 0.045, 0.2);
        if (key === "ridge") setSplit(50);
        if (key === "dragon") setSplit(32);
        if (key === "penghu") {
          openModal(`
            <h3>澎湖天后宫 · 双龙剪粘微距特写</h3>
            <img class="modal-pic photo-warm" src="assets/IMG-09_ref_penghu_dragon.jpg" alt="澎湖天后宫双龙剪粘特写" />
            <p>实拍展现台湾海岛古庙标志性的孔雀绿釉龙鳞：匠人将薄瓷碗片剪成弧形鱼鳞，逐层叠嵌在灰塑龙身上，遵循传统四爪形制，迎海风日照闪烁凛然神采。</p>
            <p style="font-size:16px;color:#665C55;">来源：Wikimedia Commons · 摄影 舟集工作室（CC BY-SA 4.0）</p>
          `);
        }
      });
    });
  }

  // ── P08: School Tabs & Jintang Modal ──
  function initSchools() {
    function renderSchool(key) {
      const list = SCHOOL_DATA[key];
      $("#school-panel").innerHTML = list.map(
        (c) => `<div class="school-cell"><span>${c.label}</span><strong>${c.value}</strong></div>`
      ).join("");
    }
    renderSchool("minnan");

    $$(".school-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".school-tab").forEach((b) => b.classList.toggle("active", b === btn));
        renderSchool(btn.dataset.school);
        window.soundEngine.playChime(587.33, 0.04, 0.2);
      });
    });

    $("#btn-open-jintang").addEventListener("click", () => {
      openModal(`
        <h3>台南佳里金唐殿 · 何金龙派屋角剪黏</h3>
        <img class="modal-pic photo-warm" src="assets/IMG-11_ref_jintang_jiannian.jpg" alt="台南佳里金唐殿何金龙剪黏" />
        <p>台南佳里金唐殿将古物、对联与“何金龙剪黏”并称镇殿三宝。何金龙传承自潮汕—闽南一脉，赴台后在色彩与人物动态上大胆革新，成为台湾剪黏艺术的里程碑。</p>
        <p style="font-size:16px;color:#665C55;">来源：Wikimedia Commons · 摄影 王綉敏（CC BY-SA 4.0）</p>
      `);
    });
  }

  // ── P09: 3D Motif Flip Cards ──
  function initMotifs() {
    const cards = $$(".flip-card");
    const dots = $$("#motif-dots .dot");

    function showCard(idx) {
      state.motifIdx = (idx + cards.length) % cards.length;
      cards.forEach((c, i) => {
        c.classList.toggle("active-card", i === state.motifIdx);
        if (i !== state.motifIdx) c.classList.remove("flipped");
      });
      dots.forEach((d, i) => d.classList.toggle("active", i === state.motifIdx));
    }

    cards.forEach((c) => {
      c.addEventListener("click", () => {
        c.classList.toggle("flipped");
        window.soundEngine.playChime(523.25, 0.04, 0.18);
      });
    });
    $("#motif-prev").addEventListener("click", () => showCard(state.motifIdx - 1));
    $("#motif-next").addEventListener("click", () => showCard(state.motifIdx + 1));
    dots.forEach((d) => d.addEventListener("click", () => showCard(Number(d.dataset.d))));
  }

  // ── P10: Interactive Roof Workshop (Drag / Scale / Rotate / Flip / Preset) ──
  function initWorkshop() {
    const trayGrid = $("#tray-grid");
    const placedLayer = $("#roof-placed-layer");
    const canvasBox = $("#roof-canvas-box");
    const toolbar = $("#piece-toolbar");

    function renderTray(cat = "all") {
      const filtered = cat === "all" ? WORKSHOP_ITEMS : WORKSHOP_ITEMS.filter((x) => x.cat === cat);
      trayGrid.innerHTML = filtered.map(
        (item) => `
          <button type="button" class="tray-item" data-add="${item.id}" title="点击添加 ${item.label}">
            <img src="${item.src}" alt="${item.label}" draggable="false" />
            <span>${item.label}</span>
          </button>`
      ).join("");
    }
    renderTray("all");

    $$(".cat-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".cat-tab").forEach((b) => b.classList.toggle("active", b === btn));
        renderTray(btn.dataset.cat);
      });
    });

    trayGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add]");
      if (!btn) return;
      const def = WORKSHOP_ITEMS.find((x) => x.id === btn.dataset.add);
      if (!def) return;
      const jitterX = (Math.random() - 0.5) * 28;
      const jitterY = (Math.random() - 0.5) * 14;
      addPiece(def.id, 50 + jitterX, 38 + jitterY, 1.0, 0, false, true);
      window.soundEngine.playPlaceTile();
    });

    function addPiece(itemId, xPct, yPct, scale = 1, rot = 0, flip = false, autoSelect = false) {
      const def = WORKSHOP_ITEMS.find((x) => x.id === itemId);
      if (!def) return;
      const uid = state.uidSeq++;
      const piece = { uid, itemId, xPct, yPct, wPct: def.defaultW, scale, rot, flip };
      state.placedPieces.push(piece);
      $("#roof-drop-guide").classList.add("hide");

      const el = document.createElement("div");
      el.className = "placed-piece";
      el.dataset.uid = String(uid);
      el.innerHTML = `<img src="${def.src}" alt="${def.label}" draggable="false" />`;
      applyPieceStyle(el, piece);
      placedLayer.appendChild(el);

      bindPieceDrag(el, piece);
      if (autoSelect) selectPiece(uid);
    }

    function applyPieceStyle(el, p) {
      el.style.left = `${p.xPct}%`;
      el.style.top = `${p.yPct}%`;
      el.style.width = `${p.wPct * p.scale}%`;
      const img = el.querySelector("img");
      img.style.transform = `rotate(${p.rot}deg) scaleX(${p.flip ? -1 : 1})`;
    }

    function bindPieceDrag(el, piece) {
      let dragging = false;
      let startX = 0, startY = 0, origXPct = 0, origYPct = 0;

      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        selectPiece(piece.uid);
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origXPct = piece.xPct;
        origYPct = piece.yPct;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const rect = canvasBox.getBoundingClientRect();
        const dxPct = ((e.clientX - startX) / rect.width) * 100;
        const dyPct = ((e.clientY - startY) / rect.height) * 100;
        piece.xPct = Math.max(6, Math.min(94, origXPct + dxPct));
        piece.yPct = Math.max(8, Math.min(92, origYPct + dyPct));
        applyPieceStyle(el, piece);
      });
      el.addEventListener("pointerup", () => {
        if (dragging) {
          dragging = false;
          window.soundEngine.playPlaceTile();
        }
      });
      el.addEventListener("pointercancel", () => { dragging = false; });
    }

    canvasBox.addEventListener("pointerdown", (e) => {
      if (e.target === canvasBox || e.target === placedLayer) {
        selectPiece(null);
      }
    });

    toolbar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (!btn || state.selectedUid === null) return;
      const idx = state.placedPieces.findIndex((p) => p.uid === state.selectedUid);
      if (idx < 0) return;
      const piece = state.placedPieces[idx];
      const el = placedLayer.querySelector(`[data-uid="${piece.uid}"]`);
      const act = btn.dataset.act;
      if (act === "scaleUp") piece.scale = Math.min(2.0, piece.scale + 0.14);
      if (act === "scaleDown") piece.scale = Math.max(0.45, piece.scale - 0.14);
      if (act === "rotL") piece.rot -= 15;
      if (act === "rotR") piece.rot += 15;
      if (act === "flip") piece.flip = !piece.flip;
      if (act === "del") {
        state.placedPieces.splice(idx, 1);
        el?.remove();
        selectPiece(null);
        if (state.placedPieces.length === 0) $("#roof-drop-guide").classList.remove("hide");
        return;
      }
      if (el) applyPieceStyle(el, piece);
      window.soundEngine.playChime(784, 0.03, 0.12);
    });

    function clearRoof() {
      state.placedPieces = [];
      placedLayer.innerHTML = "";
      selectPiece(null);
      $("#roof-drop-guide").classList.remove("hide");
    }

    function applyPreset(showMsg = true) {
      clearRoof();
      CLASSIC_PRESET.forEach((p) => addPiece(p.itemId, p.x, p.y, p.scale, p.rot, p.flip, false));
      if (showMsg) {
        window.soundEngine.playSealComplete();
        showToast("已摆入经典「凤栖燕尾」格局，可继续拖动微调");
      }
    }

    $("#btn-clear-roof").addEventListener("click", () => {
      clearRoof();
      showToast("屋脊已清空");
    });
    $("#btn-preset-roof").addEventListener("click", () => applyPreset(true));

    // Pre-populate a tasteful subtle starter so the canvas feels immediately alive? Keep bare with clear guide per plan!
    $("#btn-finish-roof").addEventListener("click", () => {
      if (state.placedPieces.length === 0) {
        applyPreset(false);
        showToast("已为您自动配上经典「凤栖燕尾」作品");
      }
      buildRoofSnapshot(() => {
        window.soundEngine.playSealComplete();
        goToPage(11);
      });
    });

    // Expose preset trigger if P12 needs fallback
    window.__applyClassicPreset = () => applyPreset(false);
  }

  function selectPiece(uid) {
    state.selectedUid = uid;
    $$(".placed-piece").forEach((el) => el.classList.toggle("selected", Number(el.dataset.uid) === uid));
    const toolbar = $("#piece-toolbar");
    toolbar.classList.toggle("show", uid !== null);
    toolbar.setAttribute("aria-hidden", String(uid === null));
  }

  // ── P11: Night Lanterns & Particle Canvas ──
  let nightAnimStarted = false;
  function startNightParticles() {
    if (nightAnimStarted) return;
    nightAnimStarted = true;
    const cvs = $("#night-particles");
    const ctx = cvs.getContext("2d");
    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * 640,
      y: Math.random() * 1260,
      r: 1.5 + Math.random() * 3.4,
      vy: 0.35 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.35,
      a: 0.25 + Math.random() * 0.6,
    }));
    function tick() {
      if (state.currentPage === 11) {
        ctx.clearRect(0, 0, 640, 1260);
        const boost = state.nightLit ? 1.45 : 0.7;
        particles.forEach((p) => {
          p.y -= p.vy * boost;
          p.x += p.vx;
          if (p.y < -12) { p.y = 1272; p.x = Math.random() * 640; }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (state.nightLit ? 1.25 : 0.9), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 138, ${Math.min(1, p.a * boost)})`;
          ctx.shadowColor = "rgba(255, 210, 102, 0.9)";
          ctx.shadowBlur = 10;
          ctx.fill();
        });
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  function lightUpNight(silent = false) {
    state.nightLit = true;
    $("#p11").classList.add("night-lit");
    $("#p11-bg").classList.add("lit");
    const btn = $("#btn-light-up");
    btn.classList.add("done");
    $("#lantern-label").textContent = "双岸灯火已共鸣 ✨";
    if (!silent) {
      window.soundEngine.playSealComplete();
    }
  }
  $("#btn-light-up").addEventListener("click", () => lightUpNight(false));

  // ── Canvas Asset Preloader (Data URIs -> Taint-free export!) ──
  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  async function ensureCanvasAssets() {
    if (cachedImgs.bookmarkFrame) return;
    const ca = window.CANVAS_ASSETS;
    if (!ca) return;
    const [blankRoof, bookmarkFrame, phoenix, ...shards] = await Promise.all([
      loadImg(ca.blankRoof),
      loadImg(ca.bookmarkFrame),
      loadImg(ca.phoenix),
      ...ca.shards.map((s) => loadImg(s)),
    ]);
    cachedImgs.blankRoof = blankRoof;
    cachedImgs.bookmarkFrame = bookmarkFrame;
    cachedImgs.phoenix = phoenix;
    cachedImgs.shards = shards;
  }

  // Exact match to P10 .roof-canvas-box (588×558, IMG-15 object-fit: cover; object-position: center 44%)
  async function buildRoofSnapshot(cb) {
    await ensureCanvasAssets();
    if (!cachedImgs.blankRoof) { if (cb) cb(); return; }
    const W = 588, H = 558;
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const ctx = off.getContext("2d");

    const bg = cachedImgs.blankRoof;
    const scaleCover = Math.max(W / bg.width, H / bg.height);
    const dw = bg.width * scaleCover;
    const dh = bg.height * scaleCover;
    const dx = (W - dw) * 0.5;
    const dy = (H - dh) * 0.44;
    ctx.drawImage(bg, dx, dy, dw, dh);

    const list = state.placedPieces.length ? state.placedPieces : CLASSIC_PRESET.map((p) => {
      const def = WORKSHOP_ITEMS.find((x) => x.id === p.itemId);
      return { itemId: p.itemId, xPct: p.x, yPct: p.y, wPct: def.defaultW, scale: p.scale, rot: p.rot, flip: p.flip };
    });

    list.forEach((p) => {
      const def = WORKSHOP_ITEMS.find((x) => x.id === p.itemId);
      const im = def.isPhoenix ? cachedImgs.phoenix : cachedImgs.shards[def.idx];
      if (!im) return;
      const drawW = (p.wPct * p.scale / 100) * W;
      const drawH = drawW * (im.height / im.width);
      const cx = (p.xPct / 100) * W;
      const cy = (p.yPct / 100) * H;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.scale(p.flip ? -1 : 1, 1);
      ctx.shadowColor = "rgba(44, 38, 35, 0.25)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(im, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    });

    state.roofSnapshotDataUrl = off.toDataURL("image/png");
    if (cb) cb();
  }

  // ── P12: Bookmark Canvas 2D Compositor (640×1138) ──
  async function renderBookmarkCanvas() {
    await ensureCanvasAssets();
    const cvs = $("#bookmark-canvas");
    const ctx = cvs.getContext("2d");
    const W = cvs.width, H = cvs.height;

    ctx.fillStyle = "#F4EFE6";
    ctx.fillRect(0, 0, W, H);
    if (cachedImgs.bookmarkFrame) {
      ctx.drawImage(cachedImgs.bookmarkFrame, 0, 0, W, H);
    }

    // Top Header inside clean frame box (x: 10%..90%, y: 18%..93%)
    ctx.textAlign = "center";
    ctx.fillStyle = "#1F4E79";
    ctx.font = '700 36px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif';
    ctx.fillText("檐 上 吉 兆", W / 2, 276);

    ctx.fillStyle = "#B83B2A";
    ctx.font = '600 18px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText("闽南剪瓷雕 · 台湾剪黏同源藏书票", W / 2, 308);

    // Thin gold hairline + serial
    ctx.strokeStyle = "#D99B26";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(140, 326);
    ctx.lineTo(W - 140, 326);
    ctx.stroke();

    ctx.fillStyle = "#7D7066";
    ctx.font = '500 15px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(state.bookmarkNo, W / 2, 349);

    // Draw user's decorated roof artwork card
    const cardX = 96, cardY = 368, cardW = 448, cardH = 412;
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.shadowColor = "rgba(31, 78, 121, 0.14)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    roundRect(ctx, cardX - 8, cardY - 8, cardW + 16, cardH + 16, 12);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#D8CFC2";
    ctx.lineWidth = 1.5;
    roundRect(ctx, cardX - 8, cardY - 8, cardW + 16, cardH + 16, 12);
    ctx.stroke();

    if (state.roofSnapshotDataUrl) {
      const snap = await loadImg(state.roofSnapshotDataUrl);
      ctx.save();
      roundRect(ctx, cardX, cardY, cardW, cardH, 8);
      ctx.clip();
      ctx.drawImage(snap, cardX, cardY, cardW, cardH);
      ctx.restore();
    }

    // Selected blessing couplet
    const b = BLESSINGS[state.blessingIdx];
    ctx.fillStyle = "#B83B2A";
    ctx.font = '700 28px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif';
    ctx.fillText(b.line1, W / 2, 842);
    ctx.fillStyle = "#1F4E79";
    ctx.fillText(b.line2, W / 2, 880);

    // Signer & date left, vermilion seal right
    const now = new Date();
    const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
    ctx.textAlign = "left";
    ctx.fillStyle = "#2C2623";
    ctx.font = '600 20px "PingFang SC", "Microsoft YaHei", sans-serif';
    const signerTxt = state.signer.trim() ? `题赠：${state.signer.trim()}` : "题赠：古厝寻踪人";
    ctx.fillText(signerTxt, 108, 938);
    ctx.fillStyle = "#6B615A";
    ctx.font = '400 17px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`制于 ${dateStr} · 岁在丙午`, 108, 968);

    // Seal stamp
    const sx = 466, sy = 910, ss = 68;
    ctx.fillStyle = "#B83B2A";
    roundRect(ctx, sx, sy, ss, ss, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, sx + 5, sy + 5, ss - 10, ss - 10, 4);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = '700 20px "Songti SC", "STSong", "SimSun", serif';
    ctx.fillText("檐上", sx + ss / 2, sy + 30);
    ctx.fillText("吉兆", sx + ss / 2, sy + 55);

    ctx.fillStyle = "#8C8176";
    ctx.font = '400 14px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText("《檐上飞花》闽台地域文化融媒体实训作品", W / 2, 1004);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function initBookmark() {
    $$("#blessing-pills .bless-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.blessingIdx = Number(btn.dataset.b);
        $$("#blessing-pills .bless-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderBookmarkCanvas();
        window.soundEngine.playChime(659.25, 0.035, 0.18);
      });
    });

    $("#signer-input").addEventListener("input", (e) => {
      state.signer = e.target.value;
      renderBookmarkCanvas();
    });

    $("#btn-save-bookmark").addEventListener("click", () => {
      try {
        const cvs = $("#bookmark-canvas");
        const dataUrl = cvs.toDataURL("image/png");
        // Trigger direct download
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `檐上吉兆_${state.bookmarkNo}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.soundEngine.playSealComplete();
        // Also display long-press preview modal for mobile browsers
        openModal(`
          <h3>藏书票已生成 · 可长按保存</h3>
          <img class="bookmark-preview" src="${dataUrl}" alt="檐上吉兆电子藏书票" />
          <p style="text-align:center;font-size:18px;color:#665C55;">桌面端已自动触发 PNG 下载；手机端可长按上方图片保存至相册分享。</p>
        `);
      } catch (err) {
        showToast("导出失败：" + err.message, 2600);
      }
    });

    $("#btn-open-credits").addEventListener("click", openCreditsModal);
  }

  function openCreditsModal() {
    openModal(`
      <h3>素材来源与开源致谢</h3>
      <p style="font-size:18px;">本作品共整合 <strong>18 张</strong>高清视觉素材（11 张定制 AIGC 矿物工笔插画 + 7 张权威公开授权实拍），并经程序化透明抠图生成 14 枚交互精灵。</p>
      <ul class="credits-list">
        <li><strong>IMG-03</strong>：荷兰国立博物馆藏《清康熙青花海水龙纹碗》— Rijksmuseum（CC0）</li>
        <li><strong>IMG-07</strong>：泉州通淮关岳庙剪瓷雕屋脊实拍 — Ariel Steiner（CC BY-SA 2.5）</li>
        <li><strong>IMG-08</strong>：台湾新竹都城隍庙三川殿剪粘 — Deepblue5042（CC BY-SA 3.0）</li>
        <li><strong>IMG-09</strong>：台湾澎湖天后宫双龙剪粘特写 — 舟集工作室（CC BY-SA 4.0）</li>
        <li><strong>IMG-11</strong>：台南佳里金唐殿何金龙屋角剪黏 — 王綉敏（CC BY-SA 4.0）</li>
        <li><strong>IMG-13</strong>：十四张刘氏家庙启文堂龙边剪黏 — 丘崈（CC0）</li>
        <li><strong>IMG-14</strong>：谢振发《祈求吉庆》剪黏作品 — 丘崈（CC0）</li>
        <li><strong>IMG-01/02/04/05/06/10/12/15/16/17/18</strong>：基于统一“矿物工笔 × 剪瓷雕瓷釉拼贴”美术圣经定制生成。</li>
      </ul>
      <p style="font-size:16px;color:#665C55;margin-top:12px;">背景古箫配乐《古箫吟风曲》为本地高保真 MP3 音轨（源自用户提供公开分享视频提取并做淡入淡出循环处理）；敲瓷、碎瓷、铁剪等工艺短音效由 Web Audio API 实时合成。</p>
    `);
  }

  // ── Boot & Preloader ──
  function boot() {
    initToc();
    initMap();
    initTools();
    initBowl();
    initSnip();
    initPeony();
    initCurtain();
    initSchools();
    initMotifs();
    initWorkshop();
    initBookmark();

    // Preload key images quickly
    const critical = [
      "assets/IMG-01_cover_roof.jpg",
      "assets/IMG-02_strait_map.jpg",
      "assets/sprites/bowl_cutout.png",
      "assets/sprites/phoenix_cutout.png",
    ];
    let done = 0;
    const fill = $("#preloader-fill");
    const pct = $("#preloader-pct");
    const finish = () => {
      fill.style.width = "100%";
      pct.textContent = "画卷已展 · 即将启幕";
      setTimeout(() => $("#preloader").classList.add("hide"), 320);
    };

    const timer = setTimeout(finish, 2600);
    critical.forEach((src) => {
      const im = new Image();
      im.onload = im.onerror = () => {
        done++;
        fill.style.width = `${Math.round((done / critical.length) * 100)}%`;
        if (done === critical.length) {
          clearTimeout(timer);
          finish();
        }
      };
      im.src = src;
    });

    // Warm up Canvas Data URI bundle silently in background
    setTimeout(() => ensureCanvasAssets(), 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
