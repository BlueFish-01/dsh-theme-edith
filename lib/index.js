// dsh-theme-edith —— 宿主半边
// ---------------------------------------------------------------------------
// EDITH 风格 DSH 主题（《Spider-Verse》像素 AI 界面）：
//   ① 往页面 index 推一条内联 script 行：
//        · <style id="dsh-theme-edith">（theme/edith.css + Pixelify Sans 字体 data URI）
//        · window.__EDITH_SPRITES__（theme/edith-sprites.js：逐格还原的像素精灵）
//        · 页面运行时（theme/edith-runtime.js：ASCII 动态背景 / EDITH 挂件 / 开屏）
//   ② 注入 webServer 路由 /dsh-edith/state.json，供挂件显示：
//        · DeepSeek 余额（API key 优先 → 失败回退 DSH 账号登录态，同官方账号卡片）
//        · 今日 / 近 7 日用量、最近一轮 tokens/费用（按会话事件真实 usage 计费）
//        · 峰谷时段状态与下一次切换时间
//   ③ 不依赖 dsh-whale-widget：余额与用量完全由本插件自己的宿主半边取数。
//
// 约定（与 luna / whalefall / cassette 同架构）：
//   · 只推 { kind: 'script' } 内联行，绝不推 script-src
//   · 各段各自 try/catch，任一段挂了都不影响 DSH 启动
//   · 每次 emit 都重新读盘 → 改完 Ctrl+R 立即生效，不用重启
//   · 与其它主题互斥：__DSH_THEME_OWNER__ 已被占用就整体让位
//   · apply() 立刻注册注入行；需要服务的数据逻辑放进 root.inject([...])

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(HERE, '..')
const STYLE_ID = 'dsh-theme-edith'
const OWNER = 'dsh-theme-edith'

function readText(rel) {
  try {
    return fs.readFileSync(path.join(ROOT, rel), 'utf8')
  } catch {
    return ''
  }
}

