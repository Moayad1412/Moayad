#!/usr/bin/env python3
import copy,math,pathlib,sys
from lxml import etree
from pptx import Presentation
from pptx.util import Emu,Pt
from pptx.enum.shapes import MSO_SHAPE as M,MSO_CONNECTOR
from pptx.enum.dml import MSO_THEME_COLOR as TC
from pptx.oxml.ns import qn
from pptx.oxml import parse_xml
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from anim import Seq,NA,NP
from notes import N,K,LABEL
HERE=pathlib.Path(__file__).parent;OUT=HERE.parent.parent/'Physics_Presentation.pptx'
E=6350;px=lambda v:Emu(int(round(v*E)))
C=dict(white='bg1',panel='bg2',text='tx1',blue='tx2',B='accent1',v='accent2',I='accent3',wire='accent4',steel='accent5',line='accent6',hl='hlink')
# ألوان مشتقة من السمة: (الأصل، lumMod، lumOff)
X2=dict(steel2=('accent5',68,0),steel3=('accent5',60,40),mute=('tx1',65,35),rule=('bg1',82,0),red=('accent2',82,0),night=('tx2',50,0),night2=('tx2',72,0),road=('tx2',32,0),leg=('tx2',90,10),edge=('bg2',88,0),skin=('accent4',60,40),band=('tx1',58,42),yel=('folHlink',100,0))
THEME=dict(dk1='1B1B22',lt1='FFFFFF',dk2='1F3F8F',lt2='FDF3DC',accent1='0A9440',accent2='DC1F26',accent3='7A1FA2',accent4='CF7A35',accent5='7F9BB3',accent6='2F86C9',hlink='FFE600',folHlink='F2B32C')
FIG=HERE.parent/'book_figures'
LR='\u200e'
prs=Presentation();prs.slide_width,prs.slide_height=px(1920),px(1080)
# ---- القالب: ألوان وخطوط السمة وتخطيطان ----
mst=prs.slide_master
th=[r.target_part for r in mst.part.rels.values() if r.reltype.endswith('/theme')][0];t=etree.fromstring(th.blob)
t.set('name','Textbook');cs=t.find('.//{%s}clrScheme'%NA);cs.set('name','Textbook')
for k,v in THEME.items():
    e=cs.find('{%s}%s'%(NA,k));e.clear();etree.SubElement(e,'{%s}srgbClr'%NA).set('val',v)
for f in t.findall('.//{%s}majorFont'%NA)+t.findall('.//{%s}minorFont'%NA):
    f.find('{%s}latin'%NA).set('typeface','Arial');f.find('{%s}cs'%NA).set('typeface','Arial')
    for a in f.findall('{%s}font'%NA):
        if a.get('script')=='Arab':a.set('typeface','Arial')
th._blob=etree.tostring(t,xml_declaration=True,encoding='UTF-8',standalone=True)
def clr(c,alpha=None):
    if c in X2:b,m_,o_=X2[c];return f'<a:schemeClr xmlns:a="{NA}" val="{b}"><a:lumMod val="{m_*1000}"/>'+(f'<a:lumOff val="{o_*1000}"/>' if o_ else '')+(f'<a:alpha val="{int(alpha*1000)}"/>' if alpha is not None else '')+'</a:schemeClr>'
    return f'<a:schemeClr xmlns:a="{NA}" val="{C[c]}">'+(f'<a:alpha val="{int(alpha*1000)}"/>' if alpha is not None else '')+'</a:schemeClr>'
bg=mst._element.cSld.find(qn('p:bg'))
if bg is not None:mst._element.cSld.remove(bg)
mst._element.cSld.insert(0,parse_xml(f'<p:bg xmlns:p="{NP}" xmlns:a="{NA}"><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'))
LT,LC=prs.slide_layouts[5],prs.slide_layouts[0]
for l in list(prs.slide_layouts):
    if l not in(LT,LC):prs.slide_layouts.remove(l)
LT.name='محتوى بعنوان';LC.name='غلاف'
def place(s,x,y,w,h):s.left,s.top,s.width,s.height=px(x),px(y),px(w),px(h)
def rtl(ppr_parent,algn='r'):
    p=ppr_parent.get_or_add_pPr();p.set('rtl','1');p.set('algn',algn)
for holder in[mst,LT,LC]:
    for ph in list(holder.placeholders):
        ty=ph.placeholder_format.type
        if 'TITLE' in str(ty) and 'SUB' not in str(ty):
            place(ph,*((950,215,860,370) if holder is LC else (170,45,1500,110)))
            b=ph._element.txBody.find(qn('a:bodyPr'));b.set('anchor','ctr');[b.set(k,'0') for k in('lIns','rIns')]
            for c in list(b):b.remove(c)
            etree.SubElement(b,qn('a:normAutofit'))
        elif 'BODY' in str(ty):place(ph,110,200,1700,720)
        elif 'SUBTITLE' in str(ty):
            place(ph,950,610,860,320)
        elif 'SLIDE_NUMBER' in str(ty):place(ph,30,985,90,50)
        elif holder is not mst:ph._element.getparent().remove(ph._element)
        else:place(ph,700,1035,500,35)
ts=mst._element.find(qn('p:txStyles')).find(qn('p:titleStyle')).find(qn('a:lvl1pPr'));ts.set('algn','r');ts.set('rtl','1');d=ts.find(qn('a:defRPr'));d.set('sz','3100');d.set('b','1');[d.remove(z) for z in d.findall(qn('a:solidFill'))];d.insert(0,parse_xml(f'<a:solidFill xmlns:a="{NA}"><a:schemeClr val="tx2"/></a:solidFill>'))
for lv in mst._element.find(qn('p:txStyles')).find(qn('p:bodyStyle')):
    if lv.tag.endswith('pPr'):lv.set('algn','r');lv.set('rtl','1')
def setdef(ph,sz,b=None,algn=None):
    ls=ph._element.txBody.find(qn('a:lstStyle'));ls.clear();l=etree.SubElement(ls,qn('a:lvl1pPr'));l.set('marL','0');l.set('indent','0');l.set('algn',algn or 'r');l.set('rtl','1');etree.SubElement(l,qn('a:buNone'));r=etree.SubElement(l,qn('a:defRPr'));r.set('sz',str(sz));
    if b:r.set('b','1')
for ph in LC.placeholders:
    if 'SUB' in str(ph.placeholder_format.type):setdef(ph,2000)
    elif 'TITLE' in str(ph.placeholder_format.type):setdef(ph,4000,1)
WX=lambda k:1810-k*(1810-150)/11
W0=LT
def deco(l):
    from pptx.shapes.shapetree import SlideShapes
    tr=l._element.cSld.spTree
    def sp(i,name,geom,x,y,w,h,c):
        tr.append(parse_xml(f'<p:sp xmlns:p="{NP}" xmlns:a="{NA}"><p:nvSpPr><p:cNvPr id="{i}" name="{name}"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr><a:xfrm><a:off x="{px(x)}" y="{px(y)}"/><a:ext cx="{px(w)}" cy="{px(h)}"/></a:xfrm><a:prstGeom prst="{geom}"><a:avLst/></a:prstGeom><a:solidFill>{clr(c)}</a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>'))
    sp(100,'سلك التقدم','rect',150,1008,1660,4,'rule')
    for k in range(12):sp(101+k,f'محطة {k+1}','ellipse',WX(k)-8,1002,16,16,'rule')
