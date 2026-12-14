/* ============================================================
 * 星露谷 · 探索地图模块（stardew-map.js）
 *
 * 设计目标：
 *  1. 数据驱动：区域 / 地块 / 实体 / 事件均为配置对象，新增地图区域或
 *     玩法内容只需往 MAP_REGIONS / TILE_TYPES / ENTITY_DEFS 追加配置。
 *  2. 解耦联动：通过 window.StardewGameBridge 与主页玩法（金币 / 背包 /
 *     体力 / 图鉴 / toast）交互；桥接缺失时全部功能仍可离线独立运行。
 *  3. 状态持久化：探索位置、已发现区域、已收集实体、日志写入 localStorage。
 *  4. 多端适配：键盘（方向键/WASD）、鼠标点击相邻格、触屏虚拟方向键。
 *
 * 依赖：无（原生 JS）。可选依赖：window.StardewGameBridge。
 * 暴露：window.StardewMap = { init, enter, leave, getState, reset }
 * ============================================================ */
(function (global) {
  "use strict";

  // ============================================================
  // 一、数据层：地块类型 / 实体定义 / 区域配置
  // ============================================================

  /** 地块视觉与通行规则。新增地块只需在此登记。 */
  const TILE_TYPES = {
    G: { icon: "🌿", cls: "grass", walk: true,  name: "草地" },
    g: { icon: "🍃", cls: "grass2", walk: true, name: "草地" },
    P: { icon: "🛤️", cls: "path", walk: true,  name: "小路" },
    S: { icon: "🏖️", cls: "sand", walk: true,  name: "沙滩" },
    W: { icon: "🌊", cls: "water", walk: false, name: "水面" },
    T: { icon: "🌳", cls: "tree", walk: false, name: "树木" },
    R: { icon: "🪨", cls: "rock", walk: false, name: "岩石" },
    F: { icon: "🌾", cls: "farm", walk: true,  name: "农田" },
    B: { icon: "🧱", cls: "wall", walk: false, name: "建筑" },
    M: { icon: "⛰️", cls: "mountain", walk: false, name: "山体" },
    C: { icon: "🌸", cls: "flower", walk: true, name: "花丛" },
    "@": { icon: "", cls: "spawn", walk: true, name: "出发地" }
  };

  /**
   * 实体定义：地图上可交互对象。
   * kind:
   *   portal  - 传送到 target 区域
   *   npc     - 对话
   *   gather  - 采集，产出 item（enter 背包），消耗 energy，单次或冷却
   *   chest   - 宝箱，产出 gold / item
   *   note    - 告示牌 / 提示
   *   scene   - 场景事件（自定义 effect）
   * effect(res, ctx): 可选自定义效果；res 为奖励描述对象，ctx 含 bridge/state/map
   */
  const ENTITY_DEFS = {
    // ---- 传送门 ----
    gate:       { icon: "🚪", name: "木门", kind: "portal", hint: "进入" },
    townGate:   { icon: "🏘️", name: "小镇入口", kind: "portal", hint: "前往小镇" },
    beachGate:  { icon: "🌊", name: "海岸小径", kind: "portal", hint: "前往沙滩" },
    forestGate: { icon: "🌲", name: "林间小道", kind: "portal", hint: "前往森林" },
    mineGate:   { icon: "🕳️", name: "矿洞入口", kind: "portal", hint: "进入矿洞" },
    homeGate:   { icon: "🏠", name: "回家的小路", kind: "portal", hint: "返回农场" },
    // ---- NPC ----
    abigail:    { icon: "👧", name: "阿比盖尔", kind: "npc",
      lines: ["今天的水晶球特别明亮呢～", "我爸爸在矿洞工作，你可要小心呀。", "你也喜欢探索吗？我们一起去森林吧！"] },
    pierre:     { icon: "🧑‍💼", name: "皮埃尔", kind: "npc",
      lines: ["欢迎来到皮埃尔的杂货店！", "当季种子可是种田的根本哦。", "有收获就来商店找我卖吧～"] },
    willy:      { icon: "🧔‍♂️", name: "威利", kind: "npc",
      lines: ["海边钓鱼最棒了！", "传说之鱼只在特定季节出现哦。", "鱼竿升级后能钓得更远～"] },
    mayor:      { icon: "🎩", name: "镇长刘易斯", kind: "npc",
      lines: ["社区中心就拜托大家了。", "春天的小镇总是生机勃勃。", "看到年轻人努力真让人高兴。"] },
    robin:      { icon: "👩‍🔧", name: "罗宾", kind: "npc",
      lines: ["矿洞里有好多稀有矿石！", "工具升级随时来找我。", "小心矿洞里的怪物哦。"] },
    // ---- 采集 ----
    treeChop:   { icon: "🌳", name: "橡树", kind: "gather", item: "木材", count: 2, energy: 2, once: true },
    berry:      { icon: "🫐", name: "野生浆果", kind: "gather", item: "蓝莓", count: 2, energy: 1, once: true, itemKind: "crop" },
    shell:      { icon: "🐚", name: "贝壳", kind: "gather", item: "贝壳", count: 1, energy: 0, once: true },
    oreNode:    { icon: "💎", name: "矿石", kind: "gather", item: "铜矿石", count: 1, energy: 2, once: true, itemKind: "ore" },
    starfruit:  { icon: "🌟", name: "星之果实", kind: "gather", item: "星之果实", count: 1, energy: 3, once: true, itemKind: "crop" },
    pumpkin:    { icon: "🎃", name: "成熟南瓜", kind: "gather", item: "南瓜", count: 1, energy: 1, once: true, itemKind: "crop" },
    herb:       { icon: "🌿", name: "草药", kind: "gather", item: "草药", count: 1, energy: 0, once: true },
    // ---- 宝箱 ----
    chest:      { icon: "🧰", name: "宝箱", kind: "chest", gold: 120, item: "古代种子", itemCount: 1, once: true },
    treasure:   { icon: "💰", name: "埋藏的宝藏", kind: "chest", gold: 300, once: true },
    // ---- 场景 / 告示 ----
    bulletin:   { icon: "📋", name: "公告栏", kind: "note",
      text: "🌾 春季作物节开幕！完成社区中心收集包可解锁温室。" },
    fishingSpot:{ icon: "🎣", name: "钓鱼点", kind: "scene", effect: function (res, ctx) {
      const season = ctx.bridge ? ctx.bridge.getSeason() : "spring";
      const fishMap = { spring: "鲈鱼", summer: "虹鳟鱼", fall: "鲶鱼", winter: "传说之鱼" };
      const fish = fishMap[season] || "鲈鱼";
      if (ctx.bridge && !ctx.bridge.spendEnergy(2)) return { text: "⚡ 体力不足，改天再来钓鱼吧～", skip: true };
      const got = ctx.bridge ? ctx.bridge.addItem(fish, 1, "fish") : 1;
      return got > 0
        ? { icon: "🐟", text: "🎣 你钓到了一条「" + fish + "」！已放入仓库。", found: fish, itemKind: "fish" }
        : { text: "📦 仓库已满，鱼跑掉了……" };
    } },
    well:       { icon: "⛲", name: "小镇喷泉", kind: "note", text: "💧 清澈的泉水让人心情舒畅。你恢复了精神！" },
    signMine:   { icon: "🪧", name: "矿洞告示", kind: "note", text: "⛏️ 越深的楼层藏着越稀有的矿石，也越危险。" },
    ladder:     { icon: "🪜", name: "向下的梯子", kind: "scene", effect: function (res, ctx) {
      ctx.state.mineDepth = Math.min(120, (ctx.state.mineDepth || 1) + 5);
      return { icon: "⬇️", text: "你沿着梯子下到了第 " + ctx.state.mineDepth + " 层……" };
    } },
    monster:    { icon: "👾", name: "史莱姆", kind: "scene", effect: function (res, ctx) {
      if (ctx.bridge && !ctx.bridge.spendEnergy(3)) return { text: "⚡ 体力不足，你悄悄绕开了史莱姆。", skip: true };
      const gold = 15 + Math.floor(Math.random() * 20);
      if (ctx.bridge) ctx.bridge.addGold(gold);
      return { icon: "⚔️", text: "你击败了史莱姆，获得 " + gold + "g！" };
    } }
  };

  /**
   * 区域配置：用字符串地图描述地块，entities 为交互实体。
   * 每个区域：{ id, name, icon, subtitle, palette, map[], spawn, entities[], discoverBonus }
   * 地图字符 -> TILE_TYPES 的键。
   */
  const MAP_REGIONS = [
    {
      id: "farm", name: "农场", icon: "🌾", subtitle: "你的家园 · 一切的起点",
      palette: { ground: "#cfe89a", accent: "#7bb35a" },
      spawn: { x: 6, y: 5 },
      map: [
        "TTTTTTTTTTTT",
        "TGGGGGGGGGGT",
        "TGFFFFFFFFGT",
        "TGFFFFFFFFGT",
        "TGGGGGGGGGGB",
        "TGGPGG@GGGGB",
        "TGGPGGGGGGGT",
        "TGGGGGGGGGGT",
        "TTTTTTTTTTTT"
      ],
      entities: [
        { id: "home", x: 10, y: 4, def: "homeGate", target: "town" },
        { id: "f1", x: 3, y: 2, def: "pumpkin" },
        { id: "f2", x: 6, y: 3, def: "treeChop" },
        { id: "f3", x: 8, y: 6, def: "herb" },
        { id: "f4", x: 2, y: 6, def: "chest" }
      ]
    },
    {
      id: "town", name: "鹈鹕镇", icon: "🏘️", subtitle: "热闹的小镇 · 村民与商店",
      palette: { ground: "#e8d9a8", accent: "#c99a2a" },
      spawn: { x: 6, y: 6 },
      map: [
        "BBBBBBBBBBBB",
        "BPPGGGGGGPPB",
        "BPPGCGGGGPPB",
        "BPPGGGGGGPPB",
        "BPPPWWWPPPPB",
        "BPPGGGGGGPPB",
        "BPPGGGGGGPPB",
        "BBBBBP@PBBBB"
      ],
      entities: [
        { id: "backFarm", x: 6, y: 7, def: "homeGate", target: "farm", icon: "🚪", name: "返回农场" },
        { id: "abigail", x: 3, y: 2, def: "abigail" },
        { id: "pierre", x: 9, y: 3, def: "pierre" },
        { id: "mayor", x: 8, y: 5, def: "mayor" },
        { id: "bulletin", x: 2, y: 5, def: "bulletin" },
        { id: "well", x: 6, y: 3, def: "well" },
        { id: "toBeach", x: 1, y: 6, def: "beachGate", target: "beach" },
        { id: "toForest", x: 10, y: 6, def: "forestGate", target: "forest" }
      ]
    },
    {
      id: "beach", name: "沙滩", icon: "🏖️", subtitle: "阳光与海浪 · 垂钓的好去处",
      palette: { ground: "#f4e2a8", accent: "#4a90d9" },
      spawn: { x: 6, y: 6 },
      map: [
        "WWWWWWWWWWWW",
        "WWWWWWWWWWWW",
        "SSSSSSSSSSSS",
        "SSSSSSSSSSSS",
        "SSSSGSSSSSSS",
        "SSSSSSSSSSSS",
        "SSSSSS@SSSSS",
        "SSSSSSSSSSSS"
      ],
      entities: [
        { id: "backTown", x: 6, y: 7, def: "homeGate", target: "town", icon: "🏘️", name: "返回小镇" },
        { id: "willy", x: 3, y: 4, def: "willy" },
        { id: "fish1", x: 9, y: 3, def: "fishingSpot" },
        { id: "fish2", x: 8, y: 5, def: "fishingSpot" },
        { id: "shell1", x: 2, y: 6, def: "shell" },
        { id: "shell2", x: 10, y: 6, def: "shell" },
        { id: "treasure", x: 11, y: 2, def: "treasure" }
      ]
    },
    {
      id: "forest", name: "森林", icon: "🌲", subtitle: "幽深林地 · 采集与探索",
      palette: { ground: "#a9d18e", accent: "#2e7d32" },
      spawn: { x: 6, y: 6 },
      map: [
        "TTTTTTTTTTTT",
        "TGGGGGGGGGGT",
        "TGTGGGGGCTGT",
        "TGGGGGGGGGGT",
        "TGTPGGGGPGGT",
        "TGGGGGGGGGGT",
        "TGTGGGGGCTGT",
        "TTTTT@PTTTTT"
      ],
      entities: [
        { id: "backTown2", x: 6, y: 7, def: "homeGate", target: "town", icon: "🏘️", name: "返回小镇" },
        { id: "berry1", x: 8, y: 2, def: "berry" },
        { id: "berry2", x: 3, y: 6, def: "berry" },
        { id: "star", x: 10, y: 6, def: "starfruit" },
        { id: "chest2", x: 4, y: 2, def: "chest" },
        { id: "toMine", x: 10, y: 3, def: "mineGate", target: "mine" },
        { id: "robin", x: 3, y: 3, def: "robin" }
      ]
    },
    {
      id: "mine", name: "矿洞", icon: "⛏️", subtitle: "地底深处 · 矿石与危险",
      palette: { ground: "#b8a68e", accent: "#6b4e2a" },
      spawn: { x: 2, y: 5 },
      map: [
        "MMMMMMMMMMMM",
        "MRGGGGGGGGRM",
        "MRGGRGGRGGRM",
        "MRGGGGGGGGRM",
        "MRGGRGGRGGRM",
        "M@GGGGGGGGRM",
        "MRGGGGGGGGRM",
        "MMMMMMMMMMMM"
      ],
      entities: [
        { id: "backForest", x: 1, y: 5, def: "homeGate", target: "forest", icon: "🌲", name: "返回森林" },
        { id: "ore1", x: 3, y: 2, def: "oreNode" },
        { id: "ore2", x: 6, y: 4, def: "oreNode", item: "铁矿石" },
        { id: "ore3", x: 9, y: 2, def: "oreNode", item: "黄金矿石" },
        { id: "ladder", x: 9, y: 5, def: "ladder" },
        { id: "slime1", x: 4, y: 3, def: "monster" },
        { id: "slime2", x: 8, y: 6, def: "monster" },
        { id: "mineTreasure", x: 2, y: 6, def: "treasure" },
        { id: "signMine", x: 3, y: 5, def: "signMine" }
      ]
    }
  ];

  const DIRS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0]
  };

  const LS_KEY = "stardew_map_v1";

  // ============================================================
  // 二、状态层
  // ============================================================
  const defaultState = function () {
    return {
      region: "farm",
      pos: { x: MAP_REGIONS[0].spawn.x, y: MAP_REGIONS[0].spawn.y },
      facing: "down",
      discovered: ["farm"],
      collected: {},   // { "region:entityId": true }
      mineDepth: 1,
      steps: 0,
      events: 0,
      logs: []         // { t, text, icon }
    };
  };

  let state = defaultState();
  let bridge = null;
  let root = null;      // 地图页根节点
  let inited = false;
  let dialogTimer = null;

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || "null");
      if (raw && typeof raw === "object") {
        state = Object.assign(defaultState(), raw);
        state.pos = Object.assign({ x: 0, y: 0 }, raw.pos || {});
        if (!Array.isArray(state.discovered)) state.discovered = ["farm"];
        if (!state.collected || typeof state.collected !== "object") state.collected = {};
        if (!Array.isArray(state.logs)) state.logs = [];
      }
    } catch (e) { state = defaultState(); }
    // 防止存档坐标越界
    const reg = getRegion(state.region) || MAP_REGIONS[0];
    state.region = reg.id;
    if (!isWalkable(reg, state.pos.x, state.pos.y)) {
      state.pos = { x: reg.spawn.x, y: reg.spawn.y };
    }
  }
  function saveState() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* 忽略存储异常 */ }
  }

  function getRegion(id) {
    return MAP_REGIONS.find(function (r) { return r.id === id; }) || null;
  }
  function tileAt(reg, x, y) {
    const row = reg.map[y];
    if (!row || x < 0 || x >= row.length) return null;
    return row[x];
  }
  function isWalkable(reg, x, y) {
    const t = tileAt(reg, x, y);
    return !!(t && TILE_TYPES[t] && TILE_TYPES[t].walk);
  }
  function entityAt(reg, x, y) {
    return reg.entities.find(function (e) { return e.x === x && e.y === y && e.def && ENTITY_DEFS[e.def]; }) || null;
  }
  function entityKey(reg, e) { return reg.id + ":" + e.id; }
  function isCollected(reg, e) { return !!state.collected[entityKey(reg, e)]; }

  function addLog(text, icon) {
    state.logs.unshift({ t: Date.now(), text: text, icon: icon || "📍" });
    state.logs = state.logs.slice(0, 12);
  }
  function toast(msg) {
    if (bridge && typeof bridge.toast === "function") bridge.toast(msg);
    else if (root) {
      let el = root.querySelector(".map-toast");
      if (!el) {
        el = document.createElement("div");
        el.className = "map-toast";
        root.appendChild(el);
      }
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.classList.remove("show"); }, 2300);
    }
  }

  // ============================================================
  // 三、渲染层
  // ============================================================
  function render() {
    if (!root) return;
    const reg = getRegion(state.region);
    if (!reg) return;

    // 标题栏
    const titleEl = root.querySelector("#mapRegionTitle");
    if (titleEl) titleEl.innerHTML = reg.icon + " " + reg.name +
      ' <span class="map-subtitle">' + reg.subtitle + "</span>";
    setText("mapDepth", reg.id === "mine" ? "第 " + (state.mineDepth || 1) + " 层" : "");

    // 区域标签
    const tabsEl = root.querySelector("#mapRegionTabs");
    if (tabsEl) {
      tabsEl.innerHTML = MAP_REGIONS.map(function (r) {
        const known = state.discovered.indexOf(r.id) >= 0;
        const active = r.id === reg.id;
        return '<button class="map-tab' + (active ? " active" : "") + (known ? "" : " unknown") +
          '" data-region="' + r.id + '">' + (known ? r.icon : "❓") + " " + (known ? r.name : "未探索") + "</button>";
      }).join("");
    }

    // 网格
    const grid = root.querySelector("#mapGrid");
    if (grid) {
      const cols = reg.map[0].length;
      grid.style.setProperty("--map-cols", cols);
      grid.style.setProperty("--map-ground", reg.palette.ground);
      let html = "";
      for (let y = 0; y < reg.map.length; y++) {
        for (let x = 0; x < reg.map[y].length; x++) {
          const ch = reg.map[y][x];
          const t = TILE_TYPES[ch] || TILE_TYPES.G;
          let cell = '<div class="map-cell ' + t.cls + '" data-x="' + x + '" data-y="' + y + '" title="' + t.name + '">';
          const ent = entityAt(reg, x, y);
          if (ent) {
            const def = ENTITY_DEFS[ent.def];
            const spent = isCollected(reg, ent);
            const icon = ent.icon || def.icon;
            const nm = ent.name || def.name;
            const cls = spent ? " gathered" : "";
            cell += '<span class="map-entity ' + def.kind + cls + '" data-x="' + x + '" data-y="' + y +
              '" title="' + nm + '">' + (spent && def.kind !== "npc" && def.kind !== "portal" && def.kind !== "note" ? "·" : icon) + "</span>";
          } else if (state.pos.x === x && state.pos.y === y) {
            // 玩家单独绘制，下面追加
          } else if (t.icon) {
            cell += '<span class="map-tile-icon">' + t.icon + "</span>";
          }
          cell += "</div>";
          html += cell;
        }
      }
      grid.innerHTML = html;
      // 玩家精灵（绝对定位在网格上）
      const player = document.createElement("div");
      player.className = "map-player facing-" + state.facing;
      player.style.setProperty("--px", state.pos.x);
      player.style.setProperty("--py", state.pos.y);
      player.innerHTML = '<span class="mp-body">🧑‍🌾</span>';
      player.title = "你的位置";
      grid.appendChild(player);
    }

    // HUD 数据
    setText("mapSteps", String(state.steps || 0));
    setText("mapEvents", String(state.events || 0));
    setText("mapDiscovered", state.discovered.length + " / " + MAP_REGIONS.length);
    const here = entityAt(reg, state.pos.x, state.pos.y);
    const hint = root.querySelector("#mapHereHint");
    if (hint) {
      if (here) {
        const def = ENTITY_DEFS[here.def];
        hint.innerHTML = "这里有一只 <b>" + (here.name || def.name) + "</b> —— 按 <kbd>空格</kbd> 或点「互动」查看";
      } else {
        hint.innerHTML = "四处走走，靠近 <b>✨ 实体</b> 后互动，发现地图的秘密。";
      }
    }

    // 探索日志
    const logsEl = root.querySelector("#mapLogs");
    if (logsEl) {
      if (!state.logs.length) {
        logsEl.innerHTML = '<div class="map-log empty">还没有探索记录，开始冒险吧！</div>';
      } else {
        logsEl.innerHTML = state.logs.slice(0, 6).map(function (l) {
          return '<div class="map-log"><span>' + (l.icon || "📍") + "</span> " + escapeHtml(l.text) + "</div>";
        }).join("");
      }
    }

    // 进度条
    const prog = root.querySelector("#mapProgressFill");
    if (prog) prog.style.width = Math.round(state.discovered.length / MAP_REGIONS.length * 100) + "%";
  }

  function setText(id, v) {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showDialog(html) {
    if (!root) return;
    const box = root.querySelector("#mapDialog");
    if (!box) return;
    box.innerHTML = html;
    box.classList.add("show");
    clearTimeout(dialogTimer);
    dialogTimer = setTimeout(function () { box.classList.remove("show"); }, 3200);
  }

  // ============================================================
  // 四、交互层：移动 / 传送 / 互动
  // ============================================================
  function tryMove(dx, dy) {
    const reg = getRegion(state.region);
    if (!reg) return false;
    state.facing = dx > 0 ? "right" : dx < 0 ? "left" : dy > 0 ? "down" : "up";
    const nx = state.pos.x + dx, ny = state.pos.y + dy;
    if (!isWalkable(reg, nx, ny)) {
      // 撞到实体传送门所在格时，允许踏上（传送门格一般设为可走）
      return false;
    }
    state.pos = { x: nx, y: ny };
    state.steps++;
    // 踏上传送门：自动切换区域
    const ent = entityAt(reg, nx, ny);
    if (ent && ENTITY_DEFS[ent.def].kind === "portal" && ent.target) {
      travel(ent.target);
      return true;
    }
    saveState();
    render();
    return true;
  }

  function travel(targetId) {
    const target = getRegion(targetId);
    if (!target) return;
    state.region = target.id;
    state.pos = { x: target.spawn.x, y: target.spawn.y };
    if (state.discovered.indexOf(target.id) < 0) {
      state.discovered.push(target.id);
      addLog("发现了新区域「" + target.name + "」！", "🗺️");
      toast("🗺️ 新区域解锁：" + target.name + " " + target.icon);
      if (bridge && typeof bridge.discover === "function") bridge.discover(target.id);
    }
    saveState();
    render();
  }

  function interact() {
    const reg = getRegion(state.region);
    if (!reg) return;
    // 优先交互当前格实体，其次四邻格
    let e = entityAt(reg, state.pos.x, state.pos.y);
    if (!e) {
      const around = [
        [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]
      ];
      for (let i = 0; i < around.length; i++) {
        const cand = entityAt(reg, state.pos.x + around[i][0], state.pos.y + around[i][1]);
        if (cand) { e = cand; break; }
      }
    }
    if (!e) { toast("附近没有可以互动的东西，四处走走吧～"); return; }
    handleEntity(reg, e);
  }

  function handleEntity(reg, e) {
    const def = ENTITY_DEFS[e.def];
    const key = entityKey(reg, e);

    // 传送门
    if (def.kind === "portal") {
      if (e.target) travel(e.target);
      return;
    }

    // NPC
    if (def.kind === "npc") {
      const lines = def.lines || ["你好呀，农夫！"];
      const line = lines[Math.floor(Math.random() * lines.length)];
      state.events++;
      addLog("与" + (e.name || def.name) + "聊天：" + line, "💬");
      showDialog('<div class="md-face">' + (e.icon || def.icon) + '</div>' +
        '<div class="md-name">' + (e.name || def.name) + "</div>" +
        '<div class="md-text">' + escapeHtml(line) + "</div>");
      if (bridge && typeof bridge.talkTo === "function") bridge.talkTo(e.name || def.name);
      saveState(); render();
      return;
    }

    // 告示
    if (def.kind === "note") {
      showDialog('<div class="md-face">' + (e.icon || def.icon) + '</div>' +
        '<div class="md-name">' + (e.name || def.name) + "</div>" +
        '<div class="md-text">' + escapeHtml(def.text || "...") + "</div>");
      return;
    }

    // 已采集过的一次性实体
    if (def.once && isCollected(reg, e)) {
      toast("这里已经被探索过啦～");
      return;
    }

    // 采集
    if (def.kind === "gather") {
      if (def.energy && bridge && typeof bridge.spendEnergy === "function") {
        if (!bridge.spendEnergy(def.energy)) { toast("⚡ 体力不足，稍等片刻再来～"); return; }
      }
      const name = e.item || def.item;
      const count = e.count || def.count || 1;
      let got = count;
      if (bridge && typeof bridge.addItem === "function") {
        got = bridge.addItem(name, count, e.itemKind || def.itemKind || "goods") || 0;
      }
      if (def.once) state.collected[key] = true;
      if (got > 0) {
        const msg = "✨ 获得 " + name + " ×" + got;
        state.events++;
        addLog(msg, e.icon || def.icon);
        toast(msg);
        showDialog('<div class="md-face">' + (e.icon || def.icon) + '</div>' +
          '<div class="md-name">' + (e.name || def.name) + "</div>" +
          '<div class="md-text">' + msg + "</div>");
      } else {
        toast("📦 仓库已满，先去商店出售一些产物吧～");
      }
      saveState(); render();
      return;
    }

    // 宝箱
    if (def.kind === "chest") {
      if (def.once && isCollected(reg, e)) { toast("宝箱已经打开过啦～"); return; }
      const gold = e.gold != null ? e.gold : (def.gold || 0);
      if (gold && bridge && typeof bridge.addGold === "function") bridge.addGold(gold);
      let itemMsg = "";
      const item = e.item || def.item;
      if (item && bridge && typeof bridge.addItem === "function") {
        const got = bridge.addItem(item, e.itemCount || def.itemCount || 1, "goods");
        if (got > 0) itemMsg = " 和「" + item + "」";
      }
      if (def.once) state.collected[key] = true;
      state.events++;
      const msg = "🎉 打开了宝箱！获得 " + gold + "g" + itemMsg;
      addLog(msg, "🧰");
      showDialog('<div class="md-face">🧰</div><div class="md-name">宝箱</div><div class="md-text">' + msg + "</div>");
      toast(msg);
      saveState(); render();
      return;
    }

    // 场景事件
    if (def.kind === "scene" && typeof def.effect === "function") {
      const res = def.effect({}, {
        bridge: bridge, state: state, map: this, entity: e, addGold: function (g) {
          if (bridge && typeof bridge.addGold === "function") bridge.addGold(g);
        }, addItem: function (n, c, k) {
          if (bridge && typeof bridge.addItem === "function") return bridge.addItem(n, c, k);
          return 0;
        }
      }) || {};
      if (res.skip) { toast(res.text || "现在还不能这样做。"); return; }
      state.events++;
      addLog(res.text || "发生了一些事情……", res.icon || "✨");
      if (res.found && bridge && typeof bridge.discoverItem === "function") bridge.discoverItem(res.found, res.itemKind);
      showDialog('<div class="md-face">' + (res.icon || "✨") + '</div><div class="md-name">' +
        (e.name || def.name) + '</div><div class="md-text">' + escapeHtml(res.text || "") + "</div>");
      saveState(); render();
    }
  }

  // ============================================================
  // 五、事件绑定 / 生命周期
  // ============================================================
  function bindEvents() {
    if (!root) return;

    // 区域标签
    const tabs = root.querySelector("#mapRegionTabs");
    if (tabs) tabs.addEventListener("click", function (ev) {
      const b = ev.target.closest(".map-tab");
      if (!b) return;
      travel(b.dataset.region);
    });

    // 网格点击：相邻格移动，实体直接互动
    const grid = root.querySelector("#mapGrid");
    if (grid) grid.addEventListener("click", function (ev) {
      const ent = ev.target.closest(".map-entity");
      if (ent) {
        const x = Number(ent.dataset.x), y = Number(ent.dataset.y);
        if (Math.abs(x - state.pos.x) + Math.abs(y - state.pos.y) <= 1) {
          const reg = getRegion(state.region);
          const e = entityAt(reg, x, y);
          if (e) handleEntity(reg, e);
        } else {
          toast("走近一点再互动吧～");
        }
        return;
      }
      const cell = ev.target.closest(".map-cell");
      if (!cell) return;
      const x = Number(cell.dataset.x), y = Number(cell.dataset.y);
      const dx = x - state.pos.x, dy = y - state.pos.y;
      if (Math.abs(dx) + Math.abs(dy) === 1) tryMove(dx, dy);
      else if (dx === 0 && dy === 0) interact();
    });

    // 互动按钮
    const interactBtn = root.querySelector("#mapInteractBtn");
    if (interactBtn) interactBtn.addEventListener("click", interact);

    // 虚拟方向键（移动端）
    root.querySelectorAll("[data-dir]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const d = (btn.dataset.dir || "").split(",").map(Number);
        if (d.length === 2) tryMove(d[0], d[1]);
      });
    });

    // 重置
    const resetBtn = root.querySelector("#mapResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", function () {
      if (!confirm("确定重置探索进度吗？位置、已发现区域与收集记录将清空。")) return;
      state = defaultState();
      saveState(); render();
      toast("🗺️ 探索进度已重置");
    });
  }

  function onKey(ev) {
    if (!inited) return;
    const active = document.getElementById("page-map");
    if (!active || !active.classList.contains("active")) return;
    const tag = (ev.target && ev.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (DIRS[ev.key]) {
      ev.preventDefault();
      const d = DIRS[ev.key];
      tryMove(d[0], d[1]);
    } else if (ev.key === " " || ev.key === "Enter") {
      ev.preventDefault();
      interact();
    }
  }

  function init(bridgeApi) {
    // 优先使用显式传入的桥接，否则自动发现主页暴露的全局桥接。
    // 这样主页路由只需调用 enter() 即可完成联动对接。
    if (bridgeApi) bridge = bridgeApi;
    else if (global.StardewGameBridge) bridge = global.StardewGameBridge;
    if (inited) return;
    root = document.getElementById("page-map");
    if (!root) return;
    loadState();
    bindEvents();
    document.addEventListener("keydown", onKey);
    inited = true;
  }

  function enter() {
    // 每次进入都尝试补接桥接（兼容主页脚本晚于地图脚本加载的情况）
    if (!bridge && global.StardewGameBridge) bridge = global.StardewGameBridge;
    if (!inited) init(bridge);
    if (!root) return;
    loadState();
    render();
  }

  function getState() { return JSON.parse(JSON.stringify(state)); }

  function reset() {
    state = defaultState();
    saveState(); render();
  }

  global.StardewMap = {
    init: init,
    enter: enter,
    getState: getState,
    reset: reset,
    // 供扩展：注册新区域 / 地块 / 实体定义
    registerRegion: function (r) { MAP_REGIONS.push(r); },
    registerTile: function (k, v) { TILE_TYPES[k] = v; },
    registerEntity: function (k, v) { ENTITY_DEFS[k] = v; },
    regions: MAP_REGIONS
  };
})(window);
