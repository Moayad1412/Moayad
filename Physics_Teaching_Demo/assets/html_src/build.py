#!/usr/bin/env python3
"""يجمع المصادر في ملف HTML واحد مستقل يعمل دون إنترنت."""
import base64,pathlib
d=pathlib.Path(__file__).parent;r=lambda n:(d/n).read_text(encoding='utf8')
def face(fam,f,style='normal',w='400',rng=''):
    b=base64.b64encode((d/'vendor'/f).read_bytes()).decode()
    return f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:{w};{rng}src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
AR='unicode-range:U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFF;';GR='unicode-range:U+0370-03FF;'
LA='unicode-range:U+0000-00FF,U+2000-2BFF;'
fonts=face('Naskh','noto-naskh-arabic-arabic-wght-normal.woff2',w='400 700',rng=AR)+face('Readex','readex-pro-arabic-wght-normal.woff2',w='160 700',rng=AR)+face('Readex','readex-pro-latin-wght-normal.woff2',w='160 700',rng=LA)+face('Stix','stix-two-text-latin-500-italic.woff2','italic',rng=LA)+face('Stix','stix-two-text-latin-500-normal.woff2',rng=LA)+face('Stix','stix-two-text-greek-500-italic.woff2','italic',rng=GR)
import json
fig='const FIG='+json.dumps({p.stem:'data:image/webp;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((d.parent/'book_figures').glob('*.webp'))})+';\n'
h=r('index.template.html')
for k,v in {'/*FONTS*/':fonts,'/*CSS*/':r('style.css'),'/*GSAP*/':r('vendor/gsap.min.js'),'/*ENGINE*/':r('engine.js'),'/*SLIDES*/':fig+r('slides.js')}.items():
    assert h.count(k)==1,k; h=h.replace(k,v)
out=d.parent.parent/'Physics_Presentation.html';out.write_text(h,encoding='utf8');print(out,len(h)//1024,'KB')