deco(LT);deco(LC)
# ---- أدوات رسم ----
class G:
    """يرسم أشكالاً أصلية داخل شريحة أو مجموعة، مع تحويل بسيط (إزاحة وتكبير وانعكاس)"""
    def __init__(s,tree,ox=0,oy=0,k=1,fx=1):s.t=tree;s.ox,s.oy,s.k,s.fx=ox,oy,k,fx
    def P(s,x,y):return s.ox+x*s.k*s.fx,s.oy+y*s.k
    def style(s,sh,fill=None,line=None,w=0,alpha=None,name=None,dash=None,head=None,cap='rnd',tail=None):
        pr=sh._element.spPr
        for q in('a:solidFill','a:noFill','a:ln','a:gradFill'):
            for e in pr.findall(qn(q)):pr.remove(e)
        st=sh._element.find(qn('p:style'))
        if st is not None:sh._element.remove(st)
        if not sh._element.tag.endswith('cxnSp'):pr.append(parse_xml(f'<a:solidFill xmlns:a="{NA}">{clr(fill,alpha)}</a:solidFill>' if fill else f'<a:noFill xmlns:a="{NA}"/>'))
        if line:pr.append(parse_xml(f'<a:ln xmlns:a="{NA}" w="{int(w*s.k*E)}" cap="{cap}"><a:solidFill>{clr(line,alpha if not fill else None)}</a:solidFill>'+(f'<a:prstDash val="{dash}"/>' if dash else '')+'<a:round/>'+('<a:headEnd type="triangle" w="med" len="med"/>' if tail else '')+('<a:tailEnd type="triangle" w="med" len="med"/>' if head else '')+'</a:ln>'))
        else:pr.append(parse_xml(f'<a:ln xmlns:a="{NA}"><a:noFill/></a:ln>'))
        if name:sh.name=name
        return sh
    def shape(s,kind,x,y,w,h,fill=None,line=None,lw=0,name=None,rot=0,adj=None,alpha=None):
        X,Y=s.P(x,y);W,H=w*s.k,h*s.k
        if s.fx<0:X-=W;rot=-rot
        sh=s.t.add_shape(kind,px(X),px(Y),px(W),px(H))
        if adj is not None:sh.adjustments[0]=adj
        sh.rotation=rot;return s.style(sh,fill,line,lw,alpha,name)
    def rect(s,x,y,w,h,f,r=0,**k):return s.shape(M.ROUNDED_RECTANGLE if r else M.RECTANGLE,x,y,w,h,f,adj=(min(.5,r/min(w,h)) if r else None),**k)
    def dot(s,x,y,r,f=None,**k):return s.shape(M.OVAL,x-r,y-r,2*r,2*r,f,**k)
    def line(s,x1,y1,x2,y2,c,w=6,**k):
        a,b=s.P(x1,y1),s.P(x2,y2);sh=s.t.add_connector(MSO_CONNECTOR.STRAIGHT,px(a[0]),px(a[1]),px(b[0]),px(b[1]));return s.style(sh,None,c,w,**k)
    def arrow(s,x1,y1,x2,y2,c,w=8,**k):return s.line(x1,y1,x2,y2,c,w,head=1,cap='flat',**k)
    def free(s,d,fill=None,line=None,w=0,name=None,alpha=None,**k):
        """d: قائمة أوامر ('M',x,y) ('L',x,y) ('C',x1,y1,x2,y2,x,y) ('Z',)"""
        q=[(c[0],[s.P(c[i],c[i+1]) for i in range(1,len(c),2)]) for c in d];xs=[p[0] for _,a in q for p in a];ys=[p[1] for _,a in q for p in a]
        x0,y0,x1,y1=min(xs),min(ys),max(xs),max(ys);sh=s.t.add_shape(M.RECTANGLE,px(x0),px(y0),px(max(1,x1-x0)),px(max(1,y1-y0)))
        f=lambda p:f'<a:pt x="{int((p[0]-x0)*E)}" y="{int((p[1]-y0)*E)}"/>'
        b=''.join({'M':'<a:moveTo>%s</a:moveTo>','L':'<a:lnTo>%s</a:lnTo>','C':'<a:cubicBezTo>%s</a:cubicBezTo>','Z':'<a:close/>%s'}[c]%''.join(map(f,a)) for c,a in q)
        g=parse_xml(f'<a:custGeom xmlns:a="{NA}"><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="{int(max(1,x1-x0)*E)}" h="{int(max(1,y1-y0)*E)}"{"" if fill else " fill=\"none\""}>{b}</a:path></a:pathLst></a:custGeom>')
        o=sh._element.spPr.find(qn('a:prstGeom'));o.addprevious(g);o.getparent().remove(o);return s.style(sh,fill,line,w,alpha,name,**k)
    def group(s,name,fn):
        g=s.t.add_group_shape();g.name=name;fn(G(g.shapes,s.ox,s.oy,s.k,s.fx));return g
    def text(s,x,y,w,h,paras,sz=18,c='text',b=False,al='r',ltr=False,anchor='t',name=None,fill=None,r=18,pad=0,gap=0,spc=1.08,line=None):
        """paras: نص أو قائمة فقرات؛ الفقرة نص أو قائمة مقاطع (نص، خصائص)"""
        X,Y=s.P(x,y)
        sh=s.t.add_textbox(px(X),px(Y),px(w*s.k),px(h*s.k)) if not fill else s.shape(M.ROUNDED_RECTANGLE,x,y,w,h,fill,line or ('edge' if fill=='panel' else None),2,adj=min(.5,r/min(w,h)))
        if name:sh.name=name
        tf=sh.text_frame;tf.word_wrap=True;bp=tf._txBody.find(qn('a:bodyPr'));bp.set('anchor',dict(t='t',m='ctr',b='b')[anchor]);[bp.set(i,str(int(pad*E))) for i in('lIns','rIns')];[bp.set(i,str(int((pad*.5)*E))) for i in('tIns','bIns')]
        ps=paras if isinstance(paras,list) else [paras]
        for i,pp in enumerate(ps):
            p=tf.paragraphs[0] if i==0 else tf.add_paragraph();e=p._p.get_or_add_pPr();e.set('algn','l' if ltr and al=='r' else {'c':'ctr'}.get(al,al))
            if not ltr:e.set('rtl','1')
            if gap and i:p.space_before=Pt(gap)
            if spc:p.line_spacing=spc
            for run in(pp if isinstance(pp,list) else [(pp,{})]):
                tx,o=run if isinstance(run,tuple) else (run,{});r_=p.add_run();r_.text=tx;rp=r_._r.get_or_add_rPr();rp.set('sz',str(int(o.get('sz',sz)*100)));rp.set('lang','en-US' if o.get('m') or ltr else 'ar-SA')
                if o.get('b',b):rp.set('b','1')
                if o.get('i'):rp.set('i','1')
                if o.get('sup'):rp.set('baseline','30000')
                rp.append(parse_xml(f'<a:solidFill xmlns:a="{NA}">{clr(o.get("c",c))}</a:solidFill>'))
                if o.get('hl'):rp.append(parse_xml(f'<a:highlight xmlns:a="{NA}">{clr("hl")}</a:highlight>'))
                if o.get('m'):rp.append(parse_xml(f'<a:latin xmlns:a="{NA}" typeface="Cambria Math"/>'))
        return sh
    def sym(s,x,y,t,c='text',sz=28,name=None,it=True):return s.text(x-70,y-45,140,90,[[(t,dict(m=1,i=it,c=c))]],sz=sz,al='c',ltr=True,anchor='m',name=name)
m=lambda t,c=None,**k:(t,dict(m=1,i=1,**({'c':c} if c else {}),**k));u=lambda t,**k:(LR+t+LR,dict(m=1,**k))
RED=dict(cover=(1230,0,1900),corner=(225,0,190),band=(1920,168,169))
def redshape(g,kind):
    """الشريط الأحمر المتحول بين الشرائح (Morph)"""
    if kind=='bar':R_,y0,x,a,h=1860,36,60,132,132.5
    else:w,a,h=RED[kind];R_,y0,x=1920,0,1920-w
    w=R_-x;sh=g.free([('M',R_,y0),('L',x,y0),('L',x,a),('C',x+.25*w,a+.75*(h-a),x+.6*w,h,R_,h),('Z',)],fill='red',name='!!red')
    f=sh._element.spPr.find(qn('a:solidFill'));f.addprevious(parse_xml(f'<a:gradFill xmlns:a="{NA}" rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="accent2"><a:lumMod val="90000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="accent2"><a:lumMod val="65000"/></a:schemeClr></a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>'));f.getparent().remove(f);return sh
