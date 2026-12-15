# dsh-theme-edith · EDITH 像素 CRT 主题

给 DSH 用的本地主题插件：纯暗紫底上的亮粉色 ASCII 量子云背景 + 逐格还原的像素 EDITH 小人，内置三套「电视频道」（00s 霓虹赛博 / 50s 黑白电视 / 70s 复古情景喜剧）。
英文用像素字体 **Pixelify Sans**（内嵌，OFL），中文回退到点阵宋体 **NSimSun / SimSun**。
右下角的小人就是你的余额/用量挂件 —— 它自己取数，**不依赖 dsh-whale-widget**。
仓库：<https://github.com/BlueFish-01/dsh-theme-edith>（MIT License）

![新对话首页](_preview/01-hero-quantum.png)

## 一眼看懂它长什么样

| 部位 | 处理 |
|---|---|
| 背景（真·ASCII 量子云） | **纯色暗紫底 `#2a0a3c`（不画任何色带/云图）**，所有明暗图像都由字符本身生成：默认 16×18 网格（可在调节页改），每个格子按云场值选不同“墨量”的字符（`.` `:` `/` `+` `*` `0` `#` `%` `@`），并切换字符颜色（粉紫→亮粉→粉白→近白，极亮处偶发青白闪点）；逐格 hash + 时间相位让云浪推过时字符真的逐格切换；约 11fps，`prefers-reduced-motion` 自动静止。**v1.4**：字符色板再提亮一档（暗部 `rgba(242,168,246,.88)` → 纯白近 `#fff`）、亮度公式基数 0.53 / 亮度增益 0.70、默认亮度 145%，背景暗角与 CRT 扫描线/内阴影同步减淡 |
| 新对话首页 | 中心区背景透明（仅最底部 10% 轻暗角）；**修复真实 DSH 把首页背景压暗 56% 的根因**：对话根容器 `.*_root` 自带 `background: var(--dsw-alias-bg-base)`（我们把它设为 `rgba(14,5,34,.56)`），以前整块盖在量子云上；现在首页状态（`:has([class*="_composerHero"])` / `data-content-phase="hero"`）下把 `_root` / `_embeddedBody` 背景强制透明，直接露出亮粉字符云；logo 旁的中文标题改为像素字 **DEEPSEEK**（白字 + 深蓝像素描边 + 青/粉辉光，与开屏 "VISION SENT ME" 同风格），保留鲸鱼 logo 与「预览版」徽标（改成像素青底深蓝字）；工作区/模式选择器改成深紫胶囊保证可读 |
| 会话界面 | 开始会话后中心区回到暗紫色调并压暗底云（α≈0.8），输入卡片深紫玻璃、气泡/代码块深底，正文纯白、次级文字提亮（secondary `#ece3ff`、tertiary `#d4c5f4`、caption `#bfb0e4`），与背景对比明显拉大 |
| CRT 滤镜 | 全屏扫描线 + 四角暗角 + 轻微亮度呼吸（9 秒一次，reduced-motion 下关闭） |
| 配色 | 深紫底 + 玫粉 `#e37aa0` + 青蓝 `#45c8e8` + 奶黄 `#fee2c2` + 深蓝描边 `#15186c`，取自参考图采样 |
| 字体 | 英文/数字 Pixelify Sans（base64 内嵌），中文 NSimSun / SimSun 点阵宋体；全站直角 0–2px 圆角、硬边像素阴影 |
| 侧栏 / 会话 / 输入卡片 | 半透明深紫玻璃；输入框青色像素描边 + 霓虹外发光 + 像素硬阴影；代码块深黑紫底 + 青边 |
| 标题栏 | 深紫渐变；系统三个窗口键底色/字色通过 preload 探针 span 覆写为深紫底 + 亮青字 |
| 开屏（v1.3，照参考图 1 复刻） | 亮粉 ASCII 屏（开屏专用更亮色板 + 青蓝反光斑块，底色 `#3a0b3c`）+ 两行像素大字 **HELLO. VISION SENT ME.** / **I'M EDITH!**（第二行 0.4s 后弹出；无中文）→ EDITH 撑**新版降落伞（38×45，照 P2 参考重画）**从标题下方降到地面 → 落地激起大团像素云雾渐隐 → EDITH **大号站姿**（约 44% 屏高）在下方居中**三帧招手**（A→B→C→B 循环：A 原版右臂 / B 举起偏内 / C 举高向外；逐格手绘，每帧袖口都与肩部相接）→ 底部闪烁 `[ CLICK OR PRESS ANY KEY TO ENTER ]`，点击/按任意键淡出进入 DSH。降落时长可调（默认 2.2s），可在调节页关闭；reduced-motion 下直接显示落地 EDITH + 提示 |
| 鼠标指针粒子（v1.2） | 独立全屏 canvas 层（z-index 1300，位于 CRT 扫描线之下）：鼠标移动拖出粉/青/白/奶黄/玫红像素方块尾迹（外层微光 + 内层实心块、重力 + 淡出），点击/按下炸开一圈像素粒子；**默认开启**，可在调节页关闭或调密度 |
| 电视频道（v1.5，《旺达幻视》/《幻视追寻》风味） | 同一插件内三套配色预设，**默认 00s 霓虹赛博（= 原来的暗紫亮粉，保持不动）**；另加 **50s 黑白电视**（暖纸白亮底 + 炭黑字符云、黑白 UI、灰阶小人）与 **70s 复古情景喜剧**（奶油/芥末暖亮底 + 咖啡棕字符云、橙棕 UI、高饱和偏暖小人）；切换会同时换背景字符色板、全站 UI 配色、开屏、粒子颜色与小人 CSS 滤镜（`grayscale` / `saturate+sepia` / `none`），并有一次 0.28s 换台白闪；调参页有 CHANNEL 按钮，快捷键 **Ctrl+Alt+C** 循环换台，选择写入 `localStorage['dsh-edith-settings'].channel` |