// 内联进 <script> 的字符串字面量：JSON.stringify 之外再转义 < > & 与行分隔符，
// 避免 CSS/JS 内容里出现 </script> 或 <!-- 时提前闭合脚本（哪怕只是写在注释里）
function scriptSafe(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
// 直接内联的 JS 源码（sprites / runtime）：打断 </script 与 <!-- 序列，语义不变
function inlineJs(src) {
  return src.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')
}

function styleInjector(css) {
  return (
    'var id=' + scriptSafe(STYLE_ID) + ';' +
    'var old=document.getElementById(id);' +
    'if(old&&old.parentNode)old.parentNode.removeChild(old);' +
    'var s=document.createElement("style");' +
    's.id=id;' +
    's.textContent=' + scriptSafe(css) + ';' +
    '(document.head||document.documentElement).appendChild(s);'
  )
}

export function buildText() {
  let css = readText('theme/edith.css')
  // 内嵌 Pixelify Sans（OFL）：英文/数字用像素字，中文回退到点阵宋体（NSimSun / SimSun）
  let fontUrl = 'none'
  try {
    const bytes = fs.readFileSync(path.join(ROOT, 'theme', 'fonts', 'PixelifySans-Medium.ttf'))
    fontUrl = 'url("data:font/ttf;base64,' + bytes.toString('base64') + '")'
  } catch {
    // 字体缺失就用回退字体，不影响主题
  }
  css = css.split('__EDITH_FONT__').join(fontUrl)
  const sprites = readText('theme/edith-sprites.js')
  const runtime = readText('theme/edith-runtime.js')

  let text =
    '(function(){' +
    'if(window.__DSH_THEME_OWNER__)return;' +
    'window.__DSH_THEME_OWNER__=' + scriptSafe(OWNER) + ';'
  text += 'try{' + styleInjector(css) + '}catch(e){}'
  if (sprites.trim()) text += 'try{' + inlineJs(sprites) + '\n;}catch(e){}'
  if (runtime.trim()) text += 'try{' + inlineJs(runtime) + '\n;}catch(e){}'
  text += '})()'
  return text
}

// ───────────────────────────────────────────────────────────────────────────
// 宿主数据服务（余额 / 用量 / 峰谷）
// ───────────────────────────────────────────────────────────────────────────

const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const USAGE_FILE = path.join(DSH_HOME, '.edith-usage.json')

// 定价（元 / 百万 token；[空闲, 高峰]）；与 DeepSeek 官方定价页一致（2026-09 复核）
const BASE_PRICE = { hit: [0.02, 0.04], miss: [1, 2], out: [4, 8] } // deepseek-flash
const PRO_PRICE = { hit: [0.15, 0.3], miss: [4.5, 9.0], out: [13.5, 27.0] } // deepseek-v4-pro（3 倍）
function priceFor(model) {
  const m = String(model || '').toLowerCase()
  if (m.indexOf('pro') !== -1) return PRO_PRICE
  return BASE_PRICE
}

// 峰谷规则（北京时间）：工作日 9:00-12:00、14:00-18:00 为高峰，其余时段（含周末、法定节假日全天）空闲
const PEAK_HOURS = [[9, 12], [14, 18]]
const WEEKEND_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 7, 22, 16, 0, 0) / 1000) // 2026-08-23 00:00 北京时间
const HOLIDAY_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 8, 18, 16, 0, 0) / 1000) // 2026-09-19 00:00 北京时间
const HOLIDAY_VALLEY = {
  '2026-01-01': 1, '2026-01-02': 1, '2026-01-03': 1,
  '2026-02-15': 1, '2026-02-16': 1, '2026-02-17': 1, '2026-02-18': 1, '2026-02-19': 1,
  '2026-02-20': 1, '2026-02-21': 1, '2026-02-22': 1, '2026-02-23': 1,
  '2026-04-04': 1, '2026-04-05': 1, '2026-04-06': 1,
  '2026-05-01': 1, '2026-05-02': 1, '2026-05-03': 1, '2026-05-04': 1, '2026-05-05': 1,
  '2026-06-19': 1, '2026-06-20': 1, '2026-06-21': 1,
  '2026-09-25': 1, '2026-09-26': 1, '2026-09-27': 1,
  '2026-10-01': 1, '2026-10-02': 1, '2026-10-03': 1, '2026-10-04': 1, '2026-10-05': 1,
  '2026-10-06': 1, '2026-10-07': 1,
}
function isPeakTime(timeSec) {
  const n = Number(timeSec)
  if (!isFinite(n)) return false
  const bj = new Date(n * 1000 + 8 * 3600 * 1000)
  if (n >= WEEKEND_VALLEY_FROM_SEC) {
    const dow = bj.getUTCDay()
    if (dow === 0 || dow === 6) return false
  }
  if (n >= HOLIDAY_VALLEY_FROM_SEC && HOLIDAY_VALLEY[bj.toISOString().slice(0, 10)]) return false
  const hour = bj.getUTCHours()
  for (const [a, b] of PEAK_HOURS) if (hour >= a && hour < b) return true
  return false
}
function nextPeakChangeAt(timeSec) {
  const n = Number(timeSec)
  if (!isFinite(n)) return null
  const cur = isPeakTime(n)
  const day0 = Math.floor((n + 8 * 3600) / 86400) * 86400
  for (let d = 0; d <= 12; d++) {
    for (const edge of [0, 9, 12, 14, 18]) {
      const cand = day0 + d * 86400 + edge * 3600 - 8 * 3600
      if (cand <= n + 1) continue
      if (isPeakTime(cand) !== cur) return cand
    }
  }
  return null
}
function beijingDay(time = Date.now()) {
  const d = new Date(Number(time) + 8 * 3600 * 1000)
  return d.toISOString().slice(0, 10)
}
function dayOffset(day, offset) {
  return beijingDay(Date.parse(day + 'T00:00:00+08:00') + offset * 86400000)
}

