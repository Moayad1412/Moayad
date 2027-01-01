"""حركات PowerPoint أصلية: يبني عنصر p:timing وانتقال Morph."""
from lxml import etree
NP='http://schemas.openxmlformats.org/presentationml/2006/main';NA='http://schemas.openxmlformats.org/drawingml/2006/main'
SW,SH=1920,1080
class Seq:
    """steps[0] يبدأ تلقائياً مع الشريحة؛ وكل خطوة بعدها بنقرة."""
    def __init__(s):s.steps=[[]];s.bld=[];s.cnt={}
    def click(s):s.steps.append([]);return s
    def add(s,sh,body,pid,cls,sub=0,delay=0,attrs=''):
        sp=sh._element.tag.endswith('}sp');n=s.cnt.get(sh.shape_id,0);g=f' grpId="{n}"' if sp else ''
        if sp:s.bld.append((sh,n));s.cnt[sh.shape_id]=n+1
        s.steps[-1].append((f'<p:par><p:cTn id="@" presetID="{pid}" presetClass="{cls}" presetSubtype="{sub}" {attrs} fill="hold"{g} nodeType="#"><p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>{body}</p:childTnLst></p:cTn></p:par>').replace('$',str(sh.shape_id)));return s
    T='<p:tgtEl><p:spTgt spid="$"/></p:tgtEl>'
    def vis(s,on,at=0):return f'<p:set><p:cBhvr><p:cTn id="@" dur="1" fill="hold"><p:stCondLst><p:cond delay="{at}"/></p:stCondLst></p:cTn>{s.T}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="{"visible" if on else "hidden"}"/></p:to></p:set>'
    def eff(s,f,dur,tr='in'):return f'<p:animEffect transition="{tr}" filter="{f}"><p:cBhvr><p:cTn id="@" dur="{dur}"/>{s.T}</p:cBhvr></p:animEffect>'
    def appear(s,sh,delay=0):return s.add(sh,s.vis(1),1,'entr',0,delay)
    def fade(s,sh,delay=0,dur=500):return s.add(sh,s.vis(1)+s.eff('fade',dur),10,'entr',0,delay)
    def wipe(s,sh,frm='right',delay=0,dur=600):return s.add(sh,s.vis(1)+s.eff(f'wipe({frm})',dur),22,'entr',dict(up=1,right=2,down=4,left=8)[frm],delay)
    def num(s,attr,a,b,dur):return f'<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="@" dur="{dur}" fill="hold"/>{s.T}<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="{a}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="{b}"/></p:val></p:tav></p:tavLst></p:anim>'
    def zoom(s,sh,delay=0,dur=450):return s.add(sh,s.vis(1)+s.num('ppt_w','0','#ppt_w',dur)+s.num('ppt_h','0','#ppt_h',dur)+s.eff('fade',dur),53,'entr',16,delay)
    def out(s,sh,delay=0,dur=500):return s.add(sh,s.eff('fade',dur,'out')+s.vis(0,dur-1),10,'exit',0,delay)
    def gone(s,sh,delay=0):return s.add(sh,s.vis(0),1,'exit',0,delay)
    def _rep(s,rep,auto,ease):return ('repeatCount="indefinite" ' if rep else '')+('accel="50000" decel="50000" ' if ease else '')+('autoRev="1"' if auto else '')
    def path(s,sh,pts,dur,rep=True,auto=False,ease=False,delay=0):
        """pts إزاحات بالبكسل من موضع الشكل"""
        d='M '+' L '.join(f'{x/SW:.5f} {y/SH:.5f}' for x,y in pts)+' E'
        return s.add(sh,f'<p:animMotion origin="layout" path="{d}" pathEditMode="relative" ptsTypes="{"A"*len(pts)}"><p:cBhvr><p:cTn id="@" dur="{dur}" fill="hold"/>{s.T}<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion>',0,'path',0,delay,s._rep(rep,auto,ease))
    def stretch(s,sh,dy,ky,dur,delay=0):
        """تمديد رأسي مع بقاء الطرف السفلي ثابتاً (سلك توصيل)"""
        b=f'<p:animScale><p:cBhvr><p:cTn id="@" dur="{dur}" fill="hold"/>{s.T}</p:cBhvr><p:by x="100000" y="{int(ky*100000)}"/></p:animScale>'
        s.add(sh,b,6,'emph',0,delay,s._rep(1,1,1));return s.path(sh,[(0,0),(0,dy)],dur,True,True,True,delay)
    def spin(s,sh,dur,deg=360,rep=True,delay=0):
        return s.add(sh,f'<p:animRot by="{int(deg*60000)}"><p:cBhvr><p:cTn id="@" dur="{dur}" fill="hold"/>{s.T}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>',8,'emph',0,delay,s._rep(rep,0,0))
    def swing(s,sh,deg,T,delay=0):
        """مؤشر الجلفانومتر: يميناً في نصف الدورة الأول ويساراً في الثاني"""
        q=T//4;b=''.join(f'<p:animRot by="{int(d*60000)}"><p:cBhvr><p:cTn id="@" dur="{q}" fill="hold"><p:stCondLst><p:cond delay="{i*q}"/></p:stCondLst></p:cTn>{s.T}<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>' for i,d in enumerate([deg,-deg,-deg,deg]))
        return s.add(sh,b,32,'emph',0,delay,'repeatCount="indefinite"')
    def half(s,sh,pts,T,first):
        """سهم يرافق السلك ويظهر في نصف الدورة المناسب فقط"""
        h=T//2;d='M '+' L '.join(f'{x/SW:.5f} {y/SH:.5f}' for x,y in pts)+' E'
        b=s.vis(first,0)+s.vis(not first,h)+f'<p:animMotion origin="layout" path="{d}" pathEditMode="relative" ptsTypes="AA"><p:cBhvr><p:cTn id="@" dur="{h}" autoRev="1" fill="hold"/>{s.T}<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion>'
        return s.add(sh,b,0,'path',0,0,'repeatCount="indefinite"')
    def write(s,slide):
        groups=''
        for k,st in enumerate(s.steps):
            if not st:continue
            auto='<p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' if k==0 else ''
            inner=''.join(e.replace('nodeType="#"',f'nodeType="{"clickEffect" if k and i==0 else "withEffect"}"') for i,e in enumerate(st))
            groups+=f'<p:par><p:cTn id="@" fill="hold"><p:stCondLst><p:cond delay="indefinite"/>{auto}</p:stCondLst><p:childTnLst><p:par><p:cTn id="@" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
        ks='<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'+groups+'</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn>'
        n=3
        while '"@"' in ks:ks=ks.replace('"@"',f'"{n}"',1);n+=1
        bl=''.join(f'<p:bldP spid="{sh.shape_id}" grpId="{i}"{"" if sh._element.find(".//{%s}cNvSpPr"%NP).get("txBox")=="1" else " animBg=\"1\""}/>' for sh,i in s.bld)
        x=f'<p:timing xmlns:p="{NP}"><p:tnLst><p:par>{ks}</p:par></p:tnLst>{"<p:bldLst>"+bl+"</p:bldLst>" if bl else ""}</p:timing>'
        tr=f'<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:p="{NP}"><mc:Choice xmlns:p159="http://schemas.microsoft.com/office/powerpoint/2015/09/main" Requires="p159"><p:transition spd="slow" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" p14:dur="1100"><p159:morph option="byObject"/></p:transition></mc:Choice><mc:Fallback><p:transition spd="slow"><p:fade/></p:transition></mc:Fallback></mc:AlternateContent>'
        e=slide._element
        if groups:e.append(etree.fromstring(x))
        t=etree.fromstring(tr);tm=e.find('{%s}timing'%NP);(tm.addprevious(t) if tm is not None else e.append(t))