### EDITH 小人与交互

![三套像素精灵](_preview/sprites.png)

三套精灵都由参考图逐格采样转录（`theme/edith-sprites.js`）：

- **stand（图 1）**：站姿挥手，25×37 像素；逐格对照参考图（见 `_preview/stand-vs-reference.png`）。v7 修正：头部/眼镜对齐、右手 2×2 白手 + 完整描边、微像素瞳孔与嘴、**腰部保留一格像素的收腰**（右腰 row 23 内收 1 格）。
  - 待机动画：1–2px 呼吸浮动、随机眨眼（镜片中间压一条深蓝横线）、每隔几秒小跳一下。
- **point（图 2）**：照 p2 参考重画的指向手势（29×37）——右臂水平伸出，食指伸出（上排 4 格白指）+ 2×2 手掌 + 顶部/右侧/掌底完整描边，宽 29 格；头部/身体与 stand 一致（含收腰）。打开信息面板时显示，并**水平翻转**指向左侧的面板。
- **parachute（图 3，照 P2 高清参考重画）**：38×45，宽圆顶奶黄伞面 + 深红闭合描边 + 底部中间拱形开口与两侧垂角（带粉色装饰点）+ 两根吊绳；伞下 EDITH 为粉色头发（青帽带/粉系高光与暗部）、浅青大镜片 + 深蓝竖瞳（0.58×0.78 格，`#15186c`，与 stand/point 同色）、白脸张嘴（深蓝嘴）、右手举起抓绳、左手外伸、青色连体服 + 白领、双腿弯曲 + 白鞋。**小人配色与 stand/point 统一**：描边 `#15186c`、头发 `#dd769d`（高光 `#ea93b7` / 暗部 `#b95b83`）、镜片 `#aef4f3`、衣服 `#35b4d4`、白 `#f5f6f1`；仅伞面保持奶黄 `#fee4b4` + 深红 `#5d0d48`。运行时按 sprite 数据叠加微像素镜框底线与镜片圆角。按住小人时切换，带左右摇摆 + 浮沉。

