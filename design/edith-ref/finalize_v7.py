from PIL import Image, ImageDraw
import json, os, sys
base = os.path.dirname(os.path.abspath(__file__))
theme = os.path.join(base, '..', 'dsh-theme-edith', 'theme')

# ---------- final stand / point ----------
stand = json.load(open(os.path.join(base, 'sprite-stand-v3.json')))
point = json.load(open(os.path.join(base, 'sprite-point-v4.json')))
WAIST = '....NSSNNBBNBBBN.........'   # first-version waist: one-pixel waist-in at right (kx15 N, kx16 bg)
assert len(WAIST) == 25
stand_rows = list(stand['rows']); stand_rows[23] = WAIST
point_rows = list(point['rows']); point_rows[23] = WAIST + '....'
assert all(len(r) == 25 for r in stand_rows) and all(len(r) == 29 for r in point_rows)
base_pal = stand['pal']
json.dump({'w': 25, 'h': 37, 'pal': base_pal, 'rows': stand_rows}, open(os.path.join(base, 'sprite-stand-final.json'), 'w'), indent=1)
json.dump({'w': 29, 'h': 37, 'pal': base_pal, 'rows': point_rows}, open(os.path.join(base, 'sprite-point-final.json'), 'w'), indent=1)

# ---------- final parachute (from v6): rename pink-dot K -> H (base K is the shoe color) ----------
para = json.load(open(os.path.join(base, 'sprite-para-v6.json')))
para_rows = [r.replace('K', 'H') for r in para['rows']]
para_pal = dict(para['pal'])
para_pal['H'] = para_pal.pop('K')
# tone-unify the character with stand/point (only colors; geometry/pixels untouched);
# umbrella colors R (deep red outline) + Y (cream) stay as they are
TONE = {
    'N': '#15186c',   # outline: same navy as stand/point
    'B': '#35b4d4',   # suit cyan: same as stand/point
    'G': '#aef4f3',   # lens: same light cyan
    'P': '#dd769d',   # hair pink: same as stand/point
    'Q': '#ea93b7',   # hair highlight (light pink, same family)
    'D': '#b95b83',   # hair shade (deep pink, same family)
    'S': '#f5f6f1',   # skin/white: same as stand/point
    'W': '#f5f6f1',   # shoe highlight
    'L': '#f1c9db',   # pale pink accent (same family)
    'H': '#dd769d',   # pink dot on umbrella flap
    'M': '#15186c',   # mouth: navy like stand/point
}
for k, v in TONE.items():
    if k in para_pal:
        para_pal[k] = v
para['pupilColor'] = '#15186c'
para['mouthColor'] = '#15186c'
assert 'H' in para_pal and 'K' not in para_pal
assert all(len(r) == 38 for r in para_rows) and len(para_rows) == 45

sprites = {
    'pal': base_pal,
    'stand': {'w': 25, 'h': 37, 'rows': stand_rows},
    'point': {'w': 29, 'h': 37, 'rows': point_rows},
    'parachute': {
        'w': 38, 'h': 45, 'kx0': 0, 'rows': para_rows, 'pal': para_pal,
        'pupils': para['pupils'], 'pupilColor': para['pupilColor'], 'pupilSize': para['pupilSize'],
        'mouthRect': para['mouthRect'], 'mouthColor': para['mouthColor'],
        'frameLines': para['frameLines'], 'roundRects': para['roundRects'],
    },
}
dst = os.path.join(theme, 'edith-sprites.js')
with open(dst, 'w', encoding='utf-8') as f:
    f.write('// EDITH pixel sprites — final: v7 (stand v3 + waist pixel, point v4 p2 pointing hand, parachute v6 p2 replica)\n')
    f.write('window.__EDITH_SPRITES__ = ')
    json.dump(sprites, f, ensure_ascii=False, separators=(',', ':'))
    f.write(';\n')
print('wrote', dst, os.path.getsize(dst), 'bytes')

# ---------- previews ----------
PAL = {k: tuple(int(v[i:i+2], 16) for i in (1, 3, 5)) for k, v in base_pal.items()}
PPAL = {k: tuple(int(v[i:i+2], 16) for i in (1, 3, 5)) for k, v in para_pal.items()}

def draw_stand_point(dr, rows, S, ox, oy, kind, pal, blink=False):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == '.' or ch not in pal: continue
            dr.rectangle([ox + i*S, oy + j*S, ox + (i+1)*S - 1, oy + (j+1)*S - 1], fill=pal[ch])
    # micro pupils at cells (10,10) & (15,10)
    if not blink:
        for kx in (10, 15):
            cx = ox + (kx + 0.5) * S; cy = oy + 10.5 * S; half = S * 0.29
            dr.rectangle([round(cx-half), round(cy-half), round(cx+half)-1, round(cy+half)-1], fill=pal['N'])
    # mouth line + smile dot
    dr.rectangle([ox + int(12.2*S), oy + int(13.56*S), ox + int(13.9*S) - 1, oy + int(13.9*S) - 1], fill=pal['N'])
    dr.rectangle([ox + int(14.05*S), oy + int(13.24*S), ox + int(14.45*S) - 1, oy + int(13.58*S) - 1], fill=pal['N'])

