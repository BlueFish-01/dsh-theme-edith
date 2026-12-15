from PIL import Image, ImageDraw
import json, os

def draw_para(dr, d, S, ox=0, oy=0, bg=(250, 248, 250)):
    pal = {k: tuple(int(v[i:i+2], 16) for i in (1, 3, 5)) for k, v in d['pal'].items()}
    rows = d['rows']
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == '.' or ch not in pal: continue
            dr.rectangle([ox + c*S, oy + r*S, ox + (c+1)*S - 1, oy + (r+1)*S - 1], fill=pal[ch])
    navy = (58, 20, 80)
    for (x0, y0, x1, y1) in d.get('frameLines', []):
        dr.rectangle([ox + int(x0*S), oy + int(y0*S), ox + int(x1*S) - 1, oy + int(y1*S) - 1], fill=navy)
    for rect in d.get('roundRects', []):
        lx0, ly0, lx1, ly1, rad = rect
        for ax, ay in ((lx0, ly0), (lx1-rad, ly0), (lx0, ly1-rad), (lx1-rad, ly1-rad)):
            dr.rectangle([ox + int(ax*S), oy + int(ay*S), ox + int((ax+rad)*S) - 1, oy + int((ay+rad)*S) - 1], fill=navy)
    pw, ph = d.get('pupilSize', [0.48, 0.48])
    pcol = tuple(int(d.get('pupilColor', '#245823')[i:i+2], 16) for i in (1, 3, 5))
    for cx, cy in d.get('pupils', []):
        hw, hh = S * pw / 2, S * ph / 2
        dr.rectangle([ox + round(cx*S - hw), oy + round(cy*S - hh), ox + round(cx*S + hw) - 1, oy + round(cy*S + hh) - 1], fill=pcol)
    mr = d.get('mouthRect')
    if mr:
        dr.rectangle([ox + int(mr[0]*S), oy + int(mr[1]*S), ox + int(mr[2]*S) - 1, oy + int(mr[3]*S) - 1], fill=tuple(int(d.get('mouthColor', '#3d0725')[i:i+2], 16) for i in (1, 3, 5)))

def render_para(d, S, ox=0, oy=0, W=None, H=None, bg=(250, 248, 250)):
    W = W or d['w']; H = H or d['h']
    img = Image.new('RGB', (W*S, H*S), bg)
    dr = ImageDraw.Draw(img)
    draw_para(dr, d, S, ox, oy)
    return img