| 操作 | 效果 |
|---|---|
| 单击小人 / 点 HUD | 打开 / 收起详细面板（EDITH 切到指向姿势，脚下同步冒烟尘） |
| 按住小人 | 立刻撑开降落伞（图 3），可以拖到屏幕任意位置；拖动时面板自动隐藏让路 |
| 松开鼠标 | 恢复站姿（或指向面板），脚下炸开**像素烟尘粒子**（约 0.6 秒）+ "TOUCHDOWN." 气泡 |
| 位置 | 拖动后写入 `localStorage['dsh-edith-pos']`，下次进来还在原位；窗口缩放自动夹回可视区 |
| 键盘 | 聚焦小人 / HUD 后 Enter / 空格 = 切换面板 |
| 台词气泡 | 每 26 秒轮播一句中英台词（不打扰面板打开 / 拖动中）；参考图 1 的 "HELLO. VISION SENT ME. I'M EDITH!" 作为开场 |
| 常驻 HUD | 小人脚下一条像素状态栏：`¥余额 · 今日 ¥已用`；离线时显示 `EDITH // OFFLINE` |

### 信息面板（图 2 的 EMF 面板风味）

![面板](_preview/02-panel.png)

- **BALANCE 余额**：大号像素数字 `¥23.46`（API KEY / DSH ACCOUNT 来源标注）
- **赠金 / 充值**：来自余额接口的 `granted_balance` / `topped_up_balance`（账号路对应 bonusWallets / normal wallets）
- **近 7 日柱状图**：7 天每日用量，今天用粉色柱
- **TODAY 今日已用 / 7 DAYS 近七日 / TOKENS 今日 / TURNS 今日轮数 / LAST TURN 上一轮消耗**
- **时段**：`PEAK 高峰 ×2` / `VALLEY 空闲` + 下一次峰谷切换时间（北京时间，含周末与 2026 法定节假日规则）
- **刷新按钮**（`SCAN · 刷新`）：带 `?refresh=1` 强制重取余额（宿主侧 3 秒内只放行一次真正的上游请求，连续点击复用缓存）；旁边 **TUNE · 调节** 打开参数调节页
- **15 秒自动关闭**：面板打开后 15 秒自动收起；按住 EDITH 拖动期间暂停计时，松手后重新计 15 秒；点刷新按钮重置 15 秒
- 余额失败时显示宿主返回的原因（例如未配置 DEEPSEEK_API_KEY / 账号未登录）

### 电视频道（v1.5）

同一插件内的三个配色预设（不是三个插件）；切换实时生效，默认 **00s 霓虹赛博** 就是之前那套暗色：

| 频道 | 底色 / 字符 | UI | 小人滤镜 |
|---|---|---|---|
| `00s · 霓虹赛博`（默认） | `#2a0a3c` 暗紫 + 亮粉 ASCII 云（青蓝反光斑块） | 深紫玻璃 + 青粉霓虹（原样） | 无（原色） |
| `50s · 黑白电视` | 暖纸白 `#f1eee6` + 炭黑字符云（明暗反转） | 黑白纸感 UI、炭黑描边、米灰侧栏 | `grayscale(1) contrast(1.06) brightness(1.02)` + 深色硬投影 |
| `70s · 复古情景喜剧` | 奶油底 `#f2dfb8` + 复古壁纸字符（圆点/小花 `o O 0 * + . :`，保留云团运动），混入旺达红 `#d23a26` / 幻视黄 `#e0a72e` / 幻视绿 `#6f8f3f` 撞色 | **咖啡棕侧栏 + 顶条**（#4a2c18 / #3f2715），奶油文字 + 实心深旺达红选中行（金左条）；主区奶油 UI + 红/黄/绿强调 + 8–12px 圆角卡片/面板/调参页 + 顶部三色细条；**本频道专属皮革服 EDITH**（B→`#a5622b` 皮衣 / C→`#7c4420` 帽带袖子 / K→`#4a2a12` 靴子，立绘像素不变） | `saturate(1.34) sepia(.12) hue-rotate(-6deg) brightness(1.02)` |

