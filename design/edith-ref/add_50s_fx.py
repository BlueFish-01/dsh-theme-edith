import base64, io, os, random
from PIL import Image, ImageDraw

base = os.path.dirname(os.path.abspath(__file__))
css_path = os.path.join(base, '..', 'dsh-theme-edith', 'theme', 'edith.css')

# --- glass dust texture (96x96, very low alpha; no scratches) ---
random.seed(5050)
W = H = 96
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
for _ in range(70):
    x = random.randrange(W); y = random.randrange(H)
    if random.random() < 0.55:
        col = (34, 29, 22, random.randint(16, 40))
    else:
        col = (255, 250, 240, random.randint(14, 36))
    if random.random() < 0.12:
        d.rectangle([x, y, x + 1, y + 1], fill=col)
    else:
        d.point((x, y), fill=col)
buf = io.BytesIO()
im.save(buf, format='PNG', optimize=True)
png = buf.getvalue()
open(os.path.join(base, 'glass-noise.png'), 'wb').write(png)
b64 = base64.b64encode(png).decode('ascii')
print('noise png bytes', len(png), 'b64', len(b64))

block = '''/* ═══ 50s 玻璃质感 / 信号动态（反光、微尘、边缘弧光、偶发抖动、思考波动）═══ */
html[data-ed-channel="50s"] #edith-crt::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(118deg, rgba(255, 255, 255, 0) 8%, rgba(255, 255, 255, .045) 18%, rgba(255, 255, 255, .02) 27%, rgba(255, 255, 255, 0) 38%),
    linear-gradient(298deg, rgba(255, 255, 255, 0) 62%, rgba(255, 255, 255, .032) 74%, rgba(255, 255, 255, 0) 84%),
    url("data:image/png;base64,__NOISE__") repeat,
    radial-gradient(120% 48px at 50% -8%, rgba(255, 255, 255, .30) 0%, rgba(255, 255, 255, .08) 40%, transparent 72%),
    radial-gradient(120% 64px at 50% 108%, rgba(30, 24, 15, .32) 0%, rgba(30, 24, 15, .09) 46%, transparent 78%),
    radial-gradient(46px 120% at -4% 50%, rgba(30, 24, 15, .16) 0%, transparent 72%),
    radial-gradient(46px 120% at 104% 50%, rgba(30, 24, 15, .16) 0%, transparent 72%);
  background-size: auto, auto, 96px 96px, auto, auto, auto, auto;
}
html[data-ed-channel="50s"] #edith-tear {
  position: fixed;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 1401;
  display: none;
  pointer-events: none;
  background: rgba(246, 243, 236, .55);
  box-shadow: 0 1px 0 rgba(30, 26, 20, .20), 0 -1px 0 rgba(30, 26, 20, .10), 0 0 10px rgba(255, 250, 240, .30);
}
html[data-ed-channel="50s"].ed-glitch #edith-tear { display: block; }
html[data-ed-channel="50s"].ed-glitch { animation: ed-jit .11s steps(2) 1 both; }
@keyframes ed-jit {
  0% { transform: translateX(0); }
  22% { transform: translateX(2px); }
  46% { transform: translateX(-1px); }
  70% { transform: translateX(1px); }
  100% { transform: translateX(0); }
}
/* 思考 / 流式输出时：50s hum bar 扫得更快更亮，像信号被占用 */
html[data-ed-channel="50s"].ed-thinking #edith-crt::before {
  animation-duration: 3.2s;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, .19) 45%, rgba(18, 16, 12, .10) 60%, rgba(255, 255, 255, 0));
}
@media (prefers-reduced-motion: reduce) {
  html[data-ed-channel="50s"].ed-glitch { animation: none; }
  html[data-ed-channel="50s"].ed-glitch #edith-tear { display: none !important; }
}

'''.replace('__NOISE__', b64)

css = open(css_path, encoding='utf-8').read()
marker = '/* —— 两个亮色频道共用：DSH 契约 token —— */'
start_marker = '/* ═══ 50s 玻璃质感 / 信号动态'
# remove previous inserted block if re-run
if start_marker in css:
    i = css.index(start_marker)
    j = css.index(marker, i)
    css = css[:i] + css[j:]
assert marker in css, 'marker not found'
css = css.replace(marker, block + marker, 1)
open(css_path, 'w', encoding='utf-8').write(css)
print('css updated, size', len(css))
