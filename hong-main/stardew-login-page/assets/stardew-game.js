/* ============================================================
 * 星露谷 · 首页逻辑（图鉴 / 社区中心 / 背包 / 设置 / 四季玩法）
 *
 * 本文件由 tools/build_home.py 生成：原有非玩法代码逐字保留，
 * 新增「四季农场 / 钓期钓鱼 / 商店 / 矿洞」玩法，命名、错误处理、
 * toast 提示、localStorage 缓存与 /api/progress 同步均沿用既有约定。
 * 依赖：/assets/stardew-catalog.js（季节 / 作物 / 鱼类 / 矿石 / 商品目录）
 * ============================================================ */
"use strict";

    // ===== 图鉴数据：以游戏目录为唯一事实源，后端不可达时也能兜底展示全量物品 =====
    const SD = window.SD_CATALOG || null;
    const SEASON_LABEL = { spring: "春", summer: "夏", fall: "秋", winter: "冬" };
    const seasonText = arr => (arr || []).map(k => SEASON_LABEL[k]).join("/");

    const FALLBACK_ITEMS = (function () {
      const list = [];
      const seen = Object.create(null);
      function add(name, icon, cat, description, sort_order) {
        if (seen[name]) return;
        seen[name] = 1;
        list.push({ icon: icon, name: name, cat: cat, description: description,
                    sort_order: sort_order, enabled: 1 });
      }
      if (SD) {
        SD.crops.forEach(c => add(c.name, c.icon, "crop",
          seasonText(c.seasons) + "季作物 · " + c.note + " 种子 " + c.seed + "g，售价 " + c.sell + "g，需 " + c.days + " 天成熟。", c.sell));
        SD.fish.forEach(f => add(f.name, f.icon, "fish",
          seasonText(f.seasons) + "季可钓 · " + f.note + " 售价 " + f.price + "g。", f.price));
        SD.ores.forEach(o => add(o.name, o.icon, "ore",
          o.note + " 矿洞第 " + o.minDepth + " 层起可挖，售价 " + o.price + "g。", o.price));
        SD.goods.forEach(g => add(g.name, g.icon, g.cat,
          (g.effect || "杂货店商品。") + " 售价 " + g.price + "g。", g.price));
        if (SD.products) SD.products.forEach(p => add(p.name, p.icon, p.cat,
          p.from + "喂养后产出 · 售价 " + p.sell + "g。", p.sell * 2));
        if (SD.tools) SD.tools.forEach(t => t.levels.forEach((lv, i) => add(lv.name, t.icon, "tool",
          t.name + "第 " + (i + 1) + " 级 · " + lv.effect + " · " + lv.ore + "×" + lv.count + " + " + lv.gold + "g。", lv.gold)));
      }
      // 目录外的旧版条目：保留旧存档中的动物与村民
      [
        ["鸡", "🐔", "animal", "每天产蛋，金色母鸡更珍贵。", 8],
        ["奶牛", "🐄", "animal", "产出牛奶，可制作奶酪。", 9],
        ["羊", "🐑", "animal", "产出羊毛，梳毛后制成布料。", 10],
        ["猪", "🐖", "animal", "松露猎手，林间觅得松露。", 11],
        ["马", "🐎", "animal", "牧场好伙伴，提升移动速度。", 12],
        ["阿比盖尔", "👧", "villager", "鹈鹕镇少女，热爱矿物与冒险。", 13],
        ["塞巴斯蒂安", "🧔", "villager", "镇上的程序员，钟爱雨天。", 14],
        ["艾芙琳", "👵", "villager", "和蔼的祖母，擅长烘焙。", 15],
        ["镇长刘易斯", "🧑‍🌾", "villager", "鹈鹕镇镇长，关心小镇发展。", 16],
        ["皮埃尔", "🧑‍💼", "villager", "皮埃尔的杂货店店主，当季种子与农产收购都找他。", 17],
        ["威利", "🧔‍♂️", "villager", "沙滩上的老渔夫，懂鱼也懂海。", 18],
        ["罗宾", "👩‍🔧", "villager", "木匠与工具匠，负责房屋扩建和工具升级。", 19],
        ["克林特", "⚒️", "villager", "铁匠铺的主人，替你熔炼矿石、打造工具。", 20]
      ].forEach(a => add(a[0], a[1], a[2], a[3], a[4]));
      return list;
    })();

    // ===== 社区中心收集包定义：优先从后端接口加载（后台管理可维护），失败时回退本地静态数据 =====
    const FALLBACK_BUNDLES = [
      { id: "spring",  icon: "🌸", title: "春之收获包", desc: "献上春季的馈赠，唤醒沉睡的社区中心。", need: ["草莓", "樱桃"] },
      { id: "summer",  icon: "☀️", title: "夏之盛宴包", desc: "夏日丰饶，果蔬满仓。", need: ["蓝莓", "啤酒花", "玉米"] },
      { id: "autumn",  icon: "🍂", title: "秋之丰收包", desc: "金秋时节，谷仓飘香。", need: ["南瓜", "远古水果"] },
      { id: "animal",  icon: "🐮", title: "牧场情谊包", desc: "来自动物们的温柔陪伴。", need: ["鸡", "奶牛", "羊"] },
      { id: "fish",    icon: "🎣", title: "深海渔获包", desc: "江河湖海的礼物。", need: ["鲈鱼", "虹鳟鱼", "鲶鱼", "传说之鱼"] },
      { id: "mine",    icon: "💎", title: "矿洞宝藏包", desc: "地心深处闪耀的珍宝。", need: ["铜矿石", "铁矿石", "金矿石", "钻石"] }
    ];
    let bundleDefs = FALLBACK_BUNDLES;

    async function loadBundleDefs() {
      try {
        const res = await fetch("/api/bundles");
        const body = await res.json();
        if (res.ok && body.code === 200 && Array.isArray(body.data) && body.data.length) {
          bundleDefs = body.data.map(b => ({
            id: String(b.id), icon: b.icon, title: b.title, desc: b.description, need: b.need || []
          }));
        }
      } catch (e) { /* 后端不可达，沿用本地静态数据 */ }
    }

    const CAT_LABEL = {
      crop: "作物", animal: "动物", villager: "村民", fish: "钓鱼", ore: "矿石",
      tool: "工具", upgrade: "农场升级", food: "食物", furniture: "家具", special: "特殊",
      product: "牧场产物"
    };

    /* ============================================================
     * 季节引擎 + 玩法总状态（沿用原有 localStorage /api/progress 约定）
     * ============================================================ */
    const LS_GAME = "stardew_game";
    const MAX_ENERGY = 20;
    const ENERGY_REGEN_MS = 60 * 1000;   // 每 60 秒恢复 1 点体力（沿用原设定）
    const BASE_GROW_MS = 20 * 1000;      // 基础成熟时长 20 秒
    const DAY_GROW_MS = 4 * 1000;        // 游戏内每 1 天 ≈ 4 秒
    const WATER_BONUS_MS = 15 * 1000;    // 浇水提前 15 秒（沿用原设定）
    const PLOT_COUNT = 9;
    const STAGE_ICON = ["🌰", "🌱", "🌿", "🌾"];
    const STAGE_NAME = ["种子", "幼苗", "生长中", "成熟可收"];
    const DEFAUT_INV_CAP = 60;
    const BIG_INV_CAP = 120;
    const GREENHOUSE_PLOTS = 6;
    const GREENHOUSE_PRICE = 2500;
    const FEED_PRICE = 50;
    const TOOL_MAX_LEVEL = 4;

    // 修复：原页面 renderLog / openPlot 引用了未定义的 esc，导致玩法日志渲染中断
    function esc(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[c]);
    }
    function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }
    function isActive(page) {
      const el = document.getElementById("page-" + page);
      return !!(el && el.classList.contains("active"));
    }
    let gameToastTimer = null;
    function gameToast(msg) {
      const el = document.getElementById("gameToast");
      if (!el) return;
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(gameToastTimer);
      gameToastTimer = setTimeout(() => el.classList.remove("show"), 2300);
    }

    function defaultGame() {
      return {
        gold: 500, energy: MAX_ENERGY, energyAt: Date.now(),
        plots: Array(PLOT_COUNT).fill(null),
        stats: { harvest: 0, casts: 0, caught: 0, digs: 0, ores: 0,
                 farmGold: 0, fishGold: 0, mineGold: 0, ranchGold: 0,
                 planted: 0, sold: 0, bought: 0, sellGold: 0, buyGold: 0, collected: 0 },
        species: { fish: [], ore: [], crop: [] },
        logs: { farm: [], fishing: [], mining: [], shop: [], forge: [], greenhouse: [], ranch: [] },
        seeds: {},        // { 作物名: 种子袋数 }  商店购买
        inventory: {},    // { 产物名: 数量 }      收获 / 钓获 / 挖矿 / 牧场产物，商店出售
        owned: {},        // { 商品id: 数量 }      已购商品 / 升级（工具等级另见 toolLevels）
        seasonKey: "",    // 上次进入的季节，用于换季枯萎判定
        mine: { last: "", at: 0, depth: 1 },
        villagers: {},    // { 村民名: { exp, talkedOn, giftWeek, gifts, total, lastLine } } 好感度存档
        toolLevels: { watering_can: 0, hoe: 0, pickaxe: 0, rod: 0 },
        greenhouse: { unlocked: false, method: "" },
        greenhousePlots: Array(GREENHOUSE_PLOTS).fill(null),
        animals: [],      // [{ id, fed, readyAt }] 牧场动物
        feed: 0           // 饲料数量，喂养每只动物消耗 1 份
      };
    }
    function normalizeGame(raw) {
      const d = defaultGame();
      const g = Object.assign(d, (raw && typeof raw === "object") ? raw : {});
      g.stats = Object.assign(d.stats, (raw && raw.stats) || {});
      g.species = Object.assign(d.species, (raw && raw.species) || {});
      g.logs = Object.assign(d.logs, (raw && raw.logs) || {});
      g.mine = Object.assign(d.mine, (raw && raw.mine) || {});
      ["seeds", "inventory", "owned", "villagers", "toolLevels"].forEach(k => {
        if (!g[k] || typeof g[k] !== "object" || Array.isArray(g[k])) g[k] = {};
      });
      ["fish", "ore", "crop"].forEach(k => { if (!Array.isArray(g.species[k])) g.species[k] = []; });
      ["farm", "fishing", "mining", "shop", "forge", "greenhouse", "ranch"].forEach(k => {
        if (!Array.isArray(g.logs[k])) g.logs[k] = [];
      });
      // 工具等级：0-4，旧存档按 owned 标记兼容为 1 级
      Object.keys(d.toolLevels).forEach(k => {
        const lv = Number(g.toolLevels[k]);
        g.toolLevels[k] = isFinite(lv) ? Math.max(0, Math.min(TOOL_MAX_LEVEL, Math.floor(lv)))
          : ((Number(g.owned[k]) || 0) > 0 ? 1 : 0);
        if (g.toolLevels[k] > 0) g.owned[k] = 1;
      });
      // 温室：优先读新结构；旧存档 owned.greenhouse 视为金币解锁
      if (!g.greenhouse || typeof g.greenhouse !== "object") g.greenhouse = { unlocked: false, method: "" };
      g.greenhouse.unlocked = !!g.greenhouse.unlocked || (Number(g.owned.greenhouse) || 0) > 0;
      g.greenhouse.method = String(g.greenhouse.method || (g.greenhouse.unlocked ? "gold" : ""));
      if (g.greenhouse.unlocked) g.owned.greenhouse = 1;
      if (!Array.isArray(g.greenhousePlots)) g.greenhousePlots = [];
      g.greenhousePlots = g.greenhousePlots.slice(0, GREENHOUSE_PLOTS).map(p => {
        if (!p || typeof p !== "object") return null;
        const c = cropByName(p.name);
        return {
          name: String(p.name || "未知作物"),
          plantedAt: Number(p.plantedAt) || Date.now(),
          watered: !!p.watered,
          growMs: Number(p.growMs) || growMsFor(c)
        };
      });
      while (g.greenhousePlots.length < GREENHOUSE_PLOTS) g.greenhousePlots.push(null);
      if (!Array.isArray(g.animals)) g.animals = [];
      g.animals = g.animals.filter(a => a && SD.animals.some(x => x.id === a.id)).map(a => ({
        id: String(a.id), fed: !!a.fed, readyAt: Number(a.readyAt) || 0
      }));
      if (typeof g.feed !== "number" || !isFinite(g.feed) || g.feed < 0) g.feed = 0;
      g.feed = Math.floor(g.feed);
      // 兼容旧存档：地块数组长度不一致时保留已有地块并补空位，不整段丢弃
      if (!Array.isArray(g.plots)) g.plots = [];
      g.plots = g.plots.slice(0, PLOT_COUNT).map(p => {
        if (!p || typeof p !== "object") return null;
        const c = cropByName(p.name);
        return {
          name: String(p.name || "未知作物"),
          plantedAt: Number(p.plantedAt) || Date.now(),
          watered: !!p.watered,
          growMs: Number(p.growMs) || growMsFor(c),
          seasonKey: String(p.seasonKey || seasonNow().key)
        };
      });
      while (g.plots.length < PLOT_COUNT) g.plots.push(null);
      if (typeof g.gold !== "number" || !isFinite(g.gold)) g.gold = 500;
      if (typeof g.energy !== "number" || !isFinite(g.energy)) g.energy = MAX_ENERGY;
      if (typeof g.energyAt !== "number" || !isFinite(g.energyAt)) g.energyAt = Date.now();
      if (typeof g.seasonKey !== "string") g.seasonKey = "";
      Object.keys(d.stats).forEach(k => {
        if (typeof g.stats[k] !== "number" || !isFinite(g.stats[k])) g.stats[k] = 0;
      });
      return g;
    }
    let game = defaultGame();

    function loadGame() {
      try { game = normalizeGame(JSON.parse(localStorage.getItem(LS_GAME) || "null")); }
      catch (e) { game = defaultGame(); }
      regenEnergy();
    }
    function cacheGame() { localStorage.setItem(LS_GAME, JSON.stringify(game)); }
    function saveGame() { cacheGame(); syncProgress(); }

    function regenEnergy() {
      const now = Date.now();
      if (game.energy >= MAX_ENERGY) { game.energyAt = now; return; }
      const gained = Math.floor((now - (game.energyAt || now)) / ENERGY_REGEN_MS);
      if (gained > 0) {
        game.energy = Math.min(MAX_ENERGY, game.energy + gained);
        game.energyAt = now;
        cacheGame();
      }
    }
    function spendEnergy(n) {
      regenEnergy();
      if (game.energy < n) { gameToast("⚡ 体力不足，稍等片刻会自动恢复～"); return false; }
      if (game.energy >= MAX_ENERGY) game.energyAt = Date.now();
      game.energy -= n;
      return true;
    }
    function addLog(kind, text) {
      if (!game.logs[kind]) game.logs[kind] = [];
      game.logs[kind].unshift({ t: Date.now(), text: text });
      game.logs[kind] = game.logs[kind].slice(0, 6);
    }
    function renderLog(kind, elId) {
      const el = document.getElementById(elId);
      if (!el) return;
      const list = game.logs[kind] || [];
      el.innerHTML = '<div class="log-title">📜 最近记录</div>' + (list.length
        ? list.map(l => '<div class="log-line">' + esc(l.text) + '</div>').join("")
        : '<div class="log-empty">还没有记录，开始你的第一次尝试吧～</div>');
    }
    function addSpecies(kind, name) {
      if (!game.species[kind]) game.species[kind] = [];
      if (game.species[kind].indexOf(name) < 0) game.species[kind].push(name);
    }
    function fmtDuration(ms) {
      const s = Math.max(0, Math.ceil(ms / 1000));
      return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }
    function weightedPick(list, weightFn) {
      const total = list.reduce((s, it) => s + weightFn(it), 0);
      if (total <= 0) return null;
      let r = Math.random() * total;
      for (const it of list) { r -= weightFn(it); if (r <= 0) return it; }
      return list[list.length - 1];
    }
    function refreshLinked() {
      renderHome(); renderBag(); renderCodex(); renderCommunity();
      if (isActive("blacksmith")) renderBlacksmith();
      if (isActive("greenhouse")) renderGreenhouse();
      if (isActive("ranch")) renderRanch();
    }

    /* ---------- 四季 / 钓期（游戏时钟：现实 5 分钟 = 游戏 1 天，28 天 = 1 季） ---------- */
    function mdNum(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
    const REAL_DAY_MS = 5 * 60 * 1000;             // 每游戏天 = 现实 5 分钟
    const GAME_SEASON_DAYS = 28;                   // 每季 28 游戏天
    const GAME_EPOCH = new Date(2026, 0, 1, 0, 0, 0).getTime(); // 纪元：2026-01-01 定为春季第 1 天
    const SEASON_KEYS = ["spring", "summer", "fall", "winter"];
    // 各季钓期在游戏季内的开放区间（第 N ~ M 天；由原公历钓期按季节跨度比例折算到 28 天制）
    const FISH_DAYS = { spring: [4, 25], summer: [5, 27], fall: [2, 26], winter: [7, 23] };

    // 由某个时刻推算游戏日历：季节 key、季内第几天、本季剩余天、游戏年
    function gameCal(date) {
      const d = date || new Date();
      const totalDays = Math.floor((d.getTime() - GAME_EPOCH) / REAL_DAY_MS);
      const seasonIndex = ((Math.floor(totalDays / GAME_SEASON_DAYS) % 4) + 4) % 4;
      const day = (((totalDays % GAME_SEASON_DAYS) + GAME_SEASON_DAYS) % GAME_SEASON_DAYS) + 1;
      return {
        key: SEASON_KEYS[seasonIndex],
        day: day,
        daysLeft: GAME_SEASON_DAYS - day,
        year: Math.floor(totalDays / (GAME_SEASON_DAYS * 4)) + 1,
        totalDays: totalDays
      };
    }
    function seasonNow(date) {
      const key = gameCal(date).key;
      return SD.seasons.find(s => s.key === key) || SD.seasons[0];
    }
    function seasonLabel(key) {
      const s = SD.seasons.find(x => x.key === key);
      return s ? s.full : key;
    }
    function seasonWindow(s, date) {
      const cal = gameCal(date);
      // 兼容旧调用方读取 start/end：给出该游戏季起止时刻
      const seasonStartMs = GAME_EPOCH + (cal.totalDays - (cal.day - 1)) * REAL_DAY_MS;
      return {
        start: new Date(seasonStartMs),
        end: new Date(seasonStartMs + GAME_SEASON_DAYS * REAL_DAY_MS - 1),
        total: GAME_SEASON_DAYS,
        day: cal.day,
        daysLeft: cal.daysLeft,
        year: cal.year
      };
    }
    function fishingOpenOn(s, date) {
      const range = FISH_DAYS[s.key] || [1, GAME_SEASON_DAYS];
      const day = gameCal(date).day;
      return day >= range[0] && day <= range[1];
    }
    function fishingStatus(s, date) {
      const cal = gameCal(date);
      const range = FISH_DAYS[s.key] || [1, GAME_SEASON_DAYS];
      const open = cal.day >= range[0] && cal.day <= range[1];
      const daysLeft = open ? Math.max(0, range[1] - cal.day) : 0;
      let next = "";
      if (!open) {
        if (cal.day < range[0]) {
          next = seasonLabel(s.key) + "第 " + range[0] + " 天";
        } else {
          const nk = SEASON_KEYS[(SEASON_KEYS.indexOf(s.key) + 1) % 4];
          next = seasonLabel(nk) + "第 " + (FISH_DAYS[nk] || [1])[0] + " 天";
        }
      }
      return { open: open, label: s.fish.label, daysLeft: daysLeft, next: next };
    }
    // 换季结算：未收获作物枯萎（稻草人可保护），返回是否发生换季
    function syncSeasonChange() {
      const s = seasonNow(), key = s.key;
      if (!game.seasonKey) { game.seasonKey = key; cacheGame(); return false; }
      if (game.seasonKey === key) return false;
      const oldName = seasonLabel(game.seasonKey);
      const guarded = (game.owned.scarecrow || 0) > 0;
      let withered = 0;
      if (!guarded) {
        game.plots = game.plots.map(p => {
          if (p && p.seasonKey !== key) { withered++; return null; }
          return p;
        });
      }
      addLog("farm", "🍂 " + oldName + " → " + s.full + (withered
        ? "，" + withered + " 株未收获作物枯萎" : (guarded ? "，稻草人守护了田地" : "，田地安然无恙")));
      game.seasonKey = key;
      saveGame();
      return true;
    }
    function renderSeasonStrip(elId) {
      const el = document.getElementById(elId);
      if (!el) return;
      const cur = seasonNow(), w = seasonWindow(cur), fs = fishingStatus(cur);
      el.innerHTML = '<div class="season-strip">' + SD.seasons.map(s =>
        '<div class="season-cell' + (s.key === cur.key ? ' active' : '') + '" style="--s-color:' + s.color + '">' +
          '<div class="sc-icon">' + s.icon + '</div>' +
          '<div class="sc-name">' + s.full + (s.key === cur.key ? ' · 当前' : '') + '</div>' +
          '<div class="sc-window">' + s.window + '</div>' +
          '<div class="sc-meta">作物 ' + seasonCrops(s.key).length + ' 种 · ' + s.fish.label + '</div>' +
        '</div>').join("") + '</div>' +
        '<div class="season-summary">📅 ' + cur.full + ' 第 ' + w.day + ' / 28 日 · 本季剩余 ' + w.daysLeft + ' 天 ｜ ' +
        (fs.open ? '🎣 钓期开放中，剩余 ' + fs.daysLeft + ' 天' : '🎣 当前休渔 · 下一钓期 ' + fs.next) +
        (hasGreenhouse() ? ' ｜ 🏡 温室已解锁，全季作物可种' : '') + '</div>';
    }
    function renderSeasonBanner() {
      const el = document.getElementById("seasonBanner");
      if (!el) return;
      const s = seasonNow(), w = seasonWindow(s), fs = fishingStatus(s, curDate());
      const ripe = game.plots.filter(p => p && plotStage(p) === 3).length;
      const planted = game.plots.filter(Boolean).length;
      el.innerHTML =
        '<div class="sb-left"><div class="sb-icon">' + s.icon + '</div>' +
          '<div><div class="sb-title">' + esc(s.full) + ' · 第 ' + w.day + ' / 28 日</div>' +
          '<div class="sb-sub">' + s.window + ' · ' + esc(s.desc) + ' · 本季剩余 ' + w.daysLeft + ' 天</div></div></div>' +
        '<div class="sb-right">' +
          '<div class="sb-chip' + (fs.open ? ' ok' : ' off') + '">' + (fs.open ? '🎣 钓期开放 · 剩 ' + fs.daysLeft + ' 天' : '🎣 休渔中 · ' + fs.next) + '</div>' +
          '<div class="sb-chip">🌾 田地 ' + planted + '/' + PLOT_COUNT + (ripe ? ' · ✨ ' + ripe + ' 块待收' : '') + '</div>' +
          '<div class="sb-chip">📦 仓库 ' + invTotal() + '/' + capacity() + ' · 估值 ' + invValue() + 'g</div>' +
        '</div>';
    }
    function curDate() { return new Date(); }

    /* ---------- 目录 / 仓库 / 商品 ---------- */
    function cropByName(name) { return SD.crops.find(c => c.name === name); }
    function fishByName(name) { return SD.fish.find(f => f.name === name); }
    function oreByName(name)  { return SD.ores.find(o => o.name === name); }
    function seasonCrops(key) { return SD.crops.filter(c => c.seasons.indexOf(key) >= 0); }
    function animalById(id) { return SD.animals.find(a => a.id === id); }
    function productByName(name) { return SD.products.find(p => p.name === name); }
    function toolDef(id) { return SD.tools.find(t => t.id === id); }
    function toolLevel(id) {
      const lv = Number(game.toolLevels && game.toolLevels[id]);
      return isFinite(lv) ? Math.max(0, Math.min(TOOL_MAX_LEVEL, Math.floor(lv))) : 0;
    }
    function hasGreenhouse() { return !!(game.greenhouse && game.greenhouse.unlocked); }
    function bundleProgress() {
      const total = bundleDefs.reduce((s, b) => s + b.need.length, 0);
      const filled = bundleDefs.reduce((s, b) => s + ((state.bundles[b.id] || []).length), 0);
      return { total: total, filled: filled, pct: total ? Math.round(filled / total * 100) : 0,
               allDone: total > 0 && bundleDefs.every(b => (state.bundles[b.id] || []).length >= b.need.length) };
    }
    function allBundlesDone() { return bundleProgress().allDone; }
    function plantableCrops() { return hasGreenhouse() ? SD.crops.slice() : seasonCrops(seasonNow().key); }
    function growMsFor(c)     { return BASE_GROW_MS + (c ? c.days : 7) * DAY_GROW_MS; }
    function waterBonus()     { return WATER_BONUS_MS * (1 + toolLevel("watering_can")); }
    function capacity()       { return (Number(game.owned.backpack) || 0) > 0 ? BIG_INV_CAP : DEFAUT_INV_CAP; }
    function productInfo(name) {
      const p = productByName(name); if (p) return { icon: p.icon, price: p.sell, kind: "product" };
      const c = cropByName(name); if (c) return { icon: c.icon, price: c.sell, kind: "crop" };
      const f = fishByName(name); if (f) return { icon: f.icon, price: f.price, kind: "fish" };
      const o = oreByName(name);  if (o) return { icon: o.icon, price: o.price, kind: "ore" };
      const it = itemByName(name);
      if (it) return { icon: it.icon || "📦", price: Math.max(5, Math.round((Number(it.sortOrder) || 20) / 2)), kind: "legacy" };
      return { icon: "📦", price: 10, kind: "other" };
    }
    function invTotal() {
      return Object.keys(game.inventory).reduce((s, k) => s + (Number(game.inventory[k]) || 0), 0);
    }
    function invValue() {
      return Object.keys(game.inventory).reduce((s, k) =>
        s + (Number(game.inventory[k]) || 0) * productInfo(k).price, 0);
    }
    // 产物统一入仓库（不直接发金币）；同时按既有约定同步图鉴背包 / 物种解锁
    function addHarvest(name, count, kind) {
      const space = capacity() - invTotal();
      if (space <= 0) { gameToast("📦 仓库已满，请先到商店出售产物"); return 0; }
      const n = Math.min(count, space);
      game.inventory[name] = (Number(game.inventory[name]) || 0) + n;
      addToBag(name, n);
      if (kind === "fish") addSpecies("fish", name);
      else if (kind === "ore") addSpecies("ore", name);
      else if (kind === "crop") addSpecies("crop", name);
      if (n < count) gameToast("📦 仓库空间不足，部分产物未入库");
      return n;
    }
    function goodsList() {
      const key = seasonNow().key, greenhouse = hasGreenhouse();
      const list = SD.goods.filter(g => g.sold !== false);
      const seeds = SD.crops.map(c => ({
        id: "seed:" + c.name, name: c.name + "种子", icon: c.icon, cat: "seed",
        price: c.seed, crop: c.name, seasons: c.seasons,
        locked: !greenhouse && c.seasons.indexOf(key) < 0,
        effect: c.seasons.map(seasonLabel).join("/") + " · " + c.days + " 日成熟 · 收获售价 " + c.sell + "g"
      }));
      // 当季可购种子排在前面，非当季（锁定）种子靠后
      seeds.sort((a, b) => (a.locked !== b.locked) ? (a.locked ? 1 : -1) : (a.price - b.price));
      seeds.forEach(s => list.push(s));
      return list;
    }
    // ===== 进度持久化：localStorage 作离线缓存，同时与后端按账号同步 =====
    const LS_BAG = "stardew_bag";        // { 名称: 数量 }
    const LS_BUNDLE = "stardew_bundles"; // { bundleId: [已捐赠名称...] }
    const LS_FARMER = "stardew_farmer";

    function getAccount() {
      try { return (JSON.parse(localStorage.getItem(LS_FARMER) || "{}").account) || ""; }
      catch (e) { return ""; }
    }
    function getToken() {
      try { return (JSON.parse(localStorage.getItem(LS_FARMER) || "{}").token) || ""; }
      catch (e) { return ""; }
    }
    function loadBag() {
      try { return JSON.parse(localStorage.getItem(LS_BAG)) || {}; } catch (e) { return {}; }
    }
    function loadBundles() {
      try { return JSON.parse(localStorage.getItem(LS_BUNDLE)) || {}; } catch (e) { return {}; }
    }
    // 写本地缓存
    function cacheBag() { localStorage.setItem(LS_BAG, JSON.stringify(state.bag)); }
    function cacheBundles() { localStorage.setItem(LS_BUNDLE, JSON.stringify(state.bundles)); }
    // 同步到后端（带用户令牌，按令牌账号存取），失败不阻塞，仅保留本地缓存
    function syncProgress() {
      const account = getAccount();
      const token = getToken();
      if (!account || !token) return;
      fetch("/api/progress", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-User-Token": token },
        body: JSON.stringify({ account: account, bag: state.bag, bundles: state.bundles, gameplay: game })
      }).catch(() => {});
    }
    // 统一持久化：先写本地缓存，再同步后端
    function saveBag() { cacheBag(); syncProgress(); }
    function saveBundles() { cacheBundles(); syncProgress(); }

    const state = {
      items: [],
      bag: loadBag(),
      bundles: loadBundles(),
      currentCat: "all",
      searchQ: "",
      homeConfig: null   // 主页展示配置（后台「主页管理」维护）
    };

    // 启动时从后端拉取该账号进度（后端优先），覆盖本地缓存
    async function loadProgress() {
      const account = getAccount();
      const token = getToken();
      if (!account || !token) return;
      try {
        const res = await fetch("/api/progress?account=" + encodeURIComponent(account), {
          headers: { "X-User-Token": token }
        });
        const body = await res.json();
        if (res.ok && body.code === 200 && body.data) {
          if (body.data.bag && typeof body.data.bag === "object") state.bag = body.data.bag;
          if (body.data.bundles && typeof body.data.bundles === "object") state.bundles = body.data.bundles;
          // 后端玩法状态优先（跨设备同步），为空时沿用本地缓存
          if (body.data.gameplay && typeof body.data.gameplay === "object"
              && Object.keys(body.data.gameplay).length) {
            game = normalizeGame(body.data.gameplay);
            cacheGame();
            regenEnergy();
          }
          cacheBag(); cacheBundles();
        }
      } catch (e) { /* 后端不可达，沿用本地缓存 */ }
    }

    // ===== 数据加载 =====
    async function loadItems() {
      try {
        const res = await fetch("/api/items");
        const body = await res.json();
        if (res.ok && body.code === 200 && Array.isArray(body.data) && body.data.length) {
          state.items = body.data;
        } else {
          state.items = FALLBACK_ITEMS;
        }
      } catch (e) {
        state.items = FALLBACK_ITEMS;
      }
    }

    /* ===== 主页展示配置（后台「主页管理」维护，公开读取） ===== */
    async function loadHomeConfig() {
      try {
        const res = await fetch("/api/home/config");
        const body = await res.json();
        if (res.ok && body.code === 200 && body.data) {
          state.homeConfig = body.data;
        }
      } catch (e) { /* 后端不可达，沿用页面默认内容 */ }
      applyHomeConfig();
    }

    function applyHomeConfig() {
      const cfg = state.homeConfig;
      if (!cfg) return;
      // 欢迎文案（可含 <b> 等简单标签；{name} 占位符替换为当前农夫名）
      if (cfg.welcomeText) {
        const farmerEl = document.getElementById("farmerName");
        const name = farmerEl ? farmerEl.textContent : "农夫";
        const welcome = document.getElementById("welcome");
        if (welcome) welcome.innerHTML = String(cfg.welcomeText).replace(/\{name\}/g, name);
      }
      renderCarousel(cfg.slides);
      renderFeatured(cfg.featuredIds);
      applyCategories(cfg.categories);
    }

    let carouselTimer = null;
    function renderCarousel(slides) {
      const box = document.getElementById("homeCarousel");
      if (!box) return;
      const list = Array.isArray(slides) ? slides.filter(s => s && (s.title || s.subtitle || s.image)) : [];
      if (!list.length) { box.style.display = "none"; box.innerHTML = ""; return; }
      box.style.display = "";
      box.innerHTML =
        '<div class="hc-slide" id="hcSlide"></div>' +
        '<div class="hc-dots">' + list.map((_, i) =>
          '<span class="hc-dot' + (i === 0 ? " active" : "") + '" data-i="' + i + '"></span>').join("") + '</div>';
      const slideEl = document.getElementById("hcSlide");
      let idx = 0;
      function show(i) {
        idx = (i + list.length) % list.length;
        const s = list[idx];
        slideEl.classList.toggle("has-img", !!s.image);
        slideEl.style.backgroundImage = s.image ? 'url("' + s.image + '")' : "";
        slideEl.innerHTML =
          '<div class="hc-slide-inner"><h2>' + (s.title || "") + '</h2>' +
          (s.subtitle ? '<p>' + s.subtitle + '</p>' : '') + '</div>';
        box.querySelectorAll(".hc-dot").forEach((d, j) => d.classList.toggle("active", j === idx));
      }
      show(0);
      box.querySelectorAll(".hc-dot").forEach(d => {
        d.addEventListener("click", () => { show(Number(d.dataset.i)); resetCarouselTimer(); });
      });
      function resetCarouselTimer() {
        if (carouselTimer) clearInterval(carouselTimer);
        if (list.length > 1) carouselTimer = setInterval(() => show(idx + 1), 5000);
      }
      resetCarouselTimer();
    }

    function renderFeatured(ids) {
      const box = document.getElementById("homeFeatured");
      const grid = document.getElementById("homeFeaturedGrid");
      if (!box || !grid) return;
      const list = (Array.isArray(ids) ? ids : [])
        .map(id => state.items.find(it => Number(it.id) === Number(id)))
        .filter(Boolean);
      if (!list.length) { box.style.display = "none"; grid.innerHTML = ""; return; }
      box.style.display = "";
      grid.innerHTML = list.map(it => {
        const media = it.image
          ? '<img class="hf-img" src="' + it.image + '" alt="" onerror="this.style.display=\'none\'" />'
          : '<div class="hf-icon">' + (it.icon || "🌾") + '</div>';
        const price = (it.price != null && Number(it.price) > 0)
          ? '<div class="hf-price">💰 ' + Number(it.price).toFixed(2) + ' g</div>' : '';
        return '<div class="hf-card" data-name="' + (it.name || "") + '">' + media +
          '<div class="hf-name">' + (it.name || "") + '</div>' + price + '</div>';
      }).join("");
    }

    function applyCategories(categories) {
      const chips = document.getElementById("chips");
      if (!chips || !Array.isArray(categories) || !categories.length) return;
      const list = categories.filter(c => c.enabled !== false)
        .slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      let html = '<span class="chip active" data-cat="all">全部</span>';
      html += list.map(c => '<span class="chip" data-cat="' + c.key + '">' + (c.label || c.key) + '</span>').join("");
      chips.innerHTML = html;
      chips.querySelectorAll(".chip").forEach(chip => {
        chip.addEventListener("click", () => {
          chips.querySelectorAll(".chip").forEach(x => x.classList.remove("active"));
          chip.classList.add("active");
          state.currentCat = chip.dataset.cat;
          if (typeof renderCodex === "function") renderCodex();
        });
      });
    }

    function itemByName(name) {
      return state.items.find(it => it.name === name);
    }

    /* ============================================================
     * 路由 + 首页（季节横幅 / 三大功能入口与状态 / 既有统计卡）
     * ============================================================ */
    const PAGES = ["home", "map", "farm", "fishing", "shop", "mining", "blacksmith", "greenhouse", "ranch", "codex", "villagers", "community", "bag", "settings"];
    function go(page) {
      if (!PAGES.includes(page)) page = "home";
      location.hash = page;
    }
    function route() {
      const page = (location.hash || "#home").replace("#", "");
      const active = PAGES.includes(page) ? page : "home";
      PAGES.forEach(p => {
        const el = document.getElementById("page-" + p);
        if (el) el.classList.toggle("active", p === active);
      });
      document.querySelectorAll("#navLinks a").forEach(a => {
        a.classList.toggle("active", a.dataset.page === active);
      });
      if (active === "home") renderHome();
      if (active === "map" && window.StardewMap && typeof window.StardewMap.enter === "function") window.StardewMap.enter();
      if (active === "farm") renderFarm();
      if (active === "fishing") updateFishing();
      if (active === "shop") renderShop();
      if (active === "mining") renderMining();
      if (active === "blacksmith") renderBlacksmith();
      if (active === "greenhouse") renderGreenhouse();
      if (active === "ranch") renderRanch();
      if (active === "codex") renderCodex();
      if (active === "villagers") renderVillagers();
      if (active === "community") renderCommunity();
      if (active === "bag") renderBag();
      if (active === "settings") renderSettings();
    }
    window.addEventListener("hashchange", route);

    const MODULES = [
      { page: "map", icon: "🗺️", name: "探索地图", desc: "在农场、小镇、沙滩、森林与矿洞间自由走动，对话、采集、开宝箱，发现隐藏事件。" },
      { page: "codex", icon: "📖", name: "物品图鉴", desc: "浏览全部作物、动物、鱼类与矿石的图鉴资料，点击查看详情。" },
      { page: "villagers", icon: "💗", name: "村民", desc: "与鹈鹕镇村民聊天、送礼提升好感度，别错过生日与节日。" },
      { page: "community", icon: "🏠", name: "社区中心", desc: "用背包物品完成收集包捐赠，复兴小镇。" },
      { page: "bag", icon: "🎒", name: "背包", desc: "管理你收集到的物种，可移除或用于捐赠。" },
      { page: "settings", icon: "⚙️", name: "设置", desc: "编辑农夫资料，导出或重置本地进度。" }
    ];
    // 首页核心入口：农场 / 钓鱼 / 商店（+ 矿洞），每张卡片带实时状态
    const ENTRY_MODULES = [
      { page: "farm", icon: "🌾", name: "农场", theme: "farm",
        badge: () => seasonNow().icon + " " + seasonNow().full,
        desc: () => {
          const ripe = game.plots.filter(p => p && plotStage(p) === 3).length;
          const list = plantableCrops();
          return "当季可种 <b>" + list.length + "</b> 种作物 · 已播 <b>" + game.plots.filter(Boolean).length + "/" + PLOT_COUNT +
                 "</b> 块田" + (ripe ? " · <b>✨ " + ripe + " 块成熟待收</b>" : "") +
                 "<br/>种子在商店购买 → 播种 → 收获入仓库 → 商店出售换金币";
        } },
      { page: "fishing", icon: "🎣", name: "钓鱼", theme: "fish",
        badge: () => { const st = fishingStatus(seasonNow()); return st.open ? "🟢 钓期开放" : "🔴 休渔中"; },
        desc: () => {
          const st = fishingStatus(seasonNow());
          const n = SD.fish.filter(f => f.seasons.indexOf(seasonNow().key) >= 0).length;
          return (st.open ? "当前 " + esc(st.label) + "，剩余 <b>" + st.daysLeft + "</b> 天" :
                            "当前不在钓期，下一钓期 <b>" + esc(st.next) + "</b>") +
                 "<br/>当季可钓鱼种 <b>" + n + "</b> 种 · 已钓获 <b>" + game.stats.caught +
                 "</b> 条 · 渔获可在商店出售";
        } },
      { page: "shop", icon: "🛒", name: "商店", theme: "shop",
        badge: () => "💰 " + game.gold + "g",
        desc: () => "仓库 <b>" + invTotal() + "/" + capacity() + "</b> 格 · 产物估值 <b>" + invValue() +
                    "g</b><br/>出售全部收获换金币，购买当季种子、农场设施、食物与收藏品" },
      { page: "mining", icon: "⛏️", name: "矿洞", theme: "mine",
        badge: () => "第 " + mineDepth() + " 层",
        desc: () => "挖掘 <b>" + game.stats.digs + "</b> 次 · 获得矿石 <b>" + game.stats.ores +
                    "</b> 块 · 体力 <b>" + game.energy + "/" + MAX_ENERGY +
                    "</b><br/>矿石入仓库，可在商店出售；越深稀有矿石越多" },
      { page: "blacksmith", icon: "🔨", name: "铁匠铺", theme: "forge",
        badge: () => "🔧 " + Object.keys(SD.tools).length + " 类工具",
        desc: () => "工具<b>不在商店出售</b>，只能在此按 铜→铁→钢→铱 四级升级。<br/>" +
                    "消耗仓库中的指定矿石 + 金币，当前总等级 <b>" +
                    SD.tools.reduce((s, t) => s + toolLevel(t.id), 0) + "/16</b>" },
      { page: "greenhouse", icon: "🏡", name: "温室", theme: "green",
        badge: () => hasGreenhouse() ? "✅ 已解锁" : "🔒 未解锁",
        desc: () => {
          const bp = bundleProgress();
          return hasGreenhouse()
            ? "已" + (game.greenhouse.method === "community" ? "通过社区中心" : "支付金币") + "解锁 · <b>6 块温室田</b><br/>不受季节限制，换季不枯萎，可种植全季作物"
            : "解锁方式：<b>支付 " + GREENHOUSE_PRICE + "g</b> 或 <b>完成社区中心全部收集</b>（当前 " + bp.pct + "%）<br/>两种条件均未满足时温室内的一切操作不可用";
        } },
      { page: "ranch", icon: "🐔", name: "牧场", theme: "ranch",
        badge: () => "🐾 " + game.animals.length + " 只",
        desc: () => "购买小鸡 / 鸭子 / 奶牛 / 绵羊，购买饲料喂养后按时间产出 <b>蛋 / 奶 / 羊毛</b>。<br/>" +
                    "产物入仓库，可出售换金币或用于图鉴与社区中心 · 饲料 <b>" + game.feed + "</b> 份" }
    ];

    function updateResourceBar() {
      regenEnergy();
      const gold = document.getElementById("resGold");
      if (!gold) return;
      gold.textContent = game.gold;
      setText("resEnergy", game.energy);
      const next = Math.max(0, ENERGY_REGEN_MS - (Date.now() - (game.energyAt || Date.now())));
      setText("resEnergyTip", "/ " + MAX_ENERGY +
        (game.energy < MAX_ENERGY ? " · " + Math.ceil(next / 1000) + "s 后 +1" : ""));
      const bar = document.getElementById("resEnergyBar");
      if (bar) bar.style.width = (game.energy / MAX_ENERGY * 100) + "%";
      setText("shopGold", game.gold);
      setText("shopCapacityChip", invTotal() + " / " + capacity());
    }

    function renderHome() {
      const ownedCount = Object.keys(state.bag).filter(k => state.bag[k] > 0).length;
      const bp = bundleProgress();
      const pct = bp.pct;

      setText("statCodex", state.items.filter(it => it.cat !== "villager" && it.enabled !== 0).length);
      setText("statBag", ownedCount);
      setText("statBundlePct", pct + "%");
      const pbar = document.getElementById("statBundleBar");
      if (pbar) pbar.style.width = pct + "%";
      setText("statHarvest", game.stats.harvest + game.stats.caught + game.stats.ores);
      renderSeasonBanner();
      updateResourceBar();

      const ggrid = document.getElementById("gameModuleGrid");
      if (ggrid) {
        ggrid.innerHTML = ENTRY_MODULES.map(m =>
          '<div class="module-card entry-card entry-' + m.theme + '" data-page="' + m.page + '">' +
            '<div class="entry-badge">' + m.badge() + '</div>' +
            '<div class="m-icon">' + m.icon + '</div>' +
            '<div class="m-name">' + m.name + '</div>' +
            '<div class="m-desc">' + m.desc() + '</div>' +
            '<div class="entry-go">进入模块 →</div>' +
          '</div>').join("");
        ggrid.querySelectorAll(".entry-card").forEach(el => {
          el.addEventListener("click", () => go(el.dataset.page));
        });
      }

      const grid = document.getElementById("moduleGrid");
      if (grid) {
        grid.innerHTML = "";
        MODULES.forEach(m => {
          const el = document.createElement("div");
          el.className = "module-card";
          el.innerHTML = '<div class="m-icon">' + m.icon + '</div>' +
            '<div class="m-name">' + m.name + '</div>' +
            '<div class="m-desc">' + esc(m.desc) + '</div>';
          el.addEventListener("click", () => go(m.page));
          grid.appendChild(el);
        });
      }
    }
    /* ============================================================
     * 玩法一：农场 —— 当季作物 / 播种 / 生长 / 浇水 / 收获入仓库
     * ============================================================ */
    let seasonTab = "";
    function plotElapsed(plot) {
      return Date.now() - (plot.plantedAt || Date.now()) - (plot.watered ? waterBonus() : 0);
    }
    function plotStage(plot) {
      if (!plot) return -1;
      const total = Number(plot.growMs) || growMsFor(cropByName(plot.name));
      const elapsed = plotElapsed(plot);
      if (elapsed >= total) return 3;
      if (elapsed >= total * 2 / 3) return 2;
      if (elapsed >= total / 3) return 1;
      return 0;
    }
    function plotRemain(plot) {
      const total = Number(plot.growMs) || growMsFor(cropByName(plot.name));
      return Math.max(0, total - plotElapsed(plot));
    }
    function openGameModal(html) {
      document.getElementById("gameBox").innerHTML = html;
      document.getElementById("gameMask").classList.add("show");
    }
    function closeGameModal() { document.getElementById("gameMask").classList.remove("show"); }

    function renderFarm() {
      regenEnergy();
      renderSeasonStrip("farmSeasonStrip");
      const grid = document.getElementById("plotGrid");
      if (grid) {
        grid.innerHTML = "";
        game.plots.forEach((plot, idx) => {
          const el = document.createElement("div");
          el.dataset.idx = idx;
          if (!plot) {
            el.className = "plot empty";
            el.innerHTML = '<div class="p-icon">🟫</div><div class="p-name">空地</div><div class="p-timer">点击播种</div>';
          } else {
            const stage = plotStage(plot);
            const c = cropByName(plot.name);
            const ripe = stage === 3;
            el.className = "plot stage-" + stage + (ripe ? " ripe" : "");
            const icon = ripe ? (c ? c.icon : "🌾") : STAGE_ICON[stage];
            el.innerHTML =
              (plot.watered ? '<span class="p-water" title="已浇水">💧</span>' : '') +
              (ripe ? '<span class="p-badge">可收获</span>' : '') +
              '<div class="p-icon">' + esc(icon) + '</div>' +
              '<div class="p-name">' + esc(plot.name) + '</div>' +
              '<div class="p-timer">' + (ripe ? "✨ 点击收获"
                : STAGE_NAME[stage] + " · 还需 " + fmtDuration(plotRemain(plot))) + '</div>';
          }
          grid.appendChild(el);
        });
      }
      const ripe = game.plots.filter(p => p && plotStage(p) === 3).length;
      const growing = game.plots.filter(p => p && plotStage(p) < 3).length;
      setText("farmRipe", ripe);
      setText("farmGrowing", growing);
      setText("farmHarvest", game.stats.harvest);
      setText("farmStock", invTotal() + " / " + capacity());
      setText("farmSub", PLOT_COUNT + " 块田地 · 💰 " + game.gold + "g · 🌱 种子 " +
        Object.keys(game.seeds).reduce((s, k) => s + (Number(game.seeds[k]) || 0), 0) + " 袋 · " +
        (ripe ? ripe + " 块待收获" : "点击空地播种"));
      renderSeasonOverview();
      renderLog("farm", "farmLog");
      updateResourceBar();
    }

    // 四季作物总览：展示每季「所有作物」及当季 / 温室 / 锁定状态
    function renderSeasonOverview() {
      const key = seasonTab || seasonNow().key;
      const tabs = document.getElementById("seasonTabs");
      if (tabs) {
        tabs.innerHTML = SD.seasons.map(s =>
          '<span class="chip' + (s.key === key ? ' active' : '') + '" data-season="' + s.key + '">' +
          s.icon + ' ' + s.full + '（' + seasonCrops(s.key).length + ' 种）</span>').join("");
      }
      const list = document.getElementById("seasonCropList");
      if (!list) return;
      const cur = seasonNow().key, greenhouse = hasGreenhouse();
      list.innerHTML = seasonCrops(key).map(c => {
        const available = greenhouse || c.seasons.indexOf(cur) >= 0;
        const own = Number(game.seeds[c.name]) || 0;
        return '<div class="crop-card' + (available ? '' : ' locked') + '">' +
          '<div class="cc-icon">' + esc(c.icon) + '</div>' +
          '<div class="cc-name">' + esc(c.name) + '</div>' +
          '<div class="cc-meta">' + c.days + ' 日 · 种子 ' + c.seed + 'g · 售价 ' + c.sell + 'g</div>' +
          '<div class="cc-tag ' + (available ? 'ok' : 'off') + '">' + (available
            ? (greenhouse && c.seasons.indexOf(cur) < 0 ? '🏡 温室可种' : '✅ 当季可种') + (own ? ' · 种子 ×' + own : '')
            : '🔒 仅 ' + c.seasons.map(seasonLabel).join('/')) + '</div>' +
          '<div class="cc-note">' + esc(c.note) + '</div>' +
        '</div>';
      }).join("");
    }

    function openPlot(idx) {
      const plot = game.plots[idx];
      if (!plot) {
        const list = plantableCrops(), s = seasonNow();
        const html =
          '<div class="m-icon">🌱</div><div class="m-name">选择种子 · ' + s.icon + esc(s.full) + '</div>' +
          '<div class="m-desc">当季可种 <b>' + list.length + '</b> 种作物 · 每次播种消耗 1 袋种子（在商店购买）<br/>' +
          (hasGreenhouse() ? '🏡 温室已解锁：全部季节作物均可播种' : '仅可播种当季作物；换季后未收获作物会枯萎') + '</div>' +
          '<div class="seed-list">' + list.map((c, i) => {
            const own = Number(game.seeds[c.name]) || 0;
            return '<div class="seed-card' + (own ? '' : ' disabled') + '" data-seed="' + i + '">' +
              '<div class="s-icon">' + esc(c.icon) + '</div>' +
              '<div class="s-name">' + esc(c.name) + '</div>' +
              '<div class="s-cost">种子 ×' + own + ' · ' + c.days + '日</div></div>';
          }).join("") + '</div>' +
          '<div class="modal-actions">' +
            '<button class="btn blue" id="gShop">🛒 去商店买种子</button>' +
            '<button class="btn ghost" id="gCancel">取消</button>' +
          '</div>';
        openGameModal(html);
        document.getElementById("gCancel").addEventListener("click", closeGameModal);
        document.getElementById("gShop").addEventListener("click", () => { closeGameModal(); go("shop"); });
        document.querySelectorAll("#gameBox .seed-card:not(.disabled)").forEach(el => {
          el.addEventListener("click", () => plant(idx, list[Number(el.dataset.seed)]));
        });
        return;
      }
      const stage = plotStage(plot);
      if (stage === 3) { harvest(idx); return; }
      const html =
        '<div class="m-icon">' + STAGE_ICON[stage] + '</div>' +
        '<div class="m-name">' + esc(plot.name) + '</div>' +
        '<div class="m-desc">' + STAGE_NAME[stage] + ' · 距离成熟还需 ' + fmtDuration(plotRemain(plot)) + '<br/>' +
        (plot.watered ? '💧 已浇水（提前 ' + Math.round(waterBonus() / 1000) + ' 秒成熟）' : '尚未浇水') +
        ' · 属于 ' + esc(seasonLabel(plot.seasonKey)) + '</div>' +
        '<div class="modal-actions">' +
          (plot.watered ? '' : '<button class="btn blue" id="gWater">💧 浇水</button>') +
          '<button class="btn warn" id="gClear">铲除</button>' +
          '<button class="btn ghost" id="gClose">关闭</button>' +
        '</div>';
      openGameModal(html);
      const w = document.getElementById("gWater");
      if (w) w.addEventListener("click", () => waterPlot(idx));
      document.getElementById("gClear").addEventListener("click", () => clearPlot(idx));
      document.getElementById("gClose").addEventListener("click", closeGameModal);
    }

    function plant(idx, c) {
      if (!c) return;
      const key = seasonNow().key;
      if (!hasGreenhouse() && c.seasons.indexOf(key) < 0) {
        gameToast("🌱 「" + c.name + "」不是" + seasonNow().full + "作物"); return;
      }
      if (game.plots[idx]) { gameToast("🚫 这块地已经种了作物"); return; }
      if ((Number(game.seeds[c.name]) || 0) < 1) {
        gameToast("🌱 没有「" + c.name + "」种子，请先到商店购买"); return;
      }
      game.seeds[c.name] -= 1;
      if (game.seeds[c.name] <= 0) delete game.seeds[c.name];
      game.plots[idx] = {
        name: c.name, plantedAt: Date.now(),
        watered: (Number(game.owned.sprinkler) || 0) > 0,
        growMs: growMsFor(c), seasonKey: key
      };
      game.stats.planted++;
      addLog("farm", "🌱 播下「" + c.name + "」种子（消耗 1 袋 · " + c.days + " 日成熟）");
      saveGame(); closeGameModal(); renderFarm(); refreshLinked();
      gameToast("🌱 " + c.name + " 已播种，约 " + Math.round(growMsFor(c) / 1000) + " 秒后成熟");
    }
    function harvest(idx) {
      const plot = game.plots[idx];
      if (!plot || plotStage(plot) < 3) { gameToast("🌱 还没成熟，再等等～"); return; }
      if (invTotal() >= capacity()) { gameToast("📦 仓库已满，请先到商店出售产物"); return; }
      const c = cropByName(plot.name) || { days: 7, sell: 20, yield: [1, 1], icon: "🌾" };
      const bonus = toolLevel("hoe");
      const count = c.yield[0] + Math.floor(Math.random() * (c.yield[1] - c.yield[0] + 1)) + bonus;
      const got = addHarvest(plot.name, count, "crop");
      if (!got) return;
      game.stats.harvest++;
      addLog("farm", "🌾 收获「" + plot.name + "」×" + got + "（已入仓库 · " + c.sell + "g/个）");
      game.plots[idx] = null;
      saveGame(); closeGameModal(); renderFarm(); refreshLinked();
      gameToast("🎉 收获 " + plot.name + " ×" + got + "，去商店出售换金币吧");
    }
    function waterPlot(idx) {
      const plot = game.plots[idx];
      if (!plot || plot.watered) return;
      plot.watered = true;
      addLog("farm", "💧 给「" + plot.name + "」浇了水，提前 " + Math.round(waterBonus() / 1000) + " 秒成熟");
      saveGame(); closeGameModal(); renderFarm();
      gameToast("💧 浇水成功，成熟时间 -" + Math.round(waterBonus() / 1000) + " 秒");
    }
    function waterAll() {
      let n = 0;
      game.plots.forEach(p => { if (p && !p.watered && plotStage(p) < 3) { p.watered = true; n++; } });
      if (!n) { gameToast("💧 没有需要浇水的地块"); return; }
      addLog("farm", "💧 一键给 " + n + " 块田浇了水");
      saveGame(); renderFarm(); gameToast("💧 已为 " + n + " 块田浇水");
    }
    function harvestAll() {
      const idxs = game.plots.map((p, i) => p && plotStage(p) === 3 ? i : -1).filter(i => i >= 0);
      if (!idxs.length) { gameToast("🧺 还没有成熟的作物"); return; }
      let n = 0;
      for (const i of idxs) {
        if (invTotal() >= capacity()) break;
        const before = game.stats.harvest;
        harvest(i);
        if (game.stats.harvest > before) n++;
      }
      if (n) gameToast("🧺 一键收获 " + n + " 块田，产物已入仓库");
    }
    function clearPlot(idx) {
      if (!confirm("确定铲除这块地的作物吗？种子不会返还。")) return;
      game.plots[idx] = null;
      addLog("farm", "🧹 铲除了一株未成熟的作物");
      saveGame(); closeGameModal(); renderFarm();
    }
    function refreshFarmTimers() {
      if (!isActive("farm")) return;
      game.plots.forEach((plot, idx) => {
        if (!plot) return;
        const el = document.querySelector('#plotGrid .plot[data-idx="' + idx + '"]');
        if (!el) return;
        const stage = plotStage(plot);
        if (stage === 3) { if (!el.classList.contains("ripe")) renderFarm(); return; }
        const t = el.querySelector(".p-timer");
        if (t) t.textContent = STAGE_NAME[stage] + " · 还需 " + fmtDuration(plotRemain(plot));
      });
    }

    /* ============================================================
     * 玩法二：钓鱼 —— 季节钓期开放校验 / 当季鱼种 / 渔获入仓库
     * ============================================================ */
    let fishPhase = "idle";   // idle / waiting / bite / result
    let fishTimer = null;
    let fishResult = { icon: "🎣", text: "", sub: "" };
    function currentFishes() { return SD.fish.filter(f => f.seasons.indexOf(seasonNow().key) >= 0); }

    function updateFishing() {
      regenEnergy();
      renderSeasonStrip("fishSeasonStrip");
      const st = fishingStatus(seasonNow());
      const stage = document.getElementById("fishStage");
      if (stage) stage.className = "game-stage " + (fishPhase === "waiting" ? "waiting" : fishPhase === "bite" ? "bite" : "");
      const castBtn = document.getElementById("castBtn");
      const reelBtn = document.getElementById("reelBtn");
      if (castBtn) {
        castBtn.style.display = fishPhase === "idle" ? "" : "none";
        castBtn.disabled = !st.open || game.energy < 2 || invTotal() >= capacity();
      }
      if (reelBtn) reelBtn.style.display = fishPhase === "bite" ? "" : "none";
      let icon = "🎣", text = st.open ? "水面平静，随时可以抛竿～" : "🚫 当前休渔，钓场关闭", sub = "";
      if (!st.open) { sub = st.next ? "下一钓期：" + st.next : "请等待钓期开放"; }
      else if (invTotal() >= capacity()) { sub = "📦 仓库已满，请先到商店出售产物"; }
      else { sub = "抛竿消耗 2 点体力 · 当前体力 " + game.energy + " · 当季鱼种 " + currentFishes().length + " 种"; }
      if (fishPhase === "waiting") { icon = "🪝"; text = "鱼线已抛出，静静等待…"; sub = "嘘——别惊动了鱼儿"; }
      if (fishPhase === "bite")    { icon = "🐟"; text = "咬钩了！快收竿！"; sub = "3 秒内点击「收竿」，否则鱼会跑掉"; }
      if (fishPhase === "result")  { icon = fishResult.icon; text = fishResult.text; sub = fishResult.sub; }
      setText("fishIcon", icon); setText("fishText", text); setText("fishSub", sub);
      setText("fishCasts", game.stats.casts);
      setText("fishCaught", game.stats.caught);
      setText("fishSpecies", game.species.fish.length);
      setText("fishGold", game.stats.fishGold);
      const badge = document.getElementById("fishOpenBadge");
      if (badge) {
        badge.className = "status-badge " + (st.open ? "ok" : "off");
        badge.textContent = st.open ? "🟢 " + st.label + " · 剩 " + st.daysLeft + " 天" : "🔴 休渔中 · " + st.next;
      }
      renderLog("fishing", "fishLog");
      updateResourceBar();
    }

    function castLine() {
      if (fishPhase !== "idle") { gameToast("🎣 鱼线已经抛出去了"); return; }
      const st = fishingStatus(seasonNow());
      if (!st.open) { gameToast("🎣 当前不在" + seasonNow().full + "钓期（" + st.label + "）"); return; }
      if (!currentFishes().length) { gameToast("🐟 本季暂无可钓鱼种"); return; }
      if (invTotal() >= capacity()) { gameToast("📦 仓库已满，请先到商店出售产物"); return; }
      if (!spendEnergy(2)) return;
      game.stats.casts++;
      fishPhase = "waiting";
      saveGame(); updateFishing(); refreshLinked();
      fishTimer = setTimeout(() => {
        fishPhase = "bite";
        updateFishing();
        fishTimer = setTimeout(() => {
          fishResult = { icon: "💨", text: "收竿太慢，鱼儿溜走了…", sub: "下次动作快一点！" };
          addLog("fishing", "⏰ 咬钩后未及时收竿，鱼儿跑掉了");
          fishPhase = "result";
          saveGame(); updateFishing();
          fishTimer = setTimeout(() => { fishPhase = "idle"; updateFishing(); }, 1800);
        }, 3000);
      }, 1500 + Math.random() * 2000);
    }
    function reelLine() {
      if (fishPhase !== "bite") { gameToast("🎣 还没有鱼咬钩"); return; }
      clearTimeout(fishTimer);
      const list = currentFishes();
      const lv = toolLevel("rod");
      const rate = Math.min(0.98, 0.78 + lv * 0.05);
      if (Math.random() < rate && list.length) {
        const it = weightedPick(list, x => lv > 0
          ? 1000 / (x.price + 80) * Math.sqrt(x.price) * (1 + lv * 0.2)
          : 1000 / (x.price + 50)) || list[0];
        const got = addHarvest(it.name, 1, "fish");
        if (got > 0) {
          game.stats.caught++;
          addLog("fishing", "🐟 钓到「" + it.name + "」（已入仓库 · " + it.price + "g/个）");
          fishResult = { icon: it.icon, text: "钓到了 " + it.name + "！", sub: "已入仓库，去商店出售可换 " + it.price + "g" };
        } else {
          fishResult = { icon: "📦", text: "仓库放不下这条鱼了…", sub: "先去商店出售产物吧" };
        }
      } else {
        addLog("fishing", "💨 提竿太急，鱼儿挣脱了");
        fishResult = { icon: "💨", text: "哎呀，鱼跑掉了…", sub: "再试一次吧！" };
      }
      fishPhase = "result";
      saveGame(); updateFishing(); refreshLinked();
      fishTimer = setTimeout(() => { fishPhase = "idle"; updateFishing(); }, 2200);
    }

    /* ============================================================
     * 玩法三：商店 —— 出售全部产物 / 购买种子与游戏内商品
     * ============================================================ */
    let shopCat = "seed";
    let shopHideLocked = true;   // 种子分类默认只显示当季可购种子
    function sellProduct(name, all) {
      const qty = Number(game.inventory[name]) || 0;
      if (qty <= 0) { gameToast("📦 仓库里没有这件产物"); return; }
      const n = all ? qty : 1;
      const info = productInfo(name);
      const gain = info.price * n;
      game.inventory[name] -= n;
      if (game.inventory[name] <= 0) delete game.inventory[name];
      game.gold += gain;
      game.stats.sold += n;
      game.stats.sellGold += gain;
      if (info.kind === "crop") game.stats.farmGold += gain;
      else if (info.kind === "fish") game.stats.fishGold += gain;
      else if (info.kind === "ore") game.stats.mineGold += gain;
      else if (info.kind === "product") game.stats.ranchGold += gain;
      addLog("shop", "💰 出售「" + name + "」×" + n + "（+" + gain + "g）");
      saveGame(); renderShop(); refreshLinked();
      gameToast("💰 出售 " + name + " ×" + n + "，+" + gain + "g");
    }
    function sellAllProducts() {
      const names = Object.keys(game.inventory).filter(k => (Number(game.inventory[k]) || 0) > 0);
      if (!names.length) { gameToast("📦 仓库是空的，先去收获吧"); return; }
      let total = 0, count = 0;
      names.forEach(name => {
        const qty = Number(game.inventory[name]) || 0;
        const info = productInfo(name);
        const gain = qty * info.price;
        total += gain; count += qty;
        if (info.kind === "crop") game.stats.farmGold += gain;
        else if (info.kind === "fish") game.stats.fishGold += gain;
        else if (info.kind === "ore") game.stats.mineGold += gain;
        else if (info.kind === "product") game.stats.ranchGold += gain;
        delete game.inventory[name];
      });
      game.gold += total;
      game.stats.sold += count;
      game.stats.sellGold += total;
      addLog("shop", "💰 一键出售 " + count + " 件产物（+" + total + "g）");
      saveGame(); renderShop(); refreshLinked();
      gameToast("💰 全部售出，共 +" + total + "g");
    }
    function buyGood(id) {
      if (toolDef(id) || animalById(id) || id === "greenhouse") {
        gameToast("🚫 该物品不在杂货店出售：" + (toolDef(id) ? "工具请去铁匠铺升级" : animalById(id) ? "动物请去牧场购买" : "温室请解锁后使用"));
        return;
      }
      const g = goodsList().find(x => x.id === id);
      if (!g) { gameToast("⚠️ 商品不存在"); return; }
      if (g.locked) {
        gameToast("🔒 「" + g.name + "」仅 " + g.seasons.map(seasonLabel).join("/") + " 出售，或先购买温室");
        return;
      }
      if (g.unique && (Number(game.owned[id]) || 0) > 0) {
        gameToast("✅ 已经拥有「" + g.name + "」啦"); return;
      }
      if (game.gold < g.price) {
        gameToast("💰 金币不足，还差 " + (g.price - game.gold) + "g，先去出售产物吧"); return;
      }
      if (g.cat === "food") {
        if (game.energy >= MAX_ENERGY) { gameToast("⚡ 体力已满，暂时不需要食物"); return; }
        game.energy = Math.min(MAX_ENERGY, game.energy + g.energy);
        if (game.energy >= MAX_ENERGY) game.energyAt = Date.now();
      } else if (g.cat === "seed") {
        game.seeds[g.crop] = (Number(game.seeds[g.crop]) || 0) + 1;
      } else {
        game.owned[id] = (Number(game.owned[id]) || 0) + 1;
      }
      game.gold -= g.price;
      game.stats.bought++;
      game.stats.buyGold += g.price;
      addLog("shop", "🛒 购买「" + g.name + "」（-" + g.price + "g）" +
        (g.cat === "food" ? " · 体力 +" + g.energy : g.cat === "seed" ? " · 种子 +1 袋" : ""));
      saveGame(); renderShop(); refreshLinked();
      gameToast("🛒 购买成功：" + g.name + "（-" + g.price + "g）");
    }

    function renderShop() {
      regenEnergy();
      const s = seasonNow(), w = seasonWindow(s);
      setText("shopSeasonChip", s.icon + " " + s.full + " · 第 " + w.day + " 日");
      setText("shopGold", game.gold);
      setText("shopCapacityChip", invTotal() + " / " + capacity());
      setText("shopSellCount", invTotal());
      setText("shopSellValue", invValue());
      setText("shopOwnedCount", game.stats.bought);

      const entries = Object.keys(game.inventory).filter(k => (Number(game.inventory[k]) || 0) > 0);
      const sellBox = document.getElementById("shopSellList");
      if (sellBox) {
        sellBox.innerHTML = entries.length ? entries.map(name => {
          const qty = Number(game.inventory[name]) || 0, info = productInfo(name);
          const kindLabel = { crop: "农作物", fish: "渔获", ore: "矿石", product: "牧场产物", legacy: "图鉴物品", other: "物品" }[info.kind];
          return '<div class="shop-item">' +
            '<div class="si-icon">' + esc(info.icon) + '</div>' +
            '<div class="si-main"><div class="si-name">' + esc(name) + ' <span class="si-tag">' + kindLabel + '</span></div>' +
              '<div class="si-meta">持有 ×' + qty + ' · 单价 ' + info.price + 'g · 合计 ' + (qty * info.price) + 'g</div></div>' +
            '<div class="si-btns">' +
              '<button class="mini-btn" data-act="sell-one" data-name="' + esc(name) + '">卖 1</button>' +
              '<button class="mini-btn gold" data-act="sell-all-one" data-name="' + esc(name) + '">全卖</button>' +
            '</div></div>';
        }).join("") : '<div class="shop-empty">📦 仓库空空如也～<br/>去农场收获、钓场抛竿或矿洞挖掘，产物都会出现在这里。<br/><br/>' +
          '<button class="btn blue" data-act="go-farm">🌾 去农场</button></div>';
      }

      const cats = document.getElementById("shopCats");
      if (cats) {
        cats.innerHTML = SD.cats.map(c =>
          '<span class="chip' + (c.key === shopCat ? ' active' : '') + '" data-cat="' + c.key + '">' + c.label + '</span>'
        ).join("") + (shopCat === "seed" && !hasGreenhouse()
          ? '<span class="chip' + (shopHideLocked ? ' active' : '') + '" data-act="toggle-locked">' +
            (shopHideLocked ? '🌱 仅看当季（' + seasonCrops(seasonNow().key).length + ' 种）' : '📅 显示全部季节') + '</span>'
          : '');
      }
      const goods = document.getElementById("shopGoods");
      if (goods) {
        goods.innerHTML = goodsList()
          .filter(g => g.cat === shopCat && !(shopHideLocked && g.locked))
          .map(g => {
          const owned = Number(game.owned[g.id]) || 0;
          const disabled = g.locked || (g.unique && owned > 0) || game.gold < g.price;
          const tag = g.locked ? '🔒 未到季节'
            : (g.unique && owned > 0) ? '✅ 已拥有'
            : owned > 0 ? '×' + owned + ' 已购'
            : game.gold < g.price ? '💰 金币不足' : '可购买';
          return '<div class="shop-good' + (disabled ? ' disabled' : '') + '">' +
            '<div class="sg-icon">' + esc(g.icon) + '</div>' +
            '<div class="sg-name">' + esc(g.name) + '</div>' +
            '<div class="sg-effect">' + esc(g.effect) + '</div>' +
            '<div class="sg-foot"><span class="sg-price">💰 ' + g.price + 'g</span>' +
              '<span class="sg-tag">' + tag + '</span></div>' +
            (disabled ? '' : '<button class="mini-btn buy" data-act="buy" data-id="' + esc(g.id) + '">购 买</button>') +
          '</div>';
        }).join("");
      }
      const ownedBox = document.getElementById("shopOwned");
      if (ownedBox) {
        const list = SD.goods.filter(g => (Number(game.owned[g.id]) || 0) > 0);
        ownedBox.innerHTML = list.length
          ? list.map(g => '<span class="owned-chip">' + esc(g.icon) + ' ' + esc(g.name) + ' · ' + esc(g.effect) + '</span>').join("")
          : '<span class="owned-chip off">尚未购买任何升级 / 收藏品</span>';
      }
      renderLog("shop", "shopLog");
      updateResourceBar();
    }

    /* ============================================================
     * 玩法四：矿洞 —— 入口 / 状态 / 结果与奖励结算 / 重复与异常操作处理
     * 约定：沿用既有 mineDepth = 1 + floor(digs/5)、每 5 次进一层、
     *       每次消耗 2 点体力、12% 空手概率、weightedPick 稀有度权重；
     *       奖励不再直接发金币，而是入仓库后由商店出售结算（与三大模块一致）。
     * ============================================================ */
    let mineBusy = false;
    function mineDepth() { return 1 + Math.floor((game.stats.digs || 0) / 5); }
    function mineOrePool() {
      const depth = mineDepth();
      return SD.ores.filter(o => o.minDepth <= depth + 2);
    }
    function mineWeight(o, depth) {
      const rare = o.minDepth >= 3;
      const base = o.weight * (rare ? (1 + (depth - 1) * 0.35) : Math.max(0.35, 1 - (depth - 1) * 0.06));
      const boost = rare ? 1 + toolLevel("pickaxe") * 0.2 : 1;
      return Math.max(1, base * boost);
    }
    function setMineStage(result) {
      setText("mineIcon", result.icon);
      setText("mineText", result.text);
      setText("mineSubText", result.sub);
    }
    function renderMining() {
      regenEnergy();
      const depth = mineDepth();
      setText("mineDepth", depth);
      setText("mineDigs", game.stats.digs);
      setText("mineOres", game.stats.ores);
      setText("mineGold", game.stats.mineGold);
      setText("mineSub", "第 " + depth + " 层 · 越深入稀有矿石越多");
      setText("mineSubText", "挖掘消耗 2 点体力 · 当前体力 " + game.energy +
        " · 再挖 " + (5 - game.stats.digs % 5) + " 次进入下一层");
      const bar = document.getElementById("mineDepthBar");
      if (bar) bar.style.width = ((game.stats.digs % 5) / 5 * 100) + "%";
      const btn = document.getElementById("digBtn");
      if (btn) btn.disabled = mineBusy || game.energy < 2 || invTotal() >= capacity() || !mineOrePool().length;
      const result = document.getElementById("mineResult");
      if (result) {
        const last = game.mine && game.mine.last ? game.mine.last : "";
        result.innerHTML = '<div class="mr-title">🧾 上次挖掘结算</div>' +
          (last ? '<div class="mr-text">' + esc(last) + '</div>' : '<div class="mr-empty">还没有挖掘记录，点击「挖掘」开始吧～</div>') +
          '<div class="mr-tip">奖励：矿石进入仓库（不直接发金币）→ 到「商店」出售结算金币；' +
          '同时按既有约定写入图鉴背包与已解锁物种。</div>';
      }
      const pool = document.getElementById("mineOreList");
      if (pool) {
        pool.innerHTML = '<div class="mr-title">💎 本层可出矿石</div><div class="ore-row">' +
          mineOrePool().map(o => '<span class="ore-chip">' + esc(o.icon) + ' ' + esc(o.name) +
            ' <b>' + o.price + 'g</b></span>').join("") + '</div>';
      }
      setText("mineSync", getToken()
        ? "🔐 已登录：进度按账号同步到后端 /api/progress" + (getRole() === 0 ? " · 管理员" : " · 普通用户")
        : "👤 游客模式：进度仅保存在本机浏览器，不会写入后端");
      renderLog("mining", "mineLog");
      updateResourceBar();
    }
    function dig() {
      // 重复操作：一次挖掘未结算完成前拒绝再次点击
      if (mineBusy) { gameToast("⛏️ 上一镐还没落下，稍等一下～"); return; }
      const pool = mineOrePool();
      if (!pool.length) { gameToast("⛏️ 当前层数暂无可挖矿石"); return; }
      // 异常前置校验：仓库满时不允许消耗体力（避免产出丢失 / 幽灵奖励）
      if (invTotal() >= capacity()) { gameToast("📦 仓库已满，请先到商店出售矿石"); return; }
      if (!spendEnergy(2)) return;
      mineBusy = true;
      const stage = document.getElementById("mineStage");
      const btn = document.getElementById("digBtn");
      if (btn) btn.disabled = true;
      if (stage) stage.classList.add("waiting");
      const depth = mineDepth();
      try {
        game.stats.digs++;
        const empty = Math.random() < 0.12;
        let result;
        if (empty) {
          addLog("mining", "🕳️ 第 " + depth + " 层这一镐挖空了，只有碎石");
          result = { icon: "🪨", text: "只有一堆碎石…", sub: "本次没有收获 · 体力 -2", toast: "🪨 一无所获，再试一次" };
        } else {
          const pick = weightedPick(pool, o => mineWeight(o, depth));
          const extra = (Number(game.owned.pickaxe) || 0) > 0 && depth >= 4 && Math.random() < 0.25 ? 1 : 0;
          const got = addHarvest(pick.name, 1 + extra, "ore");
          if (got <= 0) {
            // 极端异常（仓库被并发写满）：完整回滚本次消耗，不产生任何奖励
            game.stats.digs = Math.max(0, game.stats.digs - 1);
            game.energy = Math.min(MAX_ENERGY, game.energy + 2);
            gameToast("📦 仓库已满，本次挖掘已取消");
            return;
          }
          game.stats.ores += got;
          addLog("mining", "⛏️ 第 " + depth + " 层挖到「" + pick.name + "」×" + got +
            "（已入仓库 · " + pick.price + "g/个）");
          result = { icon: pick.icon, text: "挖到了 " + pick.name + " ×" + got + "！",
            sub: "已入仓库 · 出售可换 " + (pick.price * got) + "g",
            toast: "⛏️ " + pick.name + " ×" + got + " 已入库" };
        }
        game.mine = { last: result.text + "｜" + result.sub, at: Date.now(), depth: depth };
        setMineStage(result);
        saveGame(); renderMining(); refreshLinked();
        gameToast(result.toast);
      } catch (err) {
        // 异常兜底：回滚计数与体力，避免状态错乱或重复发奖励
        game.stats.digs = Math.max(0, (game.stats.digs || 1) - 1);
        game.energy = Math.min(MAX_ENERGY, game.energy + 2);
        addLog("mining", "⚠️ 挖掘出现异常，本次操作已回滚");
        gameToast("⚠️ 操作异常，请重试");
        saveGame(); renderMining();
      } finally {
        setTimeout(() => {
          mineBusy = false;
          if (stage) stage.classList.remove("waiting");
          if (btn) btn.disabled = false;
          renderMining();
        }, 500);
      }
    }

    /* ============================================================
     * 玩法五：铁匠铺 —— 工具不直接出售，只能按等级消耗矿石 + 金币升级
     * 等级：0 旧工具 → 1 铜 → 2 铁 → 3 钢 → 4 铱，逐级不可跳级
     * ============================================================ */
    function nextToolLevel(id) {
      const lv = toolLevel(id);
      return lv >= TOOL_MAX_LEVEL ? null : toolDef(id).levels[lv];
    }
    function totalToolLevels() {
      return SD.tools.reduce((s, t) => s + toolLevel(t.id), 0);
    }
    function upgradeTool(id) {
      const t = toolDef(id);
      if (!t) return;
      const lv = toolLevel(id);
      if (lv >= TOOL_MAX_LEVEL) { gameToast("🔨 「" + t.name + "」已是最高级"); return; }
      const cost = t.levels[lv];
      const have = Number(game.inventory[cost.ore]) || 0;
      if (have < cost.count) {
        gameToast("🔶 仓库里的「" + cost.ore + "」不足，还差 " + (cost.count - have) + " 块"); return;
      }
      if (game.gold < cost.gold) {
        gameToast("💰 金币不足，还差 " + (cost.gold - game.gold) + "g"); return;
      }
      game.inventory[cost.ore] -= cost.count;
      if (game.inventory[cost.ore] <= 0) delete game.inventory[cost.ore];
      game.gold -= cost.gold;
      game.toolLevels[id] = lv + 1;
      game.owned[id] = 1;
      addLog("forge", "🔨 「" + t.name + "」升级为「" + cost.name + "」（" + cost.ore + "×" + cost.count + " + " + cost.gold + "g）");
      saveGame(); renderBlacksmith(); refreshLinked();
      gameToast("🔨 升级成功！" + cost.name + "：" + cost.effect);
    }
    function renderBlacksmith() {
      regenEnergy();
      setText("forgeGold", game.gold);
      setText("forgeLevelTotal", totalToolLevels() + " / " + (SD.tools.length * TOOL_MAX_LEVEL));
      setText("forgeOreStock", SD.ores.reduce((s, o) => s + (Number(game.inventory[o.name]) || 0), 0));
      const grid = document.getElementById("forgeToolList");
      if (grid) {
        grid.innerHTML = SD.tools.map(t => {
          const lv = toolLevel(t.id);
          const max = lv >= TOOL_MAX_LEVEL;
          const cur = lv > 0 ? t.levels[lv - 1] : null;
          const next = max ? null : t.levels[lv];
          const have = next ? (Number(game.inventory[next.ore]) || 0) : 0;
          const enoughOre = next && have >= next.count;
          const enoughGold = next && game.gold >= next.gold;
          const state = max ? '<span class="fc-state ok">✅ 已满级 · ' + cur.name + '</span>'
            : !enoughOre ? '<span class="fc-state warn">🔶 矿石不足（' + have + '/' + next.count + '）</span>'
            : !enoughGold ? '<span class="fc-state warn">💰 金币不足（' + game.gold + '/' + next.gold + '）</span>'
            : '<span class="fc-state ok">✅ 可升级</span>';
          return '<div class="forge-card">' +
            '<div class="fc-head"><span class="fc-icon">' + t.icon + '</span>' +
              '<div><div class="fc-name">' + esc(t.name) + '</div><div class="fc-line">' + esc(t.note) + '</div></div>' +
              '<span class="fc-lv">Lv.' + lv + ' / ' + TOOL_MAX_LEVEL + '</span></div>' +
            '<div class="fc-line">当前：<b>' + esc(cur ? cur.name : "旧" + t.name) + '</b>' +
              (cur ? ' · ' + esc(cur.effect) : ' · 尚未升级') + '</div>' +
            (next
              ? '<div class="fc-line">下一级：<b>' + esc(next.name) + '</b> · ' + esc(next.effect) + '</div>' +
                '<div class="fc-cost">' +
                  '<span class="cost-chip ' + (enoughOre ? "ok" : "lack") + '">🔶 ' + esc(next.ore) + ' ×' + next.count + '（持有 ' + have + '）</span>' +
                  '<span class="cost-chip ' + (enoughGold ? "ok" : "lack") + '">💰 ' + next.gold + 'g（持有 ' + game.gold + 'g）</span>' +
                '</div>' + state +
                '<button class="btn gold" data-act="upgrade-tool" data-id="' + t.id + '"' +
                  (enoughOre && enoughGold ? '' : ' disabled') + '>🔨 升级到 ' + esc(next.name) + '</button>'
              : '<div class="fc-line">已达到铱制顶级，效果：<b>' + esc(cur.effect) + '</b></div>' + state) +
          '</div>';
        }).join("");
      }
      renderLog("forge", "forgeLog");
      updateResourceBar();
    }

    /* ============================================================
     * 玩法六：温室 —— 金币解锁 或 社区中心全收集免费解锁，两者皆未满足则锁定
     * 温室内 6 块田独立管理，不受季节限制、换季不枯萎
     * ============================================================ */
    function checkGreenhouseUnlock(silent) {
      if (hasGreenhouse() || !allBundlesDone()) return false;
      game.greenhouse = { unlocked: true, method: "community", at: Date.now() };
      game.owned.greenhouse = 1;
      addLog("greenhouse", "🏡 社区中心全部收集包完成，温室免费解锁！");
      saveGame();
      if (!silent) gameToast("🎉 社区中心全部完成，温室已免费解锁！");
      return true;
    }
    function unlockGreenhouse(method) {
      if (hasGreenhouse()) { gameToast("🏡 温室已经解锁啦"); return; }
      if (method === "gold") {
        if (game.gold < GREENHOUSE_PRICE) {
          gameToast("💰 金币不足，还差 " + (GREENHOUSE_PRICE - game.gold) + "g"); return;
        }
        game.gold -= GREENHOUSE_PRICE;
      } else {
        if (!allBundlesDone()) {
          const bp = bundleProgress();
          gameToast("🏠 社区中心尚未全部完成（" + bp.filled + "/" + bp.total + "）"); return;
        }
      }
      game.greenhouse = { unlocked: true, method: method, at: Date.now() };
      game.owned.greenhouse = 1;
      addLog("greenhouse", "🏡 温室通过" + (method === "gold" ? "支付 " + GREENHOUSE_PRICE + "g" : "社区中心全收集") + "解锁");
      saveGame(); renderGreenhouse(); refreshLinked();
      gameToast("🎉 温室已解锁！现在可以种植全季作物了");
    }
    function renderGreenhouse() {
      regenEnergy();
      const bp = bundleProgress(), unlocked = hasGreenhouse();
      setText("greenStatus", unlocked ? "✅ 已解锁 · 全季种植" : "🔒 未解锁 · 操作不可用");
      setText("greenBundlePct", bp.pct + "%");
      setText("greenGold", game.gold);
      setText("greenMethod", unlocked ? (game.greenhouse.method === "community" ? "社区中心" : "金币") : "未解锁");
      setText("greenPlanted", game.greenhousePlots.filter(Boolean).length + " / " + GREENHOUSE_PLOTS);
      setText("greenRipe", game.greenhousePlots.filter(p => p && plotStage(p) === 3).length);
      const box = document.getElementById("greenUnlockBox");
      if (box) box.classList.toggle("locked", !unlocked);
      const bg = document.getElementById("greenUnlockGold");
      if (bg) {
        bg.disabled = unlocked || game.gold < GREENHOUSE_PRICE;
        bg.textContent = unlocked ? "✅ 已解锁" : (game.gold < GREENHOUSE_PRICE ? "💰 金币不足" : "💰 支付 2500g 解锁");
      }
      const bf = document.getElementById("greenUnlockFree");
      if (bf) {
        bf.disabled = unlocked || !bp.allDone;
        bf.textContent = unlocked ? "✅ 已解锁" : (bp.allDone ? "🏠 社区中心免费解锁" : "🏠 收集包未完成 " + bp.pct + "%");
      }
      const grid = document.getElementById("greenPlotGrid");
      if (grid) {
        grid.innerHTML = game.greenhousePlots.map((plot, idx) => {
          const stage = plot ? plotStage(plot) : -1;
          const ripe = stage === 3;
          const c = plot ? cropByName(plot.name) : null;
          return '<div class="green-plot' + (unlocked ? '' : ' locked') + (ripe ? ' ripe' : '') + '" data-idx="' + idx + '">' +
            (ripe ? '<span class="gp-badge">可收获</span>' : '') +
            '<div class="gp-icon">' + (ripe && c ? esc(c.icon) : plot ? STAGE_ICON[stage] : "🟫") + '</div>' +
            '<div class="gp-name">' + (plot ? esc(plot.name) : "空地") + '</div>' +
            '<div class="gp-timer">' + (!unlocked ? "🔒 请先解锁温室"
              : !plot ? "点击播种"
              : ripe ? "✨ 点击收获"
              : (plot.watered ? "💧 " : "") + STAGE_NAME[stage] + " · " + fmtDuration(plotRemain(plot))) + '</div>' +
          '</div>';
        }).join("");
      }
      renderLog("greenhouse", "greenLog");
      updateResourceBar();
    }
    function openGreenPlot(idx) {
      if (!hasGreenhouse()) {
        gameToast("🔒 温室未解锁：支付 " + GREENHOUSE_PRICE + "g 或完成社区中心全部收集后再来"); return;
      }
      const plot = game.greenhousePlots[idx];
      if (!plot) {
        const list = SD.crops.slice();
        openGameModal(
          '<div class="m-icon">🌱</div><div class="m-name">温室播种 · 全季作物</div>' +
          '<div class="m-desc">温室不受季节限制，共 <b>' + list.length + '</b> 种作物可种；每次消耗 1 袋种子（商店购买）。</div>' +
          '<div class="seed-list">' + list.map((c, i) => {
            const own = Number(game.seeds[c.name]) || 0;
            return '<div class="seed-card' + (own ? '' : ' disabled') + '" data-seed="' + i + '">' +
              '<div class="s-icon">' + esc(c.icon) + '</div><div class="s-name">' + esc(c.name) + '</div>' +
              '<div class="s-cost">种子 ×' + own + ' · ' + c.days + '日</div></div>';
          }).join("") + '</div>' +
          '<div class="modal-actions"><button class="btn blue" id="gShop">🛒 去商店买种子</button>' +
          '<button class="btn ghost" id="gCancel">取消</button></div>'
        );
        document.getElementById("gCancel").addEventListener("click", closeGameModal);
        document.getElementById("gShop").addEventListener("click", () => { closeGameModal(); go("shop"); });
        document.querySelectorAll("#gameBox .seed-card:not(.disabled)").forEach(el => {
          el.addEventListener("click", () => plantGreenPlot(idx, list[Number(el.dataset.seed)]));
        });
        return;
      }
      const stage = plotStage(plot);
      if (stage === 3) { harvestGreenPlot(idx); return; }
      openGameModal(
        '<div class="m-icon">' + STAGE_ICON[stage] + '</div><div class="m-name">' + esc(plot.name) + '</div>' +
        '<div class="m-desc">' + STAGE_NAME[stage] + ' · 还需 ' + fmtDuration(plotRemain(plot)) + '<br/>' +
        (plot.watered ? '💧 已浇水（提前 ' + Math.round(waterBonus() / 1000) + ' 秒）' : '尚未浇水') + ' · 🏡 温室内不会枯萎</div>' +
        '<div class="modal-actions">' + (plot.watered ? '' : '<button class="btn blue" id="gWater">💧 浇水</button>') +
        '<button class="btn warn" id="gClear">铲除</button><button class="btn ghost" id="gClose">关闭</button></div>'
      );
      const w = document.getElementById("gWater");
      if (w) w.addEventListener("click", () => waterGreenPlot(idx));
      document.getElementById("gClear").addEventListener("click", () => clearGreenPlot(idx));
      document.getElementById("gClose").addEventListener("click", closeGameModal);
    }
    function plantGreenPlot(idx, c) {
      if (!c || !hasGreenhouse()) return;
      if (game.greenhousePlots[idx]) { gameToast("🌱 这块地已经种了作物"); return; }
      if ((Number(game.seeds[c.name]) || 0) < 1) { gameToast("🌱 没有「" + c.name + "」种子，请先到商店购买"); return; }
      game.seeds[c.name] -= 1;
      if (game.seeds[c.name] <= 0) delete game.seeds[c.name];
      game.greenhousePlots[idx] = {
        name: c.name, plantedAt: Date.now(),
        watered: (Number(game.owned.sprinkler) || 0) > 0, growMs: growMsFor(c)
      };
      addLog("greenhouse", "🌱 温室内播下「" + c.name + "」种子（消耗 1 袋）");
      saveGame(); closeGameModal(); renderGreenhouse(); refreshLinked();
      gameToast("🌱 温室「" + c.name + "」已播种，约 " + Math.round(growMsFor(c) / 1000) + " 秒成熟");
    }
    function harvestGreenPlot(idx) {
      const plot = game.greenhousePlots[idx];
      if (!plot || plotStage(plot) < 3) { gameToast("🌱 还没成熟，再等等～"); return; }
      if (invTotal() >= capacity()) { gameToast("📦 仓库已满，请先到商店出售产物"); return; }
      const c = cropByName(plot.name) || { sell: 20, yield: [1, 1] };
      const count = c.yield[0] + Math.floor(Math.random() * (c.yield[1] - c.yield[0] + 1)) + toolLevel("hoe");
      const got = addHarvest(plot.name, count, "crop");
      if (!got) return;
      game.stats.harvest++;
      addLog("greenhouse", "🌾 温室收获「" + plot.name + "」×" + got + "（已入仓库）");
      game.greenhousePlots[idx] = null;
      saveGame(); closeGameModal(); renderGreenhouse(); refreshLinked();
      gameToast("🎉 温室收获 " + plot.name + " ×" + got);
    }
    function waterGreenPlot(idx) {
      const plot = game.greenhousePlots[idx];
      if (!plot || plot.watered) return;
      plot.watered = true;
      addLog("greenhouse", "💧 给温室「" + plot.name + "」浇了水");
      saveGame(); closeGameModal(); renderGreenhouse();
      gameToast("💧 浇水成功，成熟时间 -" + Math.round(waterBonus() / 1000) + " 秒");
    }
    function clearGreenPlot(idx) {
      if (!game.greenhousePlots[idx]) return;
      if (!confirm("确定铲除温室里的作物吗？种子不会返还。")) return;
      game.greenhousePlots[idx] = null;
      addLog("greenhouse", "🧹 铲除了温室的一株作物");
      saveGame(); closeGameModal(); renderGreenhouse();
    }
    function waterAllGreen() {
      if (!hasGreenhouse()) { gameToast("🔒 温室未解锁，无法浇水"); return; }
      let n = 0;
      game.greenhousePlots.forEach(p => { if (p && !p.watered && plotStage(p) < 3) { p.watered = true; n++; } });
      if (!n) { gameToast("💧 温室没有需要浇水的地块"); return; }
      addLog("greenhouse", "💧 一键给温室 " + n + " 块田浇了水");
      saveGame(); renderGreenhouse(); gameToast("💧 已为温室 " + n + " 块田浇水");
    }
    function harvestAllGreen() {
      if (!hasGreenhouse()) { gameToast("🔒 温室未解锁，无法收获"); return; }
      let n = 0;
      game.greenhousePlots.forEach((p, i) => {
        if (p && plotStage(p) === 3 && invTotal() < capacity()) { harvestGreenPlot(i); n++; }
      });
      if (!n) gameToast("🧺 温室还没有成熟的作物");
    }
    function refreshGreenhouseTimers() {
      if (!isActive("greenhouse")) return;
      let needRender = false;
      game.greenhousePlots.forEach((plot, idx) => {
        if (!plot) return;
        const el = document.querySelector('#greenPlotGrid .green-plot[data-idx="' + idx + '"]');
        if (!el) return;
        const stage = plotStage(plot);
        if (stage === 3 && !el.classList.contains("ripe")) needRender = true;
        const t = el.querySelector(".gp-timer");
        if (t && stage < 3) t.textContent = (plot.watered ? "💧 " : "") + STAGE_NAME[stage] + " · " + fmtDuration(plotRemain(plot));
      });
      if (needRender) renderGreenhouse();
    }

    /* ============================================================
     * 玩法七：牧场 —— 购买动物 / 喂养饲料 / 定时产物 / 收集入仓库
     * 产物：鸡蛋 / 鸭蛋 / 牛奶 / 羊毛；出售在商店结算（ranchGold 统计）
     * ============================================================ */
    const RANCH_CAP = 12;
    function animalState(a, def) {
      if (!a.fed) return { key: "hungry", label: "🍽️ 未喂养", cls: "hungry" };
      const left = Math.max(0, (Number(a.readyAt) || 0) - Date.now());
      return left <= 0
        ? { key: "ready", label: "✨ 可收集", cls: "ok" }
        : { key: "growing", label: "⏳ " + fmtDuration(left), cls: "wait" };
    }
    function buyFeed(n) {
      const cost = FEED_PRICE * n;
      if (game.gold < cost) { gameToast("💰 金币不足，还差 " + (cost - game.gold) + "g"); return; }
      game.gold -= cost;
      game.feed += n;
      addLog("ranch", "🌾 购买饲料 ×" + n + "（-" + cost + "g）");
      saveGame(); renderRanch(); refreshLinked();
      gameToast("🌾 饲料 +" + n + " 份（-" + cost + "g）");
    }
    function buyAnimal(id) {
      const def = animalById(id);
      if (!def) return;
      if (game.animals.length >= RANCH_CAP) { gameToast("🐾 牧场已满（最多 " + RANCH_CAP + " 只）"); return; }
      if (game.gold < def.price) { gameToast("💰 金币不足，还差 " + (def.price - game.gold) + "g"); return; }
      game.gold -= def.price;
      game.animals.push({ id: id, fed: false, readyAt: 0, boughtAt: Date.now() });
      addLog("ranch", "🐾 购入「" + def.name + "」（-" + def.price + "g），喂养后开始产出");
      saveGame(); renderRanch(); refreshLinked();
      gameToast("🎉 " + def.name + " 入住牧场！喂 1 份饲料即可开始产出" + def.product);
    }
    function feedAnimal(idx) {
      const a = game.animals[idx], def = a && animalById(a.id);
      if (!def || a.fed) return;
      if (game.feed < 1) { gameToast("🌾 没有饲料了，请先购买"); return; }
      game.feed -= 1;
      a.fed = true;
      a.readyAt = Date.now() + def.produceMs;
      addLog("ranch", "🌾 喂养「" + def.name + "」（-1 饲料），约 " + Math.round(def.produceMs / 1000) + " 秒后产出" + def.product);
      saveGame(); renderRanch();
      gameToast("🌾 " + def.name + " 吃得很开心，稍后回来收集" + def.product);
    }
    function feedAllAnimals() {
      let n = 0;
      game.animals.forEach((a, i) => {
        if (!a.fed && game.feed > 0) { feedAnimal(i); n++; }
      });
      if (!n) gameToast("🌾 没有需要喂养的动物，或饲料不足");
    }
    function collectAnimal(idx) {
      const a = game.animals[idx], def = a && animalById(a.id);
      if (!def || !a.fed || animalState(a, def).key !== "ready") { gameToast("🧺 这份产物还没准备好"); return; }
      if (invTotal() >= capacity()) { gameToast("📦 仓库已满，请先到商店出售产物"); return; }
      const got = addHarvest(def.product, 1, "product");
      if (!got) return;
      a.fed = false;
      a.readyAt = 0;
      game.stats.collected += got;
      addLog("ranch", "🧺 从「" + def.name + "」收集「" + def.product + "」×" + got + "（已入仓库）");
      saveGame(); renderRanch(); refreshLinked();
      gameToast("🧺 收集到 " + def.product + " ×" + got + "，可在商店出售 " + def.productPrice + "g");
    }
    function collectAllAnimals() {
      let n = 0;
      game.animals.forEach((a, i) => {
        const def = animalById(a.id);
        if (def && a.fed && animalState(a, def).key === "ready" && invTotal() < capacity()) { collectAnimal(i); n++; }
      });
      if (!n) gameToast("🧺 暂时没有可收集的产物");
    }
    function renderRanch() {
      regenEnergy();
      setText("ranchGold", game.gold);
      setText("ranchFeed", game.feed);
      setText("ranchAnimalCount", game.animals.length + " / " + RANCH_CAP);
      setText("ranchProduced", game.stats.collected);
      const shop = document.getElementById("ranchAnimalShop");
      if (shop) {
        shop.innerHTML = SD.animals.map(a =>
          '<div class="animal-shop-card"><div class="as-icon">' + a.icon + '</div>' +
          '<div class="as-name">' + esc(a.name) + '</div>' +
          '<div class="as-meta">产出：' + a.icon + ' ' + esc(a.product) + ' · ' + a.productPrice + 'g/件 · 约 ' +
            Math.round(a.produceMs / 1000) + ' 秒/轮</div>' +
          '<div class="as-meta">' + esc(a.note) + '</div>' +
          '<button class="btn gold" data-act="buy-animal" data-id="' + a.id + '"' +
            (game.gold < a.price || game.animals.length >= RANCH_CAP ? ' disabled' : '') + '>💰 ' + a.price + 'g 购入</button>' +
          '</div>').join("");
      }
      const list = document.getElementById("ranchAnimalList");
      if (list) {
        list.innerHTML = game.animals.length ? game.animals.map((a, idx) => {
          const def = animalById(a.id);
          if (!def) return "";
          const st = animalState(a, def);
          return '<div class="animal-card' + (st.key === "ready" ? " ready" : "") + '" data-idx="' + idx + '">' +
            '<div class="ac-head"><span class="ac-icon">' + def.icon + '</span>' +
              '<span class="ac-name">' + esc(def.name) + '</span>' +
              '<span class="ac-state ' + st.cls + '">' + st.label + '</span></div>' +
            '<div class="ac-meta">产物：' + def.productIcon + ' ' + esc(def.product) + ' · ' + def.productPrice + 'g/件' +
              ' · 一轮 ' + Math.round(def.produceMs / 1000) + ' 秒</div>' +
            '<div class="ac-meta">' + (a.fed ? '已喂养 · ' + (st.key === "ready" ? "等待收集" : "产出中") : '饥饿中 · 需 1 份饲料') + '</div>' +
            '<div class="ac-actions">' +
              '<button class="mini-btn" data-act="feed-animal" data-idx="' + idx + '"' +
                (a.fed || game.feed < 1 ? ' disabled' : '') + '>🌾 喂养</button>' +
              '<button class="mini-btn gold" data-act="collect-animal" data-idx="' + idx + '"' +
                (st.key !== "ready" ? ' disabled' : '') + '>🧺 收集</button>' +
            '</div></div>';
        }).join("") : '<div class="empty">🐾 牧场里还没有动物，去上方购买一只吧～</div>';
      }
      renderLog("ranch", "ranchLog");
      updateResourceBar();
    }
    function refreshRanchTimers() {
      if (!isActive("ranch")) return;
      game.animals.forEach((a, idx) => {
        const def = animalById(a.id);
        if (!def) return;
        const el = document.querySelector('#ranchAnimalList .animal-card[data-idx="' + idx + '"]');
        if (!el) return;
        const st = animalState(a, def);
        const s = el.querySelector(".ac-state");
        if (s) { s.className = "ac-state " + st.cls; s.textContent = st.label; }
        const c = el.querySelector('[data-act="collect-animal"]');
        if (c) c.disabled = st.key !== "ready";
        const f = el.querySelector('[data-act="feed-animal"]');
        if (f) f.disabled = a.fed || game.feed < 1;
      });
    }

    // ===== 渲染：物品图鉴（纯查看；村民已拆分至独立「村民」模块）=====
    function renderCodex() {
      const grid = document.getElementById("grid");
      const q = state.searchQ.trim().toLowerCase();
      const list = state.items.filter(it => {
        if (it.cat === "villager" || it.enabled === 0) return false; // 村民已拆分至独立「村民」模块；隐藏条目不展示
        const okCat = state.currentCat === "all" || it.cat === state.currentCat;
        const text = (it.description || "") + " " + (it.name || "");
        const okQ = !q || it.name.toLowerCase().includes(q)
          || (CAT_LABEL[it.cat] || "").includes(q)
          || text.toLowerCase().includes(q);
        return okCat && okQ;
      });
      grid.innerHTML = "";
      if (!list.length) {
        grid.innerHTML = '<div class="empty">🌾 没有找到相关条目，换个关键词试试？</div>';
        return;
      }
      list.forEach(it => {
        const card = document.createElement("div");
        card.className = "card";
        const media = it.image
          ? '<img class="c-img" src="' + it.image + '" alt="" onerror="this.style.display=\'none\'" />'
          : '<div class="icon">' + it.icon + '</div>';
        const price = (it.price != null && Number(it.price) > 0)
          ? '<div class="c-price">💰 ' + Number(it.price).toFixed(2) + ' g</div>' : '';
        card.innerHTML = media +
          '<div class="name">' + it.name + '</div>' +
          '<span class="tag">' + (CAT_LABEL[it.cat] || it.cat) + '</span>' +
          '<div class="desc">' + (it.description || "") + '</div>' + price;
        card.addEventListener("click", () => openModal(it));
        grid.appendChild(card);
      });
    }

    // ===== 物品详情弹窗（纯查看：仅展示信息，不提供收集 / 移除操作）=====
    function openModal(it) {
      const box = document.getElementById("modalBox");
      box.innerHTML =
        '<div class="m-icon">' + it.icon + '</div>' +
        '<div class="m-name">' + it.name + '</div>' +
        '<span class="m-tag">' + (CAT_LABEL[it.cat] || it.cat) + '</span>' +
        '<div class="m-desc">' + (it.description || "暂无描述") + '</div>';
      document.getElementById("modalMask").classList.add("show");
    }
    function closeModal() { document.getElementById("modalMask").classList.remove("show"); }
    document.getElementById("modalMask").addEventListener("click", e => {
      if (e.target.id === "modalMask") closeModal();
    });

    // ===== 背包操作 =====
    function addToBag(name, n) {
      state.bag[name] = (state.bag[name] || 0) + (n || 1);
      saveBag();
    }
    function removeFromBag(name, n) {
      if (!state.bag[name]) return;
      state.bag[name] -= (n || 1);
      if (state.bag[name] <= 0) delete state.bag[name];
      saveBag();
    }

    /* ============================================================
     * 村民模块：好感度 / 每日对话 / 送礼 / 生日与节日
     * 数据来源：/api/items（cat=villager，后台「图鉴条目」维护）；
     * 好感度存档：game.villagers（本地缓存 + 后端进度同步）。
     * 规则（参照星露谷物语）：每 250 好感经验 = 1 心，满 10 心成为挚友；
     * 每日首次对话 +20；送礼每周至多 2 份，评价随物品类别；
     * 生日送礼好感 ×8；节日当天对话好感 ×2。
     * ============================================================ */
    const VILLAGER_META = {
      "阿比盖尔": {
        birthday: [3, 13],   // 星露谷 春13
        loved: ["fish", "ore"], liked: ["crop"], disliked: ["animal"],
        lines: ["今天想进山洞找水晶，你敢一起去吗？", "雨天就该窝在屋里打游戏，才不要出门。",
                "爸爸总说我要淑女一点……哼，才不要。", "你看这颗紫水晶，是不是超漂亮？"]
      },
      "塞巴斯蒂安": {
        birthday: [12, 3],   // 星露谷 冬3
        loved: ["ore", "fish"], liked: ["crop"], disliked: ["animal"],
        lines: ["又要下雨了……不过，下雨天也挺好。", "我半夜常去湖边发呆，别告诉我妈。",
                "青蛙是我最喜欢的动物，酷吧。", "等攒够了钱，我就搬去城里住。"]
      },
      "艾芙琳": {
        birthday: [12, 1],   // 星露谷 冬1
        loved: ["crop"], liked: ["fish"], disliked: ["ore"],
        lines: ["孩子，要不要尝尝我刚烤的饼干？", "我的老伴乔治脾气有点倔，但他心肠很好。",
                "公园里那些花都是我亲手种的哦。", "记得常回来看看我这把老骨头呀。"]
      },
      "镇长刘易斯": {
        birthday: [3, 27],   // 星露谷 春27
        loved: ["crop"], liked: ["animal"], disliked: ["fish"],
        lines: ["镇上的事务真让人操心啊……", "今年收成不错，多亏了你这样的农夫。",
                "我的秘密……咳，我是说，没什么。", "星露谷的火种，就靠你们年轻人了。"]
      },
      "皮埃尔": {
        birthday: [3, 26],   // 星露谷 春26
        loved: ["crop"], liked: ["food", "special"], disliked: ["ore"],
        lines: ["种子、肥料、还有今天的特价——都在我的店里！", "收获的季节到了，多出来的作物记得拿来卖给我。",
                "当季种子种下去收成才好，可别买错了。", "镇上的孩子都爱来我这儿，你也常来坐坐。"]
      },
      "威利": {
        birthday: [6, 24],   // 星露谷 夏24
        loved: ["fish"], liked: ["food", "ore"], disliked: ["crop"],
        lines: ["海风一吹，我就知道今天能钓到大鱼。", "鱼竿升级以后，你能去更深的水域试试。",
                "传说之鱼只在特定季节现身，耐心点，农夫。", "沙滩上捡到的贝壳，也能换几个钱。"]
      },
      "罗宾": {
        birthday: [9, 21],   // 星露谷 秋21
        loved: ["ore", "tool"], liked: ["crop"], disliked: ["fish"],
        lines: ["房子想扩建？木材和石头备齐就来找我。", "工具升级可是件大事，我亲手给你打造。",
                "森林里的树砍了，记得给我留点好木料。", "矿洞深处有好矿石，带回来我帮你看看成色。"]
      },
      "克林特": {
        birthday: [12, 26],  // 星露谷 冬26
        loved: ["ore", "tool"], liked: ["fish"], disliked: ["crop"],
        lines: ["把矿石拿来吧，我帮你熔成结实的锭。", "铁匠铺的炉火，一年四季都没熄过。",
                "你的镐子该保养了，下矿可别凑合。", "有些矿脉看着普通，里面可藏着宝石呢。"]
      }
    };
    const VILLAGER_DEFAULT = {
      birthday: null,
      loved: ["crop"], liked: ["fish", "animal"], disliked: ["ore"],
      lines: ["今天的天气真不错。", "星露谷越来越热闹了呢。",
              "听说你的农场经营得很好？", "有空来找我聊聊吧。"]
    };
    const FESTIVALS = [
      { name: "🥚 蛋节",         date: [3, 13],  desc: "全镇寻找彩蛋，赢家有惊喜奖励" },
      { name: "💃 花舞节",       date: [3, 24],  desc: "春日花田起舞，邀请村民共舞一支" },
      { name: "🍲 夏威夷宴会",   date: [6, 11],  desc: "海滩汤锅宴——放点好东西进去？" },
      { name: "🌊 月光水母节",   date: [6, 28],  desc: "夏夜的海边，看水母成群发光" },
      { name: "🎪 星露谷博览会", date: [9, 16],  desc: "秋季集市，展示你最得意的农产" },
      { name: "🎃 万圣节",       date: [10, 27], desc: "南瓜灯与糖果之夜" },
      { name: "❄️ 冰雪节",      date: [12, 8],  desc: "湖上凿洞冰钓，比比谁钓得多" }
    ];
    const V_MAX_EXP = 2500, V_EXP_PER_HEART = 250, V_GIFT_WEEKLY = 2;
    const OP_LABEL = { loved: "最爱", liked: "喜欢", neutral: "普通", disliked: "忌讳" };

    function vMeta(name) { return VILLAGER_META[name] || VILLAGER_DEFAULT; }
    function vEntry(name) {
      if (!game.villagers) game.villagers = {};
      const v = game.villagers[name];
      if (!v || typeof v !== "object") {
        game.villagers[name] = { exp: 0, talkedOn: "", giftWeek: "", gifts: 0, total: 0, lastLine: "" };
      }
      return game.villagers[name];
    }
    function vHearts(name) { return Math.min(10, Math.floor((vEntry(name).exp || 0) / V_EXP_PER_HEART)); }
    function heartsHtml(h) {
      let s = "";
      for (let i = 0; i < 10; i++) s += '<span' + (i < h ? "" : ' class="off"') + '>❤</span>';
      return s;
    }
    function addVExp(name, n) {
      const v = vEntry(name);
      v.exp = Math.max(0, Math.min(V_MAX_EXP, (v.exp || 0) + n));
    }
    function dateKey(d) {
      d = d || new Date();
      return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }
    function weekKey(d) {
      d = d || new Date();
      const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
      const day = t.getUTCDay() || 7;
      t.setUTCDate(t.getUTCDate() + 4 - day);
      const y = t.getUTCFullYear();
      const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
      return y + "-W" + w;
    }
    function isBirthday(name) {
      const b = vMeta(name).birthday, d = new Date();
      return !!b && (d.getMonth() + 1) === b[0] && d.getDate() === b[1];
    }
    function todayFestival() {
      const d = new Date();
      return FESTIVALS.find(f => (d.getMonth() + 1) === f.date[0] && d.getDate() === f.date[1]) || null;
    }
    function vGiftLeft(name) {
      const v = vEntry(name), wk = weekKey();
      return (v.giftWeek === wk ? (v.gifts || 0) : 0) >= V_GIFT_WEEKLY ? 0 : V_GIFT_WEEKLY - (v.giftWeek === wk ? (v.gifts || 0) : 0);
    }
    function giftOpinion(meta, cat) {
      if ((meta.loved || []).indexOf(cat) >= 0) return "loved";
      if ((meta.disliked || []).indexOf(cat) >= 0) return "disliked";
      if ((meta.liked || []).indexOf(cat) >= 0) return "liked";
      return "neutral";
    }
    function villagerByName(name) { return state.items.find(it => it.cat === "villager" && it.name === name); }

    // ===== 渲染：村民 =====
    function renderVillagers() {
      const grid = document.getElementById("villagerGrid");
      const villagers = state.items.filter(it => it.cat === "villager" && it.enabled !== 0);
      const fest = todayFestival();
      const bdays = villagers.filter(v => isBirthday(v.name)).map(v => v.name);
      const banner = document.getElementById("vEventBanner");
      if (fest || bdays.length) {
        banner.style.display = "";
        banner.innerHTML =
          (fest ? "🎉 今天是 <b>" + esc(fest.name) + "</b>——" + esc(fest.desc) + "（对话好感 ×2）" : "") +
          (bdays.length ? (fest ? " ｜ " : "") + "🎂 今天是 <b>" + bdays.map(esc).join("、") + "</b> 的生日（送礼好感 ×8）" : "");
      } else {
        banner.style.display = "none";
      }
      grid.innerHTML = "";
      if (!villagers.length) {
        grid.innerHTML = '<div class="empty">🌷 村民们还在来的路上……</div>';
        return;
      }
      villagers.forEach(v => {
        const talked = vEntry(v.name).talkedOn === dateKey();
        const giftLeft = vGiftLeft(v.name);
        const bday = isBirthday(v.name);
        const card = document.createElement("div");
        card.className = "v-card";
        card.innerHTML =
          (bday ? '<span class="v-bday">🎂</span>' : '') +
          '<div class="v-avatar">' + v.icon + '</div>' +
          '<div class="v-name">' + esc(v.name) + '</div>' +
          '<div class="v-hearts">' + heartsHtml(vHearts(v.name)) + ' <b>' + vHearts(v.name) + '</b>/10</div>' +
          '<div class="v-tags">' +
            (talked ? "✅ 今日已问候" : "💬 今日可对话") + " · " +
            (giftLeft > 0 ? "🎁 本周可送礼 ×" + giftLeft : "🎁 本周礼物已送满") +
          '</div>';
        card.addEventListener("click", () => openVillagerModal(v.name));
        grid.appendChild(card);
      });
    }

    // ===== 村民详情弹窗：日常对话 / 送礼 =====
    function openVillagerModal(name) {
      const v = villagerByName(name);
      if (!v) return;
      const meta = vMeta(name), entry = vEntry(name);
      const talked = entry.talkedOn === dateKey();
      const giftLeft = vGiftLeft(name);
      const bday = isBirthday(name);
      const bagNames = Object.keys(state.bag).filter(k => (state.bag[k] || 0) > 0);
      const box = document.getElementById("modalBox");
      box.innerHTML =
        '<div class="m-icon">' + v.icon + '</div>' +
        '<div class="m-name">' + esc(v.name) + (bday ? ' 🎂 生日快乐' : '') + '</div>' +
        '<div class="m-desc">' + esc(v.description || "暂无描述") + '</div>' +
        '<div class="v-hearts v-hearts-modal">' + heartsHtml(vHearts(name)) + ' <b>' + vHearts(name) + '</b>/10</div>' +
        '<div class="v-sec">💬 日常对话' + (talked ? "（今日已问候）" : "（每日首次 +20 好感" + (todayFestival() ? "，节日 ×2" : "") + "）") + '</div>' +
        '<div class="v-bubble" id="vBubble">' + esc(entry.lastLine || "点「今日问候」，和 TA 聊两句吧。") + '</div>' +
        '<div class="v-sec">🎁 送礼（每周至多 ' + V_GIFT_WEEKLY + ' 份' +
          (bday ? " · 生日 ×8" : "") + '，礼物取自背包）</div>' +
        '<div class="v-gift-list" id="vGiftList">' +
          (bagNames.length
            ? bagNames.map(n => {
                const it = itemByName(n);
                const op = it ? giftOpinion(meta, it.cat) : "neutral";
                return '<button class="v-gift-item" data-name="' + esc(n) + '"' + (giftLeft > 0 ? "" : " disabled") + '>' +
                  (it ? it.icon : "🎁") + " " + esc(n) + " ×" + state.bag[n] + "（" + OP_LABEL[op] + "）</button>";
              }).join("")
            : '<span class="v-tags">背包空空——先去农场种植、钓鱼或挖矿收获些礼物吧</span>') +
        '</div>' +
        '<div class="v-actions">' +
          '<button class="btn" id="vTalk"' + (talked ? " disabled" : "") + '>💬 今日问候</button>' +
          '<button class="btn ghost" id="vClose">关闭</button>' +
        '</div>';
      document.getElementById("modalMask").classList.add("show");
      document.getElementById("vClose").addEventListener("click", closeModal);
      const tb = document.getElementById("vTalk");
      if (tb && !tb.disabled) tb.addEventListener("click", () => doTalk(name));
      box.querySelectorAll(".v-gift-item").forEach(btn => {
        btn.addEventListener("click", () => doGift(name, btn.dataset.name));
      });
    }

    function doTalk(name) {
      const entry = vEntry(name);
      if (entry.talkedOn === dateKey()) return;
      const meta = vMeta(name);
      const line = meta.lines[Math.floor(Math.random() * meta.lines.length)];
      let exp = 20;
      if (todayFestival()) exp *= 2;   // 节日当天对话好感 ×2
      entry.talkedOn = dateKey();
      entry.lastLine = line;
      addVExp(name, exp);
      saveGame();
      gameToast("💬 " + esc(name) + "：" + esc(line) + "（好感 +" + exp + "）");
      renderVillagers();
      openVillagerModal(name);
    }

    function doGift(name, itemName) {
      if ((state.bag[itemName] || 0) <= 0 || vGiftLeft(name) <= 0) return;
      const meta = vMeta(name);
      const it = itemByName(itemName);
      const op = giftOpinion(meta, it ? it.cat : "");
      let exp = op === "loved" ? 80 : op === "liked" ? 45 : op === "disliked" ? -20 : 20;
      if (isBirthday(name)) exp *= 8;  // 生日送礼好感 ×8
      const entry = vEntry(name);
      const wk = weekKey();
      if (entry.giftWeek !== wk) { entry.giftWeek = wk; entry.gifts = 0; }
      entry.gifts += 1;
      entry.total = (entry.total || 0) + 1;
      removeFromBag(itemName, 1);   // 礼物取自背包（含本地缓存 + 后端同步）
      addVExp(name, exp);
      saveGame();
      const giftIcon = it ? it.icon : "🎁";
      gameToast((exp > 0 ? "❤️ " + esc(name) + " 收下了 " + giftIcon + " " + esc(itemName) + "，好感 " + (exp > 0 ? "+" : "") + exp
                         : "💔 " + esc(name) + " 似乎不太喜欢 " + giftIcon + " " + esc(itemName) + "……好感 " + exp));
      renderVillagers();
      openVillagerModal(name);
    }

    // ===== 渲染：社区中心 =====
    function renderCommunity() {
      const grid = document.getElementById("bundleGrid");
      grid.innerHTML = "";
      bundleDefs.forEach(b => {
        const filled = state.bundles[b.id] || [];
        const done = filled.length === b.need.length;
        const card = document.createElement("div");
        card.className = "bundle" + (done ? " done" : "");
        let slots = "";
        b.need.forEach(name => {
          const isFilled = filled.includes(name);
          const owned = state.bag[name] || 0;
          const it = itemByName(name);
          const icon = it ? it.icon : "❔";
          slots +=
            '<div class="slot' + (isFilled ? ' filled' : '') + '">' +
              '<span class="s-icon">' + icon + '</span>' +
              '<span class="s-name">' + name + (isFilled ? '（已捐赠）' : '') + '</span>' +
              (isFilled
                ? '<span class="s-check">✓</span>'
                : '<button class="donate-btn" data-bundle="' + b.id + '" data-name="' + name + '"' + (owned > 0 ? '' : ' disabled') + '>捐赠</button>') +
            '</div>';
        });
        card.innerHTML =
          '<div class="bundle-head"><span class="b-icon">' + b.icon + '</span>' +
          '<span class="b-title">' + b.title + (done ? ' ✅' : '') + '</span></div>' +
          '<div class="bundle-desc">' + b.desc + '</div>' +
          slots +
          '<div class="bundle-progress">进度：' + filled.length + ' / ' + b.need.length + '</div>';
        grid.appendChild(card);
      });
      grid.querySelectorAll(".donate-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const bid = btn.dataset.bundle, name = btn.dataset.name;
          if ((state.bag[name] || 0) <= 0) return;
          removeFromBag(name, 1);
          if (!state.bundles[bid]) state.bundles[bid] = [];
          if (!state.bundles[bid].includes(name)) state.bundles[bid].push(name);
          saveBundles();
          if (checkGreenhouseUnlock(true)) gameToast("🎉 社区中心全部完成，温室已免费解锁！");
          renderCommunity(); renderBag(); renderHome();
        });
      });
    }

    // ===== 渲染：背包 =====
    function renderBag() {
      const grid = document.getElementById("bagGrid");
      const entries = Object.keys(state.bag).filter(k => state.bag[k] > 0)
        .map(k => ({ name: k, count: state.bag[k], it: itemByName(k) }));
      grid.innerHTML = "";
      if (!entries.length) {
        grid.innerHTML = '<div class="empty">🎒 背包还是空的，去农场种植、钓鱼或挖矿收获物品吧！</div>';
        return;
      }
      entries.forEach(e => {
        const icon = e.it ? e.it.icon : "❔";
        const el = document.createElement("div");
        el.className = "bag-item";
        el.innerHTML =
          '<div class="b-icon">' + icon + '</div>' +
          '<div class="b-info"><div class="b-name">' + e.name + '</div>' +
          '<div class="b-count">持有 ×' + e.count + '</div></div>' +
          '<button class="remove-btn" data-name="' + e.name + '">移除</button>';
        grid.appendChild(el);
      });
      grid.querySelectorAll(".remove-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          removeFromBag(btn.dataset.name, 1);
          renderBag(); renderCodex(); renderHome();
        });
      });
    }

    // ===== 渲染：设置 =====
    function renderSettings() {
      let f = {};
      try { f = JSON.parse(localStorage.getItem(LS_FARMER)) || {}; } catch (e) {}
      document.getElementById("setFarmerName").value = f.farmerName || f.account || "";
      document.getElementById("setFarmName").value = f.farmName || "";
    }

    // ===== 登录态：显示农夫名 / 退出 / 权限控制 =====
    // 权限约定（与后端一致）：role === 0 为管理员，role === 1 为普通用户（默认）
    function getRole() {
      try {
        const f = JSON.parse(localStorage.getItem(LS_FARMER) || "{}");
        return (f.role === 0) ? 0 : 1; // 缺省按普通用户处理
      } catch (e) { return 1; }
    }
    function applyFarmer() {
      try {
        const raw = localStorage.getItem(LS_FARMER);
        if (raw) {
          const f = JSON.parse(raw);
          const name = f.farmerName || f.account || "农夫";
          document.getElementById("farmerName").textContent = name;
          document.getElementById("welcome").innerHTML =
            "欢迎回到星露谷，<b>" + name + "</b>！今天也要努力种田哦～ 🌞";
        }
      } catch (e) { /* 忽略 */ }
      // 「后台管理」入口对所有用户可见，点击后进入后台登录页，由管理员凭证验证把关
    }

    document.getElementById("logoutBtn").addEventListener("click", () => {
      const token = getToken();
      if (token) {
        fetch("/api/auth/logout", {
          method: "POST",
          headers: { "X-User-Token": token }
        }).catch(() => {});
      }
      localStorage.removeItem(LS_FARMER);
      location.href = "/login";
    });

    // ===== 导航 / 搜索 绑定 =====
    document.querySelectorAll("#navLinks a").forEach(a => {
      a.addEventListener("click", e => { e.preventDefault(); go(a.dataset.page); });
    });

    document.getElementById("searchBtn").addEventListener("click", () => {
      state.searchQ = document.getElementById("searchInput").value;
      if (!document.getElementById("page-codex").classList.contains("active")) go("codex");
      else renderCodex();
    });
    document.getElementById("searchInput").addEventListener("input", e => {
      state.searchQ = e.target.value; renderCodex();
    });
    document.getElementById("searchInput").addEventListener("keydown", e => {
      if (e.key === "Enter") {
        state.searchQ = e.target.value;
        if (!document.getElementById("page-codex").classList.contains("active")) go("codex");
        else renderCodex();
      }
    });
    document.getElementById("chips").addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      document.querySelectorAll("#chips .chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      state.currentCat = chip.dataset.cat;
      renderCodex();
    });

    // ===== 设置：保存资料 / 数据管理 =====
    document.getElementById("saveProfileBtn").addEventListener("click", () => {
      let f = {};
      try { f = JSON.parse(localStorage.getItem(LS_FARMER)) || {}; } catch (e) {}
      f.farmerName = document.getElementById("setFarmerName").value.trim() || f.farmerName;
      f.farmName = document.getElementById("setFarmName").value.trim();
      localStorage.setItem(LS_FARMER, JSON.stringify(f));
      applyFarmer();
      document.getElementById("profileTip").textContent = "✅ 资料已保存";
      setTimeout(() => document.getElementById("profileTip").textContent = "", 2000);
    });

    document.getElementById("exportBtn").addEventListener("click", () => {
      const data = { farmer: JSON.parse(localStorage.getItem(LS_FARMER) || "{}"), bag: state.bag, bundles: state.bundles, game: game };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "stardew-progress.json"; a.click();
      URL.revokeObjectURL(url);
      document.getElementById("dataTip").textContent = "📦 进度已导出";
      setTimeout(() => document.getElementById("dataTip").textContent = "", 2000);
    });

    document.getElementById("resetBagBtn").addEventListener("click", () => {
      if (!confirm("确定清空背包中所有物品？此操作不可撤销。")) return;
      state.bag = {};
      saveBag();
      renderBag(); renderCodex(); renderHome();
      document.getElementById("dataTip").textContent = "🧹 背包已清空";
      setTimeout(() => document.getElementById("dataTip").textContent = "", 2000);
    });

    document.getElementById("resetBundleBtn").addEventListener("click", () => {
      if (!confirm("确定重置社区中心所有收集包进度？已捐赠物品不会退回背包。")) return;
      state.bundles = {};
      saveBundles();
      renderCommunity(); renderHome();
      document.getElementById("dataTip").textContent = "🔄 社区中心已重置";
      setTimeout(() => document.getElementById("dataTip").textContent = "", 2000);
    });

    /* ============================================================
     * 玩法事件绑定 + 启动
     * ============================================================ */
    function bind(id, handler) {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", handler);
    }
    bind("castBtn", castLine);
    bind("reelBtn", reelLine);
    bind("digBtn", dig);
    bind("farmWaterAll", waterAll);
    bind("farmHarvestAll", harvestAll);
    bind("greenUnlockGold", () => unlockGreenhouse("gold"));
    bind("greenUnlockFree", () => unlockGreenhouse("community"));
    bind("greenWaterAll", waterAllGreen);
    bind("greenHarvestAll", harvestAllGreen);
    bind("ranchBuyFeed1", () => buyFeed(1));
    bind("ranchBuyFeed5", () => buyFeed(5));
    bind("ranchFeedAll", feedAllAnimals);
    bind("ranchCollectAll", collectAllAnimals);
    ["farmGoShop", "fishGoShop", "mineGoShop", "greenGoShop", "ranchGoShop"].forEach(id => bind(id, () => go("shop")));
    const gameMask = document.getElementById("gameMask");
    if (gameMask) {
      gameMask.addEventListener("click", e => { if (e.target.id === "gameMask") closeGameModal(); });
    }
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeGameModal(); });

    const plotGrid = document.getElementById("plotGrid");
    if (plotGrid) {
      plotGrid.addEventListener("click", e => {
        const p = e.target.closest(".plot");
        if (!p) return;
        openPlot(Number(p.dataset.idx));
      });
    }
    const seasonTabs = document.getElementById("seasonTabs");
    if (seasonTabs) {
      seasonTabs.addEventListener("click", e => {
        const c = e.target.closest("[data-season]");
        if (!c) return;
        seasonTab = c.dataset.season;
        renderSeasonOverview();
      });
    }
    const shopRoot = document.getElementById("shopRoot");
    if (shopRoot) {
      shopRoot.addEventListener("click", e => {
        const cat = e.target.closest("[data-cat]");
        if (cat) { shopCat = cat.dataset.cat; renderShop(); return; }
        const act = e.target.closest("[data-act]");
        if (!act) return;
        const a = act.dataset.act;
        if (a === "sell-one") sellProduct(act.dataset.name, false);
        else if (a === "sell-all-one") sellProduct(act.dataset.name, true);
        else if (a === "sell-all") sellAllProducts();
        else if (a === "buy") buyGood(act.dataset.id);
        else if (a === "toggle-locked") { shopHideLocked = !shopHideLocked; renderShop(); }
        else if (a === "go-farm") go("farm");
        else if (a === "go-fishing") go("fishing");
        else if (a === "go-mining") go("mining");
      });
    }
    const forgeRoot = document.getElementById("forgeRoot");
    if (forgeRoot) {
      forgeRoot.addEventListener("click", e => {
        const b = e.target.closest('[data-act="upgrade-tool"]');
        if (b) upgradeTool(b.dataset.id);
      });
    }
    const greenPlotGrid = document.getElementById("greenPlotGrid");
    if (greenPlotGrid) {
      greenPlotGrid.addEventListener("click", e => {
        const p = e.target.closest(".green-plot");
        if (!p) return;
        openGreenPlot(Number(p.dataset.idx));
      });
    }
    const ranchRoot = document.getElementById("ranchRoot");
    if (ranchRoot) {
      ranchRoot.addEventListener("click", e => {
        const b = e.target.closest("[data-act]");
        if (!b) return;
        const a = b.dataset.act;
        if (a === "buy-animal") buyAnimal(b.dataset.id);
        else if (a === "feed-animal") feedAnimal(Number(b.dataset.idx));
        else if (a === "collect-animal") collectAnimal(Number(b.dataset.idx));
      });
    }
    bind("resetGameBtn", () => {
      if (!confirm("确定重置全部玩法进度吗？金币、种子、仓库、地块、工具等级、温室、动物与玩法统计将清零（背包与社区中心不受影响）。")) return;
      game = defaultGame();
      game.seasonKey = seasonNow().key;
      fishPhase = "idle";
      clearTimeout(fishTimer);
      cacheGame(); syncProgress();
      renderFarm(); updateFishing(); renderShop(); renderMining();
      renderBlacksmith(); renderGreenhouse(); renderRanch(); refreshLinked();
      setText("dataTip", "🔄 玩法进度已重置");
      setTimeout(() => setText("dataTip", ""), 2000);
    });

    /* ============================================================
     * 探索地图桥接 API：向地图模块提供主页玩法的受控入口。
     * 地图模块仅通过这些方法与金币 / 仓库 / 体力 / 图鉴 / 提示交互，
     * 从而实现解耦（地图脚本不依赖本文件的内部变量）。
     * ============================================================ */
    window.StardewGameBridge = {
      toast: function (msg) { gameToast(msg); },
      getSeason: function () { return seasonNow().key; },
      spendEnergy: function (n) {
        const ok = spendEnergy(n);
        if (ok) { updateResourceBar(); saveGame(); }
        return ok;
      },
      addItem: function (name, count, kind) {
        const got = addHarvest(name, count, kind);
        if (got > 0) { refreshLinked(); saveGame(); updateResourceBar(); }
        return got;
      },
      addGold: function (n) {
        game.gold = (Number(game.gold) || 0) + n;
        updateResourceBar(); saveGame(); refreshLinked();
      },
      discoverItem: function (name, kind) {
        if (!name) return;
        addToBag(name, 1);
        if (kind === "fish" || kind === "ore" || kind === "crop") addSpecies(kind, name);
        saveGame(); refreshLinked();
      },
      talkTo: function (name) {
        // 与村民页好感度联动：短对话记为一次交流（不改变礼物/周计数）
        if (!name || !game.villagers) return;
        const v = game.villagers[name] || { exp: 0, talkedOn: "", giftWeek: 0, gifts: 0, total: 0, lastLine: "" };
        const today = dateKey();   // 与村民页共用同一日期格式，避免"今日已问候"状态错位
        if (v.talkedOn !== today) {
          v.exp = (Number(v.exp) || 0) + 1;
          v.total = (Number(v.total) || 0) + 1;
          v.talkedOn = today;
          game.villagers[name] = v;
          saveGame();
        }
      },
      discover: function () { /* 区域发现由地图模块自身持久化，预留同步钩子 */ }
    };

    // ===== 启动 =====
    (async function init() {
      applyFarmer();
      loadGame();              // 本地玩法状态（离线缓存）
      syncSeasonChange();      // 先按本地缓存处理换季
      await loadItems();       // 图鉴条目（后台维护）
      await loadHomeConfig();  // 主页展示配置（欢迎文案 / 轮播 / 推荐 / 分类）
      await loadBundleDefs();  // 社区中心收集包
      await loadProgress();    // 后端优先：背包 / 捐赠 / 玩法状态
      syncSeasonChange();      // 后端状态覆盖后再次校验季节
      checkGreenhouseUnlock(true); // 社区中心已全收集时补发温室解锁
      regenEnergy();
      route();
      // 游戏时钟心跳：记录上次的游戏天序号，跨天时刷新天数/当季种子/钓期
      let lastGameDay = gameCal().totalDays;
      // 每秒刷新体力、倒计时、换季与各玩法状态
      setInterval(() => {
        regenEnergy();
        updateResourceBar();
        refreshFarmTimers();
        refreshGreenhouseTimers();
        refreshRanchTimers();
        // 现实每 5 分钟 = 游戏 1 天：跨天时重绘随季节/日期变化的视图
        const todayIdx = gameCal().totalDays;
        if (todayIdx !== lastGameDay) {
          lastGameDay = todayIdx;
          renderHome();
          if (isActive("farm")) renderFarm();
          if (isActive("shop")) renderShop();
          if (isActive("fishing") && fishPhase === "idle") updateFishing();
        }
        if (syncSeasonChange()) { renderHome(); renderFarm(); renderShop(); }
        if (checkGreenhouseUnlock(true)) { renderHome(); if (isActive("greenhouse")) renderGreenhouse(); }
        if (fishPhase === "idle" && isActive("fishing")) updateFishing();
        if (isActive("mining") && !mineBusy) renderMining();
      }, 1000);
    })();
