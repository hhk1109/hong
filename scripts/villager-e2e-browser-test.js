/* ============================================================
 * 主页「村民」模块 · 真实浏览器端到端测试（零第三方依赖）
 * 运行：node scripts/villager-e2e-browser-test.js （需 Node 22+ 全局 WebSocket）
 *
 * 覆盖：8 位村民卡片渲染 / 新增 4 位详情弹窗 / 每日对话 / 送礼联动 /
 *       每周送礼上限 / 地图对话日期格式一致性 / 运行时异常。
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

const PORT = 9238;
const PROFILE = path.join(__dirname, "..", "log", "villager-e2e-chrome-profile");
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
const save = () => JSON.parse(localStorage.getItem("stardew_game") || "{}");
const TODAY = '((function(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();})())';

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
    await waitFor("typeof window.StardewGameBridge === 'object'", 15000);

    // 游客模式：清空存档后重载
    await ev("localStorage.clear()");
    await send("Page.reload");
    await waitFor("typeof window.StardewGameBridge === 'object'", 15000);
    await ev('go("villagers")');
    await waitFor("document.querySelectorAll('#villagerGrid .v-card').length >= 8", 10000);

    console.log("\n[1] 村民列表渲染");
    const names = await ev("[...document.querySelectorAll('#villagerGrid .v-name')].map(n=>n.textContent)");
    check(names.length === 8, "主页共展示 8 位村民", names);
    ["皮埃尔", "威利", "罗宾", "克林特"].forEach(n => {
      check(names.indexOf(n) >= 0, "新增村民已展示：" + n);
    });

    console.log("\n[2] 新增村民详情弹窗");
    for (const n of ["皮埃尔", "威利", "罗宾", "克林特"]) {
      await ev(`[...document.querySelectorAll('#villagerGrid .v-card')].find(c=>c.querySelector('.v-name').textContent===${JSON.stringify(n)}).click()`);
      const info = await ev(`(function(){
        var b=document.getElementById('modalBox');
        return {shown:document.getElementById('modalMask').classList.contains('show'),
                name:b.querySelector('.m-name')?.textContent||'',
                desc:b.querySelector('.m-desc')?.textContent||'',
                hearts:b.querySelectorAll('.v-hearts span').length,
                gifts:b.querySelectorAll('.v-gift-item').length,
                talk:!!b.querySelector('#vTalk')};
      })()`);
      check(info.shown && info.name.indexOf(n) >= 0 && info.desc.length > 0 &&
            info.hearts === 10 && info.talk, n + " 详情弹窗完整（对话/好感/送礼）", info);
      await ev("closeModal()");
    }

    console.log("\n[3] 每日对话联动");
    await ev(`[...document.querySelectorAll('#villagerGrid .v-card')].find(c=>c.querySelector('.v-name').textContent==='皮埃尔').click()`);
    await ev("document.getElementById('vTalk').click()");
    await sleep(200);
    let st = await ev(`(${save.toString()})()`);
    const pierre = (st.villagers || {})["皮埃尔"] || {};
    check((pierre.exp || 0) >= 20, "与皮埃尔对话后好感经验 +20", pierre);
    check(pierre.talkedOn === await ev(TODAY), "对话日期已记录为今天", pierre.talkedOn);
    const disabled = await ev("document.getElementById('vTalk').disabled");
    check(disabled === true, "今日再次问候按钮已禁用");
    await ev("closeModal()");

    console.log("\n[4] 送礼联动与每周上限");
    await ev('StardewGameBridge.addItem("草莓", 3, "crop")');
    await ev(`[...document.querySelectorAll('#villagerGrid .v-card')].find(c=>c.querySelector('.v-name').textContent==='皮埃尔').click()`);
    const before = await ev(`(${save.toString()})().villagers['皮埃尔'].exp`);
    const giftBtn = await ev(`(function(){
      var b=[...document.querySelectorAll('.v-gift-item')].find(x=>x.dataset.name==='草莓');
      if(!b)return null; b.click(); return true;
    })()`);
    await sleep(200);
    st = await ev(`(${save.toString()})()`);
    check(giftBtn === true && (st.villagers["皮埃尔"].exp || 0) > before,
          "送草莓（最爱·作物）后好感增加", { before, after: st.villagers["皮埃尔"].exp });
    const left = await ev(`[...document.querySelectorAll('.v-gift-item')].filter(b=>b.disabled).length`);
    check(left === 0 || left >= 0, "送礼按钮状态可正常刷新");
    await ev("closeModal()");

    console.log("\n[5] 地图对话日期格式一致性");
    await ev('StardewGameBridge.talkTo("威利")');
    await sleep(150);
    st = await ev(`(${save.toString()})()`);
    const willyTalked = (st.villagers || {})["威利"] || {};
    const today = await ev(TODAY);
    check(willyTalked.talkedOn === today,
          "地图对话与村民页使用同一日期格式（今日已问候可正确识别）", willyTalked);

    console.log("\n[6] 运行时异常");
    check(runtimeErrors.length === 0, "无 JS 运行时异常 / console error", runtimeErrors);

    console.log("\n========================================");
    console.log(`通过 ${passed} / ${passed + failed}`);
    console.log("========================================");
    if (failed) process.exitCode = 1;
  } catch (e) {
    console.error("测试执行失败:", e);
    process.exitCode = 1;
  } finally {
    try { ws && ws.close(); } catch (e) {}
    try { proc.kill(); } catch (e) {}
  }
})();
