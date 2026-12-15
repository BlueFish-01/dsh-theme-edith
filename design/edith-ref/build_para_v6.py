from PIL import Image, ImageDraw
import json, os
base = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(base, 'p2ai-extract.json')))
extracted = d['grid']
COLS, ROWS = 38, 45
PAL = {
    'R': (93, 13, 72), 'Y': (254, 228, 180), 'N': (60, 20, 79), 'B': (66, 186, 214),
    'G': (235, 253, 253), 'P': (206, 103, 110), 'Q': (218, 114, 118), 'D': (160, 46, 82),
    'S': (253, 245, 245), 'K': (209, 130, 152), 'M': (61, 7, 37), 'W': (248, 238, 241),
    'L': (233, 206, 214),
}
rows = []
# rows 0..14: umbrella from extracted (clean)
for r in range(15):
    rows.append(extracted[r])
# rows 15..17
rows.append('RYYYYYYYYYYYRRRR......RRRRYYYYYYYYYYYR')
rows.append('RYYYYYYYRRRR............R.RRRRYYYYYYYR')
rows.append('RYYYYYRR................R.....RRYYYYYR')
# row 18
rows.append('RYYYRR' + '.' * 6 + 'N' + '.' * 10 + 'N' + '.' + 'N' + '.' * 5 + 'RRR' + 'YY' + 'R' + '.')
# row 19
rows.append('.RYRR' + '.' * 7 + 'N' + '.' + 'N' + '.' * 6 + 'N' + '.' + 'N' + '.' * 8 + 'KRYYR' + '.')
# row 20
rows.append('..RRRP' + '.' * 5 + 'NN' + '.' * 8 + 'PNNN' + '.' * 8 + 'NRR' + '..')
# row 21
rows.append('.' * 6 + 'R' + '.' * 6 + 'NN' + '.' * 3 + 'NN' + 'PPPP' + 'N' + '.' * 6 + 'NN' + '.' * 5)
# row 22
rows.append('.' * 6 + 'R' + '.' * 7 + 'NNNN' + 'DPDPPP' + 'N' + '.' * 6 + 'N' + '.' * 6)
# row 23
rows.append('.' * 7 + 'RR' + '.' * 5 + 'N' + 'QQ' + 'DD' + 'PPPPP' + 'N' + '.' * 4 + 'NN' + '.' * 7)
# row 24
rows.append('.' * 8 + 'R' + '.' * 4 + 'NN' + 'QQ' + 'D' + 'P' + 'DD' + 'P' + 'NN' + '.' * 5 + 'N' + '.' * 8)
# row 25
rows.append('.' * 9 + 'NN' + '.' + 'NN' + 'Q' + 'NN' + 'S' + 'N' + 'PPP' + 'NN' + '.' + 'N' + '.' + 'NN' + '.' * 9)
# row 26
rows.append('.' * 10 + 'N' + '.' + 'NNNNNNNN' + 'PDNN' + '.' + 'NNN' + '.' * 10)
# row 27
rows.append('.' * 11 + 'NN' + 'GGG' + 'N' + 'GGG' + 'N' + 'P' + 'NNN' + 'S' + 'NN' + '.' * 10)
# row 28
rows.append('.' * 11 + 'NN' + 'GGG' + 'S' + 'GGG' + 'N' + 'P' + 'N' + 'L' + 'N' + 'B' + 'N' + '.' * 11)
# row 29: white face (cols 14-19) under the lenses, dark frame/cheek at the left
rows.append('.' * 11 + 'NNN' + 'SSSSSS' + 'NNNN' + 'BN' + '.' * 12)
# row 30: white face row (cheek at 11, dark gap 12-13, main face 14-19; pink block removed)
rows.append('.' * 10 + 'N' + 'S' + 'NN' + 'SSSS' + 'SS' + 'NNN' + 'B' + 'NN' + '.' * 12)
# row 31
rows.append('.' * 11 + 'N' + 'BB' + 'NNNN' + 'S' + 'N' + 'BBB' + 'NN' + '.' * 13)
# row 32
rows.append('.' * 11 + 'NN' + 'BB' + 'NNN' + 'S' + 'N' + 'BB' + 'N' + '.' * 15)
# rows 33..44: extracted, with row43 stray K removed
for r in range(33, 45):
    s = list(extracted[r])
    if r == 43 and s[23] == 'K':
        s[23] = '.'
    rows.append(''.join(s))
for i, r in enumerate(rows):
    assert len(r) == COLS, (i, len(r))
    print(f'{i:2d} {r}')
# remove single stray pixel at (14,19)
r19 = list(rows[19]); r19[14] = '.'; rows[19] = ''.join(r19)

occ = lambda x, y: 0 <= y < ROWS and 0 <= x < COLS and rows[y][x] != '.'
pts = {(x, y) for y in range(ROWS) for x in range(COLS) if occ(x, y)}
comps = []
left = set(pts)
while left:
    s = next(iter(left)); seen = {s}; st = [s]
    while st:
        x, y = st.pop()
        for n in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if occ(*n) and n not in seen:
                seen.add(n); st.append(n)
    comps.append(seen); left -= seen
print('components:', sorted([len(c) for c in comps], reverse=True))
for c in comps:
    if len(c) < 30:
        print(' small comp', sorted(c))

json.dump({'w': COLS, 'h': ROWS, 'kx0': 0, 'pal': {k: '#%02x%02x%02x' % v for k, v in PAL.items()},
           'rows': rows, 'pupils': [[15.03, 27.92], [18.29, 27.92]], 'pupilColor': '#245823',
           'pupilSize': [0.58, 0.78],
           'mouthRect': [15.82, 29.31, 17.2, 30.38], 'mouthColor': '#3d0725',
           'frameLines': [[12.85, 28.74, 15.75, 29.0], [16.55, 28.74, 20.2, 29.0]],
           'roundRects': [[13, 27, 16, 29, 0.28], [17, 27, 20, 29, 0.28]]},
          open(os.path.join(base, 'sprite-para-v6.json'), 'w'), indent=1)

S = 12
import sys
sys.path.insert(0, base)
from para_draw import render_para
img = render_para(json.load(open(os.path.join(base, 'sprite-para-v6.json'))), S)
im = Image.open(os.path.join(base, 'p2-parachute-ai.jpg')).convert('RGB')
X0, PX = 336.5, 24.5
Y0, PY = 199.75, 24.4
crop = im.crop((int(X0), int(Y0), int(X0 + PX * COLS), int(Y0 + PY * ROWS))).resize((COLS * S, ROWS * S), Image.LANCZOS)
out = Image.new('RGB', (COLS * S * 2 + 16, ROWS * S + 30), (18, 8, 32))
out.paste(crop, (0, 30)); out.paste(img, (COLS * S + 16, 30))
dd = ImageDraw.Draw(out)
dd.text((8, 8), 'REFERENCE P2', fill=(255, 255, 255)); dd.text((COLS * S + 24, 8), 'NEW parachute v6 (candidate)', fill=(160, 255, 200))
out.save(os.path.join(base, 'p2ai-v6-compare.png'))
img.save(os.path.join(base, 'para-v6.png'))
print('saved')