- **70s 专属质感（v1.8，旺达红 / 幻视黄 / 幻视绿 + 咖啡棕侧栏顶条）**：
  - 背景：云场运动不变，字符换壁纸花纹（`o O 0 * + . :`，逐帧轻微闪动），三色占比提高：旺达红约 13%、幻视黄约 11%、牛油果绿约 10%（低亮度区保持咖啡棕底纹）；开屏同步
  - 配色板：奶油底 `#f2dfb8` + 咖啡棕文字 `#3a2414`；旺达红 `#d23a26`（主按钮/实心选中行/today 柱/标题 6px 红偏移/品牌名/边框）；幻视黄 `#e0a72e`（预览徽标/次按钮/hover/顶栏与卡片三色条中段/hum bar 光带/左条）；幻视绿 `#6f8f3f`（三色条尾段）+ 青绿 `#3f8f78`（链接/HUD 余额/成功态）
  - **咖啡棕侧栏 + 顶条**：侧栏 `#4a2c18→#3b2413` 渐变、奶油文字、金色小节标题/图标、半透明奶油新会话按钮；选中会话为实心偏暗旺达红渐变 `#b2301f→#8a1d12` + 奶油字 + 4px 金色左条；顶条 `#4a2c18→#38210f` + 底部 `红|黄|绿` 4px 三色条；「应用/编辑」菜单与系统窗口键探针改奶油色（bg/字色 `rgb(63,39,21)` / `rgb(255,243,217)`）
  - **专属小人皮革服**：`CHANNELS['70s'].spritePal` 重映射 B/C/K 三个色键（衣服主色/帽带与袖子/鞋）→ 皮革棕，只改颜色不改像素；站姿/指向/降落伞三套和开屏都生效；切到 00s/50s 立刻恢复原服装色（`applySettings` 会同步重绘挂件 canvas）
  - UI：输入卡片 8px 圆角 + 粗棕描边 + 顶部 `红|黄|绿` 5px 三色条；挂件面板 10px 圆角 + 旺达红标题条（金底边）+ 芥末黄次按钮；HUD/气泡 6–8px 圆角 + 棕/红描边；调参页 12px 圆角 + 顶部三色 6px 细条 + 红色主按钮/active
  - 标题 `DEEPSEEK`：奶白字 + 深棕厚描边 + 右下 6px 旺达红偏移重影 + 芥末黄外发光
  - 暖色 CRT：11px 暖暗角 + α .05 暖扫描线 + 12s 一轮暖黄 hum bar（reduced-motion 关闭）
  - 指针粒子/烟尘/云雾：旺达红/幻视黄/牛油果绿/青绿/奶油白彩色纸屑（粒子 3–6px、密度 ×1.2、外晕 α .18）
- 切换方式：调节页 **CHANNEL · 电视频道** 三个按钮（只显示 `00s` `50s` `70s`），或快捷键 **Ctrl+Alt+C** 循环换台；带 0.28s 换台白闪（reduced-motion 下不闪）
- 同时跟随切换：背景/开屏 ASCII 色板与底色、CRT 扫描线/暗角强度、鼠标粒子 & 落地烟尘/云雾颜色、面板/调节页/HUD 配色、**最顶部标题栏**（`frame::before` 条 + 「应用/编辑」菜单文字 + 系统窗口键 titleBarOverlay）
- 顶部标题栏修复：亮色频道原先把 `:before` 写进了 `:is()` 里（伪元素无效）导致顶栏仍是深紫；已修正为 `html:is(50s,70s)[data-windows-titlebar] [class*="_frame"]:before`（50s 米灰渐变 / 70s 咖啡棕渐变 + 红黄绿三色底边），并在换台时轻推 `body.style` 让桌面 preload 探针重发 `setTitleBarOverlay` 颜色（系统窗口键探针 bg/字色：50s `rgb(233,229,219)#1b1916`、70s `rgb(63,39,21)#fff3d9`）
- **50s 专属质感**：背景字符换成雪花点（`.` `:` `+` `x` `*` `X`，逐帧随机换字形 + 偶尔掉格微闪），**云场形状与流动完全沿用原来的 `cloudAt`**；CRT 用很淡的扫描线（α=0.045，不挡观看）+ 9 秒一轮缓慢下扫的 hum bar 亮带 + 更重的四角暗角，开屏同步；`reduced-motion` 下关闭 hum bar
- **50s 玻璃 & 信号动态（v1.6）**：
  - `#edith-crt::after`：左上→右下斜向镜面反光（白 α .045/.032）、96×96 微尘颗粒 PNG 纹理（内嵌 data URI，极低 alpha；已按反馈去掉划痕线）、上下边缘弧光高光/暗边 + 左右边缘弧影
  - 偶发信号抖动：每 12–20s 随机一次，`html` 抖动 0.11s（1–2px）+ 一条随机高度的水平撕裂亮线 `#edith-tear`；`reduced-motion` 不调度
  - 换台雪花爆：切入 50s 时 260ms 内雪花密度拉高（`snowBurstUntil`，`u + burst*0.24`），不切 50s 时保留原白闪；50s 切入不白闪
  - 50s 指针粒子改静电颗粒：2–4px 小方块、密度 ×1.7、寿命 0.30–0.42s、外晕 α=0.10（颜色加一颗灰白）
  - 思考/流式输出：每 500ms 检查 `button[class*="_primary"]` 的 aria-label 是否含「停止 / Stop」→ `html.ed-thinking`，50s 的 hum bar 周期 9s→3.2s 且更亮；停止后恢复
