# the cutting room: pictures in, one 1920x1080 frame out. Everything is BGR.
import numpy as np, cv2, os, math, functools
cv2.setNumThreads(1); cv2.ocl.setUseOpenCL(False)
D = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(D, '..', 'public', 'img', '')
W, H = 1920, 1080; F32 = np.float32; FPS = 30
clamp = lambda v, a=0., b=1.: min(b, max(a, v)); lerp = lambda a, b, k: a + (b - a) * k; seg = lambda v, a, b: clamp((v - a) / (b - a)); fract = lambda v: v - math.floor(v)
E = dict(lin=lambda k: k, s=lambda k: k * k * (3 - 2 * k), io=lambda k: 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2, io5=lambda k: 16 * k ** 5 if k < .5 else 1 - (-2 * k + 2) ** 5 / 2, out=lambda k: 1 - (1 - k) ** 3, out5=lambda k: 1 - (1 - k) ** 5, out2=lambda k: 1 - (1 - k) ** 2, into=lambda k: k ** 3, in2=lambda k: k * k, in5=lambda k: k ** 5, back=lambda k: 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2)
def ease(v, a, b, e='s'): return E[e](seg(v, a, b))
def key(f, K):  # [(frame, value or tuple, ease into it), ...]
    v = lambda x: np.array(x, float) if isinstance(x, (tuple, list)) else x
    if f <= K[0][0]: return v(K[0][1])
    for p, q in zip(K, K[1:]):
        if f <= q[0]: k = E[q[2] if len(q) > 2 else 's']((f - p[0]) / (q[0] - p[0])); return v(p[1]) + (v(q[1]) - v(p[1])) * k
    return v(K[-1][1])
def pulse(f, hits, tau=4.): return sum(math.exp(-(f - h) / tau) for h in hits if f >= h)
def rnd(i): x = math.sin(i * 127.1 + 11.7) * 43758.5453; return x - math.floor(x)
def shake(f, hits, amp=12., tau=4., freq=2.1):  # a knock: x, y, turn
    x = y = r = 0.
    for h in hits:
        if f < h: continue
        a = amp * math.exp(-(f - h) / tau); q = (f - h) * freq + h * 1.7; x += a * math.sin(q * 1.9 + h); y += a * math.cos(q * 1.5 + h * 2); r += a * .03 * math.sin(q * 1.2 + h * 3)
    return x, y, r
# ---------- pictures
@functools.lru_cache(maxsize=10)
def _rd(p, flag): a = cv2.imread(p, flag); assert a is not None, 'missing ' + p; return a
def rd(shot, f, k=None): return _rd(f'{D}/cap/{shot}/{int(f):04d}' + ('' if k is None else f'_{k}') + '.jpg', 1)
def rda(shot, f, k=None): return _rd(f'{D}/cap/{shot}/{int(f):04d}' + ('' if k is None else f'_{k}') + '.png', -1)
@functools.lru_cache(maxsize=24)
def photo(name, w=W, h=H, blur=0, fx=.5, fy=.5, z=1.):  # one of the site's photographs, cropped to fill
    a = cv2.imread(IMG + name + '.webp', 1); s = max(w / a.shape[1], h / a.shape[0]) * z; a = cv2.resize(a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC); x = int((a.shape[1] - w) * fx); y = int((a.shape[0] - h) * fy); a = a[y:y + h, x:x + w]
    return gauss(a, blur) if blur else a
