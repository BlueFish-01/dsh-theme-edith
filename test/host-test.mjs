// Host-side end-to-end test for dsh-theme-edith (no DSH needed)
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert'

const tmpBase = path.join(process.cwd(), '.test-home')
fs.rmSync(tmpBase, { recursive: true, force: true })
fs.mkdirSync(tmpBase, { recursive: true })
const tmpHome = tmpBase
process.env.DSH_HOME = tmpHome

// stub outbound fetch (DeepSeek balance API)
globalThis.fetch = async (url, opts) => {
  if (String(url).includes('api.deepseek.com/user/balance')) {
    assert.ok(String(opts.headers.Authorization).startsWith('Bearer '))
    return { ok: true, status: 200, json: async () => ({ is_available: true, balance_infos: [{ currency: 'CNY', total_balance: '12.34', granted_balance: '2.00', topped_up_balance: '10.34' }] }) }
  }
  throw new Error('unexpected fetch ' + url)
}

const mod = await import('../lib/index.js')
const plugin = mod.default

let injectTable = null
let sessionCb = null
const routes = []
let accountSvc = null
let credMode = 'key'
let fenceCode = false
const ctx = {
  on(name, cb) {
    if (name === 'session/event') sessionCb = cb
    return () => {}
  },
  get(name) {
    if (name === 'deepseekAccount') return accountSvc
    if (name === 'connection') return { requestRejection: () => fenceCode }
    return null
  },
  credentials: {
    async resolve(key) {
      if (credMode === 'throw') throw new Error('creds not ready')
      if (credMode === 'account' ) return null
      return key === 'DEEPSEEK_API_KEY' ? { value: 'sk-test-123' } : null
    },
  },
  webServer: { register(r) { routes.push(r); return () => {} } },
  effect(fn) { fn() },
}
const root = {
  on(name, cb) { if (name === 'webserver/index-inject') injectTable = []; cb(injectTable); return () => {} },
  inject(deps, cb) { cb(ctx) },
}
plugin.apply(root)

// 1. injection row
assert.ok(Array.isArray(injectTable) && injectTable.length === 1, 'one inject row')
const row = injectTable[0]
assert.equal(row.kind, 'script')
assert.equal(row.placement, 'head')
assert.ok(row.text.includes('dsh-theme-edith'), 'owner id in text')
assert.ok(row.text.includes('data:font/ttf;base64,'), 'embedded font')
assert.ok(row.text.includes('__EDITH_SPRITES__'), 'sprites')
assert.ok(row.text.includes('__EDITH_FONT__') === false, 'font placeholder replaced')
assert.ok(!row.text.includes('</script>'), 'no raw closing script tag inside inline script')
console.log('inject row OK, chars =', row.text.length)

// 2. route registered
assert.equal(routes.length, 1)
assert.equal(routes[0].path, '/dsh-edith/state.json')

function callRoute(headers, url = '/dsh-edith/state.json') {
  return new Promise((resolve) => {
    const res = {
      statusCode: 200,
      writeHead(code, h) { this.statusCode = code; this.headers = h },
      end(body) { resolve({ code: this.statusCode, body }) },
    }
    routes[0].handler({ url, method: 'GET', headers }, res)
  })
}

// 3. session events -> usage accounting
const ev = (type, data) => sessionCb({ id: 'sess-1' }, { type, data })
const usage = { inputTokens: 1000, cacheReadTokens: 500, outputTokens: 200 }
ev('assistant/message', { turn: 1, usage, message: { source: { model: 'deepseek-flash' } } })
ev('assistant/message', { turn: 1, usage, message: { source: { model: 'deepseek-flash' } } })
ev('turn/end', { turn: 1, reason: 'completed' })

const r1 = await callRoute({ host: '127.0.0.1:2534', 'sec-fetch-site': 'same-origin' }, '/dsh-edith/state.json?refresh=1')
assert.equal(r1.code, 200)
const j1 = JSON.parse(r1.body)
assert.equal(j1.ok, true)
assert.equal(j1.balance.ok, true)
assert.equal(j1.balance.totalBalance, 12.34)
assert.equal(j1.balance.bonusBalance, 2)
assert.equal(j1.balance.rechargeBalance, 10.34)
assert.equal(j1.balance.source, 'apikey')
assert.equal(j1.usage.lastTurn.tokens, 3400)
const baseAmt = 0.00362, expAmt = j1.peak.isPeak ? baseAmt * 2 : baseAmt;
assert.ok(Math.abs(j1.usage.lastTurn.amount - expAmt) < 1e-9, 'expected ' + expAmt + (j1.peak.isPeak ? ' (peak)' : ' (valley)') + ' got ' + j1.usage.lastTurn.amount)
assert.equal(j1.usage.today.events, 1)
assert.equal(j1.usage.today.tokens, 3400)
assert.equal(j1.usage.days7.length, 7)
assert.equal(typeof j1.peak.isPeak, 'boolean')
assert.ok(typeof j1.peak.nextChangeAt === 'number')
const ledgerPath = path.join(tmpHome, '.edith-usage.json')
assert.ok(fs.existsSync(ledgerPath), 'ledger persisted')
console.log('usage OK:', JSON.stringify({ lastTurn: j1.usage.lastTurn, today: j1.usage.today, peak: j1.peak.isPeak }))

// 4. security: cross-site & bad origin are rejected
const r2 = await callRoute({ host: '127.0.0.1:2534', 'sec-fetch-site': 'cross-site' })
assert.equal(r2.code, 403)
const r3 = await callRoute({ host: '127.0.0.1:2534', origin: 'http://evil.example' })
assert.equal(r3.code, 403)
fenceCode = 403
const r4 = await callRoute({ host: 'evil.example:2534' })
assert.equal(r4.code, 403)
fenceCode = false
console.log('fence OK (cross-site / origin / non-loopback rejected)')

// 5. no API key -> deepseekAccount fallback
credMode = 'account'
accountSvc = {
  getState: () => ({ userId: 'u1' }),
  async getBalance() {
    return { status: 'ready', value: [{ currency: 'CNY', balance: '3.00' }], bonusWallets: [{ currency: 'CNY', balance: '1.00' }] }
  },
}
const r5 = await callRoute({ host: '127.0.0.1:2534', 'sec-fetch-site': 'same-origin' }, '/dsh-edith/state.json?refresh=1')
const j5 = JSON.parse(r5.body)
assert.equal(j5.balance.ok, true)
assert.equal(j5.balance.source, 'account')
assert.equal(j5.balance.totalBalance, 4)
assert.equal(j5.balance.rechargeBalance, 3)
assert.equal(j5.balance.bonusBalance, 1)
console.log('account fallback OK:', JSON.stringify(j5.balance))

// 6. credentials error + no account -> graceful error message
credMode = 'throw'
accountSvc = null
const r6 = await callRoute({ host: '127.0.0.1:2534', 'sec-fetch-site': 'same-origin' }, '/dsh-edith/state.json?refresh=1')
const j6 = JSON.parse(r6.body)
assert.equal(j6.ok, true)
assert.equal(j6.balance.ok, false)
assert.ok(String(j6.balance.error).length > 0)
console.log('error path OK:', j6.balance.error.slice(0, 60))

fs.rmSync(tmpHome, { recursive: true, force: true })
console.log('ALL HOST TESTS PASSED')
