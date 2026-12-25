# every sound that is not music, on the frame it belongs to. python sfx.py -> snd/sfx.npy
import numpy as np, sys, json
import tone as t
from tone import SR, T, hp, lp, bp, noise, env, fade, norm
from mix import Bus, H, DUR
rng = np.random.default_rng(21); R = rng.uniform
b = Bus(); LOG = []; CUR = ['']
# after measuring against the band: the ones that carry the picture come forward (dB)
UP = {'bite': 3, 'look': 5, 'present lands': 4, 'ok stop': 5, 'rope tight': 3, 'rip': 7, 'box': 5, 'paper': 1, 'flash': 4, 'photo': 2, 'lens hops': 4, 'nice': 2, 'light': 4, 'heart': 3, 'flag': 4, 'mugs': 1.5, 'sunrise': 5, 'swipe': 6, 'wallpaper': 5, 'pencil': 3, 'step': 4, 'land': 2, 'past a picture': 5, 'end card': 2, 'merry christmas': 2, 'presents land': 3, 'all lit': 5, 'suit': 3, 'robin': 3, 'into red': 2, 'hit': 2, 'giant': 2, 'clock': 2}
def at(f, y, g, p=0., s=.08, tag=''): CUR[0] = tag or CUR[0]; b.put(y, f / 30, g * 10 ** (UP.get(CUR[0], 0) / 20), p, s); LOG.append((f, tag))
# ---------- a few more home-made sounds
def rip(d=.34):  # cloth-paper tearing: a buzz that opens up
    n = int(d * SR); u = np.arange(n) / n; f = 70 + 260 * u ** .7; ph = np.cumsum(f) / SR; pulse = np.exp(-((ph % 1) * (3 + 3 * u))); x = noise(d)[:n]; y = hp(x, 1300) * pulse * (.35 + .65 * u ** .5) + .5 * bp(x, 500, 1500) * pulse; return norm(fade(y * np.minimum(1, (1 - u) * 9), .002, .02))
def zipp(d=.35, up=True, f0=700, f1=5200):  # a thread running out
    tt = T(d); u = tt / d; u = u if up else 1 - u; f = f0 * (f1 / f0) ** u; ph = 2 * np.pi * np.cumsum(f) / SR; m = .5 + .5 * np.sin(2 * np.pi * np.cumsum(60 + 160 * u) / SR); y = (noise(d) * .5 + np.sin(ph) * .22) * m; y = bp(y, 900, 9000) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .7; return norm(fade(y, .004, .03))
def chirp(f=3600, n=3):  # a robin, briefly
    o = np.zeros(int(.6 * SR))
    for i in range(n):
        d = R(.045, .085); tt = T(d); fr = f * (1 + .28 * np.sin(np.pi * tt / d * R(.8, 1.6)) + R(-.12, .12)); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tt / d) ** .8; a = int((i * .105 + R(0, .02)) * SR); o[a:a + len(y)] += y * R(.6, 1)
    return norm(o)
