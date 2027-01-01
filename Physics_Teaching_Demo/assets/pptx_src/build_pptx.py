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
C=dict(ink='bg1',panel='bg2',text='tx1',mute='tx2',B='accent1',v='accent2',I='accent3',wire='accent4',steel='accent5',line='accent6')
THEME=dict(dk1='081530',lt1='EEF3FC',dk2='14305F',lt2='A9BDDC',accent1='3DDC97',accent2='FF6B6B',accent3='FFC53D',accent4='E08E4F',accent5='8399B9',accent6='3D63A6',hlink='FFC53D',folHlink='A9BDDC')
LR='\u200e'
prs=Presentation();prs.slide_width,prs.slide_height=px(1920),px(1080)
# ---- القالب: ألوان وخطوط السمة وتخطيطان ----
mst=prs.slide_master
th=[r.target_part for r in mst.part.rels.values() if r.reltype.endswith('/theme')][0];t=etree.fromstring(th.blob)
t.set('name','Magnetic Night');cs=t.find('.//{%s}clrScheme'%NA);cs.set('name','Magnetic Night')
for k,v in THEME.items():
    e=cs.find('{%s}%s'%(NA,k));e.clear();etree.SubElement(e,'{%s}srgbClr'%NA).set('val',v)
for f in t.findall('.//{%s}majorFont'%NA)+t.findall('.//{%s}minorFont'%NA):
    f.find('{%s}latin'%NA).set('typeface','Arial');f.find('{%s}cs'%NA).set('typeface','Arial')
    for a in f.findall('{%s}font'%NA):
        if a.get('script')=='Arab':a.set('typeface','Arial')
th._blob=etree.tostring(t,xml_declaration=True,encoding='UTF-8',standalone=True)
cm=mst._element.find(qn('p:clrMap'))
for a,b in dict(bg1='dk1',tx1='lt1',bg2='dk2',tx2='lt2').items():cm.set(a,b)
def clr(c,alpha=None):
    if c=='steel2':return f'<a:schemeClr xmlns:a="{NA}" val="accent5"><a:lumMod val="68000"/></a:schemeClr>'
    return f'<a:schemeClr xmlns:a="{NA}" val="{C[c]}">'+(f'<a:alpha val="{int(alpha*1000)}"/>' if alpha is not None else '')+'</a:schemeClr>'
bg=mst._element.cSld.find(qn('p:bg'))
if bg is not None:mst._element.cSld.remove(bg)
mst._element.cSld.insert(0,parse_xml(f'<p:bg xmlns:p="{NP}" xmlns:a="{NA}"><p:bgPr><a:gradFill rotWithShape="1"><a:gsLst><a:gs pos="0"><a:schemeClr val="bg2"><a:lumMod val="90000"/></a:schemeClr></a:gs><a:gs pos="100000"><a:schemeClr val="bg1"/></a:gs></a:gsLst><a:lin ang="2700000" scaled="1"/></a:gradFill><a:effectLst/></p:bgPr></p:bg>'))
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
            place(ph,*((860,235,950,420) if holder is LC else (310,50,1500,110)))
            b=ph._element.txBody.find(qn('a:bodyPr'));b.set('anchor','ctr');[b.set(k,'0') for k in('lIns','rIns')]
            for c in list(b):b.remove(c)
            etree.SubElement(b,qn('a:normAutofit'))
        elif 'BODY' in str(ty):place(ph,110,200,1700,720)
        elif 'SUBTITLE' in str(ty):
            place(ph,860,690,950,230)
        elif 'SLIDE_NUMBER' in str(ty):place(ph,30,985,90,50)
        elif holder is not mst:ph._element.getparent().remove(ph._element)
        else:place(ph,700,1035,500,35)
ts=mst._element.find(qn('p:txStyles')).find(qn('p:titleStyle')).find(qn('a:lvl1pPr'));ts.set('algn','r');ts.set('rtl','1');d=ts.find(qn('a:defRPr'));d.set('sz','3200');d.set('b','1')
for lv in mst._element.find(qn('p:txStyles')).find(qn('p:bodyStyle')):
    if lv.tag.endswith('pPr'):lv.set('algn','r');lv.set('rtl','1')
def setdef(ph,sz,b=None,algn=None):
    ls=ph._element.txBody.find(qn('a:lstStyle'));ls.clear();l=etree.SubElement(ls,qn('a:lvl1pPr'));l.set('marL','0');l.set('indent','0');l.set('algn',algn or 'r');l.set('rtl','1');etree.SubElement(l,qn('a:buNone'));r=etree.SubElement(l,qn('a:defRPr'));r.set('sz',str(sz));
    if b:r.set('b','1')
for ph in LC.placeholders:
    if 'SUB' in str(ph.placeholder_format.type):setdef(ph,2000)
    elif 'TITLE' in str(ph.placeholder_format.type):setdef(ph,4600,1)
WX=lambda k:1810-k*(1810-150)/12
W0=LT
def deco(l):
    from pptx.shapes.shapetree import SlideShapes
    tr=l._element.cSld.spTree
    def sp(i,name,geom,x,y,w,h,c):
        tr.append(parse_xml(f'<p:sp xmlns:p="{NP}" xmlns:a="{NA}"><p:nvSpPr><p:cNvPr id="{i}" name="{name}"/><p:cNvSpPr/><p:nvPr userDrawn="1"/></p:nvSpPr><p:spPr><a:xfrm><a:off x="{px(x)}" y="{px(y)}"/><a:ext cx="{px(w)}" cy="{px(h)}"/></a:xfrm><a:prstGeom prst="{geom}"><a:avLst/></a:prstGeom><a:solidFill><a:schemeClr val="{C[c]}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>'))
    sp(100,'سلك التقدم','rect',150,1008,1660,4,'line')
    for k in range(13):sp(101+k,f'محطة {k+1}','ellipse',WX(k)-8,1002,16,16,'line')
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
    def text(s,x,y,w,h,paras,sz=18,c='text',b=False,al='r',ltr=False,anchor='t',name=None,fill=None,r=18,pad=0,gap=0,spc=1.08):
        """paras: نص أو قائمة فقرات؛ الفقرة نص أو قائمة مقاطع (نص، خصائص)"""
        X,Y=s.P(x,y)
        sh=s.t.add_textbox(px(X),px(Y),px(w*s.k),px(h*s.k)) if not fill else s.shape(M.ROUNDED_RECTANGLE,x,y,w,h,fill,adj=min(.5,r/min(w,h)))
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
                if o.get('m'):rp.append(parse_xml(f'<a:latin xmlns:a="{NA}" typeface="Cambria Math"/>'))
        return sh
    def sym(s,x,y,t,c='text',sz=28,name=None,it=True):return s.text(x-70,y-45,140,90,[[(t,dict(m=1,i=it,c=c))]],sz=sz,al='c',ltr=True,anchor='m',name=name)
