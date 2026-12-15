from PIL import Image, ImageDraw
import json, os
base = os.path.dirname(os.path.abspath(__file__))
old = json.load(open(os.path.join(base, 'sprite-stand.json')))
W, H = old['w'], old['h']
rows = [list(r) for r in old['rows']]
def put(ky, spans):
    for a, b, ch in spans:
        for kx in range(a, b + 1):
            if 0 <= kx < W: rows[ky][kx] = ch
# ---- STAND v3 ----
for kx in range(W): rows[8][kx] = '.'; rows[9][kx] = '.'; rows[10][kx] = '.'
put(8, [(3,4,'N'),(5,8,'P'),(9,12,'N'),(13,13,'S'),(14,17,'N'),(18,19,'P'),(20,20,'N')])
put(9, [(3,3,'N'),(4,7,'P'),(8,8,'N'),(9,12,'G'),(13,13,'N'),(14,17,'G'),(18,19,'N')])
put(10, [(3,3,'N'),(4,6,'P'),(7,7,'N'),(8,12,'G'),(13,13,'N'),(14,17,'G'),(18,18,'N')])
put(11, [(22,23,'N')])
put(12, [(21,21,'N'),(22,23,'S'),(24,24,'N')])
# row0: remove stray pink pixels outside the top outline
for kx in range(W):
    if rows[0][kx] in ('P', 'p'): rows[0][kx] = '.'
# row23: close the right torso line (remove the notch at 16,23)
for kx in range(W): rows[23][kx] = '.'
put(23, [(4,4,'N'),(5,6,'S'),(7,8,'N'),(9,10,'B'),(11,11,'N'),(12,15,'B'),(16,16,'N')])
stand_rows = [''.join(r) for r in rows]

# ---- POINT v3 (derived from stand v3, clean horizontal arm, W=27) ----
W2 = 27
pt = [list(r) + ['.'] * (W2 - len(r)) for r in stand_rows]
def pput(ky, spans, ch):
    for a, b in spans:
        for kx in range(a, b + 1):
            if 0 <= kx < W2: pt[ky][kx] = ch
# clear stand's raised right arm rows 11..15 at kx >= 17
for ky in range(11, 16):
    for kx in range(17, W2):
        if kx < len(pt[ky]): pt[ky][kx] = '.'
# shoulder/torso base rows 16..19 then arm
for kx in range(15, W2): pt[16][kx] = '.'
pput(16, [(15, 26)], 'N')
for kx in range(14, W2): pt[17][kx] = '.'
pput(17, [(14, 23)], 'B'); pput(17, [(24, 25)], 'S'); pt[17][26] = 'N'
for kx in range(14, W2): pt[18][kx] = '.'
pput(18, [(14, 23)], 'B'); pput(18, [(24, 25)], 'S'); pt[18][26] = 'N'
for kx in range(16, W2): pt[19][kx] = '.'
pput(19, [(16, 26)], 'N')
point_rows = [''.join(r) for r in pt]
# ensure no stray pixels disconnected from main figure (flood fill 4-neighbour)
def check(name, rows):
    H2 = len(rows); W2 = max(len(r) for r in rows)
    occ = lambda x, y: 0 <= y < H2 and 0 <= x < len(rows[y]) and rows[y][x] != '.'
    starts = [(x, y) for y in range(H2) for x in range(len(rows[y])) if rows[y][x] != '.']
    if not starts: return
    stack = [starts[0]]; seen = {starts[0]}
    while stack:
        x, y = stack.pop()
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if occ(nx, ny) and (nx, ny) not in seen:
                seen.add((nx, ny)); stack.append((nx, ny))
    stray = [p for p in starts if p not in seen]
    print(name, 'pixels', len(starts), 'stray', stray)
check('stand', stand_rows); check('point', point_rows)

