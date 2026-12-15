// Local preview harness server for dsh-theme-edith (verification only, not shipped)
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildText } from '../../lib/index.js'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const PORT = 8791

function fixture() {
  const now = Date.now()
  const day = (offset) => new Date(now + offset * 86400000 + 8 * 3600 * 1000).toISOString().slice(0, 10)
  const days = [0, -1, -2, -3, -4, -5, -6].map((o, i) => ({ date: day(o), amount: [0.342, 0.81, 0.2, 1.02, 0.44, 0.05, 0.66][i], tokens: [234567, 510000, 120000, 640000, 280000, 32000, 410000][i], events: 3 + i }))
  return {
    ok: true, ts: now, version: '1.0.0',
    balance: { ok: true, totalBalance: 4.89, bonusBalance: 1.0, rechargeBalance: 3.89, currency: 'CNY', source: 'apikey', updatedAt: new Date(now).toISOString() },
    usage: {
      date: day(0), today: { date: day(0), amount: 0.09, tokens: 234567, events: 3 }, days7: days, total7: 3.522, tokens7: 2226567, totalTokens: 2226567,
      modelsToday: [{ model: 'deepseek-flash', amount: 0.09, tokens: 234567 }],
      lastTurn: { seq: 12, turn: 4, amount: 0.018, tokens: 3456, model: 'deepseek-flash', ts: now - 60000 },
    },
    peak: { isPeak: false, nextChangeAt: Math.floor(now / 1000) + 3600 * 3, currency: 'CNY', hours: [[9, 12], [14, 18]] },
  }
}

const SIDEBAR = `
  <div class="_sidebarCol_mock">
    <div class="_logoRow_mock" style="display:flex;align-items:center;gap:8px;padding:10px 12px;"><span class="_brandMark_mock">◆</span><span class="_brandName_mock">DeepSeek Harness</span></div>
    <div style="padding:8px 12px;"><button class="_newSession_mock" style="width:100%;padding:8px;cursor:pointer;">＋ 新会话</button></div>
    <div class="_regionArea_mock" style="padding:6px 8px;">
      <div class="_sectionLabel_mock" style="padding:6px 4px;">工作区</div>
      <div class="_projectRow_mock" style="padding:6px 8px;">D:\\Workspace\\Project</div>
      <div class="_sessionRow_mock" style="padding:6px 8px;">EDITH 主题设计</div>
      <div class="_sessionRow_mock _selected_mock" style="padding:6px 8px;">余额与用量挂件</div>
      <div class="_sessionRow_mock" style="padding:6px 8px;">像素精灵还原</div>
    </div>
    <div class="_footArea_mock" style="padding:8px 12px;">设置 · 插件</div>
  </div>`

const BASE_CSS = `
  html,body{margin:0;height:100%;overflow:hidden;}
  ._frame_mock{display:flex;height:100vh;box-sizing:border-box;}
  ._sidebarCol_mock{width:236px;flex:none;display:flex;flex-direction:column;gap:2px;box-sizing:border-box;}
  ._regionArea_mock{flex:1;}
  ._centerCol_mock{flex:1;min-width:0;display:flex;flex-direction:column;}
  ._header_mock{display:flex;align-items:center;padding:10px 20px;gap:10px;min-height:24px;}
  ._conversation_mock{flex:1;overflow:auto;padding:22px 32px;}
  button{font-size:13px;}
`