def fl(a): return a.astype(F32) / 255 if a.dtype == np.uint8 else a
def gauss(a, s):
    if s <= .3: return a
    if s > 8: k = min(16, 2 ** int(math.log2(s / 3))); h, w = a.shape[:2]; b = cv2.resize(a, (max(2, w // k), max(2, h // k)), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(b, (0, 0), s / k); return cv2.resize(b, (w, h), interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(a, (0, 0), s)
# ---------- camera: page point (cx, cy) lands on (ax, ay), sc times life size, turned by rot degrees
def shrink(img, e):  # area filter first, so nothing sparkles
    if e >= .85: return img
    h, w = img.shape[:2]; return cv2.resize(img, (max(2, round(w * e)), max(2, round(h * e))), interpolation=cv2.INTER_AREA)
def mat(d, sc, cx, cy, rot=0., ax=W / 2, ay=H / 2):
    c, s = math.cos(math.radians(rot)) * sc, math.sin(math.radians(rot)) * sc; dx, dy = d; return np.array([[c / dx, -s / dy, ax - c * cx + s * cy], [s / dx, c / dy, ay - s * cx - c * cy]], F32)
def cam(img, p, border=cv2.BORDER_REPLICATE, page=W, soft=False):  # p = scale, cx, cy, rot, (ax, ay)
    sc = p[0]; d0 = img.shape[1] / page; pageh = img.shape[0] / d0; a = shrink(img, sc / d0); d = (a.shape[1] / page, a.shape[0] / pageh)
    m = mat(d, *p); m[:, 2] -= .5 * (1 - m[:, 0] - m[:, 1]) * 1.  # pixel centres
    return fl(cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR if soft else cv2.INTER_CUBIC, borderMode=border))
keepleft = lambda s, cx=960, x0=76, m=62: min(cx, x0 + (W / 2 - m) / s)  # a push-in that never carries the words off the left edge
def move(img, path, f, shutter=.5, top=40, page=W, border=cv2.BORDER_REPLICATE):  # path(f) gives the camera; it smears as much as a real shutter would
    a, b = path(f - shutter / 2), path(f + shutter / 2); d = 0
    for x, y in ((0, 0), (W, 0), (0, H), (W, H), (W / 2, H / 2)):  # how far do things travel while the shutter is open?
        q = [(x - W / 2) / p[0] + p[1] for p in (a,)] + [(y - H / 2) / a[0] + a[2]]; u = (q[0] - b[1]) * b[0] + W / 2; v = (q[1] - b[2]) * b[0] + H / 2; d = max(d, math.hypot(u - x, v - y))
    n = int(clamp(math.ceil(d / 2.2), 1, top))
    if n == 1: return cam(img, path(f), page=page, border=border)
    acc = np.zeros((H, W, 3), F32)
    for i in range(n): acc += cam(img, path(f - shutter / 2 + shutter * (i + .5) / n), page=page, border=border, soft=True)
    return acc / n
def tilt(img, sc, cx, cy, rx=0, ry=0, rz=0, foc=2300, ax=W / 2, ay=H / 2, ss=1.5, dof=0, alpha=False, page=W, focus=0.):  # the page as a card in space, with a real lens on it
    d0 = img.shape[1] / page; a = shrink(img, min(1, sc * ss / d0 * 1.12)); d = a.shape[1] / page
    X, Y, Z = (math.radians(v) for v in (rx, ry, rz)); Rx = np.array([[1, 0, 0], [0, math.cos(X), -math.sin(X)], [0, math.sin(X), math.cos(X)]]); Ry = np.array([[math.cos(Y), 0, math.sin(Y)], [0, 1, 0], [-math.sin(Y), 0, math.cos(Y)]]); Rz = np.array([[math.cos(Z), -math.sin(Z), 0], [math.sin(Z), math.cos(Z), 0], [0, 0, 1]]); R = Rx @ Ry @ Rz
    M = np.column_stack([R[:, 0] * sc / d, R[:, 1] * sc / d, R @ np.array([-cx * sc, -cy * sc, 0]) + np.array([0, 0, foc])]); K = np.array([[foc * ss, 0, ax * ss], [0, foc * ss, ay * ss], [0, 0, 1]]); HM = K @ M
    size = (int(W * ss), int(H * ss)); o = cv2.warpPerspective(a, HM, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT if alpha else cv2.BORDER_REPLICATE); o = fl(cv2.resize(o, (W, H), interpolation=cv2.INTER_AREA))
    al = None
    if alpha: m = cv2.warpPerspective(np.full(a.shape[:2], 255, np.uint8), HM, size, flags=cv2.INTER_LINEAR); al = fl(cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA))[..., None]
    if dof:  # sharp where the camera looks, soft in front and behind
        gx, gy = np.meshgrid(np.linspace(0, W, 97, dtype=F32), np.linspace(0, H, 55, dtype=F32)); IV = np.linalg.inv(np.array([[foc, 0, ax], [0, foc, ay], [0, 0, 1]]) @ M); q = IV @ np.stack([gx.ravel(), gy.ravel(), np.ones(gx.size)]); z = 1 / q[2]; z = z.reshape(gx.shape); m = np.clip((np.abs(z / foc - 1 - focus) - .035) / .16, 0, 1).astype(F32); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC)[..., None]
        b1, b2 = gauss(o, dof * .45), gauss(o, dof); k1 = np.clip(m * 2, 0, 1); k2 = np.clip(m * 2 - 1, 0, 1); o = (o * (1 - k1) + b1 * k1) * (1 - k2) + b2 * k2
    return (o, al) if alpha else o
def over(bg, rgba, p=None, a=1., page=W):  # lay a see-through picture on top
    if p is None and rgba.shape[1] == W: x = fl(rgba)
    else: x = cam(rgba if rgba.dtype == np.uint8 else rgba, p if p is not None else (1, W / 2, H / 2, 0), border=cv2.BORDER_CONSTANT, page=page)
    al = np.clip(x[..., 3:], 0, 1) * a; return bg * (1 - al) + x[..., :3] * al
def pre(rgba): x = fl(rgba); al = x[..., 3:]; return np.dstack([x[..., :3] * al, al])  # colour already times see-through
def smear(img, dx, dy):  # a whip: a true streak, no ghost pictures
    dx, dy = abs(dx), abs(dy)
    if dx + dy < 3: return img
    for k in (1., .45): img = cv2.blur(img, (max(1, int(dx * k)) if dx >= dy else 1, max(1, int(dy * k)) if dy > dx else 1), borderType=cv2.BORDER_REFLECT)
    return img