m=lambda t,c=None,**k:(t,dict(m=1,i=1,**({'c':c} if c else {}),**k));u=lambda t,**k:(LR+t+LR,dict(m=1,**k))
def new(k,title,lay=None):
    s=prs.slides.add_slide(lay or LT);g=G(s.shapes)
    f=s.shapes.add_picture(str(HERE/'field.png'),px(-300+k*26),px(-250+math.sin(k*1.3)*45),px(2500),px(1544));f.name='!!field';f.rotation=k*1.6;f._element.nvPicPr.cNvPr.set('descr','خطوط مجال مغناطيسي زخرفية في الخلفية');s.shapes._spTree.remove(f._element);s.shapes._spTree.insert(2,f._element)
    s.shapes.title.text=title
    if k:g.rect(WX(k),1007,1810-WX(k),6,'I',name='!!wire')
    g.dot(WX(k),1010,15,'I',name='!!node');g.text(30,985,110,50,[[(f'{k+1} / 13',{})]],sz=13,ltr=True,al='c',anchor='m',name='رقم الشريحة')
    return s,g,Seq()
def beamgrad(sh):
    f=sh._element.spPr.find(qn('a:solidFill'));f.addprevious(parse_xml(f'<a:gradFill xmlns:a="{NA}" rotWithShape="1"><a:gsLst><a:gs pos="0">{clr("I",0)}</a:gs><a:gs pos="100000">{clr("I",75)}</a:gs></a:gsLst><a:lin ang="0" scaled="0"/></a:gradFill>'));f.getparent().remove(f)
def bike(g,ox,oy,k,still=False):
    """دراجة وراكب متجهان يساراً"""
    b=G(g.t,ox,oy,k,-1);R={}
    R['beam']=b.group('شعاع المصباح',lambda q:(beamgrad(q.free([('M',334,-142),('L',900,-250),('L',900,95),('L',560,95),('Z',)],fill='I',alpha=28)),q.dot(336,-140,52,'I',alpha=45),q.dot(336,-140,28,'text',alpha=85)))
    def wh(c):
        def f(q):
            q.dot(c,0,92,None,line='mute',lw=9)
            for i in range(5):
                a=i*math.pi/5;q.line(c-88*math.cos(a),-88*math.sin(a),c+88*math.cos(a),88*math.sin(a),'steel',2.5)
            q.dot(c,0,9,'mute')
        return f
    b.free([('M',84,-172),('L',150,-60),('L',82,28)],line='line',w=28,name='الساق الخلفية')
    if still:R['s1']=b.group('العجلة الخلفية متوقفة',wh(0));R['s2']=b.group('العجلة الأمامية متوقفة',wh(300))
    R['w1']=b.group('العجلة الخلفية',wh(0));R['w2']=b.group('العجلة الأمامية',wh(300))
    def fr(q):
        for d in[[(0,0),(115,10),(85,-150),(245,-150),(115,10)],[(0,0),(92,-112)],[(300,0),(245,-150),(238,-182)]]:q.free([('M',*d[0])]+[('L',*p) for p in d[1:]],line='B',w=11)
        q.line(238,-182,268,-198,'mute',10);q.line(58,-164,112,-164,'mute',16);q.rect(316,-156,24,32,'mute',6);q.line(262,-150,318,-142,'mute',7)
        q.line(77,10,153,10,'mute',8);q.dot(115,10,16,'mute')
    b.group('هيكل الدراجة',fr)
    def ri(q):
        q.free([('M',84,-172),('L',188,-96),('L',148,12)],line='line',w=32);q.line(84,-186,160,-300,'text',58);q.free([('M',160,-296),('L',206,-226),('L',264,-200)],line='mute',w=24)
        q.dot(190,-364,31,'wire');q.free([('M',152,-364),('C',152,-412,226,-416,230,-370),('L',226,-362),('L',186,-362),('L',172,-336),('C',160,-342,152,-352,152,-364),('Z',)],fill='v')
    b.group('الراكب',ri)
    R['dyn']=b.group('مولد الدراجة',lambda q:(q.rect(222,-112,22,46,'I',6,rot=-38),q.free([('M',230,-112),('C',232,-150,280,-120,316,-138)],line='I',w=4)))
    return R
DX,DY=150,-95
def magnets(g,lines=((1,45),(.5,75),(0,None)),n=4):
    def blk(x,l):
        def f(q):
            q.free([('M',x,140),('L',x+DX,140+DY),('L',x+190+DX,140+DY),('L',x+190,140),('Z',)],fill='mute');q.free([('M',x+190,140),('L',x+190+DX,140+DY),('L',x+190+DX,480+DY),('L',x+190,480),('Z',)],fill='steel2');q.rect(x,140,190,340,'steel');q.text(x,140,190,340,[[(l,dict(m=1,c='ink'))]],sz=50*g.k,al='c',ltr=True,anchor='m')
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
    g.group('المجال خارج من الصفحة',dots);g.free([('M',30,150),('L',900,150),('L',900,530),('L',30,530)],line='line',w=12,name='السكتان');g.sym(128,18,'B','B',26)
    if labels:g.line(44,150,44,530,'text',3,head=1,tail=1);g.rect(18,305,52,66,'panel');g.sym(44,338,'L',sz=24)