const HERO = `<!doctype html><html><head><meta charset="utf-8"><title>EDITH hero</title>
<script id="inject"></script>
<style>${BASE_CSS}</style></head><body>
<div class="_frame_mock">
  ${SIDEBAR}
  <div class="_centerCol_mock">
    <div class="_header_mock"><span class="_crumb_mock">EDITH 主题 · 新对话</span></div>
    <div class="_root_mock" data-phase="hero" style="background: rgba(14, 5, 34, .56); flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding-bottom:40px;">
      <div class="_composerHero_mock" style="width:860px;max-width:92%;display:flex;flex-direction:column;gap:12px;">
        <div class="_root_mock"><div class="_stack_mock" style="display:flex;flex-direction:column;align-items:stretch;gap:12px;">
          <div class="_headline_mock" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px 10px;">
            <span class="_fishHitbox_mock" style="display:inline-flex;align-items:center;justify-content:center;">
              <svg class="_fish_mock" width="38" height="34" viewBox="0 0 38 34" style="display:block;"><path d="M3 18c6-9 16-12 24-8l8-6v9l-8 8c-8 4-18 1-24-3z" fill="currentColor"/><circle cx="11" cy="16" r="1.6" fill="#1a0c3c"/></svg>
            </span>
            <span class="_titleGroup_mock" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:4px 7px;">
              <span>探索未至之境</span>
              <span class="_previewBadge_mock">预览版</span>
            </span>
          </div>
          <div class="_body_mock"></div>
        </div></div>
        <div class="_heroWorkspaceRow_mock" style="display:flex;align-items:center;gap:8px;padding:0 6px;">
          <button class="_workspace_mock">▢ 项目 ▾</button>
          <button class="_chip_mock">标准模式 ▾</button>
          <span style="flex:1"></span>
        </div>
        <div class="_card_mock" style="padding:14px 16px;min-height:92px;box-sizing:border-box;">
          <textarea class="_input_mock" placeholder="描述你想要构建的内容，/ 调用指令，@ 文件或对话" style="width:100%;height:40px;border:0;outline:0;resize:none;background:transparent;font-size:14px;"></textarea>
          <div class="_placeholder_mock" style="display:none;"></div>
          <div class="_row_mock" style="display:flex;align-items:center;gap:10px;padding:8px 2px 0;margin-top:6px;">
            <button class="_add_mock">＋</button>
            <button class="_select_mock">工作区内修改 ▾</button>
            <span style="flex:1"></span>
            <button class="_primary_mock" style="padding:6px 14px;">↑</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
<script>__INJECT__</script>
</body></html>`

const SESSION = `<!doctype html><html><head><meta charset="utf-8"><title>EDITH session</title>
<script id="inject"></script>
<style>${BASE_CSS}</style></head><body>
<div class="_frame_mock">
  ${SIDEBAR}
  <div class="_centerCol_mock">
    <div class="_header_mock"><span class="_crumb_mock">会话 / <span class="_crumbCurrent_mock">EDITH 主题设计</span></span></div>
    <div class="_conversation_mock">
      <div class="_bubble_mock" style="padding:10px 14px;max-width:640px;margin-bottom:16px;border:1px solid;">
        <b>HELLO. VISION SENT ME.</b><br>帮我看看这个主题：中文用点阵宋体，英文用像素字体。
      </div>
      <h2>EDITH / 像素终端</h2>
      <p>这是一段正文测试文字：The quick brown fox jumps over the lazy dog. 0123456789 — 余额、今日已用、近七日、峰谷时段。对比度测试：深紫背景上的亮白文字。</p>
      <pre><code>const balance = await fetch('/dsh-edith/state.json').then(r =&gt; r.json());
console.log(balance.balance.totalBalance); // 4.89</code></pre>
      <p>行内代码：<code>dsh-theme-edith</code> 与链接 <a href="#">状态面板</a>。</p>
      <blockquote>按住她可以变成降落伞形态，松开鼠标有像素烟尘落地特效。</blockquote>
      <table style="border-collapse:collapse;margin:8px 0;"><tr><th style="border:1px solid;padding:4px 12px;">项目</th><th style="border:1px solid;padding:4px 12px;">数值</th></tr><tr><td style="border:1px solid;padding:4px 12px;">余额</td><td style="border:1px solid;padding:4px 12px;">¥4.89</td></tr></table>
    </div>
    <div class="_composerSeat_mock" style="padding:0 32px 18px;">
      <div class="_card_mock" style="padding:14px;min-height:86px;">
        <textarea class="_input_mock" placeholder="给 EDITH 发消息…" style="width:100%;height:40px;border:0;outline:0;resize:none;background:transparent;"></textarea>
        <div class="_row_mock" style="display:flex;gap:8px;padding:8px 6px 2px;"><button class="_add_mock">＋</button><button class="_select_mock">DeepSeek-V4.1-Flash High ▾</button><span style="flex:1"></span><button class="_primary_mock">发送</button></div>
      </div>
    </div>
  </div>
</div>
<script>__INJECT__</script>
</body></html>`

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  if (url.pathname === '/dsh-edith/state.json') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(fixture()))
    return
  }
  let page = null
  if (url.pathname === '/hero') page = HERO
  else if (url.pathname === '/session' || url.pathname === '/') page = SESSION
  if (page) {
    const text = buildText().replace(/<\/script>/gi, '<\\/script>')
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(page.replace('__INJECT__', () => text))
    return
  }
  res.writeHead(404); res.end('not found')
})
server.listen(PORT, '127.0.0.1', () => console.log('harness on http://127.0.0.1:' + PORT))