# ---- WAVE arm frames (A = base arm from stand v3) ----
BASE_ARM = []
for ky in range(11, 16):
    for kx in range(0, len(stand_rows[ky])):
        ch = stand_rows[ky][kx]
        if ch != '.' and ((ky == 11 and kx >= 22) or (ky == 12 and kx >= 21) or (ky == 13 and kx >= 20) or (ky == 14 and kx >= 19) or (ky == 15 and kx >= 18)):
            BASE_ARM.append((kx, ky, ch))
# Frame B: hand raised & slightly inward (hand white cols 21-22, rows 11-12)
ARM_B = [
    (21,10,'N'),(22,10,'N'),
    (20,11,'N'),(21,11,'S'),(22,11,'S'),(23,11,'N'),
    (20,12,'N'),(21,12,'S'),(22,12,'S'),(23,12,'N'),
    (19,13,'N'),(20,13,'C'),(21,13,'N'),(22,13,'N'),
    (19,14,'N'),(20,14,'C'),(21,14,'C'),(21,15,'N'),
    (19,15,'C'),(20,15,'C'),(18,15,'N'),
]
# Frame C: hand high & outward (hand white cols 22-23, rows 10-11)
ARM_C = [
    (22,9,'N'),(23,9,'N'),
    (21,10,'N'),(22,10,'S'),(23,10,'S'),(24,10,'N'),
    (21,11,'N'),(22,11,'S'),(23,11,'S'),(24,11,'N'),
    (20,12,'N'),(21,12,'C'),(22,12,'N'),(23,12,'N'),
    (19,13,'N'),(20,13,'C'),(21,13,'C'),(22,13,'N'),
    (19,14,'N'),(20,14,'C'),(21,14,'C'),(22,14,'N'),
    (18,15,'N'),(19,15,'C'),(20,15,'C'),(21,15,'N'),
]
def wave_check(name, arm):
    # base body without base arm cells, then arm cells; check connectivity
    cells = {}
    for ky in range(H):
        for kx in range(W):
            ch = stand_rows[ky][kx]
            if ch == '.': continue
            if (kx, ky, ch) in BASE_ARM: continue
            cells[(kx, ky)] = ch
    for kx, ky, ch in arm: cells[(kx, ky)] = ch
    # flood fill
    starts = list(cells.keys()); stack=[starts[0]]; seen={starts[0]}
    while stack:
        x,y=stack.pop()
        for n in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if n in cells and n not in seen: seen.add(n); stack.append(n)
    print(name, 'len', len(starts), 'disconnected', [p for p in starts if p not in seen])
wave_check('A', BASE_ARM); wave_check('B', ARM_B); wave_check('C', ARM_C)

# ---- PARACHUTE v3 (38 x 44, kx0 = 0) ----
PW, PH = 38, 44
pg = [['.'] * PW for _ in range(PH)]
def dome_top(col):
    d = abs(col - 18)
    return 2 if d <= 3 else 3 if d <= 6 else 4 if d <= 8 else 5 if d <= 10 else 6 if d == 11 else 7 if d == 12 else 8 if d == 13 else 9 if d == 14 else 10 if d == 15 else 11
def dome_bot(col):
    d = abs(col - 18)
    return 15 if d <= 3 else 16 if d <= 6 else 17 if d <= 9 else 18 if d <= 12 else 19 if d <= 14 else 20
for col in range(2, 35):
    for ky in range(dome_top(col), dome_bot(col) + 1):
        pg[ky][col] = 'Y'
# outline R = 4-neighbour boundary of Y
for ky in range(PH):
    for col in range(PW):
        if pg[ky][col] != 'Y': continue
        boundary = False
        for nx, ny in ((col+1,ky),(col-1,ky),(col,ky+1),(col,ky-1)):
            if not (0 <= nx < PW and 0 <= ny < PH) or pg[ny][nx] == '.':
                boundary = True
        if boundary: pass