def ammeter(g):g.dot(900,340,52,'text',name='أميتر');g.sym(900,340,'A','ink',26,it=False)
S=[]
# 1 ------------------------------------------------ الغلاف
s,g,q=new(0,'التيار الكهربائي الناتج عن تغيّر المجالات المغناطيسية',LC)
sub=[p for p in s.placeholders if p.placeholder_format.idx==1][0];tf=sub.text_frame;tf.text='الفيزياء 3-2، الصف الثالث الثانوي';tf.paragraphs[0].runs[0].font.size=Pt(19);tf.paragraphs[0].runs[0].font.color.theme_color=TC.TEXT_2
p=tf.add_paragraph();r=p.add_run();r.text='شذى حمدان';r.font.size=Pt(28);r.font.bold=True;r.font.color.theme_color=TC.ACCENT_3;p.space_before=Pt(18)
p=tf.add_paragraph();r=p.add_run();r.text='مدارس باب المعرفة';r.font.size=Pt(19)
def trace(nx,ny,sx,sy,n,lim):
    o=[]
    for i in range(n):
        a=(i+.5)/n*2*math.pi;x,y=nx+14*math.cos(a),ny+14*math.sin(a);pt=[(x,y)]
        def f(x,y):
            r1=math.hypot(x-nx,y-ny)**3;r2=math.hypot(x-sx,y-sy)**3;u_,v_=(x-nx)/r1-(x-sx)/r2,(y-ny)/r1-(y-sy)/r2;h=math.hypot(u_,v_) or 1;return u_/h,v_/h
        for k in range(900):
            U,W=f(x,y);U,W=f(x+U*4,y+W*4);x+=U*8;y+=W*8
            if k%3==2:pt.append((x,y))
            if math.hypot(x-sx,y-sy)<14 or math.hypot(x-nx,y-ny)>lim:break
        o.append(pt)
    return o
c=(430,530);A=.42;n_=(c[0]+150*math.sin(A),c[1]-150*math.cos(A));s_=(c[0]-150*math.sin(A),c[1]+150*math.cos(A))
ln=[]
for i,pt in enumerate(trace(*n_,*s_,22,1500)):
    k=next((j for j,(x,y) in enumerate(pt) if not(-5<x<1925 and -5<y<985)),len(pt))
    keep=pt[:k]
    if len(keep)<4:continue
    mx=max(x for x,_ in keep)
    if mx>800:continue
    l=g.free([('M',*keep[0])]+[('L',*p) for p in keep[1:]],line='B',w=3.5,name=f'خط مجال {i+1}',alpha=75);ln.append(l);q.fade(l,i*70,700)
    for z in range(2 if len(keep)>42 else 1):
        d=g.dot(*keep[0],8,'B',name=f'دليل الاتجاه {i+1}');T=int(len(keep)*24/105*1000);q.path(d,[(x-keep[0][0],y-keep[0][1]) for x,y in keep],T,delay=int(z*T/2)+300)
g.group('المغناطيس',lambda w:(w.shape(M.RECTANGLE,c[0]-58+math.sin(A)*97.5,c[1]-97.5-math.cos(A)*97.5,116,195,'text',rot=math.degrees(A)),w.shape(M.RECTANGLE,c[0]-58-math.sin(A)*97.5,c[1]-97.5+math.cos(A)*97.5,116,195,'steel',rot=math.degrees(A)),w.sym(c[0]+math.sin(A)*105,c[1]-math.cos(A)*105,'N','ink',44,it=False),w.sym(c[0]-math.sin(A)*105,c[1]+math.cos(A)*105,'S','ink',44,it=False)))
S.append((s,q))
# 2 ------------------------------------------------ اللغز
s,g,q=new(1,'مصباح يضيء بلا بطارية')
def city(w):
    for i in range(14):h=70+((i*5)%7)*26;w.rect(20+i*136,862-h,108,h,'panel')
    w.free([('M',380,862),('L',440,470),('L',500,862),('Z',)],fill='panel');w.free([('M',1000,862),('C',985,660,992,530,1004,432),('C',1010,552,1078,552,1084,432),('C',1096,530,1103,660,1088,862),('Z',)],fill='panel')
g.group('أفق المدينة',city);g.rect(0,860,1920,118,'ink',name='الطريق')
road=g.group('خطوط الطريق المتحركة',lambda w:[w.line(i*160,930,i*160+80,930,'line',7) for i in range(-1,13)])
R=bike(g,1230,742,1.22,True);T=900
q.path(road,[(0,0),(160,0)],400);q.spin(R['w1'],T,-360);q.spin(R['w2'],T,-360)
st1=g.text(1010,178,800,70,'توقفت العجلة، فانطفأ المصباح.',19,name='ملاحظة التوقف');st2=g.text(1010,262,800,90,'من أين جاءت الكهرباء؟',28,'I',True,name='سؤال اللغز')
# إيقاف الحركة: دوران وإزاحة صفريان يحلان محل الحركة المتكررة
cover=g.group('خطوط الطريق الثابتة',lambda w:[w.line(i*160,930,i*160+80,930,'line',7) for i in range(0,12)])
q.click().out(R['beam'],0,700).gone(road).appear(cover).fade(st1,700).gone(R['w1']).gone(R['w2']).appear(R['s1']).appear(R['s2']);q.click().zoom(st2);S.append((s,q))
# 3 ------------------------------------------------ الأهداف
s,g,q=new(2,'بنهاية الحصة ستتمكنين من')
Y=290;seg=[((1920,300),(1700,300),(1740,120),(1560,120)),((1560,120),(1380,120),(1290,480),(1110,480)),((1110,480),(930,480),(870,120),(690,120)),((690,120),(510,120),(420,480),(250,480)),((250,480),(80,480),(60,300),(0,300))]
g.free([('M',1920,300+Y)]+[('C',*[z for p in a[1:] for z in(p[0],p[1]+Y)]) for a in seg],line='line',w=8,name='مسار الأهداف')
obj=['توضيح كيف يولّد تغيّر المجال المغناطيسي تياراً كهربائياً حثياً','تحديد اتجاه التيار الحثي بالقاعدة الرابعة لليد اليمنى','تعريف القوة الدافعة الكهربائية الحثية','حل مسائل على حركة سلك في مجال مغناطيسي']
for i,t_ in enumerate(obj):
    a=seg[i];w=g.free([('M',a[0][0],a[0][1]+Y),('C',*[z for p in a[1:] for z in(p[0],p[1]+Y)])],line='I',w=8,name=f'مقطع {i+1}');x,y=a[3];d=g.dot(x,y+Y,28,'I',name=f'محطة الهدف {i+1}')
    tb=g.text(x-205,(y+Y+46) if i%2 else (y+Y-44-165),410,165,t_,18,al='c',anchor='t' if i%2 else 'b',name=f'الهدف {i+1}');q.click().wipe(w,'right',0,800).zoom(d,600).fade(tb,800)