def bells(n=5, d=.35, lo=3600, hi=6900):  # harness bells
    o = np.zeros(int(d * SR) + SR // 2)
    for i in range(n): a = int(R(0, d) * SR); y = t.tink(R(lo, hi), R(.12, .3), R(.3, 1), .5); o[a:a + len(y)] += y[:len(o) - a]
    return norm(fade(o, .001, .05))
def glitter(d=1.4, n=46, lo=3800, hi=9800):
    o = np.zeros(int((d + .7) * SR))
    for i in range(n): a = int(d * R(0, 1) ** 1.5 * SR); y = t.tink(R(lo, hi), R(.12, .5), R(.15, 1) * (1 - a / (d * SR) * .7), .4); o[a:a + len(y)] += y[:len(o) - a]
    return norm(fade(o, .001, .2))
def leg(i): f = 1500 * 2 ** (i * 2 / 12); y = t.tink(f, .22, 1, .9); k = t.tick(2600 + 260 * i, .03, 1, 2); y[:len(k)] += .9 * k; w = t.wood(420 + 30 * i, .05, .6); y[:len(w)] += w; return norm(y)
def fwip(d=.13, f=2600): return t.whoosh(d, f * .5, f, .45, .5, 1, .5)
def snowy(d=.26, p=1.): x = np.zeros(int(d * SR) + 4000); [x.__setitem__(slice(a, a + len(g)), x[a:a + len(g)] + g) for a, g in ((int(R(0, d) ** 1.4 * SR * .9), bp(noise(.012), 900, 5200) * env(.012, .0008, 5) * R(.2, 1)) for _ in range(60))]; k = t.thud(1, 70, .14); x[:len(k)] += .8 * k; return norm(fade(x, .001, .04), p)
def relay(f=170): y = t.thud(1, f, .16); k = t.tick(1900, .02, .9, 2); y[:len(k)] += k; w = t.wood(520, .06, .7); a = int(.012 * SR); y[a:a + len(w)] += w; return norm(y)
def hum(d, p=1.): tt = T(d); x = sum(np.sin(2 * np.pi * 100 * k * tt + k) / k ** 1.3 for k in (1, 2, 3, 5, 7)); return norm(fade(x * (.9 + .1 * np.sin(2 * np.pi * .7 * tt)), .2, .05), p)
def click(): y = np.zeros(int(.12 * SR)); [y.__setitem__(slice(a, a + len(k)), y[a:a + len(k)] + k) for a, k in ((0, t.tick(2700, .02, 1, 2) + .5 * t.wood(700, .02, 1)), (int(.052 * SR), t.tick(3400, .016, .6, 2)))]; return norm(y)
def ding(m=86): y = t.tine(m, 1.3); z = t.tine(m + 7, 1.2) * .75; a = int(.085 * SR); o = np.zeros(max(len(y), len(z) + a)); o[:len(y)] += y; o[a:a + len(z)] += z; return norm(o)
def scribble(d=.45): u = T(d); f = 9 + 5 * np.sin(u * 13); return norm(fade(bp(noise(d), 1800, 6200) * np.abs(np.sin(np.pi * np.cumsum(f) / SR)) ** 1.4, .01, .04))
def beep(f=523, d=.17): u = T(d); return norm(fade((np.sin(2 * np.pi * f * u) + .3 * np.sin(4 * np.pi * f * u) + .12 * np.sign(np.sin(2 * np.pi * f * u))) * np.minimum(1, u / .003), .002, .05))
def mug(f=1250): x = t.tink(f, .34, 1, .7); y = t.tink(f * 1.61, .22, .7, .5); x[:len(y)] += y; w = t.wood(520, .07, 1.); x[:len(w)] += .9 * w; return norm(x)
def heart(): y = t.thud(1, 58, .24); z = t.thud(.7, 52, .22); o = np.zeros(int(.5 * SR)); o[:len(y)] += y; a = int(.17 * SR); o[a:a + len(z)] += z; return norm(lp(o, 190))
# ---------- 0-119 the set
w = t.wind(6.2); at(0, w * np.interp(T(6.2)[:len(w)], [0, .8, 3.6, 4.0, 6.2], [.3, 1, 1, .5, 0]), .075, -.3, .1, 'wind'); w = t.wind(5); at(0, w, .05, .4, .1)
NOTE = [q * 30 + k for q in range(4) for k in (0, 10, 15, 20)]
for i, f in enumerate(NOTE): at(f, relay(210 + 6 * i), .055, -.7 + .09 * i, .10, 'lamp'); at(f, t.tink(5200 + 90 * i, .16, 1, .4), .018, -.6 + .08 * i, .2)
h = hum(4.0); at(0, h * np.linspace(.1, 1, len(h)) ** 1.5, .011, 0, 0, 'hum')
at(100, t.whoosh(.72, 180, 2400, .92, .7, 1, .3), .15, 0, .12, 'push in'); at(120, t.thud(1, 60, .5), .32, 0, .15, 'match cut'); at(120, glitter(.8, 16), .03, .3, .3)
# ---------- 120-239 it wakes
for f in (127, 130, 132, 138, 141, 147, 149, 154, 160): at(f, t.tap(1, R(1500, 2300)), .022, .35, .06, 'phone')
at(168, t.tap(1, 1500), .10, 0, .10, 'eyes'); at(168.9, t.tap(1, 2050), .085, .1, .10); at(168, t.tink(3300, .5), .035, 0, .3)
at(200, t.tap(1, 2300), .03, -.1, .1, 'blink')
for i in range(8): at(180 + 5 * i, leg(i), .115 + .006 * i, (-1) ** i * .5, .12, 'leg')
at(209, t.whoosh(.2, 500, 1800, .5), .06, 0, .1); at(217, t.whoosh(.77, 160, 3800, .95, .7, 1, .35), .22, 0, .1, 'into the bauble')
# ---------- 240-299 wings, ow
at(240, t.flap(1, .42), .40, -.35, .2, 'wings open'); at(240.4, t.flap(1, .4), .38, .4, .2); at(240, t.paper(.7), .10, -.2, .15); at(240, t.wind(1.1), .13, 0, .2); at(251, t.flap(1, .36), .19, .1, .2, 'flap'); at(259, t.flap(1, .3), .15, -.1, .2)
at(257.5, t.whoosh(.40, 260, 5200, .97, .62, 1, .4), .42, 0, .05, 'lunge')
at(269.8, t.crunch(1, .2), .30, .15, 0, 'bite'); at(269.8, t.thud(1, 130, .16), .55, 0, 0); at(270.4, t.tink(2450, .5, 1, .6), .035, .2, 0)
for f, p in ((289.3, 0), (292.3, .35), (294.4, -.2), (297.2, 0)): at(f, fwip(.10, 3000), .11, p, .05, 'punch in')
# ---------- 300-419 the band knits
at(299.4, t.whoosh(.55, 500, 4200, .10, .8, 1, .4), .25, 0, .15, 'drop')
for i in range(6): at(300 + 10 * i, t.whoosh(.34, 220, 900, .5, .5, 1, .1), .10, (-1) ** i * .7, .06, 'hoop')
at(300, zipp(.9, True, 500, 3600), .035, .2, .1, 'yarn'); at(330, t.whoosh(.4, 400, 3800, .10, .8), .17, 0, .12, 'hit'); at(330, zipp(.7, True, 700, 4400), .035, -.2, .1); at(347, t.whoosh(.43, 240, 4400, .95, .6, 1, .35), .22, 0, .08, 'into red')
at(360, t.flap(1, .22), .26, 0, .12, 'suit'); at(360, t.tink(2900, .9, 1, .7), .05, 0, .3)
for i in range(6): at(375 + 5 * i, t.shutter()[:int(.09 * SR)], .17, (-1) ** i * .4, .07, 'look'); at(374.6 + 5 * i, t.flap(1, .14), .11, (-1) ** (i + 1) * .3, .08)
at(405, bells(4, .16), .06, .3, .15, 'dog'); at(406, snowy(.12), .05, .35, .08)
# ---------- 420-539 giants
for f, p, k in ((420, 0, 1), (450, -.6, .8), (480, .55, .8), (510, .3, .6)): at(f - 6, t.whoosh(.5, 900, 120, .34, .7, 1, .1), .20 * k, p, .2, 'giant'); at(f, snowy(.5), .15 * k, p, .2); at(f, t.boom(1.5, 80, 30, 1, 1.2), .16 * k, p * .5, .1)
at(429, t.whoosh(.5, 200, 1200, .55, .6), .09, 0, .15, 'tilt up'); w = t.wind(4.2); at(420, w, .05, 0, .15, 'fog'); at(516, chirp(3700, 4), .035, .35, .25, 'robin'); at(531, chirp(4100, 3), .022, .4, .3)
# ---------- 540-659 presents
at(537, t.whoosh(.42, 220, 2600, .6, .7), .15, .3, .15, 'moon opens')
for i, f in enumerate([540 + 30 * q + k for q in range(3) for k in (0, 10, 15, 20)]):
    p = -.75 + (i % 6) * .16
    if f - 21 >= 538: at(f - 21, t.whoosh(.42, 700, 2600, .3, .5, 1, .3), .055, .5, .1, 'throw'); at(f - 21, zipp(.45, True, 1400, 4800), .014, .3, .1)
    at(f, t.thud(1, 150, .12), .15, p, .12, 'present lands'); at(f, t.tink(2100 * 2 ** ((i % 5) / 6), .5, 1, .5), .035, p, .3); at(f, relay(300), .05, p, .1)
at(630, glitter(.9, 26, 3000, 7600), .05, -.4, .35, 'all lit'); at(650, t.whoosh(.5, 260, 3600, .62, .7, 1, .35), .27, .5, .08, 'whip'); at(655, t.whoosh(.34, 300, 2600, .5, .7), .16, -.6, .08)
# ---------- 660-839 pull
for i in range(12): f = 660 + 10 * i; at(f, t.creak(.30, 1, 40 + 2 * i, 78 + 4 * i), .13 + .008 * i, -.2 + .05 * (i % 3), .06, 'heave'); at(f + 1, snowy(.1), .05, -.3, .05)
for f in (680, 690, 720, 735): at(f - 1.2, fwip(.11, 2300), .085, (-1) ** (f // 10) * .3, .05, 'punch')
for f in range(706, 745, 5): at(f + R(0, 1), bells(3, .1), .045, -.4 + (f - 706) * .015, .15, 'dogs')
for f, p in ((754, .6), (758, .2), (762, -.3), (765, .7), (768, 0), (771, -.5)): at(f, t.thud(1, R(110, 170), .1), .13, p, .08, 'things roll'); at(f, bells(2, .06), .03, p, .15)
r = lp(noise(1.2), 260); at(752, norm(fade(r * np.linspace(0, 1, len(r)) ** 2, .05, .1)), .20, .4, .05, 'the pile'); at(772, t.paper(.5), .10, .5, .1)
at(780, t.twang(), .26, .1, .1, 'rope tight'); at(780, t.thud(1, 80, .4), .40, .2, .1)
for f in (780, 785, 790): at(f - .5, fwip(.12, 2400), .12, -.3, .05, 'ok stop'); at(f, t.paper(.16), .10, .45, .08)
at(796, t.whoosh(.47, 900, 5200, .97, .5, 1, .5), .10, 0, .3, 'breath'); at(797, t.tink(3950, 1.2, 1, .3), .028, .3, .5); at(803, t.tink(5270, 1.0, 1, .3), .018, -.2, .5)
at(810, glitter(1.5, 80), .085, -.35, .3, 'merry christmas'); at(812, glitter(1.2, 40, 3000, 7000), .05, .3, .3)
for f in (814, 817, 819, 823, 828): at(f, t.thud(1, R(90, 150), .12), .12, R(.2, .8), .08, 'presents land'); at(f, t.paper(.1), .05, .5, .08)
# ---------- 840-959 wrap one, send it
at(839.4, rip(.36), .27, 0, .06, 'rip'); at(839.6, t.paper(.55), .16, .2, .08); at(849, norm(bp(noise(.30), 260, 1500) * np.hanning(int(.30 * SR))), .11, -.5, .05, 'slide'); at(858, t.thud(1, 105, .22), .30, -.1, .08, 'box'); at(858, t.paper(.12), .07, 0, .06)
for i, f in enumerate((870, 875, 880, 885, 890)): at(f - .6, fwip(.12, 3400), .10, (-1) ** i * .3, .05, 'paper'); at(f, t.paper(.11), .13, (-1) ** i * .2, .05); at(f, t.wood(620 + 90 * i, .07), .09, 0, .08)
for f in (872, 882, 892): at(f, zipp(.12, True, 1500, 5200), .03, .3, .06, 'ribbon')
at(894, t.whoosh(.2, 400, 2200, .5), .08, .3, .06)
KEYS = [898, 900, 902, 905, 906, 907, 908, 909] + [910 + .55 * i for i in range(18)]
for f in KEYS: at(f, t.key(), R(.07, .10), R(.05, .3), .04, 'key')
at(922, click(), .20, .1, .04, 'click'); at(924, ding(81), .06, .1, .2, 'copied'); at(921.5, t.whoosh(.30, 260, 4200, .93, .6, 1, .35), .22, 0, .06, 'through')
at(930, t.whoosh(.35, 1200, 300, .15, .6, 1, .3), .14, 0, .12); at(931, ding(86), .085, -.35, .25, 'sent'); at(930, t.tink(3100, .5), .04, 0, .3)
at(937, t.wood(330, .10), .16, .1, .1, 'lid'); at(938, t.paper(.3), .09, .1, .08); at(940, glitter(.7, 30, 3400, 8000), .05, .3, .3, 'opened'); at(954, t.charge(.22), .02, .2, .1)
# ---------- 960-1049 say freeze
at(959.7, t.shutter(), .36, 0, .06, 'flash'); at(960, t.thud(1, 75, .3), .20, 0, .05)
at(975, t.charge(.5), .018, .1, .1, 'charging')
for i, f in enumerate((990, 1000, 1010, 1020, 1030)): p = (-.35, .35, 0, -.4, .4)[i]; at(f - 2.2, fwip(.10, 2600), .13, p, .05, 'photo'); at(f, t.thud(1, 120, .13), .30, p, .05); at(f, t.paper(.09), .12, p, .05); at(f - .3, t.shutter(), .24 if f in (990, 1020) else .13, -p, .06)
at(1034, t.charge(.5), .02, .2, .1); at(1046, t.whoosh(.24, 500, 3000, .7), .10, 0, .08)
# ---------- 1050-1139 who are you
at(1050, t.flap(1, .3), .10, .3, .1, 'dog'); at(1055, t.tink(2300, .3), .02, .1, .2)
for f in (1070, 1072, 1075, 1077, 1080): at(f, t.key(), .085, -.4, .04, 'key')
at(1086, click(), .15, -.1, .04, 'check')
for i, f in enumerate((1089, 1093, 1097, 1101)): at(f, t.wood(560 + 70 * i, .08), .09, (-1) ** i * .3, .1, 'lens hops'); at(f, t.whoosh(.12, 900, 2400, .5), .035, (-1) ** i * .3, .05)
at(1110, ding(91), .10, -.2, .3, 'nice'); at(1129, t.whoosh(.42, 220, 4000, .90, .65, 1, .35), .22, .3, .08, 'through the glasses')
# ---------- 1140-1259 the race
for i, f in enumerate((1140, 1145, 1150, 1155, 1160)): at(f, beep(392), .070, -.4 + .2 * i, .10, 'light'); at(f, relay(240), .13, -.4 + .2 * i, .06); at(f, t.tink(2500, .3), .02, -.4 + .2 * i, .2)
rev = norm(lp(sum(np.sin(2 * np.pi * np.cumsum((62 + 46 * np.linspace(0, 1, int(1.0 * SR)) ** 1.6) * k * (1 + .02 * m)) / SR + m) / k ** .7 for k in range(1, 14) for m in (0, 1)), 2600)); at(1140, fade(rev * np.linspace(.15, 1, len(rev)), .05, .03), .075, -.1, .05, 'revving')
at(1170, beep(784, .32), .085, 0, .15, 'go'); at(1170, relay(200), .12, 0, .06)
for f, k, p in ((1171, 84, -.7), (1176, 100, -.4), (1181, 112, -.1), (1187, 94, .3), (1192, 120, .6)): at(f - 6, t.engine(.62, k, 1, .10), .15, p, .08, 'cars')
at(1192, t.whoosh(.40, 3200, 180, .60, .7, 1, .2), .20, 0, .12, 'time bends')
sl = np.interp(np.arange(0, int(.62 * SR) - 1, .36), np.arange(int(.62 * SR)), t.engine(.62, 105, 1, .08)); at(1200, sl, .17, .2, .15, 'slow car')
for f in (1201, 1212, 1222): at(f, heart(), .34, 0, .05, 'heart')
at(1207, t.flap(1, .6), .06, .5, .15, 'flag'); at(1218, t.flap(1, .6), .06, .5, .15); at(1221, t.whoosh(.31, 200, 4200, .97, .6, 1, .4), .20, 0, .06)
for f, k, p in ((1230, 118, .5), (1236, 96, .1), (1243, 108, -.4)): at(f - 6, t.engine(.55, k, 1, .14), .14, p, .08, 'cars')
at(1230, t.flap(1, .3), .12, .5, .1)
# ---------- 1260-1409 together, morning
for i, (f, p) in enumerate(((1260, 0), (1275, -.3), (1290, .4), (1305, 0))): at(f, mug((1180, 1330, 1240, 1480)[i]), .17, p, .22, 'mugs'); at(f + .4, mug((1500, 1120, 1610, 1330)[i]), .09, -p, .2)
at(1258, t.whoosh(.22, 400, 2200, .55), .10, 0, .06); at(1290, t.thud(1, 100, .12), .10, .5, .05, 'paw')
at(1314, t.whoosh(.55, 200, 2600, .45, .8, 1, .5), .11, 0, .25, 'sunrise')
for i, f in enumerate(range(1325, 1366, 10)): at(f, t.tick(2900 if i % 2 else 2300, .03, 1, 3), .05, .1, .1, 'clock')
for f, k, p in ((1329, 3500, -.5), (1343, 3900, .5), (1356, 3650, -.3), (1361, 4300, .6)): at(f, chirp(k, 3), .020, p, .3, 'birds')
at(1380, click(), .22, -.1, .05, 'five more'); at(1384, t.flap(1, .22), .20, 0, .1, 'dressed again'); at(1384, bells(5, .2), .05, 0, .2); at(1383.4, t.whoosh(.25, 600, 3400, .3, .7), .13, 0, .08)
at(1398, zipp(.55, True, 600, 6400), .075, .2, .12, 'up the thread'); at(1398, t.whoosh(.55, 240, 4600, .72, .6, 1, .35), .26, 0, .08)
# ---------- 1410-1529 pocket, wall
for f, ps in ((1410, (0,)), (1440, (-.45, .45)), (1470, (-.8, .8))):
    for p in ps: at(f - 5, zipp(.30, False, 600, 4600), .045, p, .1, 'phone drops'); at(f + 3, t.twang(), .06, p, .1); at(f + 3, mug(1700 + 200 * p), .085, p, .25)
at(1410, t.thud(1, 80, .3), .22, 0, .08)
at(1423, fwip(.2, 1700), .085, 0, .06, 'swipe')
for f in (1441, 1456, 1471, 1486): at(f, fwip(.16, 1900), .055, 0, .05, 'swipe')
at(1500, scribble(.42), .075, -.3, .06, 'pencil'); at(1500, t.thud(1, 95, .2), .18, 0, .08); at(1499, t.whoosh(.2, 500, 2600, .4), .10, 0, .06); at(1515, t.shutter(), .15, .2, .08, 'wallpaper'); at(1514, t.whoosh(.2, 500, 2600, .4), .10, 0, .06); at(1526, t.whoosh(.2, 400, 3000, .7), .10, 0, .06)
# ---------- 1530-1619 kick line, out through everything
for i in range(6):
    f = 1530 + 10 * i; j = i % 3 == 2; at(f, snowy(.16), .16, 0, .1, 'step'); at(f, bells(5, .08), .055, .2, .15); at(f, relay(230), .05, -.3, .08)
    if j: at(f + 7.4, snowy(.26), .26, 0, .12, 'land'); at(f + 7.4, t.thud(1, 72, .3), .30, 0, .06); at(f, t.whoosh(.25, 300, 1500, .5), .09, 0, .08)
at(1589, t.riser(1.03, 1, 196, 2.0), .10, 0, .15, 'riser')
ST = [np.log(540 / 262)] * 6 + [np.log(540 / 59.3)]; gg = np.linspace(1589.5, 1620, 3000); kk = (gg - 1589.5) / 30.5; PA = sum(ST) * (kk * kk * (3 - 2 * kk)) ** 1.02; PASS = [float(gg[np.searchsorted(PA, v)]) for v in np.cumsum(ST)[:-1]]
for i, f in enumerate(PASS): at(f - 3, t.whoosh(.24, 500, 2400 + 140 * i, .5, .6, 1, .35), .10 + .008 * i, (-1) ** i * .55, .08, 'past a picture')
at(1612, t.whoosh(.27, 300, 4600, .96, .6, 1, .35), .17, 0, .08)
# ---------- 1620-1799 the end, the last note
at(1620, glitter(1.6, 44, 2600, 7200), .055, 0, .4, 'end card'); at(1620, t.tink(2100, 1.6, 1, .6), .05, 0, .4); h = hum(4.0); at(1620, h, .009, 0, 0, 'hum')
w = t.wind(5.2); w = w * np.interp(T(5.2)[:len(w)], [0, 2.4, 3.6, 4.55, 4.6], [0, .3, 1, 1, 0]); at(1620, w, .09, -.2, .1, 'wind')
for i, f in enumerate((1740, 1750, 1755)): at(f, relay(150 - 14 * i), .34, (-.4, 0, .4)[i], .22, 'lamps off'); at(f, t.boom(.7, 60, 28, 1, 1), .10, 0, .1)
at(1741.4, t.tap(1, 1500), .06, -.45, .15, 'eyes'); at(1742.2, t.tap(1, 2050), .05, -.45, .15); at(1755.6, leg(3), .05, -.4, .1, 'legs'); at(1756.1, leg(6), .05, -.5, .1)
at(1753.6, t.whoosh(.215, 500, 6200, .985, .6, 1, .4), .50, 0, .0, 'leap')
x = t.crunch(1, .30); at(1760, x, .62, 0, 0, 'BITE'); at(1760, t.thud(1, 120, .2), .75, 0, 0)
at(1767, snowy(.34), .13, .35, .05, 'he falls off the e')
if __name__ == '__main__':
    n = int(1.3 * SR) + int(60 * SR); np.save(H + '/snd/sfx.npy', np.stack([b.x, b.r]).astype(np.float32)); print(len(LOG), 'sounds,', len({g for _, g in LOG}), 'kinds; peak', round(float(np.abs(b.x).max()), 2))