def new(k,title,lay=None,red='corner',en=''):
    s=prs.slides.add_slide(lay or LT);g=G(s.shapes);tree=s.shapes._spTree
    f=s.shapes.add_picture(str(HERE/'field.png'),px(-300+k*26),px(-250+math.sin(k*1.3)*45),px(2500),px(1544));f.name='!!field';f.rotation=k*1.6;f._element.nvPicPr.cNvPr.set('descr','خطوط مجال مغناطيسي زخرفية في الخلفية');tree.remove(f._element);tree.insert(2,f._element)
    r=redshape(g,red);tree.remove(r._element);tree.insert(3,r._element)
    s.shapes.title.text=title
    if en:
        r_=s.shapes.title.text_frame.paragraphs[0].add_run();r_.text='   '+en;r_.font.size=Pt(15);r_.font.bold=False;rp=r_._r.get_or_add_rPr();rp.set('lang','en-US');rp.insert(0,parse_xml(f'<a:solidFill xmlns:a="{NA}">{clr("mute")}</a:solidFill>'))
    if k:g.rect(WX(k),1007,1810-WX(k),6,'red',name='!!wire')
    g.dot(WX(k),1010,15,'red',name='!!node');g.text(24,982,112,54,[[(f'{k+1} / 12',dict(c='white',b=True))]],sz=13,ltr=True,al='c',fill='red',r=10,anchor='m',name='رقم الشريحة')
    return s,g,Seq()
def pic(s,name,x,y,w,alt,alpha=None):
    f=s.shapes.add_picture(str(FIG/(name+'.png')),px(x),px(y),px(w));f.name='شكل الكتاب: '+alt;f._element.nvPicPr.cNvPr.set('descr',alt)
    if alpha:f._element.blipFill.find(qn('a:blip')).append(parse_xml(f'<a:alphaModFix xmlns:a="{NA}" amt="{alpha*1000}"/>'))
    return f
def cap(g,n,t_,x,y,w,h=60):return g.text(x,y,w,h,[[('■ ',dict(c='wire')),(f'الشكل {LR}{n}{LR} ',dict(c='red',b=True)),t_]],15.5,name=f'تعليق الشكل {n}')
def chain(g,x,w,rows,sz=18,cols=None,h=110):
    """خطوات مرقمة بمربعات كحلية كما في الكتاب؛ x الحافة اليمنى"""
    o=[]
    for i,(y,t_) in enumerate(rows):
        b=g.rect(x-46,y+5,46,46,cols[i] if cols else 'blue',8,name=f'رقم {i+1}');tf=b.text_frame;tf.text=str(i+1);p=tf.paragraphs[0];p.alignment=2;r=p.runs[0];r.font.size=Pt(15);r.font.bold=True;r.font.color.theme_color=TC.BACKGROUND_1
        bp=tf._txBody.find(qn('a:bodyPr'));[bp.set(z,'0') for z in('lIns','rIns','tIns','bIns')];bp.set('anchor','ctr')
        o.append((b,g.text(x-w,y,w-66,h,t_ if isinstance(t_,list) else t_,sz,name=f'خطوة {i+1}')))
    return o
def beamgrad(sh):
    f=sh._element.spPr.find(qn('a:solidFill'));f.addprevious(parse_xml(f'<a:gradFill xmlns:a="{NA}" rotWithShape="1"><a:gsLst><a:gs pos="0">{clr("hl",0)}</a:gs><a:gs pos="100000">{clr("hl",75)}</a:gs></a:gsLst><a:lin ang="0" scaled="0"/></a:gradFill>'));f.getparent().remove(f)
def bike(g,ox,oy,k,still=False):
    """دراجة وراكب متجهان يساراً"""
    b=G(g.t,ox,oy,k,-1);R={}
    R['beam']=b.group('شعاع المصباح',lambda q:(beamgrad(q.free([('M',334,-142),('L',900,-250),('L',900,95),('L',560,95),('Z',)],fill='hl',alpha=28)),q.dot(336,-140,52,'hl',alpha=45),q.dot(336,-140,28,'white',alpha=85)))
    def wh(c):
        def f(q):
            q.dot(c,0,92,None,line='rule',lw=9)
            for i in range(5):
                a=i*math.pi/5;q.line(c-88*math.cos(a),-88*math.sin(a),c+88*math.cos(a),88*math.sin(a),'rule',2.5)
            q.dot(c,0,9,'rule')
        return f
    b.free([('M',84,-172),('L',150,-60),('L',82,28)],line='leg',w=28,name='الساق الخلفية')
    if still:R['s1']=b.group('العجلة الخلفية متوقفة',wh(0));R['s2']=b.group('العجلة الأمامية متوقفة',wh(300))
    R['w1']=b.group('العجلة الخلفية',wh(0));R['w2']=b.group('العجلة الأمامية',wh(300))
    def fr(q):
        for d in[[(0,0),(115,10),(85,-150),(245,-150),(115,10)],[(0,0),(92,-112)],[(300,0),(245,-150),(238,-182)]]:q.free([('M',*d[0])]+[('L',*p) for p in d[1:]],line='line',w=11)
        q.line(238,-182,268,-198,'rule',10);q.line(58,-164,112,-164,'rule',16);q.rect(316,-156,24,32,'rule',6);q.line(262,-150,318,-142,'rule',7)
        q.line(77,10,153,10,'rule',8);q.dot(115,10,16,'rule')
    b.group('هيكل الدراجة',fr)
    def ri(q):
        q.free([('M',84,-172),('L',188,-96),('L',148,12)],line='leg',w=32);q.line(84,-186,160,-300,'white',58);q.free([('M',160,-296),('L',206,-226),('L',264,-200)],line='rule',w=24)
        q.dot(190,-364,31,'skin');q.free([('M',152,-364),('C',152,-412,226,-416,230,-370),('L',226,-362),('L',186,-362),('L',172,-336),('C',160,-342,152,-352,152,-364),('Z',)],fill='v')
    b.group('الراكب',ri)
    R['dyn']=b.group('مولد الدراجة',lambda q:(q.rect(222,-112,22,46,'hl',6,rot=-38),q.free([('M',230,-112),('C',232,-150,280,-120,316,-138)],line='hl',w=4)))
    return R
DX,DY=150,-95
def magnets(g,lines=((1,45),(.5,75),(0,None)),n=4):
    def blk(x,l):
        def f(q):
            q.free([('M',x,140),('L',x+DX,140+DY),('L',x+190+DX,140+DY),('L',x+190,140),('Z',)],fill='steel3');q.free([('M',x+190,140),('L',x+190+DX,140+DY),('L',x+190+DX,480+DY),('L',x+190,480),('Z',)],fill='steel2');q.rect(x,140,190,340,'steel');q.text(x,140,190,340,[[(l,dict(m=1,c='text'))]],sz=50*g.k,al='c',ltr=True,anchor='m')
        return f
    a=g.group('القطب N',blk(40,'N'))
    def fl(q):
        for dep,al in lines:
            for i in range(n):y=140+340*(i+.5)/n+DY*dep;q.arrow(232+DX*dep,y,834,y,'B',5,alpha=al)
    l=g.group('خطوط المجال',fl);return a,l,g.group('القطب S',blk(840,'S'))
def rails(g,labels=False):
    def dots(q):
        for i in range(8):
            for j in range(5):q.dot(70+i*104,70+j*136,13,None,line='B',lw=3);q.dot(70+i*104,70+j*136,4.5,'B')
    o=[g.group('المجال خارج من الصفحة',dots),g.free([('M',30,150),('L',900,150),('L',900,530),('L',30,530)],line='line',w=12,name='السكتان'),g.sym(128,18,'B','B',26)]
    if labels:g.line(44,150,44,530,'text',3,head=1,tail=1);g.rect(18,305,70,66,'panel');g.sym(44,338,'L',sz=24)
    return o