S.append((s,q))
# 4 ------------------------------------------------ فاراداي
s,g,q=new(3,'فاراداي يعكس السؤال')
g.text(1030,195,780,130,[['في 1820 اكتشف أورستد أن ',('التيار الكهربائي',dict(c='I',b=True)),' يولّد ',('مجالاً مغناطيسياً',dict(c='B',b=True)),'.']],18)
a=G(s.shapes,1030,350);ce=(390,245);rg=[(150,38),(250,64),(345,90)];kk=.5523
def arc(A_,B_,low):
    sg=1 if low else -1;return[('M',ce[0]-A_,ce[1]),('C',ce[0]-A_,ce[1]+sg*B_*kk,ce[0]-A_*kk,ce[1]+sg*B_,ce[0],ce[1]+sg*B_),('C',ce[0]+A_*kk,ce[1]+sg*B_,ce[0]+A_,ce[1]+sg*B_*kk,ce[0]+A_,ce[1])]
a.group('المجال خلف السلك',lambda w:[w.free(arc(x,y,0),line='B',w=4,alpha=50) for x,y in rg]);a.rect(377,-10,26,490,'wire',13,name='سلك');ch=a.group('تيار يسري إلى أعلى',lambda w:[w.dot(390,40+i*60,9,'I') for i in range(8)]);q.path(ch,[(0,0),(0,-60)],900)
a.group('المجال أمام السلك',lambda w:[w.free(arc(x,y,1),line='B',w=5) for x,y in rg])
for j,(x,y) in enumerate(rg):
    for z in range(2):
        d=a.dot(ce[0]-x,ce[1],9,'B',name='اتجاه المجال');pts=[(x-x*math.cos(t*math.pi/20),y*math.sin(t*math.pi/20)) for t in range(41)];q.path(d,pts,7000,delay=-0+z*3500)
a.sym(455,30,'I','I',30);a.sym(715,130,'B','B',30)
t2=g.text(110,195,780,130,[['وسأل فاراداي: هل يولّد ',('المجال المغناطيسي',dict(c='B',b=True)),' ',('تياراً كهربائياً',dict(c='I',b=True)),'؟']],18,name='سؤال فاراداي')
b=G(s.shapes,110,350)
def coil(w):
    for i in range(6):w.shape(M.OVAL,376+i*42,123,68,224,None,line='wire',lw=13)
    w.free([('M',376,235),('C',376,420,400,440,470,440)],line='wire',w=13);w.free([('M',654,235),('C',654,420,640,440,590,440)],line='wire',w=13);w.dot(530,440,48,'text');w.text(482,392,96,96,[[('؟',dict(c='ink',b=True))]],sz=30,al='c',anchor='m')
    w.rect(20,185,130,100,'steel');w.rect(150,185,130,100,'text');w.sym(85,235,'S','ink',32,it=False);w.sym(215,235,'N','ink',32,it=False)
cg=b.group('مغناطيس وملف',coil);t3=g.text(110,856,1700,60,'سجّل هدفه في دفتره عام 1822، ثم جرّب نحو عشر سنوات دون نجاح.',18,al='c',name='سنوات المحاولة');t4=g.text(110,912,1700,70,'ما الذي كان ينقص تجاربه؟',25,'I',True,al='c',name='السؤال')
q.click().fade(t2).fade(cg,300);q.click().fade(t3);q.click().zoom(t4);S.append((s,q))
# 5 ------------------------------------------------ المختبر
s,g,q=new(4,'حرّكي السلك وراقبي المؤشر')
a=G(s.shapes,85,190,.96);magnets(a);FX,FY,BT=370,420,640
def rodset(nm,arrow=None):
    L1=a.line(FX+DX,FY+DY,FX+DX,BT,'line',9,name=f'{nm}: سلك التوصيل الخلفي')
    def rf(w):
        w.line(FX,FY,FX+DX,FY+DY,'wire',26)
        if arrow=='h':w.line(FX-70,FY+95,FX+100,FY+95,'v',9,head=1,tail=1,cap='flat');w.sym(FX+75,FY+135,'v','v',26)
        if arrow=='v':w.line(FX-45,FY-110,FX-45,FY+50,'v',9,head=1,tail=1,cap='flat');w.sym(FX-82,FY-60,'v','v',26);w.line(FX+62,FY+12,FX+62+84,FY+12-53,'I',8,head=1,tail=1,cap='flat');w.sym(FX+150,FY+10,'I','I',26)
    r_=a.group(f'{nm}: السلك',rf);L2=a.line(FX,FY,FX,BT,'line',9,name=f'{nm}: سلك التوصيل الأمامي');return L1,r_,L2
A1=rodset('1 ساكن');A2=rodset('2 موازٍ','h');A3=rodset('3 يقطع','v');A4=rodset('4 أسرع','v')
a.rect(330,610,400,175,'text',20,name='الجلفانومتر');a.free([('M',418,735),('C',445,612,615,612,642,735)],line='ink',w=4,name='تدريج')
for dg in(-50,-25,0,25,50):
    z=math.radians(dg);a.line(530+118*math.sin(z),775-118*math.cos(z),530+104*math.sin(z),775-104*math.cos(z),'ink',5,cap='flat',name='علامة تدريج')
def need(nm):return a.group(nm,lambda w:(w.line(530,775,530,668,'v',7),w.line(530,775,530,882,'v',7,alpha=0)))
n0=need('المؤشر: لا انحراف');n3=need('المؤشر: انحراف');n4=need('المؤشر: انحراف أكبر');a.dot(530,775,12,'ink',name='محور المؤشر')
rows=[('السلك ساكن','لا يتولد تيار'),('يتحرك موازياً لخطوط المجال','لا يتولد تيار'),('يقطع خطوط المجال','يتولد تيار، وينعكس بانعكاس الحركة'),('يقطعها بسرعة أكبر','يتولد تيار أكبر')];hd=[];an=[]
for i,(x,y) in enumerate(rows):
    hd.append(g.text(1240,200+i*168,570,60,x,18,b=True,name=f'الحالة {i+1}'));an.append(g.text(1240,262+i*168,570,70,y,16,'I',name=f'الملاحظة {i+1}'))
    if i<3:g.line(1240,348+i*168,1810,348+i*168,'line',2,name='فاصل')
UP=-170*.96;RT=170*.96
def enter(A_,off):
    for z in off:q.gone(z)
    for z in A_:q.appear(z)