- 小人只套 CSS 滤镜，**不重映射像素颜色**，三套精灵和动作完全不变
- 解析安全：亮色频道下把 DSH 全部契约 token（label/bg/border/button/state…）与硬编码组件（侧栏、输入卡片、气泡、代码块、菜单、弹窗、挂件面板、调参页、标题栏/系统窗口键探针 span）都翻成亮色系

![50s 黑白首页](_preview/13-channel-50s-hero.png)
![70s 暖色首页](_preview/14-channel-70s-hero.png)
![50s 黑白会话](_preview/15-channel-50s-session.png)
![70s 暖色会话](_preview/16-channel-70s-session.png)
![频道选择（调参页，50s）](_preview/17-channel-50s-tune.png)

### 参数调节页（v1.5）

![参数调节页](_preview/07-tune-page.png)

入口：EDITH 面板里的 **TUNE · 调节** 按钮，或快捷键 **Ctrl+Alt+E**（再按一次 / ESC / × / 点遮罩关闭；在输入框 / 可编辑区域里以及 AltGr 组合键不会触发，避免和特殊字符输入冲突；焦点在调节页内时快捷键照常可用）。
改动实时生效并自动保存到 `localStorage['dsh-edith-settings']`：

- **CHANNEL 电视频道**：`00s · 霓虹赛博`（默认）/ `50s · 黑白电视` / `70s · 复古情景喜剧`；快捷键 **Ctrl+Alt+C** 循环
- **ASCII QUANTUM CLOUD 量子云背景**：亮度 60–200%、云团大小 0.6–2.4×、流动速度 0–250%、字符尺寸 10–26px
- **CURSOR PARTICLES 鼠标指针粒子**：开关（默认开）、粒子密度 30–200%
- **BOOT SEQUENCE 开屏动画**：开关（默认开）、降落时长 1.0–5.0 秒、**PREVIEW BOOT · 预览开屏** 按钮（立即重播一遍）
- **RESET DEFAULT · 恢复默认** 一键还原（频道 00s、亮度 145%、云团 1.35×、速度 100%、字符 16px、粒子开 100%、开屏开 2.2s）

### 开屏动画（v1.3）

![开屏降落](_preview/08-boot-drop.png)
![开屏云雾](_preview/09-boot-cloud.png)
![开屏招手](_preview/10-boot-wave.png)
![招手三帧](_preview/12-wave-frames.png)
![鼠标指针粒子](_preview/11-pointer-particles.png)

![按住降落伞](_preview/04-parachute.png)
![松开烟尘](_preview/05-dust.png)
![会话界面](_preview/03-session.png)
![会话里打开面板](_preview/06-session-panel.png)

## 数据从哪来

宿主半边 `lib/index.js` 注册了一个只读路由：

```
GET /dsh-edith/state.json[?refresh=1]
```

返回 `{ ok, ts, balance, usage, peak }`：

- **余额**：优先读 DSH 凭据 `DEEPSEEK_API_KEY` → `GET https://api.deepseek.com/user/balance`（8 秒超时、重试 1 次）；
  没有 key 或失败时回退到 DSH 可选的 `deepseekAccount.getBalance()` 账号登录态（与官方「账号与余额」卡片同源）。
  成功缓存 60 秒，失败缓存 15 秒；`?refresh=1` 跳过缓存。
