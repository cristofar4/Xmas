from kit import *
import glob
from look import load, film
# ---------- the set, in linear light
NOTE = lambda j: (j // 4) * 30 + (0, 10, 15, 20)[j % 4]   # the music box: note j lights a bulb
ORDER = [(j + 1) % 16 for j in range(16)]                  # which bulb
AT = {ORDER[j]: NOTE(j) for j in range(16)}
def glow(t): return 0. if t < 0 else (1 - math.exp(-(t + .6) / 1.1)) * (1 + .55 * math.exp(-t / 5))
@functools.lru_cache(maxsize=2)
def forest(kind):  # a real forest in real fog, at night
    a = cv2.imread(IMG + 'fogfir.webp', 1).astype(F32) / 255
    if kind == 'wide': s = 1.14; a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); y = int(a.shape[0] * .985) - 760; a = a[max(0, y - 0):, :][:1296, 200:200 + 2304]; a = cv2.copyMakeBorder(a, max(0, 0), max(0, 1296 - a.shape[0]), 0, 0, cv2.BORDER_REPLICATE); b = 2.2
    else: s = 1.55; a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); y = int(a.shape[0] * .97) - 860; a = a[y:y + 1080, 700:700 + 2560]; a = cv2.copyMakeBorder(a, 0, max(0, 1080 - a.shape[0]), 0, 0, cv2.BORDER_REPLICATE); b = 5.
    g = gauss(a, b).mean(-1, keepdims=True); h = np.linspace(0, 1, a.shape[0], dtype=F32)[:, None, None]; base = (g ** 2.4) * np.array([.115, .052, .022], F32) * (.25 + 1.5 * h ** 1.6); return base + np.array([.010, .0045, .002], F32)
def tone(x): return film(x) ** (1 / 2.2)
def bloom(x, k=1.):  # light spills over, as it does in a real lens
    hot = np.clip(x - .85, 0, 9); return x + (gauss(hot, 7) * .20 + gauss(hot, 26) * .11 + gauss(hot, 90) * .055) * k
