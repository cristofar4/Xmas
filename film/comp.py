# comp.py frames out.jpg|dir : builds frames of the film. The cut list is here.
import sys
from kit import *
import act1 as A
CUT = [(0, A.opening), (90, A.title), (120, A.norm), (165, A.eyes), (180, A.wake), (240, A.wings), (264, A.lunge), (270, A.ow), (300, A.knit), (360, A.suits), (420, A.fog), (540, A.roof)]
try:
    import act2 as B; CUT += B.CUT
except ImportError: pass
def raw(f): return [fn for s, fn in CUT if s <= f][-1](f)
def frame(f):
    x = raw(f)
    try: x = B.after(f, x, raw)
    except NameError: pass
    dark = f < 120 or 1530 <= f < 1590 or f >= 1620; return finish(x, f, vig=.26 if dark else .17, grain=.011 if dark else .009, glow=.10 if not dark else .0)
def out8(x): return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
if __name__ == '__main__':
    import time
    from multiprocessing import Pool
    def job(f): t = time.time(); im = out8(frame(f)); im = cv2.resize(im, (CW, CW * 9 // 16), interpolation=cv2.INTER_AREA); cv2.putText(im, str(f), (4, 13), 0, .42, (0, 0, 0), 3); cv2.putText(im, str(f), (4, 13), 0, .42, (0, 255, 255), 1); return im, time.time() - t
    out, cols, CW = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = []
    for s in sys.argv[4:]:
        if ':' in s: a, b, c = map(int, s.split(':')); fs += list(range(a, b, c))
        else: fs.append(int(s))
    with Pool(3) as p: r = p.map(job, fs, chunksize=max(1, len(fs) // 9))
    c = [i for i, _ in r]; print('per frame', round(sum(t for _, t in r) / len(r), 2), 's')
    while len(c) % cols: c.append(np.zeros_like(c[0]))
    cv2.imwrite(out, np.vstack([np.hstack(c[i:i + cols]) for i in range(0, len(c), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 88])
