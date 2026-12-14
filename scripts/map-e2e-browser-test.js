/* ============================================================
 * 探索地图模块 · 真实浏览器端到端交互测试（零第三方依赖）
 * 运行：node scripts/map-e2e-browser-test.js  （需 Node 22+ 的全局 WebSocket）
 *
 * 通过 Chrome DevTools Protocol 实际触发键盘 / 点击，走通：
 *   进入地图页 → 网格渲染 → 键盘移动 → 点击相邻格 → 区域切换
 *   → NPC 对话 → 采集入仓库 → 开宝箱得金币 → 虚拟方向键 → 移动端布局
 *   并收集页面运行时异常 / console error。
 * 游客模式：开始前清空 localStorage，不写入后端账号数据。
 * ============================================================ */
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const CHROME_CANDIDATES = [
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe"
];
const CHROME = CHROME_CANDIDATES.find(p => fs.existsSync(p));
if (!CHROME) { console.error("未找到 Chrome / Edge，跳过 E2E 测试"); process.exit(2); }

const PORT = 9233;
const PROFILE = path.join(__dirname, "..", "log", "map-e2e-chrome-profile");
const sleep = ms => new Promise(r => setTimeout(r, ms));
let passed = 0, failed = 0;
const runtimeErrors = [];
function check(cond, label, extra) {
  if (cond) { passed++; console.log("  ✓ " + label); }
  else { failed++; console.log("  ✗ " + label + (extra !== undefined ? " → " + JSON.stringify(extra) : "")); }
}

let id = 0;
const pending = new Map();
let ws;
function send(method, params) {
  return new Promise((resolve, reject) => {
    const mid = ++id;
    const timer = setTimeout(() => { pending.delete(mid); reject(new Error("CDP 超时: " + method)); }, 15000);
    pending.set(mid, {
      resolve: v => { clearTimeout(timer); resolve(v); },
      reject: e => { clearTimeout(timer); reject(e); }
    });
    ws.send(JSON.stringify({ id: mid, method: method, params: params || {} }));
  });
}
async function ev(expr) {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(expr + " → " + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
  return r.result.value;
}
async function waitFor(expr, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < (ms || 10000)) {
    try { if (await ev(expr)) return true; } catch (e) { /* 上下文未就绪 */ }
    await sleep(120);
  }
  throw new Error("等待超时: " + expr);
}

/** 用真实键盘事件把玩家走到目标格（浏览器内 BFS 寻路） */
const WALK_TO = `(function(tx,ty){
  var grid=document.getElementById('mapGrid');
  function passable(x,y){
    var c=grid.querySelector('.map-cell[data-x="'+x+'"][data-y="'+y+'"]');
    if(!c)return false;
    return !/(water|tree|wall|mountain|rock)/.test(c.className);
  }
  var st=StardewMap.getState();
  var start=[st.pos.x,st.pos.y], k=function(x,y){return x+'_'+y;};
  var q=[start], prev={}; prev[k(start[0],start[1])]=null;
  var dirs=[[0,-1,'ArrowUp'],[0,1,'ArrowDown'],[-1,0,'ArrowLeft'],[1,0,'ArrowRight']];
  while(q.length){
    var cur=q.shift();
    if(cur[0]===tx&&cur[1]===ty)break;
    dirs.forEach(function(d){
      var nx=cur[0]+d[0],ny=cur[1]+d[1];
      if(passable(nx,ny)&&!(k(nx,ny) in prev)){prev[k(nx,ny)]=[cur,d[2]];q.push([nx,ny]);}
    });
  }
  if(!(k(tx,ty) in prev))return -1;
  var seq=[],node=[tx,ty];
  while(prev[k(node[0],node[1])]){var pr=prev[k(node[0],node[1])];seq.unshift(pr[1]);node=pr[0];}
  seq.forEach(function(key){document.dispatchEvent(new KeyboardEvent('keydown',{key:key,bubbles:true}));});
  return seq.length;
})`;

