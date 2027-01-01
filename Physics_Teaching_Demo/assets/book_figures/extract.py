#!/usr/bin/env python3
"""يقتطع أشكال الدرس 4-1 من صور صفحات الكتاب (im-000.jpg = ص 105)، ويكبّرها، ويجعل الخلفية البيضاء شفافة.
الأسهم والرموز الواقعة على الأبيض في رسم المغناطيس (الشكل 4-2) تُزال لتُرسم متحركة في العرض.
الاستخدام: extract.py <مجلد صور الصفحات>"""
import sys,pathlib
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(__file__).parent;K=2.5
# الاسم: (الصفحة، الإطار، مضلعات تُمسح، نطاق إزالة الخدوش)
F={'fig4-1_up':(1,(142,108,485,426),[],1),'fig4-1_down':(1,(484,108,828,426),[],1),
 'fig4-2_magnets':(1,(150,1052,540,1472),[[(155,5),(184,5),(184,128),(155,128)],[(220,310),(290,310),(290,420),(220,420)],[(256,204),(268,195),(390,195),(390,262),(234,262),(238,232)],[(350,255),(390,255),(390,420),(350,420)],[(0,320),(24,320),(110,420),(0,420)]],2),
 'fig4-2_hand':(1,(500,1066,850,1472),[[(0,0),(44,0),(44,150),(0,150)]],0),'fig4-4':(3,(235,105,660,530),[],0),'fig4-5':(5,(295,118,615,378),[],0)}
for k,(n,b,wipe,fix) in F.items():
    im=Image.open(src/f'im-{n:03d}.jpg').convert('RGB').crop(b)
    if fix==2:# نقاط الشعار الخضراء فوق طرف المغناطيس
        a=np.asarray(im).astype(int);c=np.asarray(im.filter(ImageFilter.MedianFilter(21)));m=(a[...,1]>a[...,0]+10)&(a[...,1]>=a[...,2]-4);m[:318]=False;m[:,150:]=False
        m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0;a[m]=c[m];im=Image.fromarray(a.astype('uint8'))
    if fix==1:
        o=im.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3));a=np.asarray(im).astype(int);c=np.asarray(o).astype(int)
        # رمادي مزرق داكن بعد الفتح = جسم المغناطيس
        m=(c.max(2)<190)&(c[...,2]>=c[...,0])&(c.max(2)-c.min(2)<75)&((a-c).max(2)>12);m[:,int(.66*im.width):]=False
        a[m]=c[m];im=Image.fromarray(a.astype('uint8'))
    d=ImageDraw.Draw(im)
    for p in wipe:d.polygon(p,fill='white')
    im=im.resize((int(im.width*K),int(im.height*K)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.2,70,2))
    a=np.asarray(im).astype(float);al=np.clip((250-a.min(2))/18,0,1)[...,None];rgb=np.where(al>0,(a-255*(1-al))/np.maximum(al,.01),255).clip(0,255)
    im=Image.fromarray(np.concatenate([rgb,al*255],2).astype('uint8'),'RGBA');im.save(out/f'{k}.png',optimize=True);im.save(out/f'{k}.webp',quality=86);print(k,im.size)
