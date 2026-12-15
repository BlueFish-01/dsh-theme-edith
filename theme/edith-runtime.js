/* ============================================================================
   dsh-theme-edith · 页面运行时 v1.8
   ----------------------------------------------------------------------------
   1. #edith-bg    真·ASCII 量子云背景（纯暗紫底 + 字符逐格切换，可调参）
   2. #edith-pointer 鼠标指针像素粒子（移动拖尾 + 点击爆散，可开关/调密度）
   3. #edith-boot  开屏：ASCII 背景 + VISION SENT ME + EDITH 乘降落伞降落 →
                   落地激起像素云雾 → 云雾渐隐 → EDITH 招手 → 点击/任意键进入
   4. #edith-tune  参数调节页（背景亮度/云团大小/速度/字符尺寸、鼠标粒子、开屏）
   5. #edith-widget EDITH 像素挂件（站姿/指向/降落伞、HUD、面板 15 秒自动关闭）
   6. #edith-crt   扫描线 / 暗角滤镜层
   ========================================================================== */
(function () {
  'use strict';
  if (window.__EDITH_RT__) return;
  window.__EDITH_RT__ = true;

  var W = window;
  var D = document;
  var SP = W.__EDITH_SPRITES__ || null;
  var reduceMotion = false;
  try { reduceMotion = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function $(id) { return D.getElementById(id); }
  function el(tag, cls, html) {
    var n = D.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function remove(id) { var n = $(id); if (n && n.parentNode) n.parentNode.removeChild(n); }
  function lsGet(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { W.localStorage.setItem(k, v); } catch (e) {} }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  // ═══ 设置（存 localStorage，调节页实时修改） ═════════════════════════════
  var SETTINGS_KEY = 'dsh-edith-settings';
  // ── 电视频道（同一主题内的配色预设，不换插件；默认 00s = 原来的霓虹暗色）──
  var CHANNEL_ORDER = ['00s', '50s', '70s'];
  var CHANNELS = {
    '00s': {
      name: '00s · 霓虹赛博',
      bg: '#2a0a3c',
      tone: [
        'rgba(242, 168, 246, 0.88)',
        'rgba(255, 182, 242, 0.95)',
        'rgba(255, 206, 246, 1)',
        'rgba(255, 232, 250, 1)',
        'rgba(255, 252, 255, 1)',
      ],
      sparkle: 'rgba(220, 252, 255, 1)',
      cool: true,
      coolColor: 'rgba(168, 238, 255, 0.96)',
      bootBg: '#3a0b3c',
      bootTone: [
        'rgba(244, 132, 214, 0.84)',
        'rgba(255, 150, 222, 0.92)',
        'rgba(255, 176, 234, 0.97)',
        'rgba(255, 214, 244, 1)',
        'rgba(255, 250, 255, 1)',
      ],
      pointerColors: ['#ffa9c9', '#aef4f3', '#fff4fb', '#fee2c2', '#8ceafc', '#e37aa0', '#c9b6e8'],
      dustColors: ['#fee2c2', '#aef4f3', '#ffa9c9', '#f5f6f1', '#45c8e8', '#c9b6e8'],
      cloudColors: ['#ffffff', '#ffe3f1', '#ffc4e4', '#aef4f3', '#fee2c2', '#ff9fd0', '#8ceafc'],
      cloudSmoke: ['#ffd7e8', '#ffffff'],
    },
    '50s': {
      name: '50s · 黑白电视',
      bg: '#f1eee6',
      snow: true,            // 字符换成雪花点（云场运动沿用同一套 cloudAt，不变）
      tone: [
        'rgba(128, 124, 116, 0.72)',
        'rgba(92, 88, 81, 0.84)',
        'rgba(58, 55, 49, 0.93)',
        'rgba(30, 28, 25, 1)',
        'rgba(8, 7, 6, 1)',
      ],
      sparkle: 'rgba(0, 0, 0, 1)',
      cool: false,
      coolColor: 'rgba(255, 255, 255, 0.96)',
      bootBg: '#efece3',
      bootTone: [
        'rgba(130, 126, 118, 0.72)',
        'rgba(94, 90, 83, 0.84)',
        'rgba(60, 57, 51, 0.93)',
        'rgba(32, 30, 27, 1)',
        'rgba(8, 7, 6, 1)',
      ],
      pointerColors: ['#2b2a28', '#55534e', '#8a877f', '#1d1c1a', '#b5b2a9', '#e8e5dd', '#77746d'],
      // 50s 指针粒子：更小、更密、更像老电视屏幕静电屑
      pointerSizes: [2, 2, 3, 3, 3, 4],
      pointerCountMult: 1.7,
      pointerLife: [0.30, 0.42],
      pointerHalo: 0.10,
      dustColors: ['#f3f0e8', '#bdbab2', '#9a968e', '#e2dfd6', '#77746d', '#d4d0c6'],
      cloudColors: ['#ffffff', '#e8e5dd', '#d2cec4', '#f6f4ee', '#a9a59b', '#dcd8ce', '#8d897f'],
      cloudSmoke: ['#dcd8ce', '#ffffff'],
    },
    '70s': {
      name: '70s · 复古情景喜剧',
      bg: '#f2dfb8',
      wallpaper: true,      // 复古壁纸字符（圆点/小花）；云场运动沿用 cloudAt，混入红/黄/绿撞色
      // 只在本频道：EDITH 的连体服/帽带/鞋改皮革棕（B 衣服主色 / C 帽带+袖子 / K 鞋）
      spritePal: { B: '#a5622b', C: '#7c4420', K: '#4a2a12' },
      tone: [
        'rgba(170, 140, 100, 0.70)',
        'rgba(136, 104, 68, 0.84)',
        'rgba(96, 68, 44, 0.93)',
        'rgba(58, 38, 24, 1)',
        'rgba(24, 14, 8, 1)',
      ],
      accentRed: [
        'rgba(216, 104, 78, 0.80)',
        'rgba(214, 72, 48, 0.92)',
        'rgba(196, 58, 38, 1)',
        'rgba(168, 42, 28, 1)',
        'rgba(126, 28, 18, 1)',
      ],
      accentGold: [
        'rgba(224, 184, 108, 0.80)',
        'rgba(228, 168, 48, 0.92)',
        'rgba(210, 148, 36, 1)',
        'rgba(176, 120, 28, 1)',
        'rgba(132, 88, 20, 1)',
      ],
      accentGreen: [
        'rgba(154, 168, 104, 0.80)',
        'rgba(116, 144, 62, 0.92)',
        'rgba(96, 128, 52, 1)',
        'rgba(74, 104, 38, 1)',
        'rgba(52, 76, 26, 1)',
      ],
      sparkle: 'rgba(92, 30, 10, 1)',
      cool: false,
      coolColor: 'rgba(255, 236, 200, 0.96)',
      bootBg: '#f0dfba',
      bootTone: [
        'rgba(172, 142, 102, 0.70)',
        'rgba(138, 106, 70, 0.84)',
        'rgba(98, 70, 46, 0.93)',
        'rgba(60, 40, 25, 1)',
        'rgba(24, 14, 8, 1)',
      ],
      // 指针/烟尘/着陆云雾：旺达红 + 幻视黄 + 牛油果绿/青绿 + 奶油白 的彩色纸屑
      pointerColors: ['#c94a38', '#d9a441', '#7c8a4f', '#4f8f7a', '#fbeed4', '#9e3327', '#e8c368'],
      pointerSizes: [3, 4, 4, 5, 5, 6],
      pointerCountMult: 1.2,
      pointerHalo: 0.18,
      dustColors: ['#c94a38', '#d9a441', '#7c8a4f', '#fbeed4', '#9e3327', '#4f8f7a'],
      cloudColors: ['#fff7e6', '#d9a441', '#c94a38', '#7c8a4f', '#f5d9a8', '#e8c368', '#4f8f7a'],
      cloudSmoke: ['#e7c58e', '#fff7e6'],
    },
  };
  // 只认 CHANNELS 的自有键：localStorage 里被写成 "constructor" / "__proto__" 之类时回退 00s
  function isChannelId(id) { return typeof id === 'string' && CHANNEL_ORDER.indexOf(id) !== -1; }
  function getChannel() { return isChannelId(S.channel) ? CHANNELS[S.channel] : CHANNELS['00s']; }
  var snowBurstUntil = 0;   // 切入 50s 频道后短暂拉高雪花密度（换台雪花爆）
  var DEFAULTS = {
    channel: '00s',        // 电视频道：00s 霓虹赛博 / 50s 黑白电视 / 70s 复古情景喜剧
    brightness: 1.45,      // 背景亮度（1 = 100%）
    cloudSize: 1.35,       // 云团大小（越大团越大）
    speed: 1.0,            // 云场流动速度
    cellSize: 16,          // 字符格尺寸（px，越小越密）
    pointer: true,         // 鼠标指针粒子开关
    pointerDensity: 1.0,   // 指针粒子密度
    boot: true,            // 开屏动画开关
    descentMs: 2200,       // 降落时长（ms）
  };
  var S = (function loadSettings() {
    var s = {};
    for (var k in DEFAULTS) s[k] = DEFAULTS[k];
    try {
      var raw = JSON.parse(lsGet(SETTINGS_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        if (isFinite(Number(raw.brightness))) s.brightness = clamp(Number(raw.brightness), 0.4, 2.2);
        if (isFinite(Number(raw.cloudSize))) s.cloudSize = clamp(Number(raw.cloudSize), 0.4, 2.6);
        if (isFinite(Number(raw.speed))) s.speed = clamp(Number(raw.speed), 0, 3);
        if (isFinite(Number(raw.cellSize))) s.cellSize = clamp(Math.round(Number(raw.cellSize)), 10, 28);
        if (typeof raw.pointer === 'boolean') s.pointer = raw.pointer;
        if (isFinite(Number(raw.pointerDensity))) s.pointerDensity = clamp(Number(raw.pointerDensity), 0.2, 2.5);
        if (typeof raw.boot === 'boolean') s.boot = raw.boot;
        if (isFinite(Number(raw.descentMs))) s.descentMs = clamp(Math.round(Number(raw.descentMs)), 800, 6000);
        if (isChannelId(raw.channel)) s.channel = raw.channel;
      }
    } catch (e) {}
    return s;
  })();
  try { D.documentElement.dataset.edChannel = S.channel; } catch (e) {}
  function saveSettings() { lsSet(SETTINGS_KEY, JSON.stringify(S)); }
  function resetSettings() {
    for (var k in DEFAULTS) S[k] = DEFAULTS[k];
    saveSettings();
  }
  function liveParams() {
    return { brightness: S.brightness, cloudSize: S.cloudSize, speed: S.speed, cellSize: S.cellSize };
  }

  // 重复注入：先拆掉旧节点
  remove('edith-bg'); remove('edith-crt'); remove('edith-boot'); remove('edith-widget'); remove('edith-pointer'); remove('edith-tune');

  // ═══ 1. 背景层 + CRT 层 ════════════════════════════════════════════════
  var bg = el('div', ''); bg.id = 'edith-bg';
  var ascii = D.createElement('canvas'); ascii.id = 'edith-ascii';
  bg.appendChild(ascii);
  var crt = el('div'); crt.id = 'edith-crt';
  (D.documentElement || D).appendChild(bg);
  (D.documentElement || D).appendChild(crt);

  // ── ASCII 量子云画笔（主背景 & 开屏共用） ───────────────────────────────
  //   纯色暗底由 CSS 提供；本画笔只画字符：
  //   云场值 → 字符墨量（. : / + * 0 # % @）+ 字符颜色（暗紫粉→亮粉→粉白→近白）
  function createAsciiPainter(canvas, getParams, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var cellW = 0, cellH = 0, cols = 0, rows = 0, fontPx = 0, lastCell = 0;
    var lastW = 0, lastH = 0;
    var vt = 0, timer = 0, lastNow = 0, destroyed = false;

    function layout() {
      var p = getParams();
      var cs = clamp(Math.round(Number(p.cellSize) || 16), 9, 30);
      var w = Math.max(1, W.innerWidth || 1280), h = Math.max(1, W.innerHeight || 800);
      // 窗口尺寸也要参与判断：只在字符尺寸变化时才重算会让窗口最大化后画布停在旧宽度（半个屏幕空白）
      if (cs === lastCell && w === lastW && h === lastH && canvas.width) return;
      lastCell = cs;
      lastW = w;
      lastH = h;
      cellW = cs;
      cellH = Math.round(cs * 1.125);
      cols = Math.ceil(w / cellW) + 1;
      rows = Math.ceil(h / cellH) + 1;
      canvas.width = cols * cellW;
      canvas.height = rows * cellH;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      fontPx = Math.max(9, Math.round(cs * 0.94));
      ctx.font = '500 ' + fontPx + 'px "Pixelify Sans", "NSimSun", "SimSun", monospace';
      ctx.textBaseline = 'top';
    }

    // 云场（-1..1）：域扭曲正弦 + 径向团块 + 漂移；sc 越小云团越大
    function cloudAt(nx, ny, t, sc) {
      var wx = Math.sin(ny * 3.9 * sc + t * 0.30) * 0.60 + Math.sin(ny * 7.1 * sc - t * 0.19 + 1.3) * 0.30;
      var wy = Math.cos(nx * 3.4 * sc - t * 0.26 + 0.6) * 0.55 + Math.sin(nx * 6.3 * sc + t * 0.16) * 0.26;
      var fx = nx * 3.2 * sc + wx, fy = ny * 2.7 * sc + wy;
      var v = Math.sin(fx * 1.7 + t * 0.45) * 0.80;
      v += Math.sin(fy * 2.1 - t * 0.38 + fx * 0.85 + 1.7) * 0.75;
      v += Math.sin((fx + fy) * 2.9 + t * 0.25 + 0.4) * 0.45;
      v += Math.sin((fx - fy) * 4.2 - t * 0.33 + 0.9) * 0.30;
      var mx = (nx * 1.5 - 0.68) * sc, my = (ny * 1.15 - 0.5) * sc;
      v += Math.sin(Math.sqrt(mx * mx + my * my) * 5.4 - t * 0.75) * 0.55;
      return v / 2.9;
    }

    var RAMP = ['.', '.', ':', ':', '/', '/', '+', '+', '*', '*', '0', '0', '#', '%', '%', '@'];
    var LAST = RAMP.length - 1;

    function draw(t) {
      layout();
      var p = getParams();
      var bright = clamp(Number(p.brightness) || 1.45, 0.3, 3);
      var cloudSize = clamp(Number(p.cloudSize) || 1.35, 0.3, 4);
      var sc = 1 / cloudSize;
      var bootStyle = opts.style === 'boot';
      var ch = getChannel();
      var tone = bootStyle ? ch.bootTone : ch.tone;
      var lift = (bright - 1) * 0.70 + (bootStyle ? 0.10 : 0);
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      for (var gy = 0; gy < rows; gy++) {
        var ny = gy / rows;
        for (var gx = 0; gx < cols; gx++) {
          var nx = gx / cols;
          var v = cloudAt(nx, ny, t, sc);
          var u = clamp(0.53 + v * 0.80 + lift, 0, 1);
          // 50s 换台雪花爆：切入 50s 时短暂把雪花密度拉高再回落
          var burst = 0;
          if (ch.snow && snowBurstUntil > 0) {
            var left = snowBurstUntil - performance.now();
            if (left > 0) burst = Math.min(1, left / 150);
          }
          var gu = burst ? clamp(u + burst * 0.24, 0, 1) : u;
          var hash = ((gx * 73 + gy * 151) % 97) / 97;
          var morph = Math.sin(t * 0.9 + gx * 0.37 + gy * 0.23) * 1.1;
          var li = Math.floor(gu * LAST + (hash - 0.5) * 1.5 + morph * 0.55 + 0.5);
          if (li < 0) li = 0; else if (li > LAST) li = LAST;
          var ci = 0;
          if (gu >= 0.80) ci = 4; else if (gu >= 0.62) ci = 3; else if (gu >= 0.44) ci = 2; else if (gu >= 0.26) ci = 1;
          // 开屏：在云团里叠青蓝冷色光斑（参考图左上 / 右下的蓝青反光；仅 00s 频道）
          var cool = bootStyle && ch.cool && u > 0.34 && (Math.sin(nx * 2.6 - ny * 2.1 + t * 0.16 + 0.7) + Math.sin(nx * 4.7 + ny * 3.3 - t * 0.1)) > 0.55;
          if (cool) ctx.fillStyle = ch.coolColor;
          else if ((u > 0.9 || (bootStyle && u > 0.7)) && ((gx * 31 + gy * 17) % 29 === 0)) ctx.fillStyle = ch.sparkle;
          else ctx.fillStyle = tone[ci];
          var glyph = RAMP[li];
          if (ch.snow) {
            // 50s 黑白电视：字符换成“雪花点”（点 . / 冒号 : / 加号 + / 叉 x / 星 * / X），
            // 逐帧随机换字形/偶尔掉一格，让点像雪花屏一样闪；云团的明暗与流动仍由上面的 u 决定
            var fr = ((gx * 137 + gy * 211 + Math.floor(t * 12) * 59) % 101) / 101;
            if (gu < 0.26) glyph = fr < 0.55 ? ' ' : '.';
            else if (gu < 0.44) glyph = fr < 0.45 ? '.' : (fr < 0.82 ? ':' : '+');
            else if (gu < 0.62) glyph = fr < 0.4 ? ':' : (fr < 0.75 ? '+' : (fr < 0.9 ? 'x' : '*'));
            else if (gu < 0.80) glyph = fr < 0.35 ? '+' : (fr < 0.62 ? 'x' : (fr < 0.86 ? '*' : 'X'));
            else glyph = fr < 0.3 ? 'x' : (fr < 0.58 ? '*' : 'X');
            if (fr < 0.035) glyph = ' ';
          } else if (ch.wallpaper) {
            // 70s 复古壁纸：保留云团运动，字符换成圆点/小花纹，混入旺达红、幻视黄、幻视绿
            var frw = ((gx * 139 + gy * 197 + Math.floor(t * 10) * 61) % 101) / 101;
            if (gu < 0.26) glyph = frw < 0.55 ? ' ' : '.';
            else if (gu < 0.44) glyph = frw < 0.45 ? '.' : (frw < 0.82 ? ':' : 'o');
            else if (gu < 0.62) glyph = frw < 0.4 ? ':' : (frw < 0.72 ? 'o' : '0');
            else if (gu < 0.80) glyph = frw < 0.35 ? 'o' : (frw < 0.65 ? '0' : (frw < 0.88 ? '*' : '+'));
            else glyph = frw < 0.35 ? '0' : (frw < 0.65 ? '*' : (frw < 0.86 ? 'O' : '+'));
            if (frw < 0.03) glyph = ' ';
            var hsel = ((gx * 53 + gy * 97) % 211) / 211;
            if (gu > 0.26) {
              if (hsel < 0.13) ctx.fillStyle = ch.accentRed[ci];
              else if (hsel < 0.24) ctx.fillStyle = ch.accentGold[ci];
              else if (hsel < 0.34) ctx.fillStyle = ch.accentGreen[ci];
            }
          }
          ctx.fillText(glyph, gx * cellW, gy * cellH + 1);
        }
      }
    }

    function tick() {
      if (destroyed) return;
      if (D.hidden) { timer = 0; return; }
      var now = performance.now();
      var dt = lastNow ? Math.min(0.25, (now - lastNow) / 1000) : 0.09;
      lastNow = now;
      var p = getParams();
      var speed = clamp(Number(p.speed) == null ? 1 : Number(p.speed), 0, 4);
      vt += dt * speed;
      draw(vt);
      timer = W.setTimeout(tick, 90);
    }
    function start() {
      layout();
      vt = 0;
      lastNow = 0;
      draw(0);
      if (opts.animate !== false && !reduceMotion) {
        timer = W.setTimeout(tick, 90);
      }
    }
    function stop() { if (timer) { clearTimeout(timer); timer = 0; } }
    function refresh() { if (destroyed) return; layout(); draw(vt); }
    function onResize() { refresh(); }
    function onVis() {
      if (!D.hidden && !timer && !destroyed && opts.animate !== false && !reduceMotion) {
        lastNow = 0;
        timer = W.setTimeout(tick, 50);
      }
    }
    function destroy() {
      destroyed = true;
      stop();
      W.removeEventListener('resize', onResize);
      D.removeEventListener('visibilitychange', onVis);
    }
    W.addEventListener('resize', onResize);
    D.addEventListener('visibilitychange', onVis);
    return { start: start, stop: stop, refresh: refresh, destroy: destroy };
  }

  var mainPainter = null;
  try {
    mainPainter = createAsciiPainter(ascii, liveParams, {});
    if (mainPainter) mainPainter.start();
  } catch (e) {}

  // ═══ 2. 鼠标指针像素粒子 ════════════════════════════════════════════════
  function createPointerFx() {
    var cv = el('canvas'); cv.id = 'edith-pointer';
    (D.documentElement || D).appendChild(cv);
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var w = 0, h = 0, parts = [], raf = 0, lastSpawn = 0, lastX = 0, lastY = 0, hasLast = false, last = 0;
    var enabled = !!S.pointer && !reduceMotion; // 降低动态效果时粒子一并关闭
    function resize() {
      w = Math.max(1, W.innerWidth || 1280);
      h = Math.max(1, W.innerHeight || 800);
      cv.width = w; cv.height = h;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
    }
    resize();
    W.addEventListener('resize', resize);
    var COLORS = ['#ffa9c9', '#aef4f3', '#fff4fb', '#fee2c2', '#8ceafc', '#e37aa0', '#c9b6e8'];
    function spawn(x, y, vx0, vy0, count, burst) {
      if (!enabled) return;
      var ch = getChannel();
      var chCols = ch.pointerColors || COLORS;
      var sizes = ch.pointerSizes || [4, 4, 5, 5, 6, 7];
      var mult = ch.pointerCountMult || 1;
      var lifeBase = ch.pointerLife ? ch.pointerLife[0] : 0.55;
      var lifeSpan = ch.pointerLife ? ch.pointerLife[1] : 0.45;
      var halo = ch.pointerHalo == null ? 0.26 : ch.pointerHalo;
      var density = clamp(Number(S.pointerDensity) || 1, 0.2, 2.5);
      var n = Math.max(1, Math.round(count * density * mult));
      for (var i = 0; i < n; i++) {
        var ang = Math.random() * Math.PI * 2;
        var spd = burst ? 40 + Math.random() * 130 : Math.random() * 20;
        parts.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: burst ? Math.cos(ang) * spd : vx0 * 0.10 + (Math.random() - 0.5) * 28,
          vy: burst ? Math.sin(ang) * spd - 12 : vy0 * 0.08 - 16 - Math.random() * 30,
          g: 70 + Math.random() * 80,
          life: lifeBase + Math.random() * lifeSpan,
          age: 0,
          size: sizes[Math.floor(Math.random() * sizes.length)],
          halo: halo,
          col: chCols[Math.floor(Math.random() * chCols.length)],
        });
      }
      if (parts.length > 520) parts.splice(0, parts.length - 520);
      if (!raf) { last = performance.now(); raf = W.requestAnimationFrame(tick); }
    }
    function tick(now) {
      var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000 || 0.016));
      last = now;
      ctx.clearRect(0, 0, w, h);
      var alive = false;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.age += dt;
        if (p.age >= p.life) continue;
        alive = true;
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= (1 - 1.1 * dt);
        var a = 1 - p.age / p.life;
        var px = Math.round(p.x / 2) * 2, py = Math.round(p.y / 2) * 2;
        ctx.fillStyle = p.col;
        // 外层微光方块 + 内层实心像素块
        ctx.globalAlpha = Math.max(0, Math.min(1, a * (p.halo == null ? 0.26 : p.halo)));
        ctx.fillRect(px - 2, py - 2, p.size + 4, p.size + 4);
        ctx.globalAlpha = Math.max(0, Math.min(1, a * 1.25));
        ctx.fillRect(px, py, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (alive && enabled) raf = W.requestAnimationFrame(tick);
      else { raf = 0; parts.length = 0; ctx.clearRect(0, 0, w, h); }
    }
    function onMove(e) {
      if (!enabled) return;
      var now = performance.now();
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      if (!hasLast) { hasLast = true; lastSpawn = now; return; }
      var gap = 22 / Math.max(0.4, Number(S.pointerDensity) || 1);
      if (now - lastSpawn < gap) return;
      if (Math.abs(dx) + Math.abs(dy) < 2) return;
      lastSpawn = now;
      spawn(e.clientX, e.clientY, dx, dy, 3, false);
    }
    function onDown(e) {
      if (!enabled) return;
      spawn(e.clientX, e.clientY, 0, 0, 14, true);
    }
    W.addEventListener('pointermove', onMove, { passive: true, capture: true });
    W.addEventListener('pointerdown', onDown, { passive: true, capture: true });
    function setEnabled(on) {
      enabled = !!on;
      cv.style.display = enabled ? 'block' : 'none';
      if (!enabled) {
        parts.length = 0;
        if (raf) { try { cancelAnimationFrame(raf) } catch (e) {} raf = 0; }
        ctx.clearRect(0, 0, w, h);
      }
    }
    setEnabled(enabled);
    return { setEnabled: setEnabled };
  }
  var ptrFx = null;
  try { ptrFx = createPointerFx(); } catch (e) {}

  // ═══ 3. 精灵通用绘制（开屏用；挂件有自己的 drawSpriteNow） ═══════════════
  // stand v3 的挥手手臂格：rows 11-15 右侧；每帧先跳过这些格，再由 armFrame 单独绘制
  function isStandArmCell(i, j) {
    return (j === 11 && i >= 22) || (j === 12 && i >= 21) || (j === 13 && i >= 20) ||
           (j === 14 && i >= 19) || (j === 15 && i >= 18);
  }
  // 招手 3 帧（A=原版右臂，B=举起偏内，C=举高向外），逐格手绘，袖口每帧与肩部相接
  var ARM_WAVE_B = [
    [21, 10, 'N'], [22, 10, 'N'],
    [20, 11, 'N'], [21, 11, 'S'], [22, 11, 'S'], [23, 11, 'N'],
    [20, 12, 'N'], [21, 12, 'S'], [22, 12, 'S'], [23, 12, 'N'],
    [19, 13, 'N'], [20, 13, 'C'], [21, 13, 'N'], [22, 13, 'N'],
    [19, 14, 'N'], [20, 14, 'C'], [21, 14, 'C'], [21, 15, 'N'],
    [19, 15, 'C'], [20, 15, 'C'], [18, 15, 'N'],
  ];
  var ARM_WAVE_C = [
    [22, 9, 'N'], [23, 9, 'N'],
    [21, 10, 'N'], [22, 10, 'S'], [23, 10, 'S'], [24, 10, 'N'],
    [21, 11, 'N'], [22, 11, 'S'], [23, 11, 'S'], [24, 11, 'N'],
    [20, 12, 'N'], [21, 12, 'C'], [22, 12, 'N'], [23, 12, 'N'],
    [19, 13, 'N'], [20, 13, 'C'], [21, 13, 'C'], [22, 13, 'N'],
    [19, 14, 'N'], [20, 14, 'C'], [21, 14, 'C'], [22, 14, 'N'],
    [18, 15, 'N'], [19, 15, 'C'], [20, 15, 'C'], [21, 15, 'N'],
  ];
  function pxRect(ctx, x, y, w, h, col) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }
  // 微像素细节：立绘的瞳孔/嘴；降落伞的绿瞳、嘴、底部镜框、圆角（全部来自 sprite 数据）
  function drawSpriteDetails(ctx, name, sp, left, top, Sc, pal, skipPupils) {
    var navy = (pal && pal.N) || '#15186c';
    if (name === 'stand' || name === 'point') {
      if (!skipPupils) {
        for (var k = 0; k < 2; k++) {
          var cx = (k === 0 ? 10.5 : 15.5) * Sc;
          var cy = 10.5 * Sc;
          var hw = Sc * 0.29;
          pxRect(ctx, left + cx - hw, top + cy - hw, hw * 2, hw * 2, navy);
        }
      }
      // 嘴：row 13 下沿横线 + 右上角微笑点
      pxRect(ctx, left + 12.2 * Sc, top + 13.56 * Sc, 1.7 * Sc, 0.34 * Sc, navy);
      pxRect(ctx, left + 14.05 * Sc, top + 13.24 * Sc, 0.4 * Sc, 0.34 * Sc, navy);
      return;
    }
    if (name === 'parachute') {
      var i;
      var fl = sp.frameLines || [];
      for (i = 0; i < fl.length; i++) {
        var f = fl[i];
        pxRect(ctx, left + f[0] * Sc, top + f[1] * Sc, (f[2] - f[0]) * Sc, (f[3] - f[1]) * Sc, navy);
      }
      var rr = sp.roundRects || [];
      for (i = 0; i < rr.length; i++) {
        var rc = rr[i]; var rad = rc[4] || 0.28;
        var corners = [[rc[0], rc[1]], [rc[2] - rad, rc[1]], [rc[0], rc[3] - rad], [rc[2] - rad, rc[3] - rad]];
        for (var c = 0; c < corners.length; c++) {
          pxRect(ctx, left + corners[c][0] * Sc, top + corners[c][1] * Sc, rad * Sc, rad * Sc, navy);
        }
      }
      var ps = sp.pupilSize || [0.58, 0.78];
      var pcol = sp.pupilColor || '#245823';
      var pupils = sp.pupils || [[15.03, 27.92], [18.29, 27.92]];
      for (i = 0; i < pupils.length; i++) {
        var pc = pupils[i];
        pxRect(ctx, left + (pc[0] - ps[0] / 2) * Sc, top + (pc[1] - ps[1] / 2) * Sc, ps[0] * Sc, ps[1] * Sc, pcol);
      }
      var mr = sp.mouthRect;
      if (mr) pxRect(ctx, left + mr[0] * Sc, top + mr[1] * Sc, (mr[2] - mr[0]) * Sc, (mr[3] - mr[1]) * Sc, sp.mouthColor || '#3d0725');
    }
  }
  // 以 (left, top) 为左上角绘制精灵；opts.armFrame：0=A 原版右臂，1=B 举起偏内，2=C 举高向外
  function drawSpriteTo(ctx, name, left, top, Sc, opts) {
    if (!SP || !ctx) return;
    opts = opts || {};
    var sp = SP[name];
    if (!sp) return;
    var pal = sp.pal || SP.pal || {};
    var spriteOver = getChannel().spritePal || null;
    var rows = sp.rows || [];
    var armFrame = opts.armFrame || 0;
    var i, j, row, ch, col, k, cell;
    for (j = 0; j < rows.length; j++) {
      row = rows[j];
      for (i = 0; i < row.length; i++) {
        ch = row.charAt(i);
        if (!ch || ch === '.') continue;
        if (name === 'stand' && isStandArmCell(i, j)) continue;
        col = (spriteOver && spriteOver[ch]) || pal[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(left + i * Sc, top + j * Sc, Sc, Sc);
      }
    }
    if (name === 'stand') {
      if (armFrame === 1 || armFrame === 2) {
        var arm = armFrame === 1 ? ARM_WAVE_B : ARM_WAVE_C;
        for (k = 0; k < arm.length; k++) {
          cell = arm[k];
          col = (spriteOver && spriteOver[cell[2]]) || pal[cell[2]];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(left + cell[0] * Sc, top + cell[1] * Sc, Sc, Sc);
        }
      } else {
        for (j = 11; j <= 15; j++) {
          row = rows[j];
          if (!row) continue;
          for (i = 0; i < row.length; i++) {
            ch = row.charAt(i);
            if (!ch || ch === '.' || !isStandArmCell(i, j)) continue;
            col = (spriteOver && spriteOver[ch]) || pal[ch];
            if (!col) continue;
            ctx.fillStyle = col;
            ctx.fillRect(left + i * Sc, top + j * Sc, Sc, Sc);
          }
        }
      }
    }
    drawSpriteDetails(ctx, name, sp, left, top, Sc, pal, false);
  }

  // ═══ 4. 开屏：VISION SENT ME + 降落伞降落 + 像素云雾 + 招手 ═══════════════
  function bootScreen(force) {
    try {
      if (W.top !== W.self) return;
      if (!force && !S.boot) return;
      if ($('edith-boot')) return;
      var overlay = el('div');
      overlay.id = 'edith-boot';
      overlay.innerHTML =
        '<canvas id="ed-boot-ascii"></canvas>' +
        '<div id="ed-boot-title">' +
          '<div class="ed-bt1">HELLO. VISION SENT ME.</div>' +
          '<div class="ed-bt2">I\'M EDITH!</div>' +
        '</div>' +
        '<canvas id="ed-boot-stage"></canvas>' +
        '<div id="ed-boot-hint">[ CLICK OR PRESS ANY KEY TO ENTER ]</div>';
      (D.documentElement || D).appendChild(overlay);
      overlay.style.background = getChannel().bootBg;
      var asciiCv = $('ed-boot-ascii');
      var stageCv = $('ed-boot-stage');
      var params = liveParams();
      var painter = null;
      try {
        painter = createAsciiPainter(asciiCv, function () { return params; }, { animate: !reduceMotion, style: 'boot' });
        if (painter) painter.start();
      } catch (e) {}
      var sctx = stageCv && stageCv.getContext('2d');
      var W_ = 0, H_ = 0, cx = 0, groundY = 0;
      function resizeStage() {
        W_ = Math.max(1, W.innerWidth || 1280);
        H_ = Math.max(1, W.innerHeight || 800);
        if (stageCv) {
          stageCv.width = W_; stageCv.height = H_;
          stageCv.style.width = W_ + 'px'; stageCv.style.height = H_ + 'px';
        }
        if (sctx) sctx.imageSmoothingEnabled = false;
        cx = Math.round(W_ / 2);
        // 参考图 1 构图：人物站在下方，脚底接近屏幕底部
        groundY = Math.round(Math.min(H_ * 0.88, H_ - 44));
      }
      resizeStage();
      var descentMs = clamp(Number(S.descentMs) || 2200, 800, 6000);
      var t0 = performance.now();
      var state = reduceMotion ? 'landed' : 'drop';
      var landAt = reduceMotion ? t0 - 2000 : 0;
      var clouds = [];
      var rafId = 0, lastNow = 0, done = false, removeTimer = 0, lastHint = false;

      function spawnCloud() {
        if (reduceMotion) return;
        var i, n = 110;
        var chCloud = getChannel();
        var cc = chCloud.cloudColors || ['#ffffff', '#ffe3f1', '#ffc4e4', '#aef4f3', '#fee2c2', '#ff9fd0', '#8ceafc'];
        var cs2 = chCloud.cloudSmoke || ['#ffd7e8', '#ffffff'];
        for (i = 0; i < n; i++) {
          var dir = i % 2 === 0 ? -1 : 1;
          var big = i < 28;
          clouds.push({
            x: cx + dir * (10 + Math.random() * 64),
            y: groundY - 4 + (Math.random() * 16 - 8),
            vx: dir * (big ? 28 + Math.random() * 66 : 62 + Math.random() * 250),
            vy: -(big ? 18 + Math.random() * 46 : 44 + Math.random() * 170),
            g: big ? 14 : 170 + Math.random() * 160,
            size: big ? 14 + Math.floor(Math.random() * 5) * 4 : 6 + Math.floor(Math.random() * 4) * 2,
            life: big ? 1.7 + Math.random() * 0.6 : 0.9 + Math.random() * 0.9,
            age: -Math.random() * 0.1,
            col: cc[i % cc.length],
            drift: (Math.random() - 0.5) * 20,
          });
        }
        // 贴地烟团（向两侧铺开）
        for (i = 0; i < 30; i++) {
          var d2 = i % 2 === 0 ? -1 : 1;
          clouds.push({
            x: cx + d2 * (8 + Math.random() * 54),
            y: groundY - 6 + Math.random() * 10,
            vx: d2 * (36 + Math.random() * 120),
            vy: -(4 + Math.random() * 18),
            g: 10,
            size: 10 + Math.floor(Math.random() * 4) * 4,
            life: 1.4 + Math.random() * 0.8,
            age: -Math.random() * 0.12,
            col: cs2[i % 2],
            drift: (Math.random() - 0.5) * 14,
          });
        }
      }
      function updateClouds(dt) {
        for (var i = 0; i < clouds.length; i++) {
          var p = clouds[i];
          p.age += dt;
          if (p.age < 0) continue;
          p.vy += p.g * dt;
          p.x += (p.vx + p.drift) * dt;
          p.y += p.vy * dt;
          var floorY = groundY - 4;
          if (p.y > floorY && p.g > 40) { p.y = floorY; p.vy *= -0.28; p.vx *= 0.7; }
        }
      }
      function drawClouds() {
        for (var i = 0; i < clouds.length; i++) {
          var p = clouds[i];
          if (p.age < 0 || p.age >= p.life) continue;
          var k = p.age / p.life;
          var a = k < 0.12 ? k / 0.12 : 1 - Math.pow((k - 0.12) / 0.88, 1.6);
          if (a <= 0) continue;
          sctx.globalAlpha = Math.max(0, Math.min(1, a * 0.92));
          sctx.fillStyle = p.col;
          sctx.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.size, p.size);
        }
        sctx.globalAlpha = 1;
      }
      function spriteScale(h, drop) {
        // 按屏幕高度取整数像素倍率：站姿约屏高 44%（参考图 1 的大 EDITH），降落伞约 36%
        var base = drop ? ((SP && SP.parachute && SP.parachute.h) || 45) : ((SP && SP.stand && SP.stand.h) || 37);
        var ratio = drop ? 0.36 : 0.44;
        return Math.max(4, Math.min(14, Math.round((h * ratio) / base)));
      }
      function drawDrop(now) {
        if (!sctx || !SP || !SP.parachute) return;
        var sp = SP.parachute;
        var Sc = spriteScale(H_, true);
        var t = now - t0;
        var p = clamp(t / descentMs, 0, 1);
        var ease = p * p * (3 - 2 * p);
        // 从两行标题下方出发，缓缓飘落到地面（整只降落伞都在画内）
        var topStart = Math.round(clamp(H_ * 0.27, 190, 330));
        var startBottom = Math.min(groundY - 80, topStart + sp.h * Sc);
        var bottomY = startBottom + ease * (groundY - startBottom);
        var sway = Math.sin(t / 240) * 26 * (1 - p * 0.78);
        var left = Math.round(cx - (sp.w * Sc) / 2 + sway);
        var top = Math.round(bottomY - sp.h * Sc);
        drawSpriteTo(sctx, 'parachute', left, top, Sc, {});
      }
      function drawLanded(now) {
        if (!sctx || !SP || !SP.stand) return;
        var sp = SP.stand;
        var Sc = spriteScale(H_, false);
        // 招手：A→B→C→B 三帧循环（逐格手绘手臂，每帧袖口都与肩部相连）
        var waveSeq = [0, 1, 2, 1];
        var frame = reduceMotion ? 0 : waveSeq[Math.floor(Math.max(0, now - landAt) / 150) % 4];
        var left = Math.round(cx - (sp.w * Sc) / 2);
        var top = Math.round(groundY - sp.h * Sc);
        drawSpriteTo(sctx, 'stand', left, top, Sc, { armFrame: frame });
      }
      function loop(now) {
        if (done) return;
        var dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000 || 0.016));
        lastNow = now;
        if (!sctx) return;
        sctx.clearRect(0, 0, W_, H_);
        if (state === 'drop') {
          drawDrop(now);
          if (now - t0 >= descentMs) {
            state = 'landed';
            landAt = now;
            spawnCloud();
          }
        } else {
          updateClouds(dt);
          drawClouds();
          drawLanded(now);
          if (!lastHint && (now - landAt) > 1500) {
            lastHint = true;
            overlay.classList.add('ed-ready');
          }
        }
        rafId = W.requestAnimationFrame(loop);
      }
      if (sctx) {
        if (state === 'landed') { lastHint = true; overlay.classList.add('ed-ready'); }
        rafId = W.requestAnimationFrame(loop);
      } else {
        overlay.classList.add('ed-ready');
      }
      function onWinResize() { resizeStage(); }
      function finish() {
        if (done) return;
        done = true;
        try { overlay.classList.add('ed-out'); } catch (e) {}
        if (rafId) { try { cancelAnimationFrame(rafId) } catch (e) {} rafId = 0; }
        try { if (painter) painter.destroy(); } catch (e) {}
        removeTimer = setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 480);
        D.removeEventListener('keydown', onEnter, true);
        D.removeEventListener('pointerdown', onEnter, true);
        W.removeEventListener('resize', onWinResize);
      }
      function onEnter() { finish(); }
      W.addEventListener('resize', onWinResize);
      D.addEventListener('keydown', onEnter, true);
      D.addEventListener('pointerdown', onEnter, true);
      overlay.addEventListener('click', onEnter);
      // 确保 overlay 上的点击不会重复触发（capture 里已处理）
    } catch (e) {
      var old = $('edith-boot');
      if (old && old.parentNode) old.parentNode.removeChild(old);
    }
  }

  // ═══ 5. 参数调节页 #edith-tune ═════════════════════════════════════════
  var TUNE_HTML =
    '<div class="ed-tune-win">' +
      '<div class="ed-tune-head"><span>EDITH // TUNING</span><span class="ed-tune-x" id="tn-close" role="button" tabindex="0">×</span></div>' +
      '<div class="ed-tune-body">' +
        '<section>' +
          '<h4>CHANNEL · 电视频道</h4>' +
          '<div class="ed-tn-channels">' +
            '<button type="button" class="ed-tn-ch" data-ch="00s">00s</button>' +
            '<button type="button" class="ed-tn-ch" data-ch="50s">50s</button>' +
            '<button type="button" class="ed-tn-ch" data-ch="70s">70s</button>' +
          '</div>' +
          '<div class="ed-tn-note2">换台会同时改变背景字符色、界面配色、小人滤镜与粒子颜色；快捷键 Ctrl+Alt+C 循环换台。</div>' +
        '</section>' +
        '<section>' +
          '<h4>ASCII QUANTUM CLOUD · 量子云背景</h4>' +
          '<label class="ed-tn-row"><span>亮度 BRIGHTNESS</span><input type="range" id="tn-bright" min="60" max="200" step="5"><b id="tn-bright-v"></b></label>' +
          '<label class="ed-tn-row"><span>云团大小 CLOUD SIZE</span><input type="range" id="tn-size" min="60" max="240" step="5"><b id="tn-size-v"></b></label>' +
          '<label class="ed-tn-row"><span>流动速度 SPEED</span><input type="range" id="tn-speed" min="0" max="250" step="5"><b id="tn-speed-v"></b></label>' +
          '<label class="ed-tn-row"><span>字符尺寸 CELL SIZE</span><input type="range" id="tn-cell" min="10" max="26" step="1"><b id="tn-cell-v"></b></label>' +
        '</section>' +
        '<section>' +
          '<h4>CURSOR PARTICLES · 鼠标指针粒子</h4>' +
          '<label class="ed-tn-check"><input type="checkbox" id="tn-ptr"><span>启用鼠标粒子（移动拖尾 + 点击爆散）</span></label>' +
          '<label class="ed-tn-row"><span>粒子密度 DENSITY</span><input type="range" id="tn-pden" min="30" max="200" step="10"><b id="tn-pden-v"></b></label>' +
        '</section>' +
        '<section>' +
          '<h4>BOOT SEQUENCE · 开屏动画</h4>' +
          '<label class="ed-tn-check"><input type="checkbox" id="tn-boot"><span>启用开屏（VISION SENT ME → 降落 → 云雾 → 招手）</span></label>' +
          '<label class="ed-tn-row"><span>降落时长 DESCENT</span><input type="range" id="tn-descent" min="1000" max="5000" step="100"><b id="tn-descent-v"></b></label>' +
          '<div class="ed-tn-actions"><button type="button" id="tn-preview-boot">PREVIEW BOOT · 预览开屏</button></div>' +
        '</section>' +
        '<div class="ed-tune-note">改动立即生效并自动保存到本机（localStorage）。快捷键 Ctrl+Alt+E 可随时打开 / 关闭本页。</div>' +
      '</div>' +
      '<div class="ed-tune-foot">' +
        '<button type="button" id="tn-reset">RESET DEFAULT · 恢复默认</button>' +
        '<button type="button" id="tn-done" class="ed-tn-primary">DONE · 完成</button>' +
      '</div>' +
    '</div>';

  function syncTune() {
    var n = $('edith-tune');
    if (!n) return;
    function set(id, v) { var e = $(id); if (e) e.value = v; }
    function txt(id, t) { var e = $(id); if (e) e.textContent = t; }
    set('tn-bright', Math.round(S.brightness * 100)); txt('tn-bright-v', Math.round(S.brightness * 100) + '%');
    set('tn-size', Math.round(S.cloudSize * 100)); txt('tn-size-v', Number(S.cloudSize).toFixed(2) + '×');
    set('tn-speed', Math.round(S.speed * 100)); txt('tn-speed-v', Math.round(S.speed * 100) + '%');
    set('tn-cell', S.cellSize); txt('tn-cell-v', S.cellSize + 'px');
    var pn = $('tn-ptr'); if (pn) pn.checked = !!S.pointer;
    set('tn-pden', Math.round(S.pointerDensity * 100)); txt('tn-pden-v', Math.round(S.pointerDensity * 100) + '%');
    var bn = $('tn-boot'); if (bn) bn.checked = !!S.boot;
    set('tn-descent', S.descentMs); txt('tn-descent-v', (S.descentMs / 1000).toFixed(1) + 's');
    var chBtns = n.querySelectorAll('.ed-tn-ch');
    for (var ci = 0; ci < chBtns.length; ci++) {
      var on = chBtns[ci].getAttribute('data-ch') === S.channel;
      chBtns[ci].classList.toggle('on', on);
      chBtns[ci].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function ensureTune() {
    if ($('edith-tune')) return;
    var n = el('div'); n.id = 'edith-tune';
    n.setAttribute('role', 'dialog');
    n.setAttribute('aria-modal', 'true');
    n.setAttribute('aria-label', 'EDITH 参数调节');
    n.innerHTML = TUNE_HTML;
    (D.documentElement || D).appendChild(n);
    function bindRange(id, fn) {
      var e = $(id);
      if (e) e.addEventListener('input', function () { fn(Number(e.value)); saveSettings(); syncTune(); applySettings(); });
    }
    bindRange('tn-bright', function (v) { S.brightness = v / 100; });
    bindRange('tn-size', function (v) { S.cloudSize = v / 100; });
    bindRange('tn-speed', function (v) { S.speed = v / 100; });
    bindRange('tn-cell', function (v) { S.cellSize = v; });
    bindRange('tn-pden', function (v) { S.pointerDensity = v / 100; });
    bindRange('tn-descent', function (v) { S.descentMs = v; });
    var pn = $('tn-ptr');
    if (pn) pn.addEventListener('change', function () { S.pointer = !!pn.checked; saveSettings(); applySettings(); });
    var bn = $('tn-boot');
    if (bn) bn.addEventListener('change', function () { S.boot = !!bn.checked; saveSettings(); });
    var prev = $('tn-preview-boot');
    if (prev) prev.addEventListener('click', function () {
      closeTune();
      setTimeout(function () { bootScreen(true); }, 60);
    });
    var chBtns = n.querySelectorAll('.ed-tn-ch');
    for (var ci = 0; ci < chBtns.length; ci++) {
      chBtns[ci].addEventListener('click', function () {
        setChannel(this.getAttribute('data-ch'));
      });
    }
    var closeBtn = $('tn-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeTune);
      closeBtn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); closeTune(); }
      });
    }
    var doneBtn = $('tn-done');
    if (doneBtn) doneBtn.addEventListener('click', closeTune);
    var resetBtn = $('tn-reset');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      resetSettings();
      syncTune();
      applySettings();
    });
    n.addEventListener('pointerdown', function (e) { if (e.target === n) closeTune(); });
  }
  function applySettings() {
    try { D.documentElement.dataset.edChannel = S.channel; } catch (e) {}
    // 桌面端标题栏三个系统键的颜色由 preload 探针 span 的 computed 值决定，探针只在
    // body 的 style / data-ds-dark-theme 属性或 head 变动时重发 IPC；换频道只改 html 属性，
    // 所以这里轻推一下 body style，让标题栏 overlay 立刻跟着频道变色。
    try {
      if (D.body) D.body.style.setProperty('--ed-ch-tick', String(Date.now()));
    } catch (e) {}
    try { if (mainPainter) mainPainter.refresh(); } catch (e) {}
    try { if (ptrFx) ptrFx.setEnabled(!!S.pointer && !reduceMotion); } catch (e) {}
    // 频道切换会改变精灵调色板（如 70s 皮革衣服）与 CSS 滤镜，立刻重绘挂件小人
    try { if (canvas && ctx2d) drawSpriteNow(); } catch (e) {}
    scheduleSignalGlitch();
    syncTune();
  }
  // 50s 偶发信号抖动：每 12–20 秒随机一次，html 轻抖 ~0.11s + 一条水平撕裂亮线
  var glitchTimer = 0;
  function scheduleSignalGlitch() {
    if (glitchTimer) { clearTimeout(glitchTimer); glitchTimer = 0; }
    try { D.documentElement.classList.remove('ed-glitch'); } catch (e) {}
    if (reduceMotion || S.channel !== '50s') return;
    function arm() {
      glitchTimer = setTimeout(function () {
        if (reduceMotion || S.channel !== '50s') { scheduleSignalGlitch(); return; }
        try {
          var tear = $('edith-tear');
          if (!tear) { tear = el('div'); tear.id = 'edith-tear'; (D.documentElement || D).appendChild(tear); }
          tear.style.top = Math.round(18 + Math.random() * 64) + 'vh';
          D.documentElement.classList.remove('ed-glitch');
          void D.documentElement.offsetWidth;
          D.documentElement.classList.add('ed-glitch');
          setTimeout(function () { D.documentElement.classList.remove('ed-glitch'); }, 130);
        } catch (e) {}
        arm();
      }, 12000 + Math.random() * 8000);
    }
    arm();
  }
  // 检测 DSH 是否正在流式生成（发送按钮变成「停止生成 / Stop generating」）
  var thinkingOn = false;
  function checkStreaming() {
    var on = false;
    try {
      var btns = D.querySelectorAll('button[class*="_primary"]');
      for (var i = 0; i < btns.length; i++) {
        var lb = btns[i].getAttribute('aria-label') || '';
        if (lb.indexOf('停止') >= 0 || /stop/i.test(lb)) { on = true; break; }
      }
    } catch (e) {}
    if (on !== thinkingOn) {
      thinkingOn = on;
      try { D.documentElement.classList.toggle('ed-thinking', on); } catch (e) {}
    }
  }
  function channelFlash() {
    if (reduceMotion) return;
    if (S.channel === '50s') return; // 50s 切入用雪花密度爆表代替白闪，更自然
    var f = $('edith-chsw');
    if (!f) { f = el('div'); f.id = 'edith-chsw'; (D.documentElement || D).appendChild(f); }
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
    clearTimeout(f._t);
    f._t = setTimeout(function () { f.classList.remove('on'); }, 300);
  }
  function setChannel(id) {
    if (!isChannelId(id) || S.channel === id) return;
    S.channel = id;
    if (id === '50s') snowBurstUntil = performance.now() + 260;
    else snowBurstUntil = 0;
    try { D.documentElement.classList.remove('ed-glitch'); } catch (e) {}
    saveSettings();
    applySettings();
    channelFlash();
  }
  function cycleChannel() {
    var i = CHANNEL_ORDER.indexOf(S.channel);
    setChannel(CHANNEL_ORDER[(i + 1) % CHANNEL_ORDER.length]);
  }
  var tunePrevFocus = null;
  function openTune() {
    ensureTune();
    try { if (st.panelOpen) togglePanel(false); } catch (e) {}
    hideBubble();
    syncTune();
    var n = $('edith-tune');
    if (n) {
      tunePrevFocus = D.activeElement;
      n.classList.add('open');
      // 焦点移入对话框（当前频道按钮），关闭时还给原来的元素
      try {
        var f = n.querySelector('.ed-tn-ch.on') || n.querySelector('button');
        if (f && f.focus) f.focus();
      } catch (e) {}
    }
  }
  function closeTune() {
    var n = $('edith-tune');
    if (n && n.classList.contains('open')) {
      n.classList.remove('open');
      try { if (tunePrevFocus && tunePrevFocus.focus) tunePrevFocus.focus(); } catch (e) {}
      tunePrevFocus = null;
    }
  }

  // ═══ 6. 挂件 ═══════════════════════════════════════════════════════════
  var WIDGET_HTML =
    '<div id="edith-bubble"><div class="ed-talk cur"><div class="ed-en"></div><div class="ed-cn"></div></div></div>' +
    '<canvas id="edith-fx" width="240" height="120"></canvas>' +
    '<div id="edith-stage"><canvas id="edith-sprite" width="75" height="111" tabindex="0" role="button" aria-label="EDITH · 点击查看余额与用量，按住拖动"></canvas></div>' +
    '<div id="edith-hud" role="button" tabindex="0" aria-label="EDITH 状态栏">EDITH // LINKING…</div>' +
    '<div id="edith-panel">' +
      '<div class="ed-head"><span>EDITH // VISION LINK</span><span class="ed-x" id="ed-close">×</span></div>' +
      '<div class="ed-body">' +
        '<div class="ed-row"><span class="k">BALANCE · 余额</span><span class="k" id="ed-src"></span></div>' +
        '<div class="ed-big" id="ed-bal"><small>¥</small>--</div>' +
        '<div class="ed-sub">赠金 <b id="ed-bonus">--</b> · 充值 <b id="ed-top">--</b></div>' +
        '<div class="ed-days" id="ed-days"></div>' +
        '<div class="ed-grid">' +
          '<div class="ed-cell"><span class="k">TODAY 今日已用</span><b class="cy" id="ed-today">--</b></div>' +
          '<div class="ed-cell"><span class="k">7 DAYS 近七日</span><b class="cy" id="ed-week">--</b></div>' +
          '<div class="ed-cell"><span class="k">TOKENS 今日</span><b id="ed-tokens">--</b></div>' +
          '<div class="ed-cell"><span class="k">TURNS 今日轮数</span><b id="ed-turns">--</b></div>' +
          '<div class="ed-cell wide"><span class="k">LAST TURN 上一轮消耗</span><b class="pk" id="ed-last">--</b></div>' +
        '</div>' +
        '<div class="ed-peak-row"><span>时段 <b id="ed-peak">--</b></span><span id="ed-next">--</span></div>' +
        '<div class="ed-peak-row"><span>更新 <b id="ed-updated">--</b></span><span>会话估算 · CNY</span></div>' +
        '<div class="ed-err" id="ed-err"></div>' +
      '</div>' +
      '<div class="ed-btns">' +
        '<button class="ed-btn" id="ed-refresh" type="button">SCAN · 刷新</button>' +
        '<button class="ed-btn ed-btn-alt" id="ed-tune-open" type="button">TUNE · 调节</button>' +
      '</div>' +
      '<div class="ed-foot">EDITH · VISION SENT ME</div>' +
    '</div>';

  var widget = null;
  var stage = null, canvas = null, ctx2d = null, fx = null, fx2d = null;
  var bubbleEl = null, panelEl = null, hudEl = null;
  var st = {
    held: false, panelOpen: false, blink: false, flip: true,
    sprite: 'stand', data: null, loading: false, lastFetch: 0, seq: 0,
    bubbleTimer: 0, bubbleIdx: 0, error: '',
  };
  // 面板自动关闭相关（在下面定义）
  var PANEL_AUTO_MS = 15000;
  var panelAutoTimer = 0;

  function formatMoney(n, digits) {
    if (n == null || !isFinite(Number(n))) return '--';
    var d = digits == null ? 2 : digits;
    var v = Number(n);
    return (v < 0 ? '-¥' : '¥') + Math.abs(v).toFixed(d);
  }
  function formatTok(n) {
    if (n == null || !isFinite(Number(n))) return '--';
    try { return Math.round(Number(n)).toLocaleString('en-US'); } catch (e) { return String(Math.round(Number(n))); }
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function hhmmss(ts) { try { var d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()); } catch (e) { return '--'; } }
  function hhmm(ts) { try { var d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); } catch (e) { return '--'; } }

  // ── sprite 绘制（挂件内） ────────────────────────────────────────────────
  var SPRITE_SCALE = 3;
  function drawSpriteNow() {
    if (!canvas || !ctx2d || !SP) return;
    var name = st.held ? 'parachute' : (st.panelOpen ? 'point' : 'stand');
    var sp = SP[name] || SP.stand;
    if (!sp) return;
    var Sc = SPRITE_SCALE;
    var w = sp.w * Sc, h = sp.h * Sc;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx2d.imageSmoothingEnabled = false;
    ctx2d.clearRect(0, 0, w, h);
    var pal = sp.pal || SP.pal || {};
    var spriteOver = getChannel().spritePal || null;
    var rows = sp.rows || [];
    var blink = st.blink && !st.held && name !== 'parachute';
    for (var j = 0; j < rows.length; j++) {
      var row = rows[j];
      for (var i = 0; i < row.length; i++) {
        var ch = row.charAt(i);
        if (!ch || ch === '.') continue;
        var px = i * Sc, py = j * Sc;
        if (blink && j === 10 && ((i >= 9 && i <= 12) || (i >= 14 && i <= 17))) {
          ctx2d.fillStyle = pal.N || '#15186c';
          ctx2d.fillRect(px, py, Sc, Sc);
          continue;
        }
        var col = (spriteOver && spriteOver[ch]) || pal[ch];
        if (!col) continue;
        ctx2d.fillStyle = col;
        ctx2d.fillRect(px, py, Sc, Sc);
      }
    }
    drawSpriteDetails(ctx2d, name, sp, 0, 0, Sc, pal, blink);
    st.sprite = name;
    // 降低动态效果：不跑悬浮/摇摆循环，只在状态切换（开合面板、按住/松开、换台）时校正翻转
    if (reduceMotion) applyStageTransform(0, 0);
  }

  function applyStageTransform(dx, dy) {
    if (!canvas) return;
    var flip = (st.panelOpen && !st.held) ? -1 : 1;
    var tr = 'translate(' + dx + 'px,' + dy + 'px)';
    if (flip < 0) tr += ' scaleX(-1)';
    canvas.style.transform = tr;
  }

  // ── 烟尘粒子（挂件落地） ─────────────────────────────────────────────────
  var dustRaf = 0;
  function spawnDust() {
    if (!fx || !fx2d) return;
    if (dustRaf) { cancelAnimationFrame(dustRaf); dustRaf = 0; }
    fx2d.clearRect(0, 0, 240, 120);
    if (reduceMotion) return;
    var parts = [];
    var chDust = getChannel();
    var cols = chDust.dustColors || ['#fee2c2', '#aef4f3', '#ffa9c9', '#f5f6f1', '#45c8e8', '#c9b6e8'];
    var puffCols = chDust.cloudSmoke || ['#ffd7e8', '#ffffff'];
    var i;
    for (i = 0; i < 42; i++) {
      var dir = i % 2 === 0 ? -1 : 1;
      parts.push({
        x: 120 + dir * (4 + Math.random() * 22),
        y: 112 + (Math.random() * 6 - 3),
        vx: dir * (30 + Math.random() * 110),
        vy: -(12 + Math.random() * 62),
        g: 190 + Math.random() * 160,
        life: 0.34 + Math.random() * 0.32,
        age: 0,
        size: [3, 4, 6][Math.floor(Math.random() * 3)],
        col: cols[Math.floor(Math.random() * cols.length)],
      });
    }
    for (i = 0; i < 8; i++) {
      var d2 = i < 4 ? -1 : 1;
      parts.push({
        x: 120 + d2 * (16 + (i % 4) * 9),
        y: 110 + (i % 2) * 3,
        vx: d2 * (10 + Math.random() * 16),
        vy: -(2 + Math.random() * 8),
        g: -6,
        life: 0.42 + Math.random() * 0.16,
        age: 0,
        size: 6 + (i % 3) * 2,
        col: puffCols[i % 2],
      });
    }
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.045, (now - last) / 1000); last = now;
      fx2d.clearRect(0, 0, 240, 120);
      var alive = false;
      for (var k = 0; k < parts.length; k++) {
        var p = parts[k];
        p.age += dt;
        if (p.age >= p.life) continue;
        alive = true;
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > 112 - p.size) { p.y = 112 - p.size; p.vy *= -0.32; p.vx *= 0.72; }
        var a = 1 - p.age / p.life;
        fx2d.globalAlpha = Math.max(0, Math.min(1, a * 1.25));
        fx2d.fillStyle = p.col;
        fx2d.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, p.size, p.size);
      }
      fx2d.globalAlpha = 1;
      if (alive) dustRaf = requestAnimationFrame(tick);
      else { dustRaf = 0; fx2d.clearRect(0, 0, 240, 120); }
    }
    dustRaf = requestAnimationFrame(tick);
  }

  // ── 气泡 ────────────────────────────────────────────────────────────────
  var LINES = [
    ['HELLO. VISION SENT ME. I\'M EDITH!', '你好，幻视派我来的。我是 EDITH。'],
    ['BALANCE SCAN COMPLETE.', '余额扫描完成。'],
    ['I AM ALWAYS WATCHING THE METER.', '我会一直盯着你的用量表。'],
    ['HOLD ON TIGHT. I WILL CARRY YOU DOWN.', '抓稳了，我带你降落。'],
    ['TOUCHDOWN.', '着陆成功。'],
    ['LINK ESTABLISHED.', '连接已建立。'],
    ['ALL SYSTEMS NOMINAL.', '全部系统正常。'],
    ['JUST A PIXEL. STILL HERE.', '只是一粒像素，但我一直都在。'],
  ];
  function showBubble(idx, duration) {
    if (!bubbleEl) return;
    var pair = LINES[((idx == null ? st.bubbleIdx : idx) % LINES.length + LINES.length) % LINES.length];
    var en = bubbleEl.querySelector('.ed-en');
    var cn = bubbleEl.querySelector('.ed-cn');
    if (en) en.textContent = pair[0];
    if (cn) cn.textContent = pair[1];
    bubbleEl.classList.add('show');
    if (st.bubbleTimer) clearTimeout(st.bubbleTimer);
    st.bubbleTimer = setTimeout(function () {
      if (bubbleEl) bubbleEl.classList.remove('show');
      st.bubbleTimer = 0;
    }, duration || 5200);
  }
  function hideBubble() {
    if (!bubbleEl) return;
    bubbleEl.classList.remove('show');
    if (st.bubbleTimer) { clearTimeout(st.bubbleTimer); st.bubbleTimer = 0; }
  }

  // ── 面板 ────────────────────────────────────────────────────────────────
  function renderPanel() {
    if (!panelEl) return;
    var d = st.data;
    var balOk = !!(d && d.ok && d.balance && d.balance.ok);
    var b = (d && d.balance) || {};
    var u = (d && d.usage) || {};
    var pk = (d && d.peak) || {};
    var byId = function (id) { return panelEl.querySelector('#' + id); };
    var set = function (id, txt) { var n = byId(id); if (n) n.textContent = txt; };

    // 余额与柱状图全部用 DOM API + textContent 生成，不拼 innerHTML
    var balEl = byId('ed-bal');
    var setBalance = function (txt) {
      if (!balEl) return;
      while (balEl.firstChild) balEl.removeChild(balEl.firstChild);
      var sm = D.createElement('small'); sm.textContent = '¥';
      balEl.appendChild(sm);
      balEl.appendChild(D.createTextNode(txt));
    };
    if (balOk) {
      var v = Number(b.totalBalance);
      setBalance(isFinite(v) ? (v < 0 ? '-' : '') + Math.abs(v).toFixed(2) : '--');
    } else setBalance('--');
    set('ed-src', balOk ? (b.source === 'account' ? 'DSH ACCOUNT' : 'API KEY') : '');
    set('ed-bonus', balOk ? formatMoney(b.bonusBalance, 2) : '--');
    set('ed-top', balOk ? formatMoney(b.rechargeBalance, 2) : '--');

    var daysBox = byId('ed-days');
    if (daysBox) {
      var days = Array.isArray(u.days7) ? u.days7.slice().reverse() : [];
      var max = 0;
      for (var i = 0; i < days.length; i++) max = Math.max(max, Number(days[i] && days[i].amount) || 0);
      while (daysBox.firstChild) daysBox.removeChild(daysBox.firstChild);
      for (var j = 0; j < 7; j++) {
        var row = days[j] || { amount: 0 };
        var amt = Number(row.amount) || 0;
        var hgt = max > 0 ? Math.max(2, Math.round((amt / max) * 24)) : 2;
        var bar = D.createElement('i');
        if (j === days.length - 1) bar.className = 'today';
        bar.style.height = hgt + 'px';
        bar.title = String(row.date || '');
        daysBox.appendChild(bar);
      }
    }
    set('ed-today', u.today ? formatMoney(u.today.amount, 3) : '--');
    set('ed-week', u.total7 != null ? formatMoney(u.total7, 2) : '--');
    set('ed-tokens', u.today ? formatTok(u.today.tokens) : '--');
    set('ed-turns', u.today && u.today.events != null ? String(u.today.events) : '--');
    var lt = u.lastTurn;
    set('ed-last', lt ? (formatTok(lt.tokens) + ' tok · ' + formatMoney(lt.amount, 3)) : '--');

    if (d && d.ok && pk) {
      set('ed-peak', pk.isPeak ? 'PEAK 高峰 ×2' : 'VALLEY 空闲');
      set('ed-next', pk.nextChangeAt ? (hhmm(pk.nextChangeAt * 1000) + ' 切换') : '--');
    } else {
      set('ed-peak', '--');
      set('ed-next', '--');
    }
    set('ed-updated', d && d.ts ? hhmmss(d.ts) : '--');

    var errEl = byId('ed-err');
    if (errEl) {
      var msg = '';
      if (st.error) msg = st.error;
      else if (d && d.ok && d.balance && !d.balance.ok) msg = String(d.balance.error || '余额读取失败').slice(0, 220);
      else if (d && !d.ok) msg = String(d.error || '宿主数据服务不可用').slice(0, 220);
      errEl.textContent = msg;
    }
  }

  function renderHud() {
    if (!hudEl) return;
    if (st.loading && !st.data) {
      hudEl.innerHTML = 'EDITH // LINKING…';
      return;
    }
    var d = st.data;
    var balOk = !!(d && d.ok && d.balance && d.balance.ok);
    if (!d || !d.ok) {
      hudEl.innerHTML = '<span class="ed-off">EDITH // OFFLINE</span>';
      return;
    }
    var balTxt = balOk ? Math.abs(Number(d.balance.totalBalance)).toFixed(2) : '--';
    if (balOk && Number(d.balance.totalBalance) < 0) balTxt = '-' + balTxt;
    var todayTxt = d.usage && d.usage.today ? Number(d.usage.today.amount).toFixed(2) : '--';
    hudEl.innerHTML =
      '<span class="ed-v">¥' + balTxt + '</span>' +
      '<span class="ed-sep">·</span>' +
      '今日 <span class="ed-t">¥' + todayTxt + '</span>';
    hudEl.title = balOk
      ? '余额 ' + formatMoney(d.balance.totalBalance, 2) + ' · 今日已用 ' + formatMoney(d.usage && d.usage.today && d.usage.today.amount, 3)
      : '余额读取失败（点击查看详情）';
  }

  function fetchState(force) {
    if (st.loading) return; // 同一时间只允许一个请求在飞，避免旧响应覆盖新数据
    st.loading = true;
    var seq = ++st.seq;
    if (!st.data) renderHud();
    var url = '/dsh-edith/state.json' + (force ? '?refresh=1' : '');
    var done = function () {
      st.loading = false;
      var btn = panelEl && $('ed-refresh');
      if (btn) { btn.classList.remove('busy'); btn.textContent = 'SCAN · 刷新'; }
    };
    fetch(url, { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (j) {
        if (seq !== st.seq) return; // 只认最后一次请求的结果
        st.data = j;
        st.lastFetch = Date.now();
        st.error = '';
      })
      .catch(function (err) {
        if (seq !== st.seq) return;
        st.error = 'EDITH LINK ERROR · ' + String((err && err.message) || err);
      })
      .then(function () {
        if (seq !== st.seq) return;
        done();
        renderHud();
        renderPanel();
      });
  }

  // 面板自动关闭：打开后 15 秒自动收起（拖动期间暂停计时，松手后重新计时；点刷新重置 15 秒）
  function clearPanelAuto() {
    if (panelAutoTimer) { clearTimeout(panelAutoTimer); panelAutoTimer = 0; }
  }
  function armPanelAuto(ms) {
    clearPanelAuto();
    if (!st.panelOpen) return;
    panelAutoTimer = setTimeout(function () {
      panelAutoTimer = 0;
      if (st.panelOpen) togglePanel(false);
    }, ms == null ? PANEL_AUTO_MS : ms);
  }
  function togglePanel(open) {
    if (!panelEl) return;
    var next = open == null ? !st.panelOpen : !!open;
    st.panelOpen = next;
    panelEl.classList.toggle('open', next);
    if (next) {
      hideBubble();
      renderPanel();
      if (!st.data || Date.now() - st.lastFetch > 20000) fetchState(false);
      armPanelAuto(PANEL_AUTO_MS);
    } else {
      clearPanelAuto();
    }
    drawSpriteNow();
  }

  // ── 拖拽 / 降落伞 / 落地 ────────────────────────────────────────────────
  var drag = null;
  function currentBounds() {
    var ww = W.innerWidth || 1280, wh = W.innerHeight || 800;
    var bw = widget ? widget.offsetWidth : 168, bh = widget ? widget.offsetHeight : 170;
    return { maxL: Math.max(4, ww - bw - 4), maxT: Math.max(4, wh - bh - 4) };
  }
  function clampPos(left, top) {
    var b = currentBounds();
    return { left: Math.max(4, Math.min(b.maxL, left)), top: Math.max(4, Math.min(b.maxT, top)) };
  }
  function savePos() {
    if (!widget) return;
    if (widget.style.left && widget.style.left !== 'auto') {
      var r = widget.getBoundingClientRect();
      lsSet('dsh-edith-pos', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
    }
  }
  function onPointerDown(e) {
    if (drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    var rect = widget.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      sx: e.clientX, sy: e.clientY,
      ox: e.clientX - rect.left, oy: e.clientY - rect.top,
      moved: 0, t0: performance.now(),
    };
    st.held = true;
    clearPanelAuto();
    widget.classList.add('ed-dragging');
    widget.style.left = Math.round(rect.left) + 'px';
    widget.style.top = Math.round(rect.top) + 'px';
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    hideBubble();
    drawSpriteNow();
  }
  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > drag.moved) drag.moved = dist;
    if (drag.moved > 3) {
      var p = clampPos(e.clientX - drag.ox, e.clientY - drag.oy);
      widget.style.left = Math.round(p.left) + 'px';
      widget.style.top = Math.round(p.top) + 'px';
    }
  }
  function onPointerUp(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var d = drag;
    drag = null;
    var wasClick = d.moved < 6 && (performance.now() - d.t0) < 420;
    st.held = false;
    widget.classList.remove('ed-dragging');
    try { stage.releasePointerCapture(d.id); } catch (err) {}
    spawnDust();
    if (wasClick) {
      togglePanel();
      if (st.panelOpen) hideBubble();
      else showBubble(4, 2400);
    } else {
      savePos();
      showBubble(4, 2200);
      drawSpriteNow();
      if (st.panelOpen) armPanelAuto(PANEL_AUTO_MS);
    }
  }
  function onKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      togglePanel();
    }
  }

  function bindWidget() {
    widget = $('edith-widget');
    if (!widget) return;
    stage = $('edith-stage');
    canvas = $('edith-sprite');
    ctx2d = canvas && canvas.getContext('2d');
    fx = $('edith-fx');
    fx2d = fx && fx.getContext('2d');
    bubbleEl = $('edith-bubble');
    panelEl = $('edith-panel');
    hudEl = $('edith-hud');

    try {
      var saved = JSON.parse(lsGet('dsh-edith-pos') || 'null');
      if (saved && isFinite(saved.left) && isFinite(saved.top)) {
        var p = clampPos(saved.left, saved.top);
        widget.style.left = Math.round(p.left) + 'px';
        widget.style.top = Math.round(p.top) + 'px';
        widget.style.right = 'auto';
        widget.style.bottom = 'auto';
      }
    } catch (e) {}

    if (stage) {
      stage.addEventListener('pointerdown', onPointerDown);
      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerup', onPointerUp);
      stage.addEventListener('pointercancel', onPointerUp);
      stage.addEventListener('lostpointercapture', function (e) { if (drag && e.pointerId === drag.id) onPointerUp(e); });
    }
    if (canvas) {
      canvas.addEventListener('keydown', onKeyDown);
      canvas.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }
    if (hudEl) {
      hudEl.addEventListener('click', function (e) {
        e.stopPropagation();
        togglePanel();
        if (st.panelOpen) hideBubble();
        else showBubble(4, 2200);
      });
      hudEl.addEventListener('keydown', onKeyDown);
    }
    var closeBtn = $('ed-close');
    if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); togglePanel(false); });
    var refreshBtn = $('ed-refresh');
    if (refreshBtn) refreshBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (st.loading || refreshBtn.classList.contains('busy')) return;
      refreshBtn.classList.add('busy');
      refreshBtn.textContent = 'SCANNING…';
      fetchState(true);
      armPanelAuto(PANEL_AUTO_MS);
    });
    var tuneBtn = $('ed-tune-open');
    if (tuneBtn) tuneBtn.addEventListener('click', function (e) { e.stopPropagation(); openTune(); });
    if (panelEl) panelEl.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

    W.addEventListener('resize', function () {
      if (widget && widget.style.left && widget.style.left !== 'auto') {
        var r = widget.getBoundingClientRect();
        var p = clampPos(r.left, r.top);
        widget.style.left = Math.round(p.left) + 'px';
        widget.style.top = Math.round(p.top) + 'px';
      }
    });

    drawSpriteNow();

    if (reduceMotion) {
      // 降低动态效果：不做呼吸浮动 / 小跳 / 眨眼，也不常驻 rAF（变换在 drawSpriteNow 里随状态同步）
      applyStageTransform(0, 0);
    } else {
      var nextBlink = performance.now() + 2200 + Math.random() * 1800;
      var blinkUntil = 0;
      var nextHop = performance.now() + 4200 + Math.random() * 3200;
      var hopStart = -1;
      function frame(now) {
        if (!D.hidden && canvas) {
          var dx = 0, dy = 0;
          if (st.held) {
            var t = now / 1000;
            dx = Math.round(Math.sin(t * 2.3) * 3);
            dy = Math.round(Math.sin(t * 1.7) * 2);
          } else {
            dy += Math.round(Math.sin(now / 880) * 1.4);
            if (now > nextHop) { hopStart = now; nextHop = now + 3600 + Math.random() * 4200; }
            if (hopStart >= 0) {
              var p = (now - hopStart) / 380;
              if (p >= 1) hopStart = -1;
              else {
                var seq = [-4, -8, -7, -3];
                dy += seq[Math.min(3, Math.floor(p * 4))] || 0;
              }
            }
            if (!st.blink && now > nextBlink) {
              st.blink = true; blinkUntil = now + 130; nextBlink = now + 2400 + Math.random() * 3200;
              drawSpriteNow();
            }
            if (st.blink && now >= blinkUntil) { st.blink = false; drawSpriteNow(); }
          }
          applyStageTransform(dx, dy);
        }
        W.requestAnimationFrame(frame);
      }
      W.requestAnimationFrame(frame);
    }

    setTimeout(function () { showBubble(st.bubbleIdx++, 5600); }, 600);
    setInterval(function () {
      if (D.hidden || st.held || st.panelOpen) return;
      if (bubbleEl && bubbleEl.classList.contains('show')) return;
      if ($('edith-tune') && $('edith-tune').classList.contains('open')) return;
      if ($('edith-boot')) return;
      showBubble(st.bubbleIdx++, 5200);
    }, 26000);

    fetchState(false);
    setInterval(function () {
      if (D.hidden) return;
      if (Date.now() - st.lastFetch > 40000) fetchState(false);
    }, 15000);
    D.addEventListener('visibilitychange', function () {
      if (!D.hidden && Date.now() - st.lastFetch > 25000) fetchState(false);
    });
  }

  function mountWidget() {
    try {
      if (!D.body) return;
      remove('edith-widget');
      widget = el('div');
      widget.id = 'edith-widget';
      widget.innerHTML = WIDGET_HTML;
      D.body.appendChild(widget);
      bindWidget();
    } catch (e) {
      // 挂件失败不影响主题样式
    }
  }

  // 快捷键：Ctrl+Alt+E 开关调节页；Ctrl+Alt+C 换台；ESC 关闭调节页
  // 输入框/可编辑区域里不抢快捷键；AltGr 在 Windows 上会被报成 Ctrl+Alt，用 AltGraph 状态排除
  function isTypingTarget(t) {
    if (!t || t.nodeType !== 1) return false;
    var tag = t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (t.isContentEditable) return true;
    try { return !!(t.closest && t.closest('[role="textbox"], [contenteditable="true"], [contenteditable=""]')); } catch (e) { return false; }
  }
  try {
    D.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return; // 输入法组合中不响应
      var altGraph = false;
      try { altGraph = typeof e.getModifierState === 'function' && e.getModifierState('AltGraph'); } catch (err) {}
      if (e.ctrlKey && e.altKey && !altGraph) {
        if (e.repeat) return;
        // 调节页自己只有滑块/按钮，没有文字输入：焦点在调节页里时快捷键照常可用
        var tuneEl = $('edith-tune');
        var inTune = !!(tuneEl && e.target && tuneEl.contains && tuneEl.contains(e.target));
        if (isTypingTarget(e.target) && !inTune) return;
        if (e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          if (tuneEl && tuneEl.classList.contains('open')) closeTune();
          else openTune();
        } else if (e.key === 'c' || e.key === 'C') {
          e.preventDefault();
          cycleChannel();
        }
      } else if (e.key === 'Escape') {
        var n2 = $('edith-tune');
        if (n2 && n2.classList.contains('open')) closeTune();
      }
    });
  } catch (e) {}

  // 50s 信号抖动定时 + 流式输出监测（每 500ms 看一次主按钮是不是「停止生成」）
  try {
    scheduleSignalGlitch();
    checkStreaming();
    W.setInterval(checkStreaming, 500);
  } catch (e) {}

  // 开屏（在挂件之前启动；settings.boot=false 时跳过）
  bootScreen(false);

  if (D.readyState === 'loading') {
    D.addEventListener('DOMContentLoaded', mountWidget, { once: true });
  } else {
    mountWidget();
  }
})();
