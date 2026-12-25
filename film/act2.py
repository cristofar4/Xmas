from kit import *
import act1 as A
from look import load
u8 = lambda x: (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
@functools.lru_cache(maxsize=1)
def arrow(): return cursor()
def point(img, x, y, click=0., s=1.):  # the mouse, drawn into the page itself so it tilts with it
    d = img.shape[1] / W; c = arrow(); k = 1.9 * s * d * (1 - .18 * click) * 20 / c.shape[1] * 1.15; w, h = int(c.shape[1] * k), int(c.shape[0] * k); c = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA); X, Y = int((x - 3 * 1.9 * 1.15 * s) * d), int((y - 3 * 1.9 * 1.15 * s) * d); o = img.copy(); x0, y0, x1, y1 = max(0, X), max(0, Y), min(o.shape[1], X + w), min(o.shape[0], Y + h)
    if x1 > x0 and y1 > y0: c = c[y0 - Y:y1 - Y, x0 - X:x1 - X]; a = c[..., 3:].astype(F32) / 255; o[y0:y1, x0:x1] = (o[y0:y1, x0:x1] * (1 - a) + c[..., :3] * a).astype(np.uint8)
    return o
def ring(img, x, y, k):  # a click
    if not 0 < k < 1: return img
    d = img.shape[1] / W; o = img.copy(); cv2.circle(o, (int(x * d), int(y * d)), int((12 + 44 * k) * d), (255, 255, 255), max(1, int(6 * (1 - k) * d)), cv2.LINE_AA); return cv2.addWeighted(o, 1 - k * .7, img, k * .7, 0)
# ---------- 660-839 pull
HEAVE = [660 + 10 * i for i in range(12)]
def glitter(x, f, f0, cx, cy, n=170, r=1500, gold=(1., .82, .42)):
    t = (f - f0) / FPS
    if t < 0: return x
    l = np.zeros((H, W), F32)
    for i in range(n):
        a = rnd(i) * 6.283; v = .15 + rnd(i + 31) ** .7; q = 1 - math.exp(-t * 3.2); px = cx + math.cos(a) * v * r * .62 * q; py = cy + math.sin(a) * v * r * .4 * q + 260 * t * t * (.4 + rnd(i + 7)); tw = abs(math.sin(t * (9 + 12 * rnd(i + 3)) + i)) ** 3; s = (1.5 + 5 * rnd(i + 5)) * (.35 + tw); al = (.3 + .7 * tw) * clamp(1.35 - t * .9)
        if -20 < px < W + 20 and -20 < py < H + 20: cv2.circle(l, (int(px * 16), int(py * 16)), int(s * 16), float(al), -1, cv2.LINE_AA, 4)
    l = l + gauss(l, 7) * 1.5; return x + l[..., None] * np.array(gold[::-1], F32)
def pull(f):
    F = f - 660; im = rd('pull', F); hv = [h for h in HEAVE if h <= f]; j = pulse(f, HEAVE[-3:] if f < 780 else [], 3)
    if 680 <= f < 690: q = shake(f, [680], 5, 3); return move(im, lambda g: (2.05 + .07 * math.exp(-(f - 680) / 2) + .008 * (g - 680), 604 - 1.2 * (g - 680) + q[0], 476 + q[1], -4), f)
    if 720 <= f < 735: q = shake(f, [720, 730], 6, 2.6); return move(im, lambda g: (1.92 + .06 * math.exp(-(f - 720) / 2) + .006 * (g - 720), 570 + 1.5 * (g - 720) + q[0], 522 + q[1], 2.5), f)
    if f < 780: b = -13 * pulse(f, HEAVE, 2.6); q = shake(f, HEAVE, 3.5, 3); p = lambda g: (1.012 + .014 * pulse(f, HEAVE, 2.6) + .02 * ease(g, 660, 690, 'lin') * (g < 700), 960 + b + q[0], 545 + q[1], q[2])
    elif f < 795: q = shake(f, [780, 785, 790], 17, 2.6); p = lambda g: (1.02 + .03 * pulse(f, [780, 785, 790], 2.2), 960 + q[0], 540 + q[1], q[2])
    elif f < 810: p = lambda g: (1.02 + .0045 * (g - 795), 960 + 3 * (g - 795), 540 - 2.2 * (g - 795), -.05 * (g - 795))
    else: q = shake(f, [810], 26, 5); p = lambda g: (1.0 + .09 * math.exp(-(f - 810) / 2.6) + .0012 * (f - 810), 960 + q[0], 540 + q[1], q[2])
    x = move(im, p, f)
    if 795 <= f < 810: k = ease(f, 795, 799); l = x.mean(-1, keepdims=True); x = lerp(x, x * .72 + l * .10, k)   # everything holds its breath
    if f >= 810: x = flash(x, .9 * math.exp(-(f - 810) / 1.8), (1, .93, .74)); x = glitter(x, f, 809, 500, 380)
    return x