def ammeter(g):return [g.shape(M.OVAL,848,288,104,104,'white','text',5,name='أميتر'),g.sym(900,340,'A','text',26,it=False)]
S=[]
W=lambda s:[('   ',{}),]
# 1 ------------------------------------------------ الغلاف
s,g,q=new(0,'التيار الكهربائي الناتج عن تغيّر المجالات المغناطيسية',LC,'cover')
sub=[p for p in s.placeholders if p.placeholder_format.idx==1][0];tf=sub.text_frame;tf.text='الفيزياء 3-2، الصف الثالث الثانوي';r=tf.paragraphs[0].runs[0];r.font.size=Pt(19);r.font.color.theme_color=TC.BACKGROUND_1
p=tf.add_paragraph();r=p.add_run();r.text='شذى حمدان';r.font.size=Pt(30);r.font.bold=True;r.font.color.theme_color=TC.HYPERLINK;p.space_before=Pt(24)
p=tf.add_paragraph();r=p.add_run();r.text='مدارس باب المعرفة';r.font.size=Pt(19);r.font.color.theme_color=TC.BACKGROUND_1
s.shapes.title.text_frame.paragraphs[0].runs[0].font.color.theme_color=TC.BACKGROUND_1
def trace(nx,ny,sx,sy,n,lim):
    o=[]
    for i in range(n):
        a=(i+.5)/n*2*math.pi;x,y=nx+14*math.cos(a),ny+14*math.sin(a);pt=[(x,y)]
        def f(x,y):
            r1=math.hypot(x-nx,y-ny)**3;r2=math.hypot(x-sx,y-sy)**3;u_,v_=(x-nx)/r1-(x-sx)/r2,(y-ny)/r1-(y-sy)/r2;h=math.hypot(u_,v_) or 1;return u_/h,v_/h
        for k in range(900):
            U,V=f(x,y);U,V=f(x+U*4,y+V*4);x+=U*8;y+=V*8
            if k%3==2:pt.append((x,y))
            if math.hypot(x-sx,y-sy)<14 or math.hypot(x-nx,y-ny)>lim:break
        o.append(pt)
    return o
c=(400,520);A=.42;n_=(c[0]+150*math.sin(A),c[1]-150*math.cos(A));s_=(c[0]-150*math.sin(A),c[1]+150*math.cos(A))
for i,pt in enumerate(trace(*n_,*s_,22,1500)):
    k=next((j for j,(x,y) in enumerate(pt) if not(-5<x<1300 and -5<y<975)),len(pt));keep=pt[:k]
    if len(keep)<4:continue
    l=g.free([('M',*keep[0])]+[('L',*p) for p in keep[1:]],line='B',w=3.5,name=f'خط مجال {i+1}',alpha=80);q.fade(l,i*70,700)
    for z in range(2 if len(keep)>42 else 1):
        d=g.dot(*keep[0],8,'B',name=f'دليل الاتجاه {i+1}');T=int(len(keep)*24/105*1000);q.path(d,[(x-keep[0][0],y-keep[0][1]) for x,y in keep],T,delay=int(z*T/2)+300)
g.group('المغناطيس',lambda w:(w.shape(M.RECTANGLE,c[0]-58+math.sin(A)*97.5,c[1]-97.5-math.cos(A)*97.5,116,195,'v',rot=math.degrees(A)),w.shape(M.RECTANGLE,c[0]-58-math.sin(A)*97.5,c[1]-97.5+math.cos(A)*97.5,116,195,'blue',rot=math.degrees(A)),w.sym(c[0]+math.sin(A)*105,c[1]-math.cos(A)*105,'N','white',44,it=False),w.sym(c[0]-math.sin(A)*105,c[1]+math.cos(A)*105,'S','white',44,it=False)))
T_=s.shapes._spTree
for nm in('!!red',):T_.append(next(x for x in s.shapes if x.name==nm)._element)
T_.append(s.shapes.title._element);T_.append(sub._element);g.text(950,140,860,70,[['الفصل 4، الدرس '+LR+'4-1'+LR]],21,'hl',True,name='رقم الدرس')
for nm in('!!node',):T_.append(next(x for x in s.shapes if x.name==nm)._element)
S.append((s,q))
# 2 ------------------------------------------------ اللغز
def night(g,x1,y0,y1,gy):
    g.rect(0,y0,x1,y1-y0,'night',name='سماء الليل')
    def st(w):
        for i in range(34):w.dot((i*211)%int(x1-40)+20,y0+20+(i*97)%230,2.2 if i%3 else 3.5,'white',alpha=70)
    g.group('نجوم',st);return g.rect(0,gy,x1,y1-gy,'road',name='الطريق')
s,g,q=new(1,'مصباح يضيء بلا بطارية');night(g,1200,215,935,830)
def city(w):
    for i in range(8):h=70+((i*5)%7)*26;w.rect(10+i*148,830-h,118,h,'night2')
    w.free([('M',960,830),('L',1010,520),('L',1060,830),('Z',)],fill='night2')
g.group('أفق المدينة',city)
road=g.group('خطوط الطريق المتحركة',lambda w:[w.line(i*160+20,885,i*160+100,885,'rule',7) for i in range(-1,7)]);cover=g.group('خطوط الطريق الثابتة',lambda w:[w.line(i*160+20,885,i*160+100,885,'rule',7) for i in range(0,7)])
R=bike(g,770,735,1.05,True);T=900;g.rect(1200,860,175,50,'white',name='حافة الإطار')
q.path(road,[(0,0),(160,0)],400);q.spin(R['w1'],T,-360);q.spin(R['w2'],T,-360)
g.text(1250,245,560,150,'دراجة تسير ليلاً، ومصباحها مضيء، ولا توجد فيها بطارية.',19,name='المشهد')
st1=g.text(1250,420,560,120,[['توقفت العجلة، ',('فانطفأ المصباح',dict(b=True)),'.']],19,name='ملاحظة التوقف');st2=g.text(1250,560,560,200,'من أين جاءت الكهرباء؟',31,'red',True,name='سؤال اللغز')
q.click().out(R['beam'],0,700).gone(road).appear(cover).fade(st1,700).gone(R['w1']).gone(R['w2']).appear(R['s1']).appear(R['s2']);q.click().zoom(st2);S.append((s,q))
# 3 ------------------------------------------------ الأهداف والمفردات
s,g,q=new(2,'ماذا ستتعلمين اليوم؟')
ob=chain(g,1810,1010,[(250+i*145,t_) for i,t_ in enumerate(['توضيح كيف يولّد تغيّر المجال المغناطيسي تياراً كهربائياً','تحديد اتجاه التيار الحثي باليد اليمنى','تعريف القوة الدافعة الكهربائية الحثية','حل مسائل على سلك يتحرك في مجال مغناطيسي'])],20.5)
for i in range(3):g.line(800,363+i*145,1810,363+i*145,'rule',2,name='فاصل')
g.free([('M',110,235),('L',110,640),('C',110,675,125,690,160,690),('L',700,690)],line='red',w=5,name='إطار المفردات')
g.free([('M',690,258),('L',668,272),('L',690,286),('Z',)],fill='red',name='مثلث المفردات');g.text(150,238,505,70,'المفردات',23,'blue',True,name='عنوان المفردات')
for i,(b,tb) in enumerate(ob):
    vb=g.text(150,330+i*86,540,72,[[([' الحث الكهرومغناطيسي ',' القاعدة الرابعة لليد اليمنى ',' القوة الدافعة الكهربائية الحثية ',' التيار الكهربائي الحثي '][i],dict(hl=1))]],20,name=f'مفردة {i+1}');q.click().zoom(b).fade(tb,150).wipe(vb,'right',450,700)
S.append((s,q))
# 4 ------------------------------------------------ المختبر
s,g,q=new(3,'تجربة: حرّكي السلك وراقبي المؤشر')
# شريط التجربة البنفسجي الرمادي خلف العنوان
bn=g.rect(830,48,850,100,'band',14,name='شريط التجربة');T_=s.shapes._spTree;T_.remove(bn._element);T_.insert(4,bn._element)
tr=s.shapes.title.text_frame.paragraphs[0];tr.runs[0].text='تجربة: ';tr.runs[0].font.color.theme_color=TC.HYPERLINK;r=tr.add_run();r.text='حرّكي السلك وراقبي المؤشر';r.font.color.theme_color=TC.BACKGROUND_1
for r in tr.runs:r.font.size=Pt(23)
s.shapes.title.left,s.shapes.title.top,s.shapes.title.width,s.shapes.title.height=px(840),px(48),px(805),px(100)
KK=.9;a=G(s.shapes,45,200,KK);magnets(a);FX,FY,BT=370,420,640
def rodset(nm,arrow=None):
    L1=a.line(FX+DX,FY+DY,FX+DX,BT,'line',9,name=f'{nm}: سلك التوصيل الخلفي')
    def rf(w):
        w.line(FX,FY,FX+DX,FY+DY,'wire',26)
        if arrow=='h':w.line(FX-70,FY+95,FX+100,FY+95,'v',9,head=1,tail=1,cap='flat');w.sym(FX+75,FY+135,'v','v',26)
        if arrow=='v':w.line(FX-45,FY-110,FX-45,FY+50,'v',9,head=1,tail=1,cap='flat');w.sym(FX-82,FY-60,'v','v',26);w.line(FX+62,FY+12,FX+62+84,FY+12-53,'I',8,head=1,tail=1,cap='flat');w.sym(FX+150,FY+10,'I','I',26)
    r_=a.group(f'{nm}: السلك',rf);L2=a.line(FX,FY,FX,BT,'line',9,name=f'{nm}: سلك التوصيل الأمامي');return L1,r_,L2