q.click().fade(an[0],900)
q.click();enter(A2,A1)
for z in A2:q.path(z,[(0,0),(RT,0)],1500,True,True,True)
q.fade(an[1],3000)
def vertical(A_,half,nd,deg):
    for z,yt in((A_[0],FY+DY),(A_[2],FY)):
        ln_=(BT-yt)*.96;q.stretch(z,UP/2,(ln_-UP)/ln_,half)
    q.path(A_[1],[(0,0),(0,UP)],half,True,True,True);q.swing(nd,deg,half*2)
q.click();enter(A3,A2);q.gone(n0).appear(n3);vertical(A3,1700,n3,24);q.fade(an[2],3400)
q.click();enter(A4,A3);q.gone(n3).appear(n4);vertical(A4,760,n4,46);q.fade(an[3],2000)
g.text(1240,880,570,70,[['نموذج مبسّط: المجال منتظم بين القطبين.']],11,'mute');S.append((s,q))
# 6 ------------------------------------------------ المفهوم
s,g,q=new(5,'الحركة النسبية هي السر');a=G(s.shapes,110,235);rails(a)
ds=[]
for i in range(5):
    L=[(640,530),(900,530),(900,150),(640,150)];
    def at(d_):
        for (x1,y1),(x2,y2) in zip(L,L[1:]):
            l=math.hypot(x2-x1,y2-y1)
            if d_<=l:return x1+(x2-x1)*d_/l,y1+(y2-y1)*d_/l
            d_-=l
        return L[-1]
    p0=i*120;tot=900;run_=400;pts=[at(p0+j*run_/16) for j in range(17)];d=a.dot(*pts[0],9,'I',name='شحنات');q.path(d,[(x-pts[0][0],y-pts[0][1]) for x,y in pts],3000,True,True,True)
ammeter(a);rod=a.rect(197,122,26,436,'wire',13,name='السلك');q.path(rod,[(0,0),(370,0)],3000,True,True,True)
def ars(x1,sg):
    def f(w):w.arrow(x1+(18 if sg>0 else -18),265,x1+sg*135,265,'v',11);w.sym(x1+sg*172,265,'v','v',28);w.arrow(x1-46,340-sg*62,x1-46,340+sg*62,'I',11);w.sym(x1-92,340,'I','I',28)
    return f
ar=a.group('يتحرك يميناً: التيار إلى أسفل',ars(210,1));al=a.group('يتحرك يساراً: التيار إلى أعلى',ars(210,-1));q.half(ar,[(0,0),(370,0)],6000,True);q.half(al,[(0,0),(370,0)],6000,False)
t1=g.text(1120,215,690,170,'عندما يقطع السلك خطوط المجال، يؤثر المجال بقوة في الشحنات داخله فتتحرك.',18,name='التفسير')
t2=g.text(1120,405,690,275,[[('الحث الكهرومغناطيسي',dict(c='I',b=True))],'توليد تيار كهربائي حثي في دائرة مغلقة بحركة نسبية بين سلك ومجال مغناطيسي.'],18,fill='panel',pad=32,anchor='m',name='التعريف')
t3=g.text(1120,720,690,170,'يتحرك السلك أو يتحرك المغناطيس: النتيجة واحدة ما دامت خطوط المجال تُقطع.',18,name='الحركة النسبية')
q.click().fade(t1);q.click().fade(t2);q.click().fade(t3);S.append((s,q))
# 7 ------------------------------------------------ اليد اليمنى
s,g,q=new(6,'القاعدة الرابعة لليد اليمنى')
def hand(ox,oy,k,fx,back):
    h=G(s.shapes,ox,oy,k,fx)
    def f(w):
        fs=[(-92,-28,-108,-205),(-32,-50,-38,-262),(30,-50,34,-246),(88,-30,104,-190)];palm=[('M',-92,-30),('C',-112,60,-108,120,-76,180),('L',-76,290),('L',62,290),('L',66,190),('C',110,150,112,20,94,-30),('Z',)];th=[('M',70,120),('C',130,95,160,55,265,52)]
        for c_,e in(('ink',12),('wire',0)):
            for i,x in enumerate(fs):w.line(*x,c_,(50 if i==0 else 58)+e)
            w.free(th,line=c_,w=62+e);w.free(palm,fill=c_,line=c_,w=24+e)
        if back:
            for x in fs:w.rect(x[2]-15,x[3]-20,30,36,'text',13,alpha=75)
            w.rect(252,38,38,28,'text',12,alpha=75)
        else:
            for d in([('M',84,170),('C',40,130,40,60,96,20)],[('M',-98,30),('C',-50,50,10,40,60,0)],[('M',-100,75),('C',-50,90,-10,80,26,52)]):w.free(d,line='ink',w=5,alpha=60)
    gp=h.group('ظهر اليد اليمنى' if back else 'باطن اليد اليمنى',f);return h,gp
def isym(h,x,y,out):
    def f(w):
        w.dot(x,y,42,'ink',line='I',lw=9)
        if out:w.dot(x,y,13,'I')
        else:w.line(x-20,y-20,x+20,y+20,'I',9);w.line(x+20,y-20,x-20,y+20,'I',9)
        
    return h.group('التيار خارج من الصفحة' if out else 'التيار داخل إلى الصفحة',f)
k=.84;h1,g1=hand(690,540,k,1,False);va=h1.arrow(250,52,420,52,'v',15,name='v');vt=g.sym(690+460*k,540+52*k,'v','v',34);ba=h1.arrow(0,-235,0,-400,'B',15,name='B');bt=g.sym(690+55,540-385*k,'B','B',34);ia=isym(h1,0,60,True);it=g.text(645,540+165*k-38,90,76,[[m('I','ink',b=True)]],sz=32,al='c',ltr=True,anchor='m',name='I')
q.click().wipe(va,'left').fade(vt,300);q.click().wipe(ba,'down').fade(bt,300);q.click().zoom(ia).fade(it,250)
TX=[('الإبهام','v','اتجاه حركة السلك ','v'),('الأصابع','B','اتجاه المجال المغناطيسي ','B'),('العمودي على باطن الكف نحو الخارج','I','اتجاه التيار الاصطلاحي ','I')];tt=[]
for i,(x,c_,y,z) in enumerate(TX):tt.append(g.text(1190,205+i*150,620,130,[[(x,dict(c=c_,b=True))],[y,m(z,c_)]],18,name=x))
for i,z in enumerate(tt):q.steps[i+1].append(None)
for i,z in enumerate(tt):
    q.steps[i+1].pop();sv=q.steps;q.steps=sv[:i+2];q.fade(z);sv[i+1]=q.steps[-1];q.steps=sv