# ---------- 840-929 wrap one
PAPER = [870, 875, 880, 885, 890]
def wrap(f):
    F = f - 840; im = rd('wrap', F)
    if f < 870: q = shake(f, [840, 858], 9, 3); return move(im, lambda g: (1.0 + .05 * math.exp(-F / 3) + .0012 * (g - 840), 960 + q[0], 540 + q[1], q[2]), f)
    if f < 895:
        k = (f - 870) / 25; h = pulse(f, PAPER, 1.9); return tilt(im, 1.62 + .16 * k + .055 * h, 812 - 6 * k, 575, 9 - 5 * k, 27 - 38 * k, -5 + 6 * k + 1.2 * h, dof=9)
    k = (f - 895) / 35; e = E['io'](clamp((f - 905) / 14)); cx = lerp(1372, 1330, e); cy = lerp(590, 742, e); c = 1 if 922 <= f < 925 else 0
    if f >= 908: m = ease(f, 908, 921, 'io'); im = ring(im, 1258, 782, (f - 922) / 9); im = point(im, lerp(1720, 1258, m), lerp(1010, 782, m) + 40 * math.sin(m * math.pi), c)
    z = 1 + 2.6 * ease(f, 925.5, 930.5, 'into'); return tilt(im, (1.86 + .20 * k + .03 * pulse(f, [895, 922], 2)) * z, cx, cy, 13 - 5 * k, -23 + 13 * k, 4 - 3 * k, dof=8)
# ---------- phones, from the 3D scene: every pixel of a screen knows which point it shows
def phones(folder, f, screens, bg, shadow=.5, lift=.96, dx=0):
    p = f'{D}/set/{folder}/{f:04d}.exr'; a = load(p); u = load(p[:-4] + '_uv.exr'); body = cv2.resize(np.dstack([a[..., 2::-1], a[..., 3]]), (W, H), interpolation=cv2.INTER_CUBIC); ids = np.rint(u[..., 2] * 10).astype(np.int32); add = np.zeros(u.shape[:2] + (3,), F32)
    slide = (lambda m: cv2.warpAffine(m, np.float32([[1, 0, dx], [0, 1, 0]]), (W, H))) if dx else (lambda m: m); body = slide(body); al = np.clip(body[..., 3:], 0, 1); b = np.clip(bg, 0, 1) ** 2.2
    if shadow: s = gauss(np.roll(al, (58, 34), (0, 1)), 38); b = b * (1 - shadow * (s if s.ndim == 3 else s[..., None]))
    for i, im in screens.items():
        k = ids == i + 1
        if not k.any(): continue
        h, w = im.shape[:2]; need = np.sqrt(k.sum() / (h * w)); im = shrink(im, min(1., need * 1.15)); h, w = im.shape[:2]; c = cv2.remap(im, u[..., 0] * w - .5, (1 - u[..., 1]) * h - .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); add[k] = (c[k].astype(F32) / 255) ** 2.2
    add = slide(cv2.resize(add, (W, H), interpolation=cv2.INTER_AREA)); x = np.clip(body[..., :3], 0, None) + b * (1 - al) + add * lift; hot = np.clip(add - .8, 0, 1); return np.clip(x + gauss(hot, 18) * .25, 0, None) ** (1 / 2.2)