def flash(img, a, col=(1, 1, 1)): a = clamp(a); return img * (1 - a) + np.array(col[::-1], F32) * a
def screen(a, b): return 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))
# ---------- lettering
from PIL import Image, ImageDraw, ImageFont
@functools.lru_cache(maxsize=64)
def text(s, size, weight=800, col=(255, 255, 255), track=-.03, pad=40):
    ft = ImageFont.truetype(f'{D}/fonts/parkinsans-{weight}.ttf', size); x = 0; at = []
    for i, ch in enumerate(s): at.append(x); x += (ft.getlength(s[i:i + 2]) - ft.getlength(s[i + 1:i + 2]) if i + 1 < len(s) else ft.getlength(ch)) + track * size
    asc, desc = ft.getmetrics(); im = Image.new('L', (int(x) + pad * 2 + 4, asc + desc + pad * 2), 0); d = ImageDraw.Draw(im)
    for ch, px in zip(s, at): t = Image.new('L', im.size, 0); ImageDraw.Draw(t).text((pad + px, pad), ch, 255, font=ft); im.paste(255, (0, 0), t)
    a = np.array(im); return np.dstack([np.full_like(a, col[2]), np.full_like(a, col[1]), np.full_like(a, col[0]), a]), int(x), asc, pad  # picture, width, baseline
def write(img, s, x, y, size, a=1., weight=800, col=(255, 255, 255), align='l', sc=1., rot=0., track=-.03):  # x, y = left (or middle, right) end of the baseline
    if a <= 0: return img
    t, w, asc, pad = text(s, size, weight, col, track); ax = {'l': pad, 'c': pad + w / 2, 'r': pad + w}[align]; return over(img, t, (sc, ax, pad + asc, rot, x, y), a, page=t.shape[1])
def rise(img, s, x, y, size, k, **o):  # words come up out of a slot, like on the site
    if k <= 0: return img
    t, w, asc, pad = text(s, size, o.get('weight', 800), o.get('col', (255, 255, 255)), o.get('track', -.03)); e = E['out'](clamp(k)); ax = {'l': pad, 'c': pad + w / 2, 'r': pad + w}[o.get('align', 'l')]; y1 = y + (1 - e) * size * 1.15
    l = cam(t, (1, ax, pad + asc, 0, x, y1), border=cv2.BORDER_CONSTANT, page=t.shape[1]); cut = int(y + size * .26); l[max(0, cut):] = 0; al = np.clip(l[..., 3:], 0, 1) * o.get('a', 1.); return img * (1 - al) + l[..., :3] * al
# ---------- the last pass: a lens, a film stock
_vg = None; _gr = None
def finish(img, f, vig=.2, grain=.016, glow=.0, thr=.75):
    global _vg, _gr
    if _vg is None:
        y, x = np.mgrid[0:H, 0:W].astype(F32); r = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)); _vg = np.clip((r - .55) / .86, 0, 1)[..., None] ** 1.7; g = np.random.default_rng(7).normal(0, 1, (6, H + 64, W + 64)).astype(F32); _gr = np.stack([cv2.GaussianBlur(q, (0, 0), .75) * 1.9 for q in g])
    if glow: b = np.clip(img - thr, 0, None); img = img + (gauss(b, 10) + gauss(b, 34)) * glow
    if vig: img = img * (1 - _vg * vig)
    if grain: k = f % 6; ox, oy = int(rnd(f) * 63), int(rnd(f + 99) * 63); n = _gr[k][oy:oy + H, ox:ox + W, None]; l = img.mean(-1, keepdims=True); img = img + n * grain * (1.15 - np.clip(l, 0, 1) * .75)
    return img
def cursor():  # an ordinary mouse arrow, drawn big and shrunk
    s = 16; p = np.array([[0, 0], [0, 17.2], [4, 13.4], [6.6, 19.4], [9.4, 18.2], [6.9, 12.4], [12.4, 12.4]], float); im = np.zeros((26 * s, 20 * s), np.uint8); q = ((p + [3, 3]) * s).astype(int); o = im.copy(); cv2.fillPoly(o, [q], 255); o = cv2.dilate(o, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2.6 * s), int(2.6 * s)))); cv2.fillPoly(im, [q], 255)
    a = o.astype(F32) / 255; c = 1 - im.astype(F32) / 255; sh = cv2.GaussianBlur(np.roll(a, (int(1.4 * s), int(.7 * s)), (0, 1)), (0, 0), 1.6 * s) * .45; al = a + sh * (1 - a); col = c * a / np.maximum(al, 1e-4); r = np.dstack([col, col, col, al]); return (np.clip(cv2.resize(r, (320, 416), interpolation=cv2.INTER_AREA), 0, 1) * 255).astype(np.uint8)