A1=rodset('1 ساكن');A2=rodset('2 موازٍ','h');A3=rodset('3 يقطع','v');A4=rodset('4 أسرع','v')
a.shape(M.ROUNDED_RECTANGLE,312,592,436,212,'yel','wire',4,name='الجلفانومتر',adj=.13);a.rect(338,612,384,136,'white',12,name='شاشة الجلفانومتر');a.free([('M',418,735),('C',445,612,615,612,642,735)],line='text',w=4,name='تدريج')
for dg in(-50,-25,0,25,50):
    z=math.radians(dg);a.line(530+118*math.sin(z),775-118*math.cos(z),530+104*math.sin(z),775-104*math.cos(z),'text',5,cap='flat',name='علامة تدريج')
def need(nm):return a.group(nm,lambda w:(w.line(530,775,530,668,'v',7),w.line(530,775,530,882,'v',7,alpha=0)))
n0=need('المؤشر: لا انحراف');n3=need('المؤشر: انحراف');n4=need('المؤشر: انحراف أكبر');a.dot(530,775,12,'text',name='محور المؤشر')
rows=[('السلك ساكن','لا يتولد تيار'),('يتحرك موازياً لخطوط المجال','لا يتولد تيار'),('يقطع خطوط المجال','يتولد تيار، وينعكس بانعكاس الحركة'),('يقطعها بسرعة أكبر','يتولد تيار أكبر')]
hd=chain(g,1810,640,[(200+i*132,[[(x,dict(b=True))]]) for i,(x,_) in enumerate(rows)],17.5,h=55);an=[]
for i,(_,y) in enumerate(rows):
    an.append(g.text(1170,254+i*132,574,55,y,17,'I',True,name=f'الملاحظة {i+1}'))
    if i<3:g.line(1170,320+i*132,1810,320+i*132,'rule',2,name='فاصل')
UP,RT=-170*KK,170*KK
def enter(A_,off):
    for z in off:q.gone(z)
    for z in A_:q.appear(z)
q.click().fade(an[0],900)
q.click();enter(A2,A1)
for z in A2:q.path(z,[(0,0),(RT,0)],1500,True,True,True)
q.fade(an[1],3000)
def vertical(A_,half,nd,deg):
    for z,yt in((A_[0],FY+DY),(A_[2],FY)):
        ln_=(BT-yt)*KK;q.stretch(z,UP/2,(ln_-UP)/ln_,half)
    q.path(A_[1],[(0,0),(0,UP)],half,True,True,True);q.swing(nd,deg,half*2)
q.click();enter(A3,A2);q.gone(n0).appear(n3);vertical(A3,1700,n3,24);q.fade(an[2],3400)
q.click();enter(A4,A3);q.gone(n3).appear(n4);vertical(A4,760,n4,46);q.fade(an[3],2000)
bx=g.text(1170,735,640,130,[[('الخلاصة: ',dict(b=True,c='red')),'يتولد التيار ',('عندما يقطع السلك خطوط المجال',dict(hl=1)),'.']],18,fill='panel',pad=26,anchor='m',name='الخلاصة');q.click().fade(bx)
g.text(1170,885,640,50,'نموذج مبسّط: المجال منتظم بين القطبين.',12,'mute');S.append((s,q))
# 5 ------------------------------------------------ المفهوم
s,g,q=new(4,'كيف يتولد التيار؟',en='Electromagnetic Induction')
fg=[pic(s,'fig4-1_up',70,270,500,'السلك يتحرك إلى أعلى بين قطبي المغناطيس فينحرف مؤشر الجلفانومتر'),pic(s,'fig4-1_down',590,270,500,'السلك يتحرك إلى أسفل فينحرف المؤشر في الاتجاه المعاكس'),g.text(70,745,500,60,'السلك إلى أعلى',18,b=True,al='c'),g.text(590,745,500,60,'السلك إلى أسفل',18,b=True,al='c'),cap(g,'4-1','عندما يتحرك السلك داخل المجال يتولد تيار، وينعكس اتجاهه بانعكاس الحركة.',70,830,1020,110)]
a=G(s.shapes,90,235);L=[(640,530),(900,530),(900,150),(640,150)];rl=rails(a)
def at(d_):
    for (x1,y1),(x2,y2) in zip(L,L[1:]):
        l=math.hypot(x2-x1,y2-y1)
        if d_<=l:return x1+(x2-x1)*d_/l,y1+(y2-y1)*d_/l
        d_-=l
    return L[-1]
ds=[]
for i in range(5):pts=[at(i*120+j*400/16) for j in range(17)];ds.append((a.dot(*pts[0],9,'I',name='شحنات'),pts))
rl+=ammeter(a);rod=a.rect(197,122,26,436,'wire',13,name='السلك')
def ars(x1,sg):
    def f(w):w.arrow(x1+(18 if sg>0 else -18),265,x1+sg*135,265,'v',11);w.sym(x1+sg*172,265,'v','v',28);w.arrow(x1-46,340-sg*62,x1-46,340+sg*62,'I',11);w.sym(x1-92,340,'I','I',28)
    return f