async function walkTo(x, y) { return await ev(WALK_TO + "(" + x + "," + y + ")"); }
/** 站到某实体相邻可走格，然后点互动按钮（分步执行，避免字符串嵌套） */
async function interactEntity(title) {
  // 1) 找到实体坐标
  const pos = await ev(`(function(){
    var e=[...document.querySelectorAll('#mapGrid .map-entity')].find(function(n){return n.title===${JSON.stringify(title)};});
    return e ? [ +e.dataset.x, +e.dataset.y ] : null;
  })()`);
  if (!pos) return "no-entity";
  const x = pos[0], y = pos[1];
  // 2) 找一个相邻且可走的格
  const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  let target = null;
  for (const d of dirs) {
    const ok = await ev(`(function(){
      var c=document.querySelector('#mapGrid .map-cell[data-x="${x + d[0]}"][data-y="${y + d[1]}"]');
      return !!(c && !/(water|tree|wall|mountain|rock)/.test(c.className));
    })()`);
    if (ok) { target = [x + d[0], y + d[1]]; break; }
  }
  if (!target) return "no-adjacent";
  // 3) 走到该格
  const steps = await walkTo(target[0], target[1]);
  if (steps < 0) return "no-path";
  // 4) 互动
  await ev("document.getElementById('mapInteractBtn').click()");
  return "ok:" + steps;
}