FL = None
def snow(f, img, amt=1., cx=0., cy=0., seed=0, n=300, light=(1., .93, .86)):  # flakes in depth: near ones are big soft discs
    t = f / FPS; lay = [np.zeros((H // 2, W // 2), F32) for _ in range(3)]
    for i in range(n):
        q = lambda k: rnd(i * 3.17 + k * 41.3 + seed * 7.7); z = 1 + 13 * q(1) ** 1.5; near = z < 2.4; c = 2 if near else 1 if z < 5.5 else 0; sp = (.55 + .5 * q(2)) / z ** .85; x = (q(3) * 1.5 - .25 + (-cx) * .32 / z + .035 * math.sin(t * (.7 + q(4)) + q(5) * 6.3) / z ** .4 + t * .03 / z) % 1.5 - .25; y = (q(6) * 1.4 + t * sp - cy * .3 / z) % 1.4 - .2
        r = (.0022 + .0011 * q(7)) * W / z ** .62 * (2.6 if near else 1.); a = (.13 if near else .55 if c else .5) * (.6 + .4 * q(8)); cv2.circle(lay[c], (int(x * W / 2 * 16), int(y * H / 2 * 16)), max(8, int(r / 2 * 16)), float(a), -1, cv2.LINE_AA, 4)
    s = gauss(lay[0], .6) + gauss(lay[1], 1.1) + gauss(lay[2], 3.4); return img + cv2.resize(s, (W, H), interpolation=cv2.INTER_LINEAR)[..., None] * np.array(light, F32) * amt
_dis = None
@functools.lru_cache(maxsize=4)
def rake_at(f):
    global _dis
    p = f'{D}/set/rake/{f:04d}.exr'
    if os.path.exists(p): a = load(p); return np.dstack([a[..., 2::-1], a[..., 3]])
    a, b = rake_at(f - 1), rake_at(f + 1); _dis = _dis or cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); g = [(np.clip(tone(x[..., :3] + .05 * x[..., 3:]).mean(-1), 0, 1) * 255).astype(np.uint8) for x in (a, b)]
    u, v = _dis.calc(g[0], g[1], None), _dis.calc(g[1], g[0], None); yy, xx = np.mgrid[0:H, 0:W].astype(F32); w = lambda s, fl_: cv2.remap(s, xx - fl_[..., 0] * .5, yy - fl_[..., 1] * .5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return (w(a, u) + w(b, v)) * .5
def opening(f):  # bars 0-2: along the letters, a bulb a note
    a = rake_at(min(88, f)) if f <= 88 else rake_at(88); bg = forest('rake'); ox = 160 + f * 1.1; oy = 0; g = cv2.warpAffine(bg, np.array([[1, 0, -ox], [0, 1, oy]], F32), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); lit = 1 + .5 * sum(glow(f - NOTE(j)) for j in range(16) if f >= NOTE(j)) / 12
    x = a[..., :3] + g * lit * (1 - a[..., 3:]); x = snow(f, bloom(x), .5, cx=f * .012); s = tone(x)
    if f == 89: s = cam((np.clip(s, 0, 1) * 255).astype(np.uint8), (1.004, W / 2, H / 2, 0))
    # who made it, and what it is
    for w, a0, b0 in (('Chris presents', 30, 57), ('a website that moves', 60, 90)):
        k = ease(f, a0, a0 + 6, 'out') * (1 - ease(f, b0 - 5, b0, 's')); s = write(s, w, 1812, 196 + (1 - ease(f, a0, a0 + 8, 'out')) * 18, 70, k * .97, 600, align='r', track=-.02)
    return s * ease(f, -2, 3, 'out')
@functools.lru_cache(maxsize=24)
def wide(n):  # kept on disk as plain numbers, shared by every worker
    p = f'{D}/set/wide/{n}.npy'
    if not os.path.exists(p):
        a = load(f'{D}/set/wide/{n}.exr'); a = a if a.ndim == 2 else np.dstack([a[..., 2::-1], a[..., 3]]); a = a if n in ('amb', 'depth') else a[..., :3]; q = f'{p}.{os.getpid()}.npy'; np.save(q, a.astype(F32)); os.replace(q, p)
    return np.load(p, mmap_mode='r')
def stage(bulbs, s=1., amb=.25, moon=.5, extra=None, fog=1., dy=0.):  # the lit set, every lamp on its own dimmer. s = 1 is exactly the frame of the website; the forest is far, so it moves less
    A4 = wide('amb'); m = A4[..., :3] * amb + wide('moon') * moon
    for n, k in {**bulbs, **(extra or {})}.items():
        if k > .004: m += wide(n if isinstance(n, str) else f'b{n:02d}') * F32(k)
    lit = 1 + .55 * sum(v for k, v in bulbs.items()) / 16; bg = forest('wide'); b = 1 + (s - 1) * .3 + .02; flag = cv2.INTER_CUBIC if s > 1.1 else cv2.INTER_AREA
    if s <= 1.12: small = cv2.GaussianBlur(np.dstack([m, A4[..., 3:]]), (0, 0), .42 / s)
    else: small = np.dstack([m, A4[..., 3:]])
    w = lambda im, z, oy: cv2.warpAffine(im, mat((1.2, 1.2), z, 960, 540, 0, 960, 540 + oy), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    fg = w(small, s, dy); return np.clip(fg[..., :3], 0, None) + w(bg, b, dy * .4) * F32((.5 + lit) * fog) * (1 - np.clip(fg[..., 3:], 0, 1))
PHONE = (1112., 356.)
def sprites(x, rgba, s=1., glowk=1.):  # Norm and the bauble live on the letters
    l = cam(pre(rgba), (s, W / 2, H / 2, 0), border=cv2.BORDER_CONSTANT); al = np.clip(l[..., 3:], 0, 1); c = np.clip(l[..., :3], 0, 1) ** 2.2; x = x * (1 - al) + c * 1.05
    if glowk: X, Y = W / 2 + (PHONE[0] - W / 2) * s, H / 2 + (PHONE[1] - H / 2) * s; g = np.zeros((H // 4, W // 4), F32); cv2.circle(g, (int(X / 4), int(Y / 4)), 7, 1., -1); x = x + (gauss(g, 9) * 1.5)[..., None].repeat(4, 0).repeat(4, 1) * np.array([.9, .62, .4], F32) * glowk * .8
    return x
def title(f):  # bar 3: back, until the whole word is there. The last frame is exactly the website's first
    s = 1 + .20 * (1 - ease(f, 89, 119, 'out')); b = {i: glow(f - AT[i]) for i in range(16)}; x = stage(b, s); x = sprites(x, rda('seat', min(29, f - 90)), s); x = snow(f, bloom(x), .5, cx=1.1 - (s - 1) * 2); return tone(x)
# ---------- act one, on the website
def norm(f):  # 120-164: the same letters, the same man. Only the world changed
    F = f - 120; s = 1 + .0016 * F; x = cam(rd('norm', F), (s, 960, 545, 0)); return x * (1 + .55 * math.exp(-F / 2.2)) if F < 9 else x
def eyes(f):  # 165-179
    F = f - 165; q = shake(F, [3], 9, 2.4); return cam(rd('eyes', F), (1.03 + .004 * F + .05 * pulse(F, [3], 3), 960 + q[0], 540 + q[1], q[2]))
def wake(f):  # 180-239: a leg a quaver
    F = f - 165; legs = [180 + 5 * i for i in range(8)]; q = shake(f, [h for h in legs if h < 212], 5, 2.2)
    if f < 210:
        n = sum(ease(f, h, h + 3, 'out') for h in legs); return move(rd('wake', F), lambda g: (1.72 + .035 * sum(ease(g, h, h + 3, 'out') for h in legs), 640 - n * 6 + q[0], 372 + q[1], q[2]), f)
    p = lambda g: (1 + .012 * ease(g, 210, 230, 'lin') + (math.exp(ease(g, 226, 240, 'in2') * 2.35) - 1), lerp(960, 476, ease(g, 224, 234, 's')), lerp(540, 375, ease(g, 224, 234, 's')), -3 * ease(g, 226, 240, 'in2'))
    return move(rd('wake', F), p, f, .7)
def wings(f):  # 240-263
    F = f - 240; q = shake(f, [240], 26, 5); p = lambda g: (1.22 - .22 * ease(g, 240, 250, 'out') + .0016 * (g - 240), 960 + q[0], 540 + q[1] - 60 * (1 - ease(g, 240, 250, 'out')), q[2]); x = move(rd('wings', F), p, f); return flash(x, .5 * math.exp(-F / 1.6), (.95, .97, 1))
def subs(shot, F, n): return sum(rd(shot, F, k).astype(F32) for k in range(n)) / (n * 255)
def lunge(f):  # 264-269
    F = f - 264; a = subs('lunge', F, 15 if F == 5 else 48); s = (1, 1.05, 1.13, 1.26, 1.5, 2.15)[F]; return cam((a * 255).astype(np.uint8), (s, 960, 430 + 8 * F, F * .8))
def ow(f):  # 270-299: silence. Then four looks at the damage, on the fill
    F = f - 270; im = rd('ow', F)
    if F < 20: q = shake(F, [0], 22, 3.4); return move(im, lambda g: (1.02 + .0016 * (g - 270) + .22 * math.exp(-(g - 270) / 1.5), 960 + q[0], 540 + q[1], q[2]), f)
    s, x, y, r, h = ((1.75, 560, 440, -2, 290), (2.5, 1352, 232, 2, 293), (3.1, 1092, 283, -4, 295), (5.6, 1094, 279, 0, 298))[0 if f < 293 else 1 if f < 295 else 2 if f < 298 else 3]; k = f - h; return move(im, lambda g: (s * (1 + .10 * math.exp(-(f - h) / .9)) + .02 * k, x, y, r), f)
def knit(f):  # 300-359: the band comes in
    F = f - 300; im = rd('knit', F); B = [300, 310, 320, 330, 340, 350]; q = shake(f, [300, 330], 24, 4)
    if 318 <= f < 330: p = lambda g: (2.15 + .02 * (g - 318), 960 + 7 * (g - 318), 470, -7 + 1.5 * (g - 318))
    elif f >= 350: p = lambda g: (1.25 + .9 * ease(g, 350, 361, 'in2'), 955, lerp(540, 480, ease(g, 350, 360)), 10 * ease(g, 350, 361, 'in2'))
    else: p = lambda g: (lambda s: (s, (keepleft(s) if f < 318 else 960) + q[0], 540 + q[1], q[2]))(1 + .32 * (1 - ease(g, 300, 312, 'out')) + .035 * pulse(f, B, 3))
    x = move(im, p, f); return flash(x, .95 * math.exp(-F / 1.5) + .4 * (math.exp(-(f - 330) / 1.5) if f >= 330 else 0) + ease(f, 355, 361, 'in2') * .0, (1, 1, 1))
def suits(f):  # 360-419: a look a quaver
    F = f - 360
    if f >= 405:  # and the dog
        q = shake(f, [405], 7, 3); x = move(rd('suitsx', F), lambda g: (1.46 + .09 * math.exp(-(f - 405) / 2) + .0012 * (f - 405), 1130 + q[0], 622 + q[1], q[2]), f); return rise(x, 'Him too.', 1296, 800, 138, seg(f, 405, 410))
    hits = [360] + [375 + 5 * i for i in range(6)] + [405]; h = max(x for x in hits if x <= f); q = shake(f, [360], 14, 3.5); i = hits.index(h); side = (0, 14, -14, 10, -10, 12, -12, 0)[i]
    return move(rd('suits', F), lambda g: (1.0 + (.055 if 0 < i < 7 else .05) * math.exp(-(f - h) / 1.7) + .0008 * F, 960 + side * math.exp(-(f - h) / 3) + q[0], 552 + q[1], side * .06 * math.exp(-(f - h) / 2) + q[2]), f)
# ---------- act two
def fog(f):  # 420-539: he is not alone
    F = f - 420; im = rd('fog', F); hits = [420, 450, 480, 510]; q = shake(f, hits, 20, 5.5, 1.6)
    K = [(420, (1.95, 960, 800)), (429, (2.0, 960, 790), 'lin'), (440, (1.74, 960, 330), 'io'), (449, (1.80, 960, 320), 'lin')]; K2 = [(449, (1.5, 960, 380)), (458, (1.1, 890, 540), 'out5'), (479, (1.085, 900, 540), 'lin'), (488, (1.045, 1010, 540), 'out5'), (509, (1.035, 1000, 540), 'lin'), (517, (1.0, 960, 540), 'out5'), (540, (1.02, 960, 540), 'lin')]
    p = lambda g: (lambda v: (v[0] * (1 + .045 * pulse(f, hits, 3.2)), v[1] + q[0], v[2] + q[1], q[2]))(key(g, K if f < 450 else K2)); x = move(im, p, f); return flash(x, .75 * math.exp(-F / 2.2) + .3 * pulse(f, hits[1:], 2.4), (.95, .975, 1))
ROOFN = [540 + b * 30 + q for b in range(3) for q in (0, 10, 15, 20)]
def roof(f):  # 540-659: twelve notes, twelve windows
    F = f - 540; im = rd('roofx' if 570 <= f < 630 else 'roof', F); q = shake(f, ROOFN[4:] + [630], 4.5, 2.4)
    if f < 570: p = lambda g: (1.0 + .0011 * (g - 540), 960, 540, 0)
    elif f < 600: p = lambda g: (1.5 + .0035 * (g - 570) + .02 * pulse(f, ROOFN, 2.4), 668 - .5 * (g - 570) + q[0], 545 + .6 * (g - 570) + q[1], -1.2)
    elif f < 630: p = lambda g: (1.52 - .003 * (g - 600) + .02 * pulse(f, ROOFN, 2.4), 1270 - 4 * (g - 600) + q[0], 610 + q[1], 1.2)
    else: p = lambda g: (1.0 + .05 * math.exp(-(g - 630) / 3) + .0009 * (g - 630), 960 + q[0], 540 + q[1], 0)
    return move(im, p, f)