ar=a.group('يتحرك يميناً: التيار إلى أسفل',ars(210,1));al=a.group('يتحرك يساراً: التيار إلى أعلى',ars(210,-1))
ch=chain(g,1810,710,[(225,'يقطع السلك خطوط المجال.'),(305,'يؤثر المجال بقوة في الشحنات داخل السلك.'),(400,[['تتحرك الشحنات، فيسري ',('تيار حثي',dict(c='I',b=True)),' في الدائرة المغلقة.']])],18)
df=g.text(1100,515,710,215,[[(' الحث الكهرومغناطيسي ',dict(b=True,hl=1))],'توليد تيار كهربائي في دائرة مغلقة بحركة نسبية بين السلك والمجال المغناطيسي.'],18,fill='panel',pad=30,anchor='m',name='التعريف')
t3=g.text(1100,765,710,110,[['حركة السلك أو حركة المغناطيس: ',('النتيجة واحدة',dict(b=True)),'.']],18,name='الحركة النسبية')
q.click().zoom(ch[0][0]).fade(ch[0][1],100);q.click()
for z in fg:q.out(z,0,350)
for z in rl:q.fade(z,350,400)
for z,pts in ds:q.appear(z,350);q.path(z,[(x-pts[0][0],y-pts[0][1]) for x,y in pts],3000,True,True,True)
q.appear(rod,350);q.path(rod,[(0,0),(370,0)],3000,True,True,True);q.appear(ar);q.appear(al,3000);q.half(ar,[(0,0),(370,0)],6000,True);q.half(al,[(0,0),(370,0)],6000,False)
q.zoom(ch[1][0],300).fade(ch[1][1],400);q.click().zoom(ch[2][0]).fade(ch[2][1],100);q.click().fade(df);q.click().fade(t3);S.append((s,q))
# 6 ------------------------------------------------ اليد اليمنى
s,g,q=new(5,'في أي اتجاه يسري التيار؟',en='Fourth Right-Hand Rule');a=G(s.shapes,60,205)
pic(s,'fig4-2_magnets',60,215,620,'سلك يتحرك بين قطبي مغناطيس');h1=pic(s,'fig4-2_hand',660,275,480,'اليد اليمنى: الإبهام v والأصابع B والعمودي على باطن الكف I');h2=pic(s,'fig4-2_hand',660,275,480,'اليد اليمنى، خافتة',22)
cap(g,'4-2','اليد اليمنى تحدد اتجاه التيار في السلك.',70,900,1040)
v1=a.arrow(410,331,552,354,'v',13,name='v في السلك');v2=a.arrow(734,371,999,421,'v',13,name='v مع الإبهام');vl=a.sym(590,362,'v','v',29);b1=a.arrow(203,353,278,258,'B',9,name='B بين القطبين');b2=a.arrow(366,385,445,277,'B',9,name='B بين القطبين 2');b3=a.arrow(734,371,867,85,'B',13,name='B مع الأصابع')
i1=a.arrow(283,213,283,76,'I',13,name='I في السلك');i2=a.arrow(392,611,392,500,'I',13,name='I في السلك 2');i3=a.arrow(734,371,734,76,'I',13,name='I عمودي على الكف');il=[a.sym(228,145,'I','I',29),a.sym(436,560,'I','I',29)]
r1=a.arrow(552,354,410,331,'v',13,name='v معكوسة');j1=a.arrow(283,76,283,213,'I',13,name='I معكوس');j2=a.arrow(392,500,392,611,'I',13,name='I معكوس 2')
g.text(1150,225,660,60,'ابسطي يدك اليمنى، ثم:',18.5)
ch=chain(g,1810,660,[(305,[[('الإبهام',dict(c='v',b=True)),' مع حركة السلك ',m('v','v')]]),(390,[[('الأصابع',dict(c='B',b=True)),' مع المجال المغناطيسي ',m('B','B')]]),(475,[[('العمودي على باطن الكف',dict(c='I',b=True)),' نحو الخارج هو اتجاه التيار ',m('I','I')]])],18,['v','B','I'])
qq=g.text(1150,665,660,95,'ماذا لو انعكست حركة السلك؟',18.5,fill='panel',pad=30,anchor='m',name='سؤال الانعكاس');an_=g.text(1150,785,630,120,[[('ينعكس اتجاه التيار: ',dict(c='I',b=True)),'يصبح في السلك إلى أسفل.']],18.5,name='الإجابة')
q.click().zoom(ch[0][0]).fade(ch[0][1]).wipe(v1,'left').wipe(v2,'left').fade(vl,300);q.click().zoom(ch[1][0]).fade(ch[1][1]).wipe(b1,'down').wipe(b2,'down').wipe(b3,'down');q.click().zoom(ch[2][0]).fade(ch[2][1]).wipe(i1,'down').wipe(i2,'down').wipe(i3,'down')
for z in il:q.fade(z,300)
q.click().fade(qq);q.click().out(h1).fade(h2)
for z in(v2,b3,i3,v1,i1,i2):q.out(z,0,350)
q.wipe(r1,'right',500).wipe(j1,'up',1200).wipe(j2,'up',1200).fade(an_,1600);S.append((s,q))
# 7 ------------------------------------------------ القانون
s,g,q=new(6,'ما الذي يزيد القوة الدافعة الحثية؟',en='Induced EMF');a=G(s.shapes,60,195,.78)
magnets(a,((1,40),(0,None)),6);a.line(470,340,470+DX,340+DY,'wire',26,name='السلك');a.arrow(470,340,470,180,'v',11,name='v');a.sym(515,190,'v','v',26);a.arrow(535,345,535+80,345-51,'I',9,name='I');a.sym(640,330,'I','I',26);a.sym(770,108,'B','B',26)
g.text(90,625,870,140,'',18,fill='panel',name='إطار القانون')
eq=[('EMF =',300,'text',False),('B',78,'B',True),('L',66,'text',True),('v',80,'v',True),('sin θ',250,'text',None)];x=130;tk=[]
for t_,w,c_,i_ in eq:
    tk.append(g.text(x,630,w,130,[[('sin ',dict(m=1)),('θ',dict(m=1,i=1))]] if i_ is None else [[(t_,dict(m=1,i=i_,c=c_))]],sz=50,ltr=True,anchor='m',name=t_));x+=w
fac=[('شدة المجال','B','B','ضعف المجال','ضعف EMF',1,2),('طول السلك','L','text','ضعف الطول','ضعف EMF',1,2),('سرعة السلك','v','v','ضعف السرعة','ضعف EMF',1,2),('الزاوية','θ','text','من '+LR+'90°'+LR+' إلى '+LR+'30°'+LR,'نصف EMF',2,1)]
for i,(t_,sy,c_,ch_,res,b1,b2_) in enumerate(fac):
    cx=1715-i*195;base=520
    lab=g.text(cx-94,base+12,188,130,[[(t_+' ',dict(b=True)),m(sy,c_)],[(ch_,dict(sz=13.5,c='mute'))]],14.5,al='c',name=f'العامل {sy}');h=125
    u1=g.rect(cx-62,base-h*b1,52,h*b1,'rule',name=f'EMF قبل تغيير {sy}');u2=g.rect(cx+10,base-h*b2_,52,h*b2_,'I',name=f'EMF بعد تغيير {sy}');rl=g.text(cx-94,base-2*h-58,188,50,res,15,'I',True,al='c',name=f'النتيجة {sy}')
    q.click().zoom(tk[i+1]).fade(lab).wipe(u1,'down',200).wipe(u2,'down',900,800).fade(rl,1600)
d1=g.text(90,790,870,150,[['عند الحركة العمودية ',u('sin 90° = 1'),'، فيصبح القانون ',u('EMF = BLv'),'.'],['وعند ',u('0°'),' لا تُقطع الخطوط، فتصبح EMF صفراً.']],17.5,name='حالة خاصة',gap=6)
d2=g.text(1040,700,770,215,[[(' القوة الدافعة الكهربائية الحثية ',dict(b=True,hl=1))],['هي فرق الجهد المتولد بين طرفي السلك، وتقاس بوحدة الفولت ',u('V'),'.']],18.5,fill='panel',pad=30,anchor='m',name='تعريف EMF')
q.click().fade(d2).fade(d1,300);S.append((s,q))
# 8 ------------------------------------------------ المثال
s,g,q=new(7,'مثال 1: كم فولتاً يولّد هذا السلك؟',red='bar')
T_=s.shapes._spTree;e1=g.rect(60,36,1800,930,'panel',name='إطار المثال');e1=g.style(e1,'panel','red',4);T_.remove(e1._element);T_.insert(3,e1._element)
tr=s.shapes.title.text_frame.paragraphs[0];tr.runs[0].text='مثال 1   ';tr.runs[0].font.color.theme_color=TC.HYPERLINK;r=tr.add_run();r.text='كم فولتاً يولّد هذا السلك؟';r.font.color.theme_color=TC.BACKGROUND_1
for r in tr.runs:r.font.size=Pt(24)
s.shapes.title.left,s.shapes.title.top,s.shapes.title.width,s.shapes.title.height=px(310),px(36),px(1500),px(96)
a=G(s.shapes,120,160,.8);rails(a,True);ammeter(a)
mv=a.group('السلك المتحرك',lambda w:(w.rect(197,122,26,436,'wire',13),w.arrow(228,265,345,265,'v',11),w.sym(382,265,'v','v',26)));q.path(mv,[(0,0),(380*.8,0)],4200)
ten=lambda c_=None:[(LR+'8.0 × 10',dict(m=1,**({'c':c_} if c_ else {}))),('−2',dict(m=1,sup=1,**({'c':c_} if c_ else {})))]
g.text(1000,155,810,210,[['يتحرك سلك مستقيم طوله ',u('0.20 m'),' بسرعة ثابتة ',u('7.0 m/s'),' عمودياً على مجال مغناطيسي شدته ',*ten(),(' T'+LR,dict(m=1)),'. مقاومة الدائرة ',u('0.50 Ω'),'. احسبي EMF والتيار واتجاهه.']],17,name='نص المسألة')
def head(x,y,n,t_):
    b=g.rect(x-46,y,46,46,'blue',8,name=f'رقم {n}');tf=b.text_frame;tf.text=n;p=tf.paragraphs[0];p.alignment=2;r=p.runs[0];r.font.size=Pt(15);r.font.bold=True;r.font.color.theme_color=TC.BACKGROUND_1;bp=tf._txBody.find(qn('a:bodyPr'));[bp.set(z,'0') for z in('lIns','rIns','tIns','bIns')];bp.set('anchor','ctr');return b,g.text(x-566,y-4,500,54,t_,18,'blue',True,anchor='m',name=t_)