- **用量**：监听 `session/event` 的 `assistant/message` 真实 `usage`（`inputTokens / cacheReadTokens / outputTokens`），
  按 `(session, turn)` 分桶聚合，`turn/end` 结算；按 DeepSeek 定价表算价（Flash：命中 0.02/未命中 1/输出 4 元每百万 token，
  高峰 ×2；Pro 为 Flash 的 3 倍）。结算事件持久化在 `$DSH_HOME/.edith-usage.json`（最多 4000 条）。
  - 口径：`outputTokens` 已包含 `reasoningTokens`，不重复计费；今日/近 7 日按北京时间自然日聚合。
  - **只统计插件启用之后的会话事件**；历史用量不在内。峰谷时段按当前时间计价。
  - 节假日表目前覆盖 2026 年；2027 年起需要按国务院放假安排补 `HOLIDAY_VALLEY`（在 `lib/index.js`）。
- **安全**：路由只读，只接受 `GET / HEAD`（其它方法 405）；Host 必须回环（有 `connection.requestRejection` 时作为附加校验一并委托，不会跳过回环检查，防 DNS rebinding）；
  `Sec-Fetch-Site` 只放行 `same-origin` / `none`（拒绝 `cross-site` 与 `same-site`）；带 `Origin` 时必须与 Host 严格同源（含协议，`Origin: null` 一律拒绝）；
  `?refresh=1` 3 秒内只放行一次真正的上游请求。注入脚本里的 CSS/JS 文本做了 `</script>` / `<!--` 转义；面板里的余额与柱状图用 DOM API + `textContent` 生成。

## 安装 / 启用 / 切换

```powershell
# 装进 desktop profile（会把本地目录 link 进 profile 并启用 bundle）
#   也可以在 GUI：插件 → 添加插件 → 选择本目录
# 首次安装后：在 DSH 里按一下右上角的刷新按钮（dsh-unlag）或 Ctrl+R；若仍未出现，重启一次客户端
```

主题互斥：同一时间只保留一套主题（`__DSH_THEME_OWNER__` 先到先得）。切主题：

```powershell
node switch-theme.mjs status   # 看当前启用哪套
node switch-theme.mjs edith    # 换成 EDITH（会移除 luna 等其它主题的 bundle 行）
node switch-theme.mjs luna     # 换回 XP 主题
node switch-theme.mjs off      # 纯 DSH
# 改完 profile 后刷新页面 / 重启客户端
```

> 注意：`switch-theme.mjs` 直接改 `~/.dsh/profiles/desktop/package.json`，在沙箱里可能被拒（EPERM）。
> 遇到 EPERM 可以在 DSH 插件管理里停用/启用对应主题 bundle，或者退出沙箱后运行。

其它说明：

- 本主题会用 CSS 隐藏原来的右下角小鲸鱼（`html .dshwv-root { display:none !important }`），让 EDITH 独占右下角。
  想同时保留鲸鱼：删掉 `theme/edith.css` 里 `⑧b 让位` 那两条规则刷新页面即可；`dsh-whale-widget` 插件本身不受影响。
- 修改 `theme/` 下任何文件后不用重启：宿主每次 emit 都重新读盘，Ctrl+R（或刷新按钮）立即生效。
- 想让小人换默认落点 / 改动画节奏：`theme/edith-runtime.js` 里搜 `nextBlink` / `nextHop` / `showBubble`。
- 想调背景亮度/配色：`theme/edith-runtime.js` 的 `CHANNELS`（三频道色板 `tone` / 字符 / 粒子 / 滤镜等）+ `createAsciiPainter`（云场与配色公式）；
  位置/尺寸在 `theme/edith.css` 的 `#edith-widget`，频道 CSS 变量在 `html[data-ed-channel="..."]` 块。
- 自测：`node test/host-test.mjs`（或 `npm test`）；页面夹具在 `test/harness/`（本地起 `server.mjs` 后用 Electron 加载，脚本里写明用法）。

## 目录结构