def gift(f):  # 930-959: it hangs on a real tree, like a bauble
    F = f - 930; k = F / 30; bg = cam(photo('bokeh', 2300, 1294, 9, .35, .4, 1.0), (1.12 + .05 * k, 960 - 34 * k, 540, 0), page=W) * .78; x = phones('gift', F, {0: rd('open', F)}, bg, shadow=0); x = np.clip(x, 0, 1)
    x = rise(x, 'Sent.', 372, 600, 122, seg(f, 931, 937), align='c'); x = rise(x, 'Opened.', 1560, 600, 122, seg(f, 940, 946), align='c'); return x * (1 + .6 * math.exp(-F / 1.6))
# ---------- 960-1049 say freeze
@functools.lru_cache(maxsize=8)
def polaroid(i): a = cv2.imread(f'{D}/spr/pola{i}.png', 1); g = np.zeros((1400, 1200, 4), np.uint8); g[100:1300, 100:1100, :3] = a; g[100:1300, 100:1100, 3] = 255; g[:, :, :3][g[..., 3] == 0] = (236, 246, 250); return cv2.resize(g, (900, 1050), interpolation=cv2.INTER_AREA)
@functools.lru_cache(maxsize=1)
def pshade(): m = np.zeros((1400, 1200), F32); m[100:1300, 100:1100] = 1; m = gauss(m, 34); return cv2.resize(np.dstack([m * 0, m * 0, m * 0, m]), (900, 1050), interpolation=cv2.INTER_AREA)
POLA = [(990, 0, 640, 560, -7), (1000, 1, 1270, 520, 5), (1010, 2, 930, 580, -2.5), (1020, 3, 560, 530, 6), (1030, 4, 1330, 570, -5)]
FLASH = [960, 990, 1020]
def freeze(f):
    F = f - 960; q = shake(f, [990, 1000, 1010, 1020, 1030], 10, 2.6)
    if f < 990: x = move(rd('cheese', F), lambda g: (lambda s, e: (s + .30 * e, lerp(keepleft(s), 960, e), 540 + 60 * e, 0))(1.0 + .003 * (g - 960), ease(g, 985, 991, 'into')), f)
    else:
        push = 1 + .0016 * (f - 990); x = gauss(cam(rd('cheese', 30), (1.24 * push, 990, 600, 0)), 14) * .5
        for h, i, cx, cy, r in POLA:
            if f < h: continue
            t = f - h; e = E['out5'](clamp(t / 4.5)); n = 28 if t < 2 else 14 if t < 3 else 1; acc = 0; sh = 0
            for j in range(n):
                tt = t + (j / n - .5) * .7 if n > 1 else t; e = E['out5'](clamp((tt + 1.2) / 5)); s = (.985 + .75 * (1 - e)) * push; rr = r + (1 - e) * (16 if i % 2 else -16) + .05 * t; X, Y = cx + q[0] + (1 - e) * 120 * (1 if i % 2 else -1), cy + q[1] + (1 - e) * 90; acc = acc + cam(pre(polaroid(i)), (s, 450, 525, rr, X, Y), border=cv2.BORDER_CONSTANT, page=900, soft=n > 1) / n
                if j == n - 1: sh = cam(pshade(), (s * (1.02 + .1 * (1 - e)), 450, 525, rr, X + 10 + 60 * (1 - e), Y + 22 + 90 * (1 - e)), border=cv2.BORDER_CONSTANT, page=900, soft=True)[..., 3:]
            x = x * (1 - .55 * np.clip(sh, 0, 1)); x = x * (1 - np.clip(acc[..., 3:], 0, 1)) + acc[..., :3]
    a = 1.15 * pulse(f, FLASH, 2.1) + .28 * pulse(f, [1000, 1010, 1030], 1.6); return flash(x, a, (1, .985, .95))
# ---------- 1050-1139 who are you
def who(f):
    F = f - 1050; im = rd('who', F)
    if f < 1074: p = lambda g: (1.0 + .0012 * (g - 1050), 960, 540, 0)
    elif f < 1110: p = lambda g: (1.62 + .006 * (g - 1074), key(g, [(1074, 700), (1086, 840, 's'), (1110, 900)]), key(g, [(1074, 560), (1086, 620, 's'), (1110, 640)]), -1.5 + .06 * (g - 1074))
    else: q = shake(f, [1110], 10, 3); p = lambda g: (1.05 + .10 * math.exp(-(f - 1110) / 2.4) + .0022 * (g - 1110) + 1.3 * ease(g, 1133, 1141, 'into'), lerp(900, 1500, ease(g, 1131, 1140, 'in2')) + q[0], lerp(545, 560, ease(g, 1131, 1140)) + q[1], q[2])
    return move(im, p, f)
