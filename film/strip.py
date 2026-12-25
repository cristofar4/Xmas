# strip.py out.jpg cols cellw a:b:step ... : the film as a strip
import sys, cv2, numpy as np, os
o, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = [f for a in sys.argv[4:] for f in range(*map(int, a.split(':')))]; c = []
for f in fs:
    p = f'out/{f:04d}.jpg'; im = cv2.resize(cv2.imread(p, cv2.IMREAD_REDUCED_COLOR_4), (w, w * 9 // 16), interpolation=cv2.INTER_AREA) if os.path.exists(p) else np.zeros((w * 9 // 16, w, 3), np.uint8)
    cv2.putText(im, str(f), (3, 11), 0, .36, (0, 0, 0), 3); cv2.putText(im, str(f), (3, 11), 0, .36, (0, 255, 255), 1); c.append(im)
while len(c) % cols: c.append(np.zeros_like(c[0]))
cv2.imwrite(o, np.vstack([np.hstack(c[i:i + cols]) for i in range(0, len(c), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 86])
