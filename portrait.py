"""Bake the fitted portrait locally. Requires Pillow and NumPy."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

rng = np.random.default_rng(19)
photo = Image.open("manas.jpg").convert("L")
mask = Image.new("L", photo.size)
outline = [(0,825),(16,708),(24,690),(36,680),(282,576),(305,556),(318,535),
 (299,513),(284,488),(270,445),(254,441),(245,425),(240,399),(230,378),
 (228,358),(234,346),(242,343),(256,349),(238,277),(226,254),(222,217),
 (217,188),(224,159),(261,129),(326,115),(358,93),(403,81),(424,88),
 (468,82),(497,88),(549,109),(575,145),(599,190),(603,215),(594,235),
 (574,244),(559,315),(571,323),(573,345),(566,370),(567,416),(553,462),
 (543,492),(533,511),(557,539),(598,572),(846,655),(864,674),(900,831),
 (900,900),(0,900)]
ImageDraw.Draw(mask).polygon([(x*16/9,y*16/9) for x,y in outline],255)
def gray(im):
    return np.asarray(im,dtype=np.float32)/255
luma = gray(photo)
blur = gray(photo.filter(ImageFilter.GaussianBlur(13)))
edge = gray(mask.filter(ImageFilter.GaussianBlur(6)))
# Stratify candidates before favoring hair, eyes and facial detail.
# A jittered hexagonal lattice keeps the eye and lip contours readable.
def lattice(step):
    y,x=np.mgrid[:int(900/(step*.866))+1,:int(900/step)+1].astype('f')
    x=(x+.5*(y%2)+rng.uniform(-.24,.24,x.shape))*step
    y=(y+rng.uniform(-.24,.24,y.shape))*step*.866
    ix,iy=(x*16/9).astype(int).clip(0,1599),(y*16/9).astype(int).clip(0,1599)
    valid=(gray(mask)[iy,ix]>.5)&(x<900)&(y<900)
    return [v[valid] for v in (x,y,ix,iy)]
x,y,ix,iy=lattice(1.94)
# Keep a denser field over the face, thinning gradually into the jacket.
weight=np.clip((y-510)/135,0,1)
score=rng.random(len(y))*(1+.91*weight)
ids=np.argpartition(score,66000)[:66000]
rng.shuffle(ids)
x,y,ix,iy=[a[ids] for a in (x,y,ix,iy)]
detail=(luma-blur)[iy,ix]
def smooth(t):
    a=np.clip(t,0,1)
    return a*a*(3-2*a)
def depth(x,y):
    def bump(cx,cy,w,h):
        return np.exp(-((x-cx)/w)**2-((y-cy)/h)**2)
    # Cranial arc, jaw taper and the forward sweep of the hair.
    skull=1-((x-410)/185)**2-((y-313)/303)**2
    z=.84*np.sqrt(np.maximum(.035,skull))-.15
    z+=.16*bump(415,539,92,74)+.17*bump(406,157,171,90)
    for cx,cy in [(341,346),(492,336)]:
        z+=.068*bump(cx,cy-36,59,25)-.095*bump(cx,cy,47,26)
        z+=.074*bump(cx,cy+58,59,54)
    z+=.19*bump(414,389,24,68)+.21*bump(416,431,38,26)
    z+=.08*bump(420,490,73,30)+.10*bump(418,556,55,34)
    torso=.14-.000003*(x-430)**2+.12*bump(431,748,59,135)
    torso-=.14*bump(417,627,95,66)
    chin=591-.0036*(x-420)**2
    return z+(torso-z)*smooth((y-np.maximum(487,chin)+13)/36)

z=depth(x,y)
nx=(depth(x-1,y)-depth(x+1,y))/.012
ny=(depth(x,y+1)-depth(x,y-1))/.012
norm=np.stack([nx,ny,np.ones_like(z)],1)
norm/=np.linalg.norm(norm,axis=1,keepdims=True)
# Counter perspective at the resting camera so the photographed proportions survive.
scale=.00605*(1-z/8.77)
tone=np.clip(luma[iy,ix]+1.15*detail,.025,1)
tone+=np.maximum(0,.88-edge[iy,ix])*.72
tone+=.12*smooth((y-525)/110)
tone*=1-smooth((y-808)/92)
accent=np.clip(detail*5+.18,0,1)*((y<230)|(y>560))
points=np.column_stack(((x-415)*scale,(411-y)*scale-.15,z+detail*.045,norm,tone,accent,rng.random(len(x))))
assert points.shape==(66000,9) and np.isfinite(points).all()
points.astype('<f4').tofile('public/manas.bin')