// 持久化用量账本（只存本插件启用后的会话事件；重启不丢）
let ledger = { v: 1, events: [], lastTurnSeq: 0, lastTurn: null }
function loadLedger() {
  let text = ''
  try { text = fs.readFileSync(USAGE_FILE, 'utf8') } catch { return } // 没有账本 → 从空账本开始
  try {
    const raw = JSON.parse(text)
    if (raw && raw.v === 1 && Array.isArray(raw.events)) {
      ledger = {
        v: 1,
        events: raw.events.filter((e) => e && isFinite(e.ts) && isFinite(e.cost)).slice(-4000),
        lastTurnSeq: Number(raw.lastTurnSeq) || 0,
        lastTurn: raw.lastTurn || null,
      }
      return
    }
  } catch {
    // 落到下面留备份
  }
  // 账本损坏：先留一份 .corrupt 备份，避免下一次 saveLedger 覆盖时原始数据彻底丢失
  try { fs.writeFileSync(USAGE_FILE + '.corrupt', text, 'utf8') } catch {}
}
function saveLedger() {
  try {
    fs.mkdirSync(DSH_HOME, { recursive: true })
    const data = JSON.stringify(ledger)
    const tmp = USAGE_FILE + '.tmp'
    fs.writeFileSync(tmp, data, 'utf8')
    try {
      // 原子替换：写到一半崩溃也不会损坏旧账本
      fs.renameSync(tmp, USAGE_FILE)
    } catch {
      // 少数文件系统不支持覆盖式 rename：退回直接写，并清掉临时文件
      fs.writeFileSync(USAGE_FILE, data, 'utf8')
      try { fs.unlinkSync(tmp) } catch {}
    }
  } catch {
    // 写盘失败不影响内存统计
  }
}

function summarizeUsage() {
  const todayKey = beijingDay()
  const byDay = new Map()
  let totalTokens = 0
  for (const e of ledger.events) {
    const day = e.day || beijingDay(e.ts)
    let row = byDay.get(day)
    if (!row) { row = { date: day, amount: 0, tokens: 0, events: 0 }; byDay.set(day, row) }
    row.amount += Number(e.cost) || 0
    row.tokens += Number(e.tokens) || 0
    row.events += 1
    totalTokens += Number(e.tokens) || 0
  }
  const round = (n) => Math.round(n * 1e6) / 1e6
  const forDay = (d) => {
    const r = byDay.get(d) || { date: d, amount: 0, tokens: 0, events: 0 }
    return { date: d, amount: round(r.amount), tokens: Math.round(r.tokens), events: r.events }
  }
  const today = forDay(todayKey)
  const days7 = []
  for (let i = 0; i < 7; i++) days7.push(forDay(dayOffset(todayKey, -i)))
  const total7 = round(days7.reduce((s, d) => s + d.amount, 0))
  const tokens7 = days7.reduce((s, d) => s + d.tokens, 0)
  // 按模型拆分今日
  const models = new Map()
  for (const e of ledger.events) {
    if ((e.day || beijingDay(e.ts)) !== todayKey) continue
    const m = String(e.model || 'unknown')
    const row = models.get(m) || { model: m, amount: 0, tokens: 0 }
    row.amount += Number(e.cost) || 0
    row.tokens += Number(e.tokens) || 0
    models.set(m, row)
  }
  return {
    date: todayKey,
    today,
    days7,
    total7,
    tokens7,
    totalTokens,
    modelsToday: Array.from(models.values()).map((r) => ({ model: r.model, amount: round(r.amount), tokens: r.tokens })).sort((a, b) => b.amount - a.amount),
    lastTurn: ledger.lastTurn,
  }
}

async function fetchApiKeyBalance(cred) {
  const url = 'https://api.deepseek.com/user/balance'
  let lastErr = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { Authorization: 'Bearer ' + cred.value, Accept: 'application/json' },
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) {
        lastErr = new Error('HTTP ' + res.status)
        if (res.status < 500) break
      } else {
        const data = await res.json()
        const infos = Array.isArray(data && data.balance_infos) ? data.balance_infos : []
        const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null }
        const pick = infos.find((x) => x && x.currency === 'CNY' && num(x.total_balance) !== null)
          || infos.find((x) => x && num(x.total_balance) !== null)
          || infos[0]
        if (!pick || num(pick.total_balance) === null) {
          return { ok: false, code: 'SHAPE', error: '余额接口返回结构异常' }
        }
        return {
          ok: true,
          totalBalance: Number(pick.total_balance),
          bonusBalance: num(pick.granted_balance),
          rechargeBalance: num(pick.topped_up_balance),
          currency: String(pick.currency || 'CNY'),
          source: 'apikey',
          updatedAt: new Date().toISOString(),
        }
      }
    } catch (err) {
      lastErr = err
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 500))
  }
  return { ok: false, code: 'HTTP', error: '余额接口请求失败: ' + String((lastErr && lastErr.message) || lastErr).slice(0, 160) }
}

