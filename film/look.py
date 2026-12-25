# look.py out.jpg folder width  name=weight,...  name=weight,...   : quick look at a mix of lights
import cv2, numpy as np, sys, OpenEXR
def load(p):
    c=OpenEXR.File(p).channels(); k=list(c)[0]; a=c[k].pixels if len(c)==1 else np.stack([c[x].pixels for x in 'RGBA'],-1); return a.astype(np.float32)
def film(x):  # a soft shoulder, like film
    a,b,c,d,e=2.51,.03,2.43,.59,.14; x=np.maximum(x,0)*.8; return np.clip(x*(a*x+b)/(x*(c*x+d)+e),0,1)
if __name__=='__main__':
    out,folder,w=sys.argv[1:4]; w=int(w); rows=[]
    for spec in sys.argv[4:]:
        acc=0
        for q in spec.split(','):
            n,k=q.split('='); acc=acc+load(f'{folder}/{n}.exr')[...,:3]*float(k)
        s=film(acc)**(1/2.2); s=cv2.resize(s,(w,int(w*s.shape[0]/s.shape[1])),interpolation=cv2.INTER_AREA); rows.append((s[...,::-1]*255).astype(np.uint8))
    cv2.imwrite(out,np.vstack(rows) if len(rows)<3 else np.vstack([np.hstack(rows[i:i+2]) for i in range(0,len(rows)//2*2,2)]),[cv2.IMWRITE_JPEG_QUALITY,88])