# ---------- 1140-1259 the race
LAMP = [1140, 1145, 1150, 1155, 1160]
def race(f):
    F = f - 1140
    if 1200 <= f < 1230:  # slow
        x = move(rd('slow', F), lambda g: (1.92 + .009 * (g - 1200), 1452 + 1.1 * (g - 1200), 352 + .8 * (g - 1200), 0), f); return x * (1 + .35 * math.exp(-(f - 1200) / 1.5))
    im = rd('race', F); q = shake(f, LAMP[1:] + [1170, 1230], 7 if f < 1170 else 13, 3)
    if f < 1170: p = lambda g: (lambda e: (lerp(1.0, 2.1, e) + .05 * pulse(f, LAMP[1:], 2.2) * e + .003 * (g - 1148) * e, lerp(960, 460, e) + q[0], lerp(540, 262, e) + q[1], 0))(ease(g, 1143, 1151, 'io'))
    elif f < 1200: p = lambda g: (1.0 + 1.0 * (1 - ease(g, 1169, 1177, 'out')) + .8 * ease(g, 1195, 1201, 'into'), lerp(460, 960, ease(g, 1169, 1177, 'out')) + 400 * ease(g, 1194, 1201, 'in2') + q[0], lerp(262, 540, ease(g, 1169, 1177, 'out')) - 150 * ease(g, 1194, 1201, 'in2') + q[1], q[2])
    else: p = lambda g: (1.0 + .75 * (1 - ease(g, 1229, 1238, 'out')) + .0008 * (g - 1230), keepleft(1.0 + .0008 * (g - 1230)) + 420 * (1 - ease(g, 1229, 1238, 'out')) + q[0], 540 - 150 * (1 - ease(g, 1229, 1238, 'out')) + q[1], q[2])
    x = move(im, p, f, .7); return flash(x, .6 * math.exp(-(f - 1230) / 1.8) if f >= 1230 else 0)
# ---------- 1260-1319 four clinks
CLINK = [1260, 1275, 1290, 1305]
def together(f):
    F = f - 1260; im = rd('together', F); q = shake(f, CLINK[1:], 9, 2.8); k = pulse(f, CLINK[1:], 2.6)
    p = (lambda g: (1.0 + .001 * (g - 1260), 960, 540, 0)) if f < 1275 else (lambda g: (1.72 + .05 * k + .005 * (g - 1275), 730 + q[0], 468 + q[1], 3 - .1 * (g - 1275))) if f < 1290 else (lambda g: (1.62 + .05 * k + .005 * (g - 1290), 1322 + q[0], 744 + q[1], -2)) if f < 1305 else (lambda g: (1.0 + .05 * k + .001 * (g - 1305), 960 + q[0], 540 + q[1], q[2]))
    return move(im, p, f)
# ---------- 1320-1409 it wears off. He is not having it
def dawn(f):
    F = f - 1320; im = rd('dawn', F)
    if f < 1366: return move(im, lambda g: (1.0 + .0004 * (g - 1320), 962, 540, 0), f)
    if f < 1384:
        m = ease(f, 1366, 1378, 'io'); c = 1 if 1380 <= f < 1383 else 0; im = ring(im, 236, 978, (f - 1380) / 9); im = point(im, lerp(760, 236, m), lerp(720, 978, m), c, .8); return tilt(im, 2.35 + .016 * (f - 1366) + .06 * pulse(f, [1380], 2), 392, 882, 8, -14 + .5 * (f - 1366), 2, dof=6)
    q = shake(f, [1384], 8, 3); return move(im, lambda g: (1.0 + .5 * (1 - ease(g, 1383, 1390, 'out')) + .0006 * max(0, g - 1390), 960 + q[0], 540 + q[1], q[2]), f)
