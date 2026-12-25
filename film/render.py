# render.py procs from:to ... : frames of the film -> out/%04d.jpg (near lossless). Skips what is there.
import sys, os, time
from kit import *
import comp
def job(f):
    p = f'{D}/out/{f:04d}.jpg'
    if os.path.exists(p): return 0
    cv2.imwrite(p[:-4] + '.part.jpg', comp.out8(comp.frame(f)), [cv2.IMWRITE_JPEG_QUALITY, 97, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]); os.replace(p[:-4] + '.part.jpg', p); return 1
if __name__ == '__main__':
    from multiprocessing import Pool
    fs = [f for a in sys.argv[2:] for f in range(*map(int, a.split(':')))]; t = time.time()
    with Pool(int(sys.argv[1])) as p: n = sum(p.imap(job, fs, chunksize=5))
    print('rendered', n, 'of', len(fs), 'in', round(time.time() - t), 's', flush=True)