qq=g.text(1190,680,620,95,'ماذا لو انعكست حركة السلك؟',18,fill='panel',pad=30,anchor='m',name='سؤال الانعكاس');an_=g.text(1190,800,620,120,[[('ينعكس اتجاه التيار: إلى داخل الصفحة.',dict(c='I',b=True))]],18,name='الإجابة')
h2,g2=hand(330,600,.6,-1,True);v2=h2.arrow(250,52,400,52,'v',16,name='v معكوسة');vt2=g.sym(330-445*.6,600+52*.6,'v','v',28);b2=h2.arrow(0,-235,0,-400,'B',16,name='B');bt2=g.sym(330+44,600-385*.6,'B','B',28);i2=isym(h2,0,60,False)
q.click().fade(qq);q.click().zoom(g2).fade(b2,300).fade(bt2,300).wipe(v2,'right',400).fade(vt2,600).zoom(i2,900).fade(an_,1200);S.append((s,q))
# 8 ------------------------------------------------ القانون
s,g,q=new(7,'ما الذي يزيد القوة الدافعة الكهربائية الحثية؟');a=G(s.shapes,70,190,.78)
magnets(a,((1,35),(0,None)),6);a.line(470,340,470+DX,340+DY,'wire',26,name='السلك');a.arrow(470,340,470,180,'v',11,name='v');a.sym(515,190,'v','v',26);a.arrow(535,345,535+80,345-51,'I',9,name='I');a.sym(640,330,'I','I',26);a.sym(770,108,'B','B',26)
eq=[('EMF =',300,'text',False),('B',78,'B',True),('L',66,'text',True),('v',80,'v',True),('sin θ',250,'text',None)];x=110;tk=[]
for t_,w,c_,i_ in eq:
    tk.append(g.text(x,620,w,130,[[('sin ',dict(m=1)),('θ',dict(m=1,i=1))]] if i_ is None else [[(t_,dict(m=1,i=i_,c=c_))]],sz=50,ltr=True,anchor='m',name=t_));x+=w
fac=[('شدة المجال','B','B','ضعف المجال','ضعف EMF',1,2),('طول السلك','L','text','ضعف الطول','ضعف EMF',1,2),('سرعة السلك','v','v','ضعف السرعة','ضعف EMF',1,2),('الزاوية','θ','mute','من '+LR+'90°'+LR+' إلى '+LR+'30°'+LR,'نصف EMF',2,1)]
for i,(t_,sy,c_,ch_,res,b1,b2_) in enumerate(fac):
    cx=1680-i*195;base=520
    lab=g.text(cx-92,base+12,184,120,[[t_+' ',m(sy,c_)],[(ch_,dict(sz=12.5,c='mute'))]],13.5,al='c',name=f'العامل {sy}');h=125
    u1=g.rect(cx-62,base-h*b1,52,h*b1,'line',name=f'EMF قبل تغيير {sy}');u2=g.rect(cx+10,base-h*b2_,52,h*b2_,'I',name=f'EMF بعد تغيير {sy}');rl=g.text(cx-92,base-2*h-58,184,48,res,14,'I',True,al='c',name=f'النتيجة {sy}')
    q.click().zoom(tk[i+1]).fade(lab).wipe(u1,'down',200).wipe(u2,'down',900,800).fade(rl,1600)