def draw_para(dr, S, ox, oy):
    for j, row in enumerate(para_rows):
        for i, ch in enumerate(row):
            if ch == '.' or ch not in PPAL: continue
            dr.rectangle([ox + i*S, oy + j*S, ox + (i+1)*S - 1, oy + (j+1)*S - 1], fill=PPAL[ch])
    navy = tuple(int(para_pal['N'][i:i+2], 16) for i in (1, 3, 5))
    for (x0, y0, x1, y1) in para['frameLines']:
        dr.rectangle([ox + int(x0*S), oy + int(y0*S), ox + int(x1*S) - 1, oy + int(y1*S) - 1], fill=navy)
    for (lx0, ly0, lx1, ly1, rad) in para['roundRects']:
        for ax, ay in ((lx0, ly0), (lx1-rad, ly0), (lx0, ly1-rad), (lx1-rad, ly1-rad)):
            dr.rectangle([ox + int(ax*S), oy + int(ay*S), ox + int((ax+rad)*S) - 1, oy + int((ay+rad)*S) - 1], fill=navy)
    pw, ph = para['pupilSize']
    pc = tuple(int(para['pupilColor'][i:i+2], 16) for i in (1, 3, 5))
    for cx, cy in para['pupils']:
        hw, hh = S * pw / 2, S * ph / 2
        dr.rectangle([ox + round(cx*S-hw), oy + round(cy*S-hh), ox + round(cx*S+hw) - 1, oy + round(cy*S+hh) - 1], fill=pc)
    mr = para['mouthRect']
    mc = tuple(int(para['mouthColor'][i:i+2], 16) for i in (1, 3, 5))
    dr.rectangle([ox + int(mr[0]*S), oy + int(mr[1]*S), ox + int(mr[2]*S) - 1, oy + int(mr[3]*S) - 1], fill=mc)

# combined 3-sprites preview
S = 10
wmax = 29; hmax = 45
canvas = Image.new('RGB', (wmax*S*3 + 40, hmax*S + 20), (216, 151, 216))
dr = ImageDraw.Draw(canvas)
draw_stand_point(dr, stand_rows, S, 10, hmax*S + 10 - 37*S, 'stand', PAL)
draw_stand_point(dr, point_rows, S, 20 + wmax*S, hmax*S + 10 - 37*S, 'point', PAL)
draw_para(dr, S, 30 + wmax*S*2, hmax*S + 10 - 45*S)
canvas.save(os.path.join(base, 'review-all-v7.png'))
print('saved review-all-v7.png', canvas.size)

# wave frames (A/B/C)
wf = json.load(open(os.path.join(base, 'wave-frames-v3.json')))
BASE_ARM = set((kx, ky) for kx, ky, ch in wf['baseArm'])
def render_wave(arm_list, use_base):
    W_, H_ = 25, 37
    img = Image.new('RGB', (W_*16, H_*16), (30, 8, 44)); dr = ImageDraw.Draw(img)
    for j in range(H_):
        for i in range(W_):
            if (i, j) in BASE_ARM: continue
            ch = stand_rows[j][i]
            if ch == '.' or ch not in PAL: continue
            dr.rectangle([i*16, j*16, (i+1)*16-1, (j+1)*16-1], fill=PAL[ch])
    for kx, ky, ch in arm_list:
        if ch not in PAL: continue
        dr.rectangle([kx*16, ky*16, (kx+1)*16-1, (ky+1)*16-1], fill=PAL[ch])
    for kx in (10, 15):
        cx = (kx+0.5)*16; cy = 10.5*16; half = 16*0.29
        dr.rectangle([round(cx-half), round(cy-half), round(cx+half)-1, round(cy+half)-1], fill=PAL['N'])
    dr.rectangle([int(12.2*16), int(13.56*16), int(13.9*16)-1, int(13.9*16)-1], fill=PAL['N'])
    dr.rectangle([int(14.05*16), int(13.24*16), int(14.45*16)-1, int(13.58*16)-1], fill=PAL['N'])
    return img
frames = [('A (base)', wf['baseArm'], True), ('B (mid)', wf['B'], False), ('C (high)', wf['C'], False)]
wf_imgs = [render_wave(a, b) for _, a, b in frames]
gap = 10
wave_out = Image.new('RGB', (25*16*3 + gap*2, 37*16 + 26), (18, 8, 32))
wd = ImageDraw.Draw(wave_out)
for i, (nm, im) in enumerate(zip([f[0] for f in frames], wf_imgs)):
    wave_out.paste(im, (i*(25*16+gap), 26)); wd.text((i*(25*16+gap)+6, 6), nm, fill=(255, 255, 255))
wave_out.save(os.path.join(base, 'wave-v7.png'))
print('saved wave-v7.png', wave_out.size)

# copy previews into theme
import shutil
shutil.copyfile(os.path.join(base, 'review-all-v7.png'), os.path.join(theme, '..', '_preview', 'sprites.png'))
shutil.copyfile(os.path.join(base, 'wave-v7.png'), os.path.join(theme, '..', '_preview', '12-wave-frames.png'))
print('previews copied')
