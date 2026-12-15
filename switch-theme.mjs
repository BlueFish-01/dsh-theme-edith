#!/usr/bin/env node
// dsh-theme-edith · 主题切换小工具
// ---------------------------------------------------------------------------
// 只改 desktop profile 的 dsh.profile.bundles 里主题那一行，改前自动备份。
// 用法（在插件目录里）：
//   node switch-theme.mjs            # = status
//   node switch-theme.mjs status     # 看现在启的是哪套
//   node switch-theme.mjs edith      # 换成 EDITH 像素 CRT 主题
//   node switch-theme.mjs luna       # 换成 XP 主题
//   node switch-theme.mjs whalefall  # 换成鲸落主题
//   node switch-theme.mjs cassette / soviet
//   node switch-theme.mjs off        # 关掉所有主题（纯 DSH）
// ★ 首次安装新插件需要重启一次客户端（新 bundle 需要挂载）；之后改样式 Ctrl+R 即生效。

import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const KNOWN = {
  edith: 'dsh-theme-edith',
  luna: 'dsh-theme-luna',
  whalefall: 'dsh-theme-whalefall',
  cassette: 'dsh-theme-cassette',
  soviet: 'dsh-theme-soviet',
}

const profileDir = path.join(os.homedir(), '.dsh', 'profiles', 'desktop')
const pkgPath = path.join(profileDir, 'package.json')
const wanted = (process.argv[2] || 'status').toLowerCase()

if (!fs.existsSync(pkgPath)) {
  console.error('找不到 profile 配置：' + pkgPath)
  process.exit(1)
}
const raw = fs.readFileSync(pkgPath, 'utf8')
const pkg = JSON.parse(raw)
const bundles = pkg?.dsh?.profile?.bundles
if (!Array.isArray(bundles)) {
  console.error('这个 profile 里没有 dsh.profile.bundles，先别动它。')
  process.exit(1)
}
const themes = Object.values(KNOWN)
const active = bundles.filter((b) => themes.includes(b))

if (wanted === 'status' || wanted === '') {
  console.log('profile: ' + profileDir)
  console.log('当前主题: ' + (active.length ? active.join(', ') : '（没有主题，纯 DSH）'))
  const installed = Object.keys(pkg.dependencies || {}).filter((d) => d.startsWith('dsh-theme-'))
  console.log('已安装的主题插件: ' + (installed.length ? installed.join(', ') : '（无）'))
  process.exit(0)
}

let next
if (wanted === 'off' || wanted === 'none') {
  next = bundles.filter((b) => !themes.includes(b))
} else {
  const name = KNOWN[wanted]
  if (!name) {
    console.error('不认识的主题: ' + wanted + '（可选：' + Object.keys(KNOWN).join(' / ') + ' / off）')
    process.exit(1)
  }
  if (!pkg.dependencies || !pkg.dependencies[name]) {
    console.error(name + ' 还没装进这个 profile（dependencies 里没有）。')
    process.exit(1)
  }
  next = []
  let placed = false
  for (const b of bundles) {
    if (themes.includes(b)) {
      if (!placed) { next.push(name); placed = true }
    } else {
      next.push(b)
    }
  }
  if (!placed) next.push(name)
}

pkg.dsh.profile.bundles = next
const b = path.join(profileDir, '.edith-theme-backup-' + Date.now() + '.json')
try { fs.writeFileSync(b, raw, 'utf8'); console.log('已备份: ' + b) } catch (e) {}
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8')
console.log('已切换主题 → ' + (wanted === 'off' || wanted === 'none' ? '（无）' : wanted))
console.log('重启 DSH 客户端后生效。')