d1=g.text(110,785,830,150,[['في الحركة العمودية: ',u('sin 90° = 1'),'، فتصبح ',u('EMF = BLv')],['وعند ',u('0°'),' لا تُقطع الخطوط، فتصبح EMF صفراً.']],17,name='حالة خاصة',gap=6)
d2=g.text(1000,700,810,215,[[('القوة الدافعة الكهربائية الحثية',dict(b=True,c='I'))],['فرق الجهد المتولد بين طرفي السلك، وتقاس بوحدة الفولت ',u('V'),'.']],18,fill='panel',pad=30,anchor='m',name='تعريف EMF')
q.click().fade(d2).fade(d1,300);S.append((s,q))
# 9 ------------------------------------------------ المثال
s,g,q=new(8,'كم فولتاً يولّد هذا السلك؟');a=G(s.shapes,110,240,.9);rails(a,True);ammeter(a)
mv=a.group('السلك المتحرك',lambda w:(w.rect(197,122,26,436,'wire',13),w.arrow(228,265,345,265,'v',11),w.sym(382,265,'v','v',26)));q.path(mv,[(0,0),(380,0)],4200)
g.text(1050,185,760,215,[['يتحرك سلك مستقيم طوله ',u('0.20 m'),' بسرعة ثابتة ',u('7.0 m/s'),' عمودياً على مجال مغناطيسي شدته ',(LR+'8.0 × 10',dict(m=1)),('−2',dict(m=1,sup=1)),(' T'+LR,dict(m=1)),'، وهو جزء من دائرة مقاومتها ',u('0.50 Ω'),'.']],17,name='نص المسألة')
X=1050;l1=g.text(X,425,520,65,[[('EMF = ',dict(m=1)),m('B','B'),m('L'),m('v','v')]],24,ltr=True,name='القانون');l1b=g.text(1570,433,240,60,'الحركة عمودية',14,'mute')
l2=g.text(X,495,760,65,[[('= (',dict(m=1)),('8.0 × 10',dict(m=1,c='B')),('−2',dict(m=1,c='B',sup=1)),(')(0.20)(',dict(m=1)),('7.0',dict(m=1,c='v')),(')',dict(m=1))]],21,ltr=True,name='التعويض')
l3=g.text(X,575,160,65,[[('EMF =',dict(m=1))]],24,ltr=True,anchor='m',name='الناتج');l3b=g.text(X+160,575,180,65,[[('0.11 V',dict(m=1,c='ink'))]],24,ltr=True,al='c',fill='I',r=12,anchor='m',name='EMF = 0.11 V')
def frac(x,y,a_,b_,it):return g.group(f'كسر {a_}/{b_}',lambda w:(w.text(x,y,120,58,[[(a_,dict(m=1))]],22,ltr=True,al='c',anchor='b'),w.line(x+12,y+62,x+108,y+62,'text',3),w.text(x,y+64,120,58,[[(b_,dict(m=1,i=it))]],22,ltr=True,al='c')))
y=668;f0=g.text(X,y+25,80,75,[[m('I','I'),(' =',dict(m=1))]],24,ltr=True,anchor='m',name='I =');f1=frac(X+78,y,'EMF','R',True);f2=g.text(X+200,y+25,45,75,[[('=',dict(m=1))]],24,ltr=True,anchor='m');f3=frac(X+240,y,'0.11','0.50',False);f4=g.text(X+362,y+25,45,75,[[('=',dict(m=1))]],24,ltr=True,anchor='m');f5=g.text(X+412,y+30,190,65,[[('0.22 A',dict(m=1,c='ink'))]],24,ltr=True,al='c',fill='I',r=12,anchor='m',name='I = 0.22 A')
l5=g.text(1050,830,760,110,[['الاتجاه: إلى أسفل في السلك، ',('عكس عقارب الساعة',dict(c='I',b=True)),' في الدائرة.']],17,name='الاتجاه')
cur=a.group('اتجاه التيار في الدائرة',lambda w:(w.arrow(640,572,790,572,'I',11),w.arrow(962,440,962,250,'I',11),w.arrow(790,108,640,108,'I',11),w.sym(1005,340,'I','I',26)))
q.click().wipe(l1,'left').fade(l1b,500);q.click().wipe(l2,'left');q.click().fade(l3).zoom(l3b,300);q.click().fade(f0).fade(f1,200).fade(f2,500).fade(f3,600).fade(f4,900).zoom(f5,1100);q.click().wipe(cur,'down',0,900).fade(l5,300);S.append((s,q))
# 10 ----------------------------------------------- الميكروفون
s,g,q=new(9,'كيف يصبح الصوت تياراً؟');a=G(s.shapes,110,190)
wv=a.group('موجات صوتية',lambda w:[w.free([('M',1690-z*125,170),('C',1658-z*125,255,1658-z*125,365,1690-z*125,450)],line='text',w=6,alpha=45+z*13) for z in range(5)]);q.path(wv,[(0,0),(-125,0)],700)
a.group('المغناطيس',lambda w:(w.free([('M',420,60),('L',880,60),('L',880,150),('L',500,150),('L',500,470),('L',880,470),('L',880,560),('L',420,560),('Z',)],fill='steel'),w.rect(500,262,360,96,'mute'),w.sym(650,105,'S','ink',27,it=False),w.sym(650,515,'S','ink',27,it=False),w.sym(560,310,'N','ink',27,it=False)))
a.group('خطوط المجال',lambda w:[(w.arrow(x,258,x,158,'B',5),w.arrow(x,362,x,462,'B',5)) for x in(700,760,820)])
def cone(w):
    w.line(850,215,850,405,'text',10)
    for yy in(214,406):
        w.rect(690,yy-10,165,20,'text',6)
        for i in range(5):w.dot(708+i*32,yy,14,'wire',line='ink',lw=3)
    w.line(850,215,1010,110,'text',9);w.line(850,405,1010,510,'text',9);w.free([('M',1010,110),('C',1033,240,1033,380,1010,510)],line='text',w=13)
cn=a.group('الغشاء والملف',cone);q.path(cn,[(0,0),(-34,0)],600,True,True,True)
a.rect(0,150,340,320,'ink',20,name='شاشة الإشارة');a.line(0,310,340,310,'line',3);pts=[(j*340/60,310-85*math.cos(j/60*4*math.pi)) for j in range(61)];sg=a.free([('M',*pts[0])]+[('L',*p) for p in pts[1:]],line='I',w=7,name='الإشارة الكهربائية')
lb=[a.text(x-190,590,380,50,t_,16,al='c',name=t_) for x,t_ in((1400,'1. موجات صوتية'),(1040,'2. غشاء يهتز'),(650,'3. ملف يقطع خطوط المجال'),(170,'4. إشارة كهربائية'))]
fn=g.text(110,875,1700,70,[['الجهد الناتج صغير، من رتبة ',(LR+'10',dict(m=1)),('−3',dict(m=1,sup=1)),(' V'+LR,dict(m=1)),'، لذلك يُضخَّم بأدوات إلكترونية.']],17,name='ملاحظة الجهد')
q.click().fade(lb[0]);q.click().fade(lb[1]);q.click().fade(lb[2]);q.click().wipe(sg,'right',0,1500).fade(lb[3]).fade(fn,900);S.append((s,q))
# 11 ----------------------------------------------- المولد
s,g,q=new(10,'ماذا لو ثبت الملف ودار المغناطيس؟');a=G(s.shapes,130,225,.88);T=5000
def mg(w):
    for i,yy in enumerate((270,325,380,435,490)):w.arrow(232,yy,668,yy,'B',5)
    w.rect(20,230,200,300,'steel');w.rect(680,230,200,300,'steel');w.sym(120,380,'N','ink',44,it=False);w.sym(780,380,'S','ink',44,it=False)