# do separately to avoid mutation order issues
out = [[pg[ky][col] for col in range(PW)] for ky in range(PH)]
for ky in range(PH):
    for col in range(PW):
        if pg[ky][col] != 'Y': continue
        boundary = False
        for nx, ny in ((col+1,ky),(col-1,ky),(col,ky+1),(col,ky-1)):
            if not (0 <= nx < PW and 0 <= ny < PH) or pg[ny][nx] == '.':
                boundary = True
        if boundary: out[ky][col] = 'R'
# ---- character (rows 16..43) ----
def setrow(ky, col0, s):
    for i, ch in enumerate(s):
        if ch != '.': out[ky][col0 + i] = ch
# Head 10 wide cols 14..23, rows 20..29
setrow(20, 14, '..NNNNNN..')
setrow(21, 14, '.NPPPPPPN.')
setrow(22, 14, 'NPPCCPPPPN')
setrow(23, 14, 'NPCCCPPPPN')
setrow(24, 14, 'NPPPPPPPPN')
setrow(25, 14, 'NPPNSSNPPN')
setrow(26, 14, 'NGGGNGGGNN')
setrow(27, 14, 'NGGGSGGGNN')
setrow(28, 14, 'NNNNSNNNNN')
setrow(29, 14, 'NSSSSSSSSN')
# Arms: left cols 9..12 (N C C N), right cols 25..28, rows 20..29
for ky in range(19, 30):
    out[ky][9] = 'N'; out[ky][10] = 'C'; out[ky][11] = 'C'; out[ky][12] = 'N'
    out[ky][25] = 'N'; out[ky][26] = 'C'; out[ky][27] = 'C'; out[ky][28] = 'N'
# Hands 2x2 white above arms, cols 10-11 & 26-27, rows 17-18, outline
for ky in (17, 18):
    out[ky][10] = 'S'; out[ky][11] = 'S'; out[ky][9] = 'N'; out[ky][12] = 'N'
    out[ky][26] = 'S'; out[ky][27] = 'S'; out[ky][25] = 'N'; out[ky][28] = 'N'
for ky in (16,):
    out[ky][10] = 'N'; out[ky][11] = 'N'; out[ky][26] = 'N'; out[ky][27] = 'N'
# merge arms + head bottom into shoulders row 30..31
setrow(30, 9, 'NNCCCCCCCCCCCCCCCCNN')  # 20 wide cols 9..28 (N + 18C? let's fix below)
# overwrite row30 clean: outline cols 9 & 28, cyan 10..27, with collar white 17..20? 
for kx in range(9, 29): out[30][kx] = 'C'
out[30][9] = 'N'; out[30][28] = 'N'
setrow(31, 11, 'NNCCCCCCCCCCCCNN')     # cols 11..26: N + 12C + N? fix below
for kx in range(11, 27): out[31][kx] = 'C'
out[31][11] = 'N'; out[31][26] = 'N'; out[31][12] = 'C'
# collar white block (cols 17-20 rows 31-32) + center seam
for ky in (30, 31): out[ky][17] = 'S'; out[ky][18] = 'S'; out[ky][19] = 'S'; out[ky][20] = 'S'
# torso rows 32..36 cols 14..23 (N + C*8 + N)
for ky in range(32, 37):
    for kx in range(14, 24): out[ky][kx] = 'C'
    out[ky][14] = 'N'; out[ky][23] = 'N'
out[33][14] = 'C'; out[34][14] = 'C'  # hmm keep outline continuous; revert
for ky in range(32, 37):
    out[ky][14] = 'N'; out[ky][23] = 'N'
# center seam N at col 18 rows 32..35? make T shape like p1: col 18 N rows 32..35? skip seam; add white collar only
# legs rows 37..42: left leg longer, right leg dangling 1 row shorter
for ky in range(37, 43):
    for kx in range(14, 25): out[ky][kx] = '.'