async function fetchAccountBalance(ctx) {
  let account = null
  try {
    account = typeof ctx.get === 'function' ? ctx.get('deepseekAccount') : null
  } catch {
    account = null
  }
  if (!account || typeof account.getBalance !== 'function') return { ok: false, error: '当前 DSH 没有账号服务' }
  let result
  try {
    result = await account.getBalance({
      version: String(process.env.DSH_CLIENT_VERSION || process.env.DSH_VERSION || '') || 'unknown',
      locale: String(process.env.DSH_LOCALE || '') || 'zh_CN',
      timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
    })
  } catch (err) {
    return { ok: false, error: '账号余额接口调用失败: ' + String((err && err.message) || err).slice(0, 120) }
  }
  if (!result || result.status !== 'ready') return { ok: false, error: '未登录 DeepSeek 账号或账号余额未就绪' }
  const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null }
  const norm = Array.isArray(result.value) ? result.value : []
  const bonus = Array.isArray(result.bonusWallets) ? result.bonusWallets : []
  const wallets = norm.concat(bonus).filter((w) => w && num(w.balance) !== null)
  if (!wallets.length) return { ok: false, error: '账号没有余额钱包' }
  const curOf = (w) => String((w && w.currency) || 'CNY').toUpperCase()
  const pick = wallets.find((w) => Number(w.balance) > 0 && curOf(w) === 'CNY')
    || wallets.find((w) => Number(w.balance) > 0)
    || wallets.find((w) => curOf(w) === 'CNY') || wallets[0]
  const currency = curOf(pick)
  const sum = (list) => list.filter((w) => w && curOf(w) === currency && num(w.balance) !== null).reduce((s, w) => s + Number(w.balance), 0)
  const rechargeBalance = sum(norm)
  const bonusBalance = sum(bonus)
  return {
    ok: true,
    totalBalance: Number((rechargeBalance + bonusBalance).toFixed(6)),
    bonusBalance: Number(bonusBalance.toFixed(6)),
    rechargeBalance: Number(rechargeBalance.toFixed(6)),
    currency,
    source: 'account',
    updatedAt: new Date().toISOString(),
  }
}

