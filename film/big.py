import cv2,numpy as np,sys
def sheet(p,fs,cols=2,w=930):
    c=[]
    for f in fs:
        im=cv2.imread(f'out/{f:04d}.jpg')
        if im is None: im=np.zeros((1080,1920,3),np.uint8)
        im=cv2.resize(im,(w,int(w*9/16)),interpolation=cv2.INTER_AREA); cv2.putText(im,str(f),(5,16),0,.5,(0,255,255),1); c.append(im)
    while len(c)%cols: c.append(np.zeros_like(c[0]))
    cv2.imwrite(p,np.vstack([np.hstack(c[i:i+cols]) for i in range(0,len(c),cols)]),[1,92])
for a in sys.argv[1:]:
    p,l=a.split('='); sheet(p,[int(x) for x in l.split(',')])