for ky in range(37, 41):
    out[ky][14] = 'N'; out[ky][15] = 'C'; out[ky][16] = 'C'; out[ky][17] = 'N'
for ky in range(37, 40):
    out[ky][20] = 'N'; out[ky][21] = 'C'; out[ky][22] = 'C'; out[ky][23] = 'N'
# shoes: left at rows 41-42, right at rows 40-41
setrow(41, 14, 'NKKKN....')
setrow(42, 14, 'NNNNN....')
setrow(40, 20, 'NKKKN')
setrow(41, 20, 'NNNNN')
setrow(43, 14, '...........')
par_rows = [''.join(r) for r in out]
for i, r in enumerate(par_rows): print(f'{i:2d} {r}')
json.dump({'w': PW, 'h': PH, 'pal': old['pal'], 'rows': par_rows, 'kx0': 0, 'pupils': [[16,26],[20,26]], 'mouth': [18.2,29.56,19.9,29.9]},
          open(os.path.join(base, 'sprite-para-v3.json'), 'w'), indent=1)
json.dump({'w': W, 'h': H, 'pal': old['pal'], 'rows': stand_rows}, open(os.path.join(base, 'sprite-stand-v3.json'), 'w'), indent=1)
json.dump({'w': W2, 'h': H, 'pal': old['pal'], 'rows': point_rows}, open(os.path.join(base, 'sprite-point-v3.json'), 'w'), indent=1)
json.dump({'baseArm': BASE_ARM, 'B': ARM_B, 'C': ARM_C}, open(os.path.join(base, 'wave-frames-v3.json'), 'w'), indent=1)

# ---- render previews ----
PAL = {k: tuple(int(v[i:i+2], 16) for i in (1, 3, 5)) for k, v in old['pal'].items()}
PAL['R'] = (0x7a, 0x1f, 0x55); PAL['Y'] = (0xfe, 0xe2, 0xc2)
def render(rows_in, S, kind='stand'):
    n = max(len(r) for r in rows_in); H2 = len(rows_in)
    img = Image.new('RGBA', (n * S, H2 * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for j, row in enumerate(rows_in):
        for i, ch in enumerate(row):
            if ch == '.' or ch not in PAL: continue
            d.rectangle([i*S, j*S, (i+1)*S-1, (j+1)*S-1], fill=PAL[ch] + (255,))
    if kind in ('stand', 'point'):
        for kx in (10, 15):
            cx = (kx + 0.5) * S; cy = 10.5 * S; half = S * 0.29
            d.rectangle([round(cx-half), round(cy-half), round(cx+half)-1, round(cy+half)-1], fill=PAL['N'] + (255,))
        d.rectangle([int(12.2*S), int(13.56*S), int(13.9*S), int(13.9*S)-1], fill=PAL['N'] + (255,))
        d.rectangle([int(14.05*S), int(13.24*S), int(14.45*S), int(13.58*S)-1], fill=PAL['N'] + (255,))
    if kind == 'para':
        for kx in (16, 20):
            cx = (kx + 0.5) * S; cy = 26.5 * S; half = S * 0.29
            d.rectangle([round(cx-half), round(cy-half), round(cx+half)-1, round(cy+half)-1], fill=PAL['N'] + (255,))
        d.rectangle([int(18.2*S), int(29.56*S), int(19.9*S), int(29.9*S)-1], fill=PAL['N'] + (255,))
    return img
S = 10
imgs = [render(stand_rows, S, 'stand'), render(point_rows, S, 'point'), render(par_rows, S, 'para')]
w = sum(i.width for i in imgs) + 40; h = max(i.height for i in imgs) + 20
canvas = Image.new('RGB', (w, h), (216, 151, 216)); x = 10
for im in imgs:
    canvas.paste(im, (x, h - im.height - 10), im); x += im.width + 10
canvas.save(os.path.join(base, 'sprites-v3.png'))
print('saved sprites-v3.png', canvas.size)