```
dsh-theme-edith/
├─ package.json
├─ cordis.patch.yml         挂载声明
├─ lib/index.js             宿主半边：注入内联 script + /dsh-edith/state.json（余额/用量/峰谷）
├─ theme/edith.css          主题 CSS（token 覆写 / 布局 / 控件 / 挂件 / 面板 / 开屏 / CRT）
├─ theme/edith-runtime.js   页面运行时（ASCII 量子云 / 鼠标粒子 / 开屏降落+云雾+招手 / 调节页 / 挂件与面板）
├─ theme/edith-sprites.js   三套像素精灵（stand/point 逐格转录自 p1/p2；parachute 照 P2 高清参考重画，带微像素元数据）
├─ theme/fonts/             PixelifySans-Medium.ttf + OFL 许可
├─ locale/zh.json, en.json  插件名/简介
├─ icon.svg                 插件图标（像素 EDITH 脸）
├─ switch-theme.mjs         主题切换脚本
├─ test/host-test.mjs       宿主半边端到端自测（node test/host-test.mjs）
├─ test/harness/            本地页面夹具（server.mjs + Electron 截屏/校验脚本）
├─ _preview/                预览截图与精灵对照图
├─ LICENSE                  MIT
└─ README.md
```

## 已验证 / 未验证

已验证（本地测试证据）：

- **宿主半边端到端**（`test/host-test.mjs`）：注入行生成（内联样式 + 字体 data URI + sprites + runtime，约 237K 字符，无裸 `</script>` / `<!--`）、
  会话事件用量记账（2 条 `assistant/message` → 3400 tokens / ¥0.00362）、`turn/end` 落盘 `.edith-usage.json`、
  余额 API key 路、账号登录路回退、失败降级文案、跨站/异源/同站/`Origin: null`/错协议/非 GET 拦截（403/405）、
  无论有无宿主栅栏非回环 Host 都拒绝（403）、`refresh=1` 节流（连续强制刷新不重复打上游）、损坏账本留 `.corrupt` 备份且原子写入 —— 全部通过。
- **夜间加固（2026-12，页面侧待真机复测）**：运行时 频道 id 只认 `CHANNEL_ORDER`（`localStorage` 被写成 `constructor` / `__proto__` 时回退 00s，背景不再空白）；
  刷新按钮单请求在飞 + 只认最后一次响应；`prefers-reduced-motion` 下指针粒子关闭、挂件不跑 rAF/眨眼循环；输入框 / AltGr 不再触发快捷键；调参页 `role="dialog"` + 焦点移入/归还；代码块与图标字体不再被全局像素字体覆盖。
  这批页面侧改动只做了 `node --check` 与注入束 `vm` 编译校验（各段 `.replace` 转义另行用 `vm` 回环核对），**尚未在真实 DSH 里重新截图复测**，刷新后请顺手确认一下。
- **页面运行时 + 样式（v1.4 / sprites v7 首页/会话两套夹具）**：用本地 HTTP 夹具 + 真实 Electron（Chromium）加载**与宿主完全相同的内联注入文本**跑通（夹具首页的 `_root_mock` 带 `rgba(14,5,34,.56)` 背景以模拟真实 DSH）：
  - 开屏：两行标题 `HELLO. VISION SENT ME.` / `I'M EDITH!`（无中文）、新降落伞（38×45）从标题下方下降 → 落地激起像素云雾 → 云雾渐隐 + EDITH 三帧招手 + 提示闪烁；按任意键后开屏层被移除；
  - 首页：亮粉 ASCII 量子云（默认亮度 145% / 云团 1.35×）、`HERO_DIAG.rootBg = rgba(0,0,0,0)`（根容器被透明掉）、中文标题被替换为像素字 `DEEPSEEK`（`::after` computed content 验证）、HUD `¥4.89 · 今日 ¥0.09`；
  - 挂件：stand（含收腰 + 微像素瞳孔/嘴）→ 点击面板切换 point（指向手势，29 格宽，翻转后指向左侧）→ 按住切换新降落伞（38×45，画布 114×135）并拖动 → 松开触发烟尘；
  - 鼠标粒子：合成移动 + 点击后指针 canvas 有 3644 个非透明像素；调节页关闭开关后 canvas `display:none`；
  - 调节页：点击 `TUNE · 调节` / `Ctrl+Alt+E` 打开；亮度调到 180% 保存为 1.8、重置恢复 1.45、粒子开关保存/回收正常、面板打开调节页时自动关闭；
  - 面板自动关闭：打开后 13.5s 仍开、15.7s 已关；
  - 会话夹具：中心区切回暗紫底、无 `_composerHero`、纯白正文；点击弹面板 → 拖拽切降落伞 → 松开烟尘；零运行时错误。