# ---------- 1410-1499 the site in your pocket, hung up like baubles
BGS = [('red', .5, .12, 1.25, 7), ('paper-fir', .5, .5, 1., 12), ('paper-night', .5, .4, 1., 1.2)]
def touch(im, F):  # a fingertip on the glass: down, up the screen, off
    k = seg(F, 9, 12) * (1 - seg(F, 18, 22))
    if k <= 0: return im
    im = im.astype(F32) / 255; h, w = im.shape[:2]; y = h * (.74 - .36 * E['io'](seg(F, 12.5, 19))); x = w * (.56 + .03 * E['io'](seg(F, 12.5, 19))); r = w * (.105 + .05 * (1 - seg(F, 9, 12)) + .04 * seg(F, 18, 22))
    yy, xx = np.ogrid[:h, :w]; d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2); disc = np.clip(r - d + .5, 0, 1); ring = np.clip(1 - np.abs(d - r) / (w * .0082), 0, 1); shade = np.clip(1 - (d - r) / (w * .07), 0, 1) * (d > r)
    im *= (1 - .30 * k * shade ** 2)[..., None]; a = (k * np.maximum(disc * .52, ring * .95))[..., None]; return u8(im * (1 - a) + a)
def hang(f):
    F = f - 1410; b = min(2, F // 30); n, fx, fy, z, bl = BGS[b]; k = (F % 30) / 30; bg = cam(photo(n, 2300, 1294, bl, fx, fy, z), (1.13 - .05 * k, 960 + 16 * k, 540, 0), page=W) * (.95, .72, .8)[b]
    if b == 0:  # what it is like to use
        for w, X, f0 in (('One swipe.', 372, 1413), ('One scene.', 1556, 1420)): bg = rise(np.clip(bg, 0, 1), w, X, 588, 112, seg(f, f0, f0 + 6) * (1 if f < 1437 else 1 - seg(f, 1437, 1440)), align='c')
    s = {0: touch(rd('p0', F), F)}
    if F >= 30: s.update({1: rd('p1', F), 2: rd('p2', F)})
    if F >= 60: s.update({3: rd('p3', F), 4: rd('p4', F)})
    x = np.clip(phones('finale', F, s, bg, dx=-44 if b == 0 else 0), 0, 1); return flash(x, .55 * pulse(f, [1410, 1440, 1470], 1.7))
def wall(f): F = f - 1500; q = shake(f, [1500], 14, 3.5); return move(rd('wall', F + 6), lambda g: (lambda s: (s + .10 * math.exp(-(f - 1500) / 2.2), keepleft(s) + q[0], 540 + q[1], q[2]))(1.0 + .003 * (g - 1500)), f)
def take(f): F = f - 1515; q = shake(f, [1515], 12, 3); return move(rd('take', F + 2), lambda g: (lambda s: (s + .12 * math.exp(-(f - 1515) / 2.2), keepleft(s) + q[0], 540 + q[1], q[2]))(1.0 + .0025 * (g - 1515)), f)
# ---------- 1530-1589 a kick line, with lights
def chase(f, sp=10, lo=.18, hi=1.25): b = int(f // sp); q = (f % sp) / sp; return {i: lo + (hi - lo) * (math.exp(-q * 1.6) if (i + b) % 3 == 0 else 0) for i in range(16)}
def kick(f):
    F = f - 1530; beat = [1530 + 10 * i for i in range(6)]; sp = pre(rda('kick', F)); x = A.stage(chase(F), 1., amb=.34, moon=.42, dy=-64); q = shake(f, [beat[2] + 7, beat[5] + 7, 1530], 7, 3); lift = clamp((F % 30 - 20) / 10); air = math.sin(clamp(lift * 1.2) * math.pi) if F % 30 >= 20 else 0
    sh = np.zeros((H // 4, W // 4), F32)
    for i in range(5): cv2.ellipse(sh, (int((960 + (i - 2) * 262) / 4), int(1006 / 4)), (int((112 - 30 * air) / 4), int((17 - 5 * air) / 4)), 0, 0, 360, .75 - .4 * air, -1, cv2.LINE_AA)
    x = x * (1 - cv2.resize(gauss(sh, 3), (W, H), interpolation=cv2.INTER_LINEAR)[..., None]); l = cam(sp, (1, 960, 540, 0), border=cv2.BORDER_CONSTANT); al = np.clip(l[..., 3:], 0, 1); x = x * (1 - al) + np.clip(l[..., :3], 0, 1) ** 2.2; x = A.snow(f, A.bloom(x), .5, n=240); x = A.tone(x)
    s = 1.0 + .05 * pulse(f, beat, 2.6) + .0008 * F; return cam(u8(x), (s, 960 + q[0], 560 - 20 * (s - 1) + q[1], q[2]))
# ---------- 1590-1619 out through everything, back into the dot of the i
LV = [('kick', 1589), ('raw', 1494), ('raw', 1246), ('raw', 834), ('raw', 642), ('raw', 534), ('raw', 254)]
@functools.lru_cache(maxsize=16)
def still(f):
    import comp; return u8(comp.raw(f))
DOT = (476.3, 374.7, 59.3); RIN = 262.
def tunnel(f):
    n = len(LV) - 1; steps = [math.log(540 / RIN)] * n + [math.log(540 / DOT[2])]; total = sum(steps); path = lambda g: total * E['s'](clamp((g - 1589.5) / 30.5)) ** 1.02; acc = np.zeros((H, W, 3), F32); ns = 9
    a, b = path(f - .3), path(f + .3); ns = int(clamp(math.ceil(abs(b - a) * 130), 1, 26)); gl = ease(f, 1614, 1620); hot = ease(f, 1590, 1595)
    for s in range(ns):
        z = path(f - .3 + .6 * (s + .5) / ns) if ns > 1 else path(f); lv = 0
        while lv < n and z >= steps[lv]: z -= steps[lv]; lv += 1
        # lv = the picture we are leaving; z = how far out of it we are. The world around it is lv + 1
        def layer(j, zoom, C):  # draw world j so that its own point C sits where it should
            im = still(LV[j][1]) if j <= n else TITLE(f); return cam(im, (zoom, C[0], C[1], 0), soft=ns > 1)
        def put(j, z):  # world j as the outside world, z = log distance from "its window fills the screen"
            c = DOT if j == n + 1 else (960., 540., RIN); si = c[2] / 540; zoom = math.exp(-z) / si; P = [(c[0] - 960 * si) / (1 - si), (c[1] - 540 * si) / (1 - si)]; cx = P[0] + (960 - P[0]) / zoom; cy = P[1] + (540 - P[1]) / zoom; return zoom, (cx, cy), ((c[0] - cx) * zoom + 960, (c[1] - cy) * zoom + 540, c[2] * zoom)
        zoom, C, win = put(lv + 1, z); out = layer(lv + 1, zoom, C); inner = layer(lv, zoom * (DOT[2] if lv == n else RIN) / 540, (960 - (win[0] - 960) / (zoom * (DOT[2] if lv == n else RIN) / 540), 540 - (win[1] - 540) / (zoom * (DOT[2] if lv == n else RIN) / 540)))
        if lv > 0:  # and the one before it, still visible in the middle
            zi = z + steps[lv - 1]; r2 = win[2] * RIN / 540; m2 = disc(win[0], win[1], r2); k3 = r2 / 540; inner = glassy(inner, layer(lv - 1, k3, (960 - (win[0] - 960) / k3, 540 - (win[1] - 540) / k3)), win[0], win[1], r2, m2, 1, hot)
        r = win[2] * (1 + 1.3 * (1 - ease(f, 1589.5, 1594)) if lv == 0 else 1); x = glassy(out, inner, win[0], win[1], r, disc(win[0], win[1], r), 1 - gl if lv == n else 1, hot); acc += x
    return acc / ns
_g = np.mgrid[0:H, 0:W].astype(F32)
def disc(x, y, r): return np.clip(r - np.hypot(_g[1] - x, _g[0] - y) + .5, 0, 1)[..., None]
def glassy(out, inn, x, y, r, m, a=1., g=1.):  # the picture sits in a glass ball: dark rim, a bright edge, a soft highlight
    d = np.hypot(_g[1] - x, _g[0] - y)[..., None] / max(1., r); rim = np.clip((d - .80) / .2, 0, 1) ** 2; i = inn * (1 - .55 * rim * g) + .5 * g * np.exp(-((d - .965) / .018) ** 2) * np.array([.75, .86, 1.], F32); hx, hy = x - r * .38, y - r * .42; hl = np.exp(-(((_g[1] - hx) / (r * .20)) ** 2 + ((_g[0] - hy) / (r * .11)) ** 2))[..., None]; i = i + hl * .33 * g; sh = np.exp(-np.clip(d - 1, 0, None) * 5.5) * .35 * (d > 1); return out * (1 - sh * a) * (1 - m * a) + i * m * a
def TITLE(f): return u8(endcard(1620, bare=True))
# ---------- 1620-1799 the end card, and the last note
def lamps(f):
    if f < 1740: return {i: .82 + .18 * math.sin(f / 9 + i * 1.9) + .5 * (math.exp(-((f - 1620) % 30) / 5) if (i + (f - 1620) // 30) % 2 == 0 and f < 1720 else 0) for i in range(16)}
    off = {1740: range(0, 6), 1750: range(6, 11), 1755: range(11, 16)}; b = {}
    for h, r in off.items():
        for i in r: b[i] = .82 if f < h else .82 * math.exp(-(f - h) / 1.3)
    return b
CREDITS = ('Photographs: JD Hancock, Matti Mattila, Ian Mackinnon, jules, Femundløpet Presse, Queen Bee, skyandsea876, Personal Creations', '(CC BY 2.0, cut out and recoloured) and the photographers of Unsplash. Music: Shchedryk by Mykola Leontovych, 1916')
def endcard(f, bare=False):
    F = f - 1620; dim = 1 - .55 * ease(f, 1740, 1756, 'lin'); d = 1 + .055 * ease(f, 1620, 1760, 'lin'); x = A.stage(lamps(f), d, amb=.25 * dim, moon=.5 * dim, fog=dim)
    if f < 1756: x = A.sprites(x, rda('end', min(F, 135)), d, dim)
    x = A.tone(A.snow(f, A.bloom(x), .5 * dim))
    if f >= 1756: im = sum(pre(rda('leap', F, k)) for k in range(48)) / 48; al = np.clip(im[..., 3:], 0, 1); x = x * (1 - al) + im[..., :3]
    if bare: return x
    a = 1 - ease(f, 1738, 1748); x = rise(x, 'A Christmas story with a sting in it.', 128, 858, 58, seg(f, 1628, 1637), a=a); x = rise(x, 'Designed and built by Chris', 128, 926, 36, seg(f, 1646, 1655), a=a * .9, weight=500, track=-.01); c = a * .66 * ease(f, 1656, 1668)
    for i, t in enumerate(CREDITS): x = write(x, t, 128, 1002 + 31 * i, 21.5, c, 500, track=0)
    return x
def ow(f):  # black
    x = np.zeros((H, W, 3), F32); k = ease(f, 1770, 1772) * (1 - ease(f, 1794, 1799)); return write(x, 'ow.', 960, 560, 54, k * .95, 800, align='c')
CUT = [(660, pull), (840, wrap), (930, gift), (960, freeze), (1050, who), (1140, race), (1260, together), (1320, dawn), (1410, hang), (1500, wall), (1515, take), (1530, kick), (1590, tunnel), (1620, endcard), (1760, ow)]
def after(f, x, raw):  # joins
    if 652 <= f < 666:  # he pulls the next scene in by its rope
        p = lambda g: ease(g, 651.5, 665.5, 'io5') * W; k = int(round(p(f))); v = p(f + .25) - p(f - .25); a = x if f < 660 else raw(659); b = x if f >= 660 else raw(660); y = smear(np.concatenate([a, b], 1), v, 0); return y[:, k:k + W]
    if 1403 <= f < 1415:  # up the thread
        p = lambda g: ease(g, 1402.5, 1414.5, 'io5') * H; k = int(round(H - p(f))); v = p(f + .25) - p(f - .25); a = x if f < 1410 else raw(1409); b = x if f >= 1410 else raw(1410); y = smear(np.concatenate([b, a], 0), 0, v); return y[k:k + H]
    return x