function setupHost(root) {
  root.inject(['webServer', 'credentials', 'connection'], (ctx) => {
    const disposers = []

    loadLedger()

    // —— 会话事件 → 用量账本 ——
    const turnAggs = new Map()
    function finalizeTurn(sessionId) {
      const agg = turnAggs.get(sessionId)
      if (agg && agg.cost > 0) {
        const event = {
          ts: agg.lastTs,
          day: beijingDay(agg.lastTs),
          model: agg.model || 'unknown',
          cost: Math.round(agg.cost * 1e6) / 1e6,
          tokens: agg.tokens,
          input: agg.input,
          cache: agg.cache,
          output: agg.output,
          turn: agg.turn,
        }
        ledger.events.push(event)
        if (ledger.events.length > 4000) ledger.events.splice(0, ledger.events.length - 4000)
        ledger.lastTurnSeq = (Number(ledger.lastTurnSeq) || 0) + 1
        ledger.lastTurn = { seq: ledger.lastTurnSeq, turn: agg.turn, amount: event.cost, tokens: agg.tokens, model: event.model, ts: agg.lastTs }
        saveLedger()
      }
      turnAggs.delete(sessionId)
    }
    function handleSessionEvent(sessionId, event) {
      try {
        const type = event && event.type
        const d = event && event.data
        if (!d || typeof d !== 'object') return
        if (type === 'turn/end') { finalizeTurn(sessionId); return }
        if (type !== 'assistant/message') return
        const turn = Number(d.turn)
        const usage = d.usage
        if (!usage || typeof usage !== 'object' || !isFinite(turn)) return
        let agg = turnAggs.get(sessionId)
        if (!agg || agg.turn !== turn) {
          if (agg) finalizeTurn(sessionId)
          agg = { turn, cost: 0, tokens: 0, input: 0, cache: 0, output: 0, model: '', lastTs: Date.now() }
          turnAggs.set(sessionId, agg)
        }
        const input = Number(usage.inputTokens) || 0
        const cache = Number(usage.cacheReadTokens) || 0
        const output = Number(usage.outputTokens) || 0 // DSH 的 outputTokens 已包含 reasoningTokens
        agg.input += input
        agg.cache += cache
        agg.output += output
        agg.tokens += input + cache + output
        const model = d.message && d.message.source ? String(d.message.source.model || '') : ''
        if (model) agg.model = model
        const p = priceFor(model)
        const off = isPeakTime(Math.floor(Date.now() / 1000)) ? 1 : 0
        const cost = (cache / 1e6) * p.hit[off] + (input / 1e6) * p.miss[off] + (output / 1e6) * p.out[off]
        agg.cost += cost
        agg.lastTs = Date.now()
      } catch {
        // 单条事件解析失败不能影响会话
      }
    }
    try {
      disposers.push(ctx.on('session/event', (session, event) => {
        const sid = (session && (session.id || session.sessionId)) || 'default'
        handleSessionEvent(String(sid), event)
      }))
    } catch {
      // 没有 session/event 事件时，用量退化为 0（余额仍可用）
    }

    // —— 余额缓存 ——
    const BALANCE_FORCE_MIN_MS = 3000 // 强制刷新最小间隔：防止 ?refresh=1 被循环调用刷上游接口
    let balanceCache = null
    let balanceAt = 0
    let balanceInFlight = null
    let lastForceAt = 0
    async function getBalance(force) {
      const now = Date.now()
      if (force) {
        if (balanceInFlight) return balanceInFlight
        if (lastForceAt && now - lastForceAt < BALANCE_FORCE_MIN_MS) force = false // 太频繁 → 降级为普通缓存读取
        else lastForceAt = now
      }
      const ttl = balanceCache && balanceCache.ok ? 60000 : 15000
      if (!force && balanceCache && now - balanceAt < ttl) return balanceCache
      if (balanceInFlight) return balanceInFlight
      balanceInFlight = (async () => {
        let cred = null
        let keyErr = null
        try {
          cred = await ctx.credentials.resolve('DEEPSEEK_API_KEY')
        } catch (err) {
          keyErr = err
        }
        let result = null
        let keyFail = null
        if (cred && cred.value) {
          const keyRes = await fetchApiKeyBalance(cred)
          if (keyRes.ok) result = keyRes
          else keyFail = keyRes
        } else {
          keyErr = keyErr || new Error('未配置 DEEPSEEK_API_KEY')
        }
        if (!result) {
          const acc = await fetchAccountBalance(ctx)
          if (acc.ok) {
            result = acc
          } else {
            result = {
              ok: false,
              code: keyFail ? 'BOTH_FAILED' : 'NO_KEY',
              error: (keyErr ? 'API key 路：' + String((keyErr && keyErr.message) || keyErr).slice(0, 120) : (keyFail ? 'API key 路：' + String(keyFail.error || '').slice(0, 120) : '未配置 DEEPSEEK_API_KEY'))
                + '；账号登录路：' + String(acc.error || '拿不到余额').slice(0, 120),
            }
          }
        }
        balanceCache = result
        balanceAt = Date.now()
        balanceInFlight = null
        return result
      })()
      try {
        return await balanceInFlight
      } finally {
        balanceInFlight = null
      }
    }

    // —— 请求校验（只读接口也做回环/同源校验；宿主栅栏可用时一并委托）——
    function isLoopbackHost(hostname) {
      const h = String(hostname || '').toLowerCase().replace(/^\[/, '').replace(/\]$/, '')
      if (!h) return false
      if (h === 'localhost' || h.endsWith('.localhost') || h === '::1') return true
      const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h)
      if (!m) return false
      return Number(m[1]) === 127 && [m[2], m[3], m[4]].every((x) => Number(x) <= 255)
    }
    function denied(req, res) {
      try {
        const headers = (req && req.headers) || {}
        const host = String(headers.host || '')
        let hostUrl = null
        try { hostUrl = new URL('http://' + host) } catch { res.statusCode = 403; res.end(); return true }
        // Host 必须回环：即使宿主提供 connection.requestRejection，也不跳过这一步（防 DNS rebinding）
        if (!isLoopbackHost(hostUrl.hostname)) { res.statusCode = 403; res.end(); return true }
        // 只放行同源请求或直接导航；same-site（本机其它端口的页面）与 cross-site 一律拒绝
        const site = String(headers['sec-fetch-site'] || '').toLowerCase()
        if (site && site !== 'same-origin' && site !== 'none') { res.statusCode = 403; res.end(); return true }
        // Origin 只要出现就必须与本服务严格同源；Origin: null（沙箱 iframe / file://）一律拒绝
        const origin = headers.origin
        if (typeof origin === 'string' && origin) {
          let o = null
          try { o = new URL(origin) } catch { res.statusCode = 403; res.end(); return true }
          const scheme = req.socket && req.socket.encrypted ? 'https:' : 'http:'
          if ((o.protocol !== 'http:' && o.protocol !== 'https:') || o.protocol !== scheme || o.host.toLowerCase() !== hostUrl.host.toLowerCase()) {
            res.statusCode = 403; res.end(); return true
          }
        }
        // 宿主信任栅栏可用时作为附加校验一并委托；即使它放行，上面的回环/同源检查也已经生效
        const conn = (() => { try { return ctx.get('connection') || ctx.connection } catch { return null } })()
        const fence = conn && typeof conn.requestRejection === 'function' ? conn : null
        if (fence) {
          let code
          try { code = fence.requestRejection(req) } catch { code = 403 }
          if (code !== undefined && code !== null && code !== false) {
            res.statusCode = typeof code === 'number' ? code : 403
            res.end()
            return true
          }
        }
      } catch {
        try { res.statusCode = 403; res.end() } catch {}
        return true
      }
      return false
    }
    const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }

    disposers.push(ctx.webServer.register({
      kind: 'exact',
      path: '/dsh-edith/state.json',
      handler: async (req, res) => {
        // 只读接口：只接受 GET / HEAD
        const method = String((req && req.method) || 'GET').toUpperCase()
        if (method !== 'GET' && method !== 'HEAD') {
          res.writeHead(405, { ...JSON_HEADERS, Allow: 'GET, HEAD' })
          res.end()
          return
        }
        if (denied(req, res)) return
        try {
          const refresh = new URL(req.url || '/', 'http://localhost').searchParams.get('refresh') === '1'
          const [balance, usage] = await Promise.all([
            getBalance(refresh),
            Promise.resolve(summarizeUsage()),
          ])
          const nowSec = Math.floor(Date.now() / 1000)
          const nextAt = nextPeakChangeAt(nowSec)
          const payload = {
            ok: true,
            ts: Date.now(),
            version: '1.8.0',
            balance,
            usage,
            peak: {
              isPeak: isPeakTime(nowSec),
              nextChangeAt: nextAt,
              currency: 'CNY',
              hours: PEAK_HOURS,
            },
          }
          res.writeHead(200, JSON_HEADERS)
          res.end(JSON.stringify(payload))
        } catch (err) {
          try {
            res.writeHead(200, JSON_HEADERS)
            res.end(JSON.stringify({ ok: false, error: String((err && err.message) || err).slice(0, 200) }))
          } catch {}
        }
      },
    }))

    ctx.effect(() => () => {
      for (const d of disposers) {
        try { if (typeof d === 'function') d() } catch {}
      }
    })
  })
}

export default {
  name: 'dsh-theme-edith',
  apply(root) {
    // ① 注入行必须最早注册（桌面端启动时一次性收集注入表）
    try {
      root.on('webserver/index-inject', (table) => {
        try {
          if (!Array.isArray(table)) return
          table.push({ kind: 'script', placement: 'head', text: buildText() })
        } catch {
          // 静默：主题绝不能影响启动
        }
      })
    } catch {}
    // ② 宿主数据服务（余额 / 用量 / 峰谷）
    try {
      setupHost(root)
    } catch {
      // 数据服务初始化失败时主题样式与挂件仍会工作（挂件显示离线）
    }
  },
}