- **电视频道夹具（`test/harness/shot-channels.cjs`）**：`00s → 50s → 70s` 用 Ctrl+Alt+C 循环，核对 `documentElement.dataset.edChannel`、`#edith-bg` computed 背景（`rgb(42,10,60)` / `rgb(241,238,230)` / `rgb(242,223,184)`）、小人 `filter`（`none` 阴影 / `grayscale` / `saturate+sepia`）、侧栏/输入卡片/文字 token 全部翻转；调参页点选频道按钮能写入 `saved.channel` 并停留；三频道首页 + 会话正文 + 调参页截图逐张看过；零控制台错误。
- **70s 皮革服 / 50s 玻璃与信号 / 标题栏探针**：`test/harness/shot-70s-leather.cjs` 采样验证 70s 三姿态衣服为 `#a5622b/#7c4420/#4a2a12`、切回 00s 即时还原 `#35b4d4/#3bb8dd/#2c7188`；`shot-50s-fx.cjs` 验证 `::after` 仅 50s 生效、`ed-glitch`、`ed-thinking`（hum bar 9s→3.2s）、指针粒子与换台雪花爆；`shot-titlebar.cjs` 验证 70s 咖啡棕顶条 + 三色底边与系统窗口键探针色。
- 像素精灵与参考图逐格对照：stand/point 按 p1/p2 逐格核验（含腰部收腰格）；parachute 按 P2 高清参考图提取 + 人工清理，并通过连通性检查（伞体 + 人物两个连通体，无孤立像素）。

未验证 / 已知边界：

- 已在真实 DSH 0.2.2-rc.5 桌面端确认：三频道（00s / 50s / 70s）、顶部标题栏配色、70s 咖啡棕侧栏与皮革服 EDITH、50s 雪花背景/扫描线/hum bar 均生效；
  亮色频道的皮肤建立在 DSH 设计系统 token + 组件类名片段上；如果未来 DSH 改版或某些夹具没模拟到的宿主组件出现个别深色残留，可反馈截图。
  首页标题替换依赖 `0.2.2-rc.5` 的 `_composerHero` / `_headline` / `_titleGroup` / `_previewBadge` 类名钩子；首页中心区/根容器让位依赖 `:has([class*="_composerHero"])` 与 `[class*="_root"]` / `[class*="_embeddedBody"]` 类名片段（已用当前 0.2.2-rc.5 的 asar CSS 核对过类名与根容器背景规则）。
- 如果你之前打开过调节页并保存过亮度滑块，旧的保存在 `localStorage['dsh-edith-settings']` 里的亮度会覆盖新默认值；进调节页点一下 **RESET DEFAULT** 或把亮度拉高即可。
- 开屏现在会等待点击/任意键才进入；可在调节页关闭开屏或缩短降落时长（1.0–5.0s）。
- 量子云背景约 11fps 全屏字符重绘（默认 16px 格约 4400 字符/帧）；鼠标粒子只在有粒子时跑 rAF；低配机器可在调节页调大字符尺寸 / 降速，或关闭指针粒子。
  `prefers-reduced-motion: reduce` 下：背景静止、指针粒子关闭、挂件不跑呼吸 / 小跳 / 眨眼循环（也不常驻 rAF），面板翻转与拖拽仍正常。
- 余额/用量接口在真实 DSH 会话里由 `credentials` / `deepseekAccount` / `session/event` 提供，已在模拟 ctx 下通过；
  真实环境首次请求的认证 cookie 由页面同源自动携带（与 whale-widget 一致）。
- 今日/近 7 日为**会话事件估算**（按定价表计费），不是平台账单；历史数据从插件启用后开始。