H1=head(920,735,'1','المعلوم والمجهول');kn=[]
for i,(x,y,rr) in enumerate([(120,800,[m('B','B'),(' = ',dict(m=1)),*ten('B'),(' T',dict(m=1,c='B'))]),(480,800,[m('L'),(' = 0.20 m',dict(m=1))]),(710,800,[m('v','v'),(' = 7.0 m/s',dict(m=1,c='v'))]),(120,860,[m('R'),(' = 0.50 Ω',dict(m=1))]),(480,860,[('EMF = ?',dict(m=1,c='red'))]),(710,860,[m('I','red'),(' = ?',dict(m=1,c='red'))])]):kn.append(g.text(x,y,340 if x<200 else 230,56,[rr],17.5,ltr=True,name=f'معطى {i+1}'))
X=1000;H2=head(1810,385,'2','إيجاد الكمية المجهولة')
l1=g.text(X,445,810,65,[[('EMF = ',dict(m=1)),m('B','B'),m('L'),m('v','v'),(' = (',dict(m=1)),*ten('B'),(')(0.20)(',dict(m=1)),('7.0',dict(m=1,c='v')),(')',dict(m=1))]],21,ltr=True,name='القانون والتعويض')
l3=g.text(X,525,160,65,[[('EMF =',dict(m=1))]],23,ltr=True,anchor='m',name='الناتج');l3b=g.text(X+160,525,180,65,[[('0.11 V',dict(m=1))]],23,ltr=True,al='c',fill='hl',r=12,anchor='m',name='EMF = 0.11 V')
def frac(x,y,a_,b_,it):return g.group(f'كسر {a_}/{b_}',lambda w:(w.text(x,y,120,58,[[(a_,dict(m=1))]],22,ltr=True,al='c',anchor='b'),w.line(x+12,y+62,x+108,y+62,'text',3),w.text(x,y+64,120,58,[[(b_,dict(m=1,i=it))]],22,ltr=True,al='c')))
y=612;f0=g.text(X,y+25,80,75,[[m('I','I'),(' =',dict(m=1))]],24,ltr=True,anchor='m',name='I =');f1=frac(X+78,y,'EMF','R',True);f2=g.text(X+200,y+25,45,75,[[('=',dict(m=1))]],24,ltr=True,anchor='m');f3=frac(X+240,y,'0.11','0.50',False);f4=g.text(X+362,y+25,45,75,[[('=',dict(m=1))]],24,ltr=True,anchor='m');f5=g.text(X+412,y+30,190,65,[[('0.22 A',dict(m=1))]],24,ltr=True,al='c',fill='hl',r=12,anchor='m',name='I = 0.22 A')
H3=head(1810,780,'3','تحديد الاتجاه');l5=g.text(1000,840,810,110,[['التيار إلى أسفل في السلك، أي ',('عكس عقارب الساعة',dict(c='I',b=True)),' في الدائرة.']],17.5,name='الاتجاه')
cur=a.group('اتجاه التيار في الدائرة',lambda w:(w.arrow(640,572,790,572,'I',11),w.arrow(962,440,962,250,'I',11),w.arrow(790,108,640,108,'I',11),w.sym(1005,340,'I','I',26)))
q.click().zoom(H1[0]).fade(H1[1],100)
for i,z in enumerate(kn):q.fade(z,200+i*120)
q.click().zoom(H2[0]).fade(H2[1],100).wipe(l1,'left',300,900);q.click().fade(l3).zoom(l3b,300);q.click().fade(f0).fade(f1,200).fade(f2,500).fade(f3,600).fade(f4,900).zoom(f5,1100);q.click().zoom(H3[0]).fade(H3[1],100).wipe(cur,'down',0,900).fade(l5,300);S.append((s,q))
# 9 ------------------------------------------------ الميكروفون
s,g,q=new(8,'كيف يصبح الصوت تياراً؟',en='Microphone');a=G(s.shapes,70,290,.68)
wv=a.group('موجات صوتية',lambda w:[w.free([('M',1690-z*125,170),('C',1658-z*125,255,1658-z*125,365,1690-z*125,450)],line='blue',w=7,alpha=45+z*13) for z in range(5)]);q.path(wv,[(0,0),(-125*.68,0)],700)
a.group('المغناطيس',lambda w:(w.free([('M',420,60),('L',880,60),('L',880,150),('L',500,150),('L',500,470),('L',880,470),('L',880,560),('L',420,560),('Z',)],fill='steel'),w.rect(500,262,360,96,'steel3'),w.sym(650,105,'S','text',22,it=False),w.sym(650,515,'S','text',22,it=False),w.sym(560,310,'N','text',22,it=False)))
a.group('خطوط المجال',lambda w:[(w.arrow(x,258,x,158,'B',6),w.arrow(x,362,x,462,'B',6)) for x in(700,760,820)])
def cone(w):
    w.line(850,215,850,405,'mute',10)
    for yy in(214,406):
        w.rect(690,yy-10,165,20,'mute',6)
        for i in range(5):w.dot(708+i*32,yy,14,'wire',line='text',lw=3)
    w.line(850,215,1010,110,'mute',9);w.line(850,405,1010,510,'mute',9);w.free([('M',1010,110),('C',1033,240,1033,380,1010,510)],line='mute',w=13)
cn=a.group('الغشاء والملف',cone);q.path(cn,[(0,0),(-34*.68,0)],600,True,True,True)
a.shape(M.ROUNDED_RECTANGLE,0,150,340,320,'white','rule',4,name='شاشة الإشارة',adj=.06);a.line(0,310,340,310,'rule',3);pts=[(j*340/60,310-85*math.cos(j/60*4*math.pi)) for j in range(61)];sg=a.free([('M',*pts[0])]+[('L',*p) for p in pts[1:]],line='I',w=8,name='الإشارة الكهربائية')
lb=[a.text(x-205,585,410,80,t_,14.5,b=True,al='c',name=t_) for x,t_ in((1450,'1. موجات صوتية'),(1060,'2. غشاء يهتز'),(650,'3. ملف يقطع المجال'),(190,'4. إشارة كهربائية'))]
pic(s,'fig4-4',1260,200,590,'مقطع في الميكروفون: غشاء وملف ومغناطيس');cap(g,'4-4','مقطع في الميكروفون.',1290,800,520)
fn=g.text(70,862,1180,70,[['الجهد الناتج صغير، من رتبة ',(LR+'10',dict(m=1)),('−3',dict(m=1,sup=1)),(' V'+LR,dict(m=1)),'، لذلك يُضخَّم بأدوات إلكترونية.']],18,name='ملاحظة الجهد')
q.click().fade(lb[0]);q.click().fade(lb[1]);q.click().fade(lb[2]);q.click().wipe(sg,'right',0,1500).fade(lb[3]).fade(fn,900);S.append((s,q))
# 10 ----------------------------------------------- المولد
s,g,q=new(9,'كيف يعمل المولد الكهربائي؟',en='Electric Generator');a=G(s.shapes,690,225,.6);T=5000
pic(s,'fig4-5',60,235,600,'ملف يدور بين قطبي مغناطيس فيضيء مصباح');cap(g,'4-5','يدور الملف داخل المجال، فيضيء المصباح.',70,745,580,110)
def mg(w):
    for i,yy in enumerate((270,325,380,435,490)):w.arrow(232,yy,668,yy,'B',5)
    w.rect(20,230,200,300,'steel');w.rect(680,230,200,300,'steel');w.sym(120,380,'N','text',30,it=False);w.sym(780,380,'S','text',30,it=False)