m1=a.group('المغناطيس ثابت',mg);m2=a.group('المغناطيس يدور',mg)
cl=lambda w:(w.line(270,380,630,380,'wire',16),w.dot(270,380,34,'ink',line='wire',lw=9),w.dot(630,380,34,'ink',line='wire',lw=9))
c1=a.group('الملف يدور',cl);c2=a.group('الملف ثابت',cl);a.dot(450,380,9,'text',name='محور الدوران')
q.spin(c1,T,-360)
g.text(1020,190,790,180,'في المولد الكهربائي يدور ملف داخل مجال مغناطيسي، فتتحول الطاقة الميكانيكية إلى طاقة كهربائية.',18)
b=G(s.shapes,1020,395);b.line(0,165,790,165,'line',3,head=1);pts=[(j*760/96,165-120*math.cos(j/96*4*math.pi)) for j in range(97)];b.free([('M',*pts[0])]+[('L',*p) for p in pts[1:]],line='I',w=7,name='منحنى التيار');b.sym(-38,95,'I','I',26);b.text(620,185,170,50,'الزمن',14,'mute')
d=b.dot(*pts[0],15,'text',name='القيمة اللحظية');q.path(d,[(x-pts[0][0],y-pts[0][1]) for x,y in pts],2*T)
bb=g.text(1020,735,790,70,'الآن: الملف ثابت والمغناطيس يدور',18,name='الحالة الثانية');r_=g.text(1020,815,790,130,[[('يتولد التيار نفسه؛ المهم هو الحركة النسبية.',dict(c='I',b=True))]],21,name='النتيجة')
q.click().gone(c1).appear(c2).gone(m1).appear(m2).spin(m2,T,360).fade(bb);q.click().zoom(r_);S.append((s,q))
# 12 ----------------------------------------------- التقويم
s,g,q=new(11,'اختبري فهمك')
Q=[(['سلك يتحرك بموازاة خطوط المجال المغناطيسي. ما مقدار القوة الدافعة الكهربائية الحثية؟'],['أكبر ما يمكن','صفر','تعتمد على السرعة فقط'],1,['الزاوية بين ',m('v','v'),' و',m('B','B'),' صفر، و',u('sin 0° = 0'),'.']),
([['سلك طوله ',u('0.5 m'),' يتحرك بسرعة ',u('20 cm/s'),' عمودياً على مجال شدته ',u('0.4 T'),'. ما مقدار EMF؟']],['4 V','0.04 V','0.1 V'],1,['بعد تحويل السرعة: ',u('0.4 × 0.5 × 0.20 = 0.04 V')]),
(['المجال نحو اليمين والسلك يتحرك إلى أعلى. ما اتجاه التيار الحثي؟'],['خارج من الصفحة','لا يتولد تيار','داخل إلى الصفحة'],2,['الإبهام إلى أعلى والأصابع يميناً، فيتجه باطن الكف إلى داخل الصفحة.'])]
for i,(t_,op,ok,why) in enumerate(Q):
    x=1810-550-i*575;parts=[g.text(x,185,550,175,t_,16,b=False,name=f'السؤال {i+1}')]
    def pic(w,i=i,x=x):
        for j in range(4):
            if i==1:
                for z in range(7):
                    if z==5 and j in(1,2):continue
                    w.dot(x+55+z*73,385+j*38,9,None,line='B',lw=3);w.dot(x+55+z*73,385+j*38,3,'B')
            else:w.arrow(x+20,385+j*38,x+530,385+j*38,'B',4)
        if i==1:w.rect(x+264,372,22,142,'wire',11);w.arrow(x+292,442,x+390,442,'v',10);w.sym(x+425,442,'v','v',22)
        elif i==0:w.dot(x+240,442,26,'wire');w.arrow(x+272,442,x+370,442,'v',10);w.sym(x+405,442,'v','v',22)
        else:w.dot(x+275,470,26,'wire');w.arrow(x+275,438,x+275,368,'v',10);w.sym(x+318,385,'v','v',22)
    parts.append(g.group(f'رسم السؤال {i+1}',pic))
    for j,o in enumerate(op):parts.append(g.text(x,545+j*88,550,74,[[u(o) if i==1 else (o,{})]],17,fill='panel',pad=24,anchor='m',al='r',name=f'خيار {j+1}'))
    gr=g.shape(M.ROUNDED_RECTANGLE,x-3,545+ok*88-3,556,80,None,line='B',lw=7,name=f'الإجابة الصحيحة {i+1}',adj=.24);ck=g.text(x+14,545+ok*88,70,74,[[('✓',dict(c='B',b=True))]],22,ltr=True,al='c',anchor='m',name='علامة الصحة');wy=g.text(x,815,550,135,[why],15,'I',name=f'التعليل {i+1}')
    if i:
        q.click()
        for z in parts:q.fade(z)
    q.click().zoom(gr).fade(ck,200).fade(wy,400)
S.append((s,q))
# 13 ----------------------------------------------- الخاتمة
s,g,q=new(12,'من أين جاءت كهرباء المصباح؟');g.line(0,758,900,758,'line',6,name='الأرض');R=bike(g,660,645,1.1);q.spin(R['w1'],900,-360);q.spin(R['w2'],900,-360)
hl=g.dot(660-233*1.1,645-89*1.1,70,None,line='I',lw=6,name='إبراز المولد')
ch=[['تدير العجلة مغناطيساً بجوار ملف داخل مولد الدراجة'],['حركة نسبية: خطوط المجال تُقطع'],['تتولد قوة دافعة كهربائية حثية:'],[('يسري ',{}),('تيار حثي',dict(c='I',b=True)),(' في الدائرة المغلقة، فيضيء المصباح',{})]];ys=[195,315,400,560]
g_=[]
for i,t_ in enumerate(ch):
    d=g.dot(1788,ys[i]+26,14,'I',name=f'حلقة {i+1}');l=g.line(1788,ys[i-1]+40,1788,ys[i]+12,'I',6,name='رابط') if i else None;tb=g.text(1010,ys[i],745,110,[t_],18,name=f'خطوة {i+1}');q.click()
    if l is not None:q.wipe(l,'up',0,400)
    q.zoom(d,200).fade(tb,300)
    if i==0:q.zoom(hl,200)
    if i==2:ef=g.text(1010,462,745,80,[[('EMF = ',dict(m=1)),m('B','B'),m('L'),m('v','v'),(' sin ',dict(m=1)),m('θ')]],28,ltr=True,al='ctr',name='القانون');q.zoom(ef,500)
e_=g.text(1010,715,800,140,[['ومصدر الطاقة الأول: ',('الطاقة الكيميائية المختزنة',dict(b=True)),' في جسم راكب الدراجة.']],17,fill='panel',pad=30,anchor='m',name='مصدر الطاقة');q.click().fade(e_)
g.text(110,905,1700,50,'المرجع: الفيزياء 3-2، التعليم الثانوي، نظام المسارات، السنة الثالثة. المركز الوطني للمناهج، طبعة 1447هـ، ص 105–114.',11.5,'mute',name='المرجع');S.append((s,q))
# ---- الحركات والملاحظات ----
for (s,q),n in zip(S,N):
    q.write(s);tf=s.notes_slide.notes_text_frame;tf.text=f"الوقت المقترح: {n['sec']} ثانية"
    for k in K:p=tf.add_paragraph();p.text=f'{LABEL[k]}: {n[k]}'
    for p in tf.paragraphs:e=p._p.get_or_add_pPr();e.set('algn','r');e.set('rtl','1')
cp=prs.core_properties;cp.title='التيار الكهربائي الناتج عن تغيّر المجالات المغناطيسية';cp.author='شذى حمدان';cp.subject='الفيزياء 3-2، الصف الثالث الثانوي';cp.language='ar-SA';cp.keywords='';cp.comments=''
prs.save(OUT);print('saved',[len(q.steps)-1 for _,q in S])