(async function main() {
  const proc = spawn(CHROME, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--remote-allow-origins=*", "--user-data-dir=" + PROFILE,
    "--remote-debugging-port=" + PORT, "about:blank"
  ], { stdio: "ignore" });

  try {
    let target = null;
    for (let i = 0; i < 60 && !target; i++) {
      try {
        const list = await (await fetch("http://127.0.0.1:" + PORT + "/json/list")).json();
        target = list.find(t => t.type === "page");
      } catch (e) { /* 尚未启动 */ }
      if (!target) await sleep(250);
    }
    if (!target) throw new Error("Chrome 调试端口未就绪");

    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    ws.addEventListener("message", e => {
      const msg = JSON.parse(e.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id); pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        runtimeErrors.push(msg.params.exceptionDetails.text || "exception");
      } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
        runtimeErrors.push(msg.params.entry.text);
      }
    });

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Log.enable");
    await send("Network.enable");
    await send("Network.setBlockedURLs", { urls: ["*fonts.googleapis.com*", "*fonts.gstatic.com*"] });
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: "http://localhost:5173/home" });
    await waitFor("typeof StardewMap !== 'undefined' && typeof StardewGameBridge !== 'undefined'", 15000);

    await ev("localStorage.clear(); true");

    console.log("\n[1] 进入地图页与网格渲染");
    await ev('go("map")');
    await sleep(400);
    check(await ev("document.getElementById('page-map').classList.contains('active')"), "导航切换到地图页");
    check(await ev("document.querySelectorAll('#mapGrid .map-cell').length") === 12 * 9, "农场网格渲染 12×9=108 格");
    check(await ev("!!document.querySelector('#mapGrid .map-player')"), "玩家精灵已渲染");
    check(await ev("document.querySelectorAll('#mapRegionTabs .map-tab').length") === 5, "5 个区域标签渲染");
    check(await ev("document.querySelectorAll('#mapGrid .map-entity').length") > 0, "实体已渲染");
    check(await ev("document.getElementById('mapDiscovered').textContent.indexOf('1') === 0"), "初始仅发现 1 个区域");
    check(await ev("document.getElementById('mapGrid').querySelectorAll('.map-cell').length > 0"), "网格 DOM 可访问");

    console.log("\n[2] 键盘移动");
    const p0 = await ev("JSON.stringify(StardewMap.getState().pos)");
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 });
    await sleep(200);
    check(p0 !== await ev("JSON.stringify(StardewMap.getState().pos)"), "方向键使玩家位置变化");
    check(await ev("StardewMap.getState().steps") >= 1, "步数统计递增");

    console.log("\n[3] 点击相邻格移动");
    const before = await ev("JSON.stringify(StardewMap.getState().pos)");
    await ev(`(function(){var cur=StardewMap.getState().pos;var cells=document.querySelectorAll('#mapGrid .map-cell');for(var i=0;i<cells.length;i++){var x=+cells[i].dataset.x,y=+cells[i].dataset.y;if(Math.abs(x-cur.x)+Math.abs(y-cur.y)===1 && !cells[i].querySelector('.map-entity') && !/(water|tree|wall|mountain|rock)/.test(cells[i].className)){cells[i].click();return true;}}return false;})()`);
    await sleep(200);
    check(before !== await ev("JSON.stringify(StardewMap.getState().pos)"), "点击相邻地块使玩家移动");

    console.log("\n[4] 传送与区域切换");
    await ev("document.querySelector('#mapRegionTabs .map-tab[data-region=\"town\"]').click()");
    await sleep(300);
    check(await ev("StardewMap.getState().region") === "town", "切换到小镇");
    check(await ev("StardewMap.getState().discovered.indexOf('town') >= 0"), "小镇标记为已发现");
    check(await ev("document.querySelectorAll('#mapGrid .map-cell').length") === 12 * 8, "小镇网格 12×8 渲染");
    check(await ev("document.getElementById('mapDiscovered').textContent.indexOf('2') === 0"), "发现进度更新为 2");

    console.log("\n[5] NPC 对话（真实走到身边互动）");
    const evBefore = await ev("StardewMap.getState().events");
    const walkNpc = await interactEntity("阿比盖尔");
    await sleep(250);
    check(walkNpc.indexOf("ok:") === 0, "找到路径并走到阿比盖尔身边", walkNpc);
    check(await ev("document.getElementById('mapDialog').classList.contains('show')"), "弹出 NPC 对话框");
    check(await ev("StardewMap.getState().events") > evBefore, "对话计入事件统计");

    console.log("\n[6] 采集与开宝箱（联动仓库 / 金币）");
    await ev("document.querySelector('#mapRegionTabs .map-tab[data-region=\"farm\"]').click()");
    await sleep(250);
    const invBefore = await ev("JSON.stringify(game.inventory)");
    const gatherRes = await interactEntity("成熟南瓜");
    await sleep(200);
    const invAfter = await ev("JSON.stringify(game.inventory)");
    check(gatherRes.indexOf("ok:") === 0, "走到南瓜旁", gatherRes);
    check(invBefore !== invAfter, "采集南瓜后仓库内容变化", { invBefore, invAfter });

    const goldBefore = await ev("game.gold");
    const chestRes = await interactEntity("宝箱");
    await sleep(200);
    check(chestRes.indexOf("ok:") === 0, "走到宝箱旁", chestRes);
    check(await ev("game.gold") > goldBefore, "开宝箱后金币增加", { goldBefore, now: await ev("game.gold") });

    console.log("\n[7] 虚拟方向键与移动端布局");
    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(300);
    check(await ev("getComputedStyle(document.querySelector('.map-dpad')).display !== 'none'"), "移动端显示虚拟方向键");
    check(await ev("getComputedStyle(document.querySelector('.map-layout')).gridTemplateColumns.split(' ').length === 1"), "移动端单列布局");
    const stepsBefore = await ev("StardewMap.getState().steps");
    await ev("document.querySelector('.map-dpad .d-down').click()");
    await sleep(150);
    check(await ev("StardewMap.getState().steps") > stepsBefore, "虚拟方向键可移动玩家");

    console.log("\n[8] 持久化与运行时异常");
    check(await ev("!!localStorage.getItem('stardew_map_v1')"), "探索进度写入 localStorage");
    const filtered = runtimeErrors.filter(e => e && e.indexOf("favicon") < 0);
    check(filtered.length === 0, "无运行时异常 / console error", filtered.slice(0, 5));

    console.log("\n========================================");
    console.log("结果：通过 " + passed + " / " + (passed + failed) + "，失败 " + failed);
    console.log("========================================");
  } catch (err) {
    console.error("测试异常：", err.message);
    failed++;
  } finally {
    if (ws) try { ws.close(); } catch (e) { /* ignore */ }
    try { proc.kill(); } catch (e) { /* ignore */ }
  }
  process.exit(failed > 0 ? 1 : 0);
})();