m1=a.group('المغناطيس ثابت',mg);m2=a.group('المغناطيس يدور',mg)
cl=lambda w:(w.line(270,380,630,380,'wire',16),w.dot(270,380,38,'white',line='wire',lw=10),w.dot(630,380,38,'white',line='wire',lw=10))
c1=a.group('الملف يدور',cl);c2=a.group('الملف ثابت',cl);a.dot(450,380,9,'text',name='محور الدوران');q.spin(c1,T,-360)
g.text(690,700,540,55,'منظر جانبي: مقطع في الملف',15,'mute',al='c')
chain(g,1810,540,[(215,'يدور الملف، فيقطع خطوط المجال.'),(320,'ينعكس التيار فيه كل نصف دورة.'),(425,'تتحول الطاقة الميكانيكية إلى طاقة كهربائية.')],17.5)
b=G(s.shapes,1270,545,.684);b.line(0,165,790,165,'rule',4,name='محور الزمن');pts=[(j*760/96,165-120*math.cos(j/96*4*math.pi)) for j in range(97)];b.free([('M',*pts[0])]+[('L',*p) for p in pts[1:]],line='I',w=8,name='منحنى التيار')
d=b.dot(*pts[0],16,'text',name='القيمة اللحظية');q.path(d,[((x-pts[0][0])*.684,(y-pts[0][1])*.684) for x,y in pts],2*T);g.text(1270,775,540,55,'التيار في الملف مع الزمن',15,'mute',name='عنوان المنحنى')
b1=g.text(790,765,340,64,[[('يدور الملف',dict(c='white',b=True))]],15.5,fill='blue',al='c',anchor='m',name='الحالة 1');b2=g.text(790,765,340,64,[[('يدور المغناطيس',dict(c='white',b=True))]],15.5,fill='blue',al='c',anchor='m',name='الحالة 2')
r_=g.text(70,862,1740,82,[['ثبت الملف ودار المغناطيس، فتولد التيار نفسه: ',(' المهم هو الحركة النسبية ',dict(b=True,hl=1)),'.']],19,fill='panel',pad=30,al='c',anchor='m',name='النتيجة')
q.click().gone(c1).appear(c2).gone(m1).appear(m2).spin(m2,T,360).gone(b1).appear(b2);q.click().fade(r_);S.append((s,q))
# 11 ----------------------------------------------- التقويم
s,g,q=new(10,'اختبري فهمك',red='band');bgf=s.background.fill;bgf.solid();bgf.fore_color.theme_color=TC.BACKGROUND_2
r=s.shapes.title.text_frame.paragraphs[0].runs[0];r.font.color.theme_color=TC.BACKGROUND_1;s.shapes.title.left,s.shapes.title.top,s.shapes.title.width,s.shapes.title.height=px(310),px(30),px(1500),px(110)
Q=[(['سلك يتحرك بموازاة خطوط المجال المغناطيسي. ما مقدار القوة الدافعة الكهربائية الحثية؟'],['أكبر ما يمكن','صفر','تعتمد على السرعة فقط'],1,['السلك لا يقطع خطوط المجال. الزاوية بين ',m('v','v'),' و',m('B','B'),' صفر، و',u('sin 0° = 0'),'.']),
([['سلك طوله ',u('0.5 m'),' يتحرك بسرعة ',u('20 cm/s'),' عمودياً على مجال شدته ',u('0.4 T'),'. ما مقدار EMF؟']],['4 V','0.04 V','0.1 V'],1,['نحوّل السرعة أولاً: ',u('20 cm/s = 0.20 m/s'),'، ثم ',u('0.4 × 0.5 × 0.20 = 0.04 V'),'.']),
(['المجال نحو اليمين والسلك يتحرك إلى أعلى. ما اتجاه التيار الحثي؟'],['خارج من الصفحة','لا يتولد تيار','داخل إلى الصفحة'],2,['الإبهام إلى أعلى والأصابع نحو اليمين، فيتجه باطن الكف إلى داخل الصفحة.'])]
for i,(t_,op,ok,why) in enumerate(Q):
    x=1810-550-i*575;parts=[g.text(x,195,550,170,t_,16.5,b=False,name=f'السؤال {i+1}')]
    def pq(w,i=i,x=x):
        for j in range(4):
            if i==1:
                for z in range(7):
                    if z==5 and j in(1,2):continue
                    w.dot(x+55+z*73,395+j*38,9,None,line='B',lw=3);w.dot(x+55+z*73,395+j*38,3,'B')
            else:w.arrow(x+20,395+j*38,x+530,395+j*38,'B',4)
        if i==1:w.rect(x+264,382,22,142,'wire',11);w.arrow(x+292,452,x+390,452,'v',10);w.sym(x+425,452,'v','v',22)
        elif i==0:w.dot(x+240,452,26,'wire',line='text',lw=3);w.arrow(x+272,452,x+370,452,'v',10);w.sym(x+405,431,'v','v',22)
        else:w.dot(x+275,480,26,'wire',line='text',lw=3);w.arrow(x+275,448,x+275,378,'v',10);w.sym(x+318,395,'v','v',22)
    parts.append(g.group(f'رسم السؤال {i+1}',pq))
    for j,o in enumerate(op):parts.append(g.text(x,552+j*88,550,74,[[('ABC'[j]+'   ',dict(c='blue',b=True,sz=14)),u(o) if i==1 else (o,{})]],17.5,fill='white',line='edge',pad=24,anchor='m',al='r',name=f'خيار {j+1}'))
    gr=g.shape(M.ROUNDED_RECTANGLE,x-3,552+ok*88-3,556,80,None,line='B',lw=7,name=f'الإجابة الصحيحة {i+1}',adj=.24);ck=g.text(x+14,552+ok*88,70,74,[[('✓',dict(c='B',b=True))]],22,ltr=True,al='c',anchor='m',name='علامة الصحة');wy=g.text(x,822,550,150,[why],15.5,name=f'التعليل {i+1}')
    if i:
        q.click()
        for z in parts:q.fade(z)
    q.click().zoom(gr).fade(ck,200).fade(wy,400)
S.append((s,q))
# 12 ----------------------------------------------- الخاتمة
s,g,q=new(11,'من أين جاءت كهرباء المصباح؟');night(g,970,215,875,790);R=bike(g,640,693,1.05);q.spin(R['w1'],900,-360);q.spin(R['w2'],900,-360)
hl=g.dot(640-233*1.05,693-89*1.05,70,None,line='hl',lw=6,name='إبراز المولد')
ys=[225,345,425,595];rows=['تدير العجلة مغناطيساً بجوار ملف داخل مولد الدراجة.','حركة نسبية: خطوط المجال تُقطع.','تتولد قوة دافعة كهربائية حثية:',[['يسري ',('تيار حثي',dict(c='I',b=True)),'، فيضيء المصباح.']]]
ln=[g.line(1787,ys[i-1]+55,1787,ys[i]+3,'rule',5,name='رابط') for i in(1,2,3)];ch=chain(g,1810,800,list(zip(ys,rows)),18.5)
for i,(b,tb) in enumerate(ch):
    q.click()
    if i:q.wipe(ln[i-1],'up',0,400)
    q.zoom(b,200).fade(tb,300)
    if i==0:q.zoom(hl,200)
    if i==2:ef=g.text(1010,485,734,85,[[('EMF = ',dict(m=1)),m('B','B'),m('L'),m('v','v'),(' sin ',dict(m=1)),m('θ')]],28,ltr=True,al='r',name='القانون');ef.text_frame.paragraphs[0]._p.pPr.set('algn','r');q.zoom(ef,500)
e_=g.text(1010,725,800,150,[['ومصدر الطاقة الأول: ',(' الطاقة الكيميائية المختزنة ',dict(b=True,hl=1)),' في جسم راكب الدراجة.']],18,fill='panel',pad=30,anchor='m',name='مصدر الطاقة');q.click().fade(e_)
g.text(110,912,1700,50,'المرجع: الفيزياء 3-2، التعليم الثانوي، نظام المسارات، السنة الثالثة. المركز الوطني للمناهج، طبعة 1447هـ، ص 105–114.',12,'mute',name='المرجع');S.append((s,q))
# ---- الحركات والملاحظات ----
for (s,q),n in zip(S,N):
    for ph in s.placeholders:
        for r in ph._element.iter(qn('a:r')):
            rp=r.find(qn('a:rPr'))
            if rp is None:rp=etree.Element(qn('a:rPr'));r.insert(0,rp)
            if not rp.get('lang'):rp.set('lang','ar-SA')
    q.write(s);tf=s.notes_slide.notes_text_frame;tf.text=f"الوقت المقترح: {n['sec']} ثانية"
    for k in K:p=tf.add_paragraph();p.text=f'{LABEL[k]}: {n[k]}'
    for p in tf.paragraphs:e=p._p.get_or_add_pPr();e.set('algn','r');e.set('rtl','1')
cp=prs.core_properties;cp.title='التيار الكهربائي الناتج عن تغيّر المجالات المغناطيسية';cp.author='شذى حمدان';cp.subject='الفيزياء 3-2، الصف الثالث الثانوي';cp.language='ar-SA';cp.keywords='';cp.comments=''
prs.save(OUT);print('saved',[len(q.steps)-1 for _,q in S])
