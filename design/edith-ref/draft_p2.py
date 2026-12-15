from PIL import Image, ImageDraw
import json, os
base = os.path.dirname(os.path.abspath(__file__))
pal = json.load(open(os.path.join(base, 'sprite-stand.json')))['pal']
PAL = {k: tuple(int(v[i:i+2], 16) for i in (1, 3, 5)) for k, v in pal.items()}
stand = json.load(open(os.path.join(base, 'sprite-stand-v3.json')))['rows']
W, H = 29, 37
rows = []
for ky in range(H):
    row = list(stand[ky] + '.' * (W - len(stand[ky])))
    rows.append(row)
def put(kx0, ky, s):
    for i, ch in enumerate(s):
        if ch == '.': continue
        rows[ky][kx0 + i] = ch
# clear ONLY the raised right-arm cells of stand v3 (do NOT touch the glasses/head on the right)
ARM_LIMIT = {11: 22, 12: 21, 13: 20, 14: 19, 15: 18}
for ky, kmin in ARM_LIMIT.items():
    for kx in range(kmin, W):
        rows[ky][kx] = '.'
# old arm cells rows 16..20 kx>=18
for ky in range(16, 21):
    for kx in range(18, W):
        rows[ky][kx] = '.'
# row16: top outline of pointing hand
put(23, 16, 'NNNNN')
# row17: arm top outline 18..23, finger white 24..27, right outline 28
put(18, 17, 'NNNNNNSSSSN')
# row18: sleeve cyan 14..22, palm white 23..25, outline 26..27
put(14, 18, 'BBBBBBBBBSSSNN')
# row19: sleeve bottom edge: cyan 14..15 (body), outline 16..22, palm white 23..24, outline 25
put(16, 19, 'NNNNNNNSSN')
# row20: hand bottom outline at 23..24
put(23, 20, 'NN')
point = [''.join(r) for r in rows]
for i, r in enumerate(point): print(f'{i:2d} {r}')

# connectivity check
occ = lambda x, y: 0 <= y < H and 0 <= x < W and point[y][x] != '.'
pts = [(x, y) for y in range(H) for x in range(W) if occ(x, y)]
seen = {pts[0]}; st = [pts[0]]
while st:
    x, y = st.pop()
    for n in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
        if occ(*n) and n not in seen:
            seen.add(n); st.append(n)
print('point pixels', len(pts), 'stray', [p for p in pts if p not in seen])
json.dump({'w': W, 'h': H, 'pal': pal, 'rows': point}, open(os.path.join(base, 'sprite-point-v4.json'), 'w'), indent=1)

# render
S = 12
def render(rows_in, w):
    img = Image.new('RGB', (w * S, H * S), (216, 151, 216))
    d = ImageDraw.Draw(img)
    for j, r in enumerate(rows_in):
        for i, ch in enumerate(r):
            if ch == '.' or ch not in PAL: continue
            d.rectangle([i*S, j*S, (i+1)*S-1, (j+1)*S-1], fill=PAL[ch])
    for kx in (10, 15):
        cx = (kx + 0.5) * S; cy = 10.5 * S; half = S * 0.29
        d.rectangle([round(cx-half), round(cy-half), round(cx+half)-1, round(cy+half)-1], fill=PAL['N'])
    d.rectangle([int(12.2*S), int(13.56*S), int(13.9*S), int(13.9*S)-1], fill=PAL['N'])
    d.rectangle([int(14.05*S), int(13.24*S), int(14.45*S), int(13.58*S)-1], fill=PAL['N'])
    return img
new = render(point, W)
# reference p2 crop aligned to sprite grid (X0=412, Y0=193, P=16)
ref = Image.open(os.path.join(base, 'p2-button.jpg')).convert('RGB')
crop = ref.crop((412 + (-2) * 16, 193 + (-1) * 16, 412 + (W + 2) * 16, 193 + (H + 1) * 16))
ref = crop.resize(((W + 4) * S, (H + 2) * S), Image.LANCZOS)
out = Image.new('RGB', ((W + 4) * S + W * S + 16, (H + 2) * S + 30), (18, 8, 32))
out.paste(ref, (0, 30)); out.paste(new, ((W + 4) * S + 16, 30 + 12))
d = ImageDraw.Draw(out)
d.text((8, 8), 'REFERENCE p2', fill=(255, 255, 255)); d.text(((W + 4) * S + 24, 8), 'NEW point draft v4 (p2 pose)', fill=(160, 255, 200))
out.save(os.path.join(base, 'point-v4-compare.png'))
print('saved point-v4-compare.png', out.size)
