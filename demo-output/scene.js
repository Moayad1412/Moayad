const g=document.getElementById('c').getContext('2d');
const INK='#20322b',GREEN='#1f6b4f',CREAM='#f6f1e6',AMB='#e9a23b',RED='#cf4b35',MUTE='#68776f';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},pr=(t,a,d)=>ease((t-a)/d),L=(a,b,k)=>a+(b-a)*k;
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));a=p(a);b=p(b);return`rgb(${a.map((v,i)=>Math.round(L(v,b[i],k)))})`};
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
function rr(x,y,w,h,r,f,s,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw||3;g.stroke()}}
function el(x,y,a,b,f,s,lw){g.beginPath();g.ellipse(x,y,a,b,0,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function tx(s,x,y,z,w=700,c=INK,al='right',dir='rtl'){g.font=`${w} ${z}px C`;g.fillStyle=c;g.textAlign=al;g.direction=dir;g.textBaseline='middle';g.fillText(s,x,y)}
function wrap(s,x,y,z,mw,lh,w,c){g.font=`${w} ${z}px C`;g.direction='rtl';let l='',n=0;for(const q of s.split(' ')){if(g.measureText(l+' '+q).width>mw&&l){tx(l,x,y+n++*lh,z,w,c);l=q}else l=l?l+' '+q:q}tx(l,x,y+n*lh,z,w,c);return y+(n+1)*lh}
const sh=(b=40,o=18,a=.22)=>{g.shadowColor=`rgba(40,25,10,${a})`;g.shadowBlur=b;g.shadowOffsetY=o},ns=()=>{g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0};
function cpath(){g.beginPath();g.moveTo(-205,15);g.bezierCurveTo(-215,-70,-120,-125,-10,-112);g.bezierCurveTo(90,-100,150,-55,225,-12);g.bezierCurveTo(250,8,225,34,190,38);g.bezierCurveTo(110,52,60,112,-50,116);g.bezierCurveTo(-140,118,-198,80,-205,15);g.closePath()}
// top view chicken: k cooked 0..1, sp seasoning 0..1, cut 0..1
function chicken(x,y,s,rot,k,sp=0,sy=1){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s*sy);sh(26,14,.3);cpath();
 const G=g.createRadialGradient(-50,-35,20,0,0,240);G.addColorStop(0,mix('#fbd3c6','#e9b26a',k));G.addColorStop(.7,mix('#f2b3a4','#c97f38',k));G.addColorStop(1,mix('#df9586','#985422',k));g.fillStyle=G;g.fill();ns();g.save();g.clip();
 g.lineCap='round';for(let i=0;i<8;i++){g.strokeStyle=mix('#ffe3da','#f0c27e',k);g.globalAlpha=.4;g.lineWidth=3;g.beginPath();g.moveTo(-180+i*45,-100);g.quadraticCurveTo(-130+i*45,0,-185+i*52,110);g.stroke()}
 g.globalAlpha=k*.55;for(let i=0;i<24;i++)el(-180+rnd(i)*380,-95+rnd(i+50)*190,14+rnd(i+9)*26,8+rnd(i+20)*14,'#7c3d15');
 g.globalAlpha=1;for(let i=0;i<150*sp;i++)el(-185+rnd(i+200)*390,-100+rnd(i+400)*205,2+rnd(i)*2.6,2+rnd(i)*2,['#2b211b','#b2331d','#fffaf0','#5d6b2c'][i%4]);
 g.globalAlpha=.35;g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.moveTo(-165,-25);g.quadraticCurveTo(-130,-85,-40,-88);g.stroke();g.restore();g.restore()}
function table(){const G=g.createLinearGradient(0,0,1240,1080);G.addColorStop(0,'#e9dcc4');G.addColorStop(1,'#d9c6a5');g.fillStyle=G;g.fillRect(0,0,1240,1080);g.strokeStyle='rgba(140,110,70,.13)';g.lineWidth=2;for(let i=0;i<16;i++){g.beginPath();g.moveTo(0,i*75);g.bezierCurveTo(400,i*75+22,800,i*75-22,1240,i*75+8);g.stroke()}}
function board(x,y,w,h){sh();rr(x,y,w,h,44,'#b97f4a');ns();rr(x+14,y+14,w-28,h-28,34,'#cb935c');g.save();g.beginPath();g.roundRect(x+14,y+14,w-28,h-28,34);g.clip();g.strokeStyle='rgba(110,62,25,.2)';g.lineWidth=3;for(let i=0;i<12;i++){g.beginPath();g.moveTo(x,y+i*58);g.bezierCurveTo(x+w*.3,y+i*58+26,x+w*.6,y+i*58-22,x+w,y+i*58+10);g.stroke()}g.restore()}
function steam(x,y,t,n=6,a=.3){g.lineCap='round';for(let i=0;i<n;i++){const p=(t*.45+i/n)%1;g.strokeStyle=`rgba(255,255,255,${a*Math.sin(p*3.14)})`;g.lineWidth=16+26*p;g.beginPath();const X=x+(i-n/2)*55;g.moveTo(X,y-p*260);g.bezierCurveTo(X+40,y-60-p*260,X-40,y-100-p*260,X+Math.sin(t+i)*25,y-160-p*260);g.stroke()}}
function shaker(x,y,a,c,l){g.save();g.translate(x,y);g.rotate(a);sh(18,10);rr(-48,-150,96,150,16,'#f4f7f5');ns();rr(-48,-95,96,95,[0,0,16,16],c);rr(-54,0,108,40,12,'#8c979a');for(let i=-2;i<3;i++)el(i*18,40,4,4,'#39444a');g.restore()}
function arrow(x,y,x2,y2,k,c=RED){if(k<=0)return;const X=L(x,x2,k),Y=L(y,y2,k),a=Math.atan2(y2-y,x2-x);g.strokeStyle=c;g.lineWidth=10;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();g.save();g.translate(X,Y);g.rotate(a);g.beginPath();g.moveTo(22,0);g.lineTo(-16,-22);g.lineTo(-16,22);g.fillStyle=c;g.fill();g.restore()}
function tag(s,x,y,k,c=GREEN){if(k<=0)return;g.save();g.globalAlpha=k;g.translate(x,y+(1-k)*20);g.font='700 34px C';const w=g.measureText(s).width+56;sh(18,8);rr(-w/2,-34,w,68,34,c);ns();tx(s,0,2,34,700,'#fff','center');g.restore()}
function scale_(t){table();
 const drop=pr(t,3.2,.9),tare=t>1.9;
 // scale body (top view)
 sh(50,26,.3);rr(280,190,680,740,60,'#fdfdfb');ns();rr(280,190,680,740,60,null,'#d8d9d3',3);
 el(620,480,262,262,'#e3e6e3');el(620,480,250,250,'#eef0ee');
 const pk=pr(t,.3,.8);g.save();g.globalAlpha=pk;g.translate(0,(1-pk)*-60);sh(24,12);el(620,480,225,225,'#fff');ns();el(620,480,170,170,'#f7f7f4','#e5e5df',3);g.restore();
 chicken(620,L(-250,480,drop),L(1.15,.78,drop),-.2,0);
 rr(400,775,440,115,22,'#1d2b26');
 const v=!tare?Math.round(212*pr(t,.9,.5)):Math.round(150*pr(t,3.9,1));tx(String(v),600,836,80,900,'#9df0c4','center','ltr');tx('جم',755,836,42,700,'#9df0c4','center');
 if(t>1.5&&t<2.5){el(335,832,30+30*pr(t,1.5,.7),30+30*pr(t,1.5,.7),null,`rgba(207,75,53,${1-pr(t,1.5,.9)})`,8)}el(335,832,26,26,RED);tx('صفر',335,832,20,700,'#fff','center');
 tag('صفّر الميزان والصحن فوقه',620,115,pr(t,1,.4)*(1-pr(t,3,.3)),RED);tag('150 جرام بالضبط',620,115,pr(t,4.8,.4));}
function season(t){table();board(120,190,1000,700);const sp=pr(t,1,4);chicken(620,580,1.45,-.12,0,sp);
 const two=t>3.4,sx=620+Math.sin(t*2.1)*210,sy=290+Math.sin(t*22)*12;
 if(t>.5&&t<5.8){for(let i=0;i<46;i++){const p=(t*1.7+rnd(i))%1;el(sx+(rnd(i+70)-.5)*(60+150*p),sy+50+p*230,3.2,3.2,two?['#b2331d','#5d6b2c'][i%2]:['#2b211b','#fffaf0'][i%2])}}
 const o=pr(t,0,.5)*(1-pr(t,5.8,.5));shaker(sx,sy-(1-o)*420,Math.sin(t*22)*.09,two?'#b2452b':'#4a4440');
 tag('وزّع التتبيلة على الجهتين',620,110,pr(t,2,.4));}
function pan(t){const G=g.createLinearGradient(0,0,0,1080);G.addColorStop(0,'#39424a');G.addColorStop(1,'#272e34');g.fillStyle=G;g.fillRect(0,0,1240,1080);
 el(560,560,400,400,'#20262b');for(let i=0;i<30;i++){const a=i/30*6.283,f=12+6*Math.sin(t*14+i*2);g.save();g.translate(560+Math.cos(a)*385,560+Math.sin(a)*385);g.rotate(a);g.beginPath();g.moveTo(-8,-15);g.quadraticCurveTo(f*3.4,0,-8,15);g.fillStyle=i%2?'#4aa3e8':'#7cc4f5';g.globalAlpha=.85;g.fill();g.restore()}
 g.save();g.translate(560,560);g.rotate(-.55);sh(30,14,.5);rr(330,-42,560,84,40,'#15181a');ns();rr(430,-20,380,40,20,'#2b3034');g.restore();
 sh(50,24,.5);el(560,560,365,365,'#14171a');ns();el(560,560,335,335,'#2c3237');const O=g.createRadialGradient(480,470,20,560,560,330);O.addColorStop(0,'rgba(240,190,90,.28)');O.addColorStop(1,'rgba(240,190,90,.04)');el(560,560,325,325,O);
 const d=pr(t,.6,.8),fl=cl((t-5.4)/.9),f=Math.sin(ease(fl)*3.1416),k=fl<.5?cl((t-1.5)/8)*.3:.95;
 if(d>=1)for(let i=0;i<60;i++){const p=(t*2.3+rnd(i+5))%1,a=rnd(i)*6.283;const R=1.02+.14*rnd(i+33);el(560+Math.cos(a)*255*R,560+Math.sin(a)*150*R,3+8*p,3+8*p,null,`rgba(255,224,150,${(1-p)*.85})`,3)}
 chicken(560,L(-200,560,d)-f*150,1.1+f*.25,.1,k,1,Math.max(.1,Math.abs(Math.cos(ease(fl)*3.1416))));
 if(d>=1)steam(560,480,t);
 if(t>4.7&&t<7){const q=pr(t,4.7,.5)*(1-pr(t,6.4,.5));g.save();g.translate(L(-300,230,q),560-f*130);g.rotate(-.05);sh(18,10,.4);rr(-330,-14,300,28,14,'#22282c');rr(-50,-60,190,120,18,'#c3cacc');ns();for(let i=0;i<4;i++)rr(-20+i*36,-38,16,76,8,'#7d878b');g.restore()}
 tag('حطّه ولا تحركه لين يتحمّر',560,90,pr(t,1.6,.4)*(1-pr(t,4.6,.3)));tag('اقلبه على الجهة الثانية',560,90,pr(t,4.9,.4),AMB);
 // timer
 g.save();g.translate(1100,840);sh(20,8,.4);el(0,0,100,100,'#fff');ns();el(0,0,82,82,null,'#e7e4da',14);g.beginPath();g.arc(0,0,82,-1.57,-1.57+6.283*cl((t-1.4)/8.5));g.strokeStyle=AMB;g.lineWidth=14;g.stroke();tx('المدة',0,-20,28,700,INK,'center');tx('من جدولك',0,18,25,700,MUTE,'center');g.restore()}
function therm(t){table();board(120,230,1000,660);chicken(560,600,1.45,-.1,.95,1);steam(560,520,t,5,.35);const k=pr(t,.6,.9),x=L(1150,690,k),y=L(60,560,k);
 g.save();g.translate(x,y);g.rotate(.72);sh(18,10);rr(-7,-330,14,330,7,'#b9c1c4');ns();g.restore();const hx=x+Math.sin(.72)*345,hy=y-Math.cos(.72)*345;sh(26,14,.35);rr(hx-165,hy-95,330,165,34,'#fff');ns();rr(hx-140,hy-72,280,118,20,'#1d2b26');const v=Math.round(L(24,74,pr(t,1.6,2.8))),ok=t>4.4;tx(v+'°',hx,hy-10,86,900,ok?'#9df0c4':'#ffc768','center','ltr');
 arrow(330,385,520,520,pr(t,1.2,.5));tag('أسمك جزء',300,345,pr(t,1.2,.4),RED);tag('74 درجة مئوية: آمن للأكل',600,110,pr(t,4.5,.4));}
function slice(t){table();board(120,190,1000,700);const n=7,done=cl((t-1.2)/3.9)*n;
 for(let i=0;i<=n;i++){const a=-330+i*94,b=i==n?400:a+94;const sep=(i<done?1:0)*pr(done,i,.6);g.save();const off=-sep*(n-i)*6+20*pr(done,0,1);g.translate(off,0);g.beginPath();g.rect(560+(i?a:-420),200,b-(i?a:-420),700);g.clip();chicken(560,560,1.5,0,.95,1);if(i<done){const X=560+b;g.globalAlpha=.9*sep;const cut=g.createLinearGradient(X-16,0,X,0);cut.addColorStop(0,'rgba(250,232,205,0)');cut.addColorStop(1,'#fbeed8');g.fillStyle=cut;g.save();g.translate(560,560);g.scale(1.5,1.5);cpath();g.restore();g.clip();g.fillRect(X-16,300,16,520)}g.restore()}
 const i=Math.min(n-1,Math.floor(done)),f=done%1,kx=560-330+(i+1)*94,act=t>1&&t<5.3;const ky=act?L(-60,30,Math.sin(f*3.14)):L(0,-700,pr(t,5.3,.6))-(t<1?400*(1-pr(t,.3,.7)):60);
 g.save();g.translate(kx,ky+300);sh(22,12,.35);g.beginPath();g.moveTo(-9,420);g.quadraticCurveTo(-16,200,-12,30);g.lineTo(34,30);g.quadraticCurveTo(44,260,-9,420);g.fillStyle='#d5dbdd';g.fill();ns();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(-10,410);g.quadraticCurveTo(-14,200,-10,36);g.stroke();rr(-16,-210,52,250,20,'#2b3034');el(10,-150,6,6,'#aab3b6');el(10,-70,6,6,'#aab3b6');g.restore();
 tag('خلّه يرتاح، ثم قطّعه شرايح',620,110,pr(t,.4,.4));}
function plate(t){table();const k=pr(t,0,.8);g.save();g.translate(620,540);g.scale(L(.85,1,k),L(.85,1,k));sh(60,28,.3);el(0,0,410,410,'#fff');ns();el(0,0,318,318,'#faf9f5','#e8e6de',4);
 for(let i=0;i<7;i++){const p=pr(t,.3+i*.18,.5);g.save();g.globalAlpha=p;g.translate(-190+i*63,(1-p)*-90+Math.abs(i-3)*7);g.rotate(.16);sh(14,8,.3);const h=[120,150,172,180,172,150,120][i];rr(-40,-h,74,h*2,34,'#a8622a');ns();rr(-28,-h+12,52,h*2-24,25,'#fbeedb');g.strokeStyle='rgba(215,180,135,.6)';g.lineWidth=3;for(let j=0;j<4;j++){g.beginPath();g.moveTo(-16,-h*.6+j*h*.4);g.lineTo(14,-h*.5+j*h*.4);g.stroke()}g.restore()}g.restore();steam(620,420,t,5,.45)}
const S=[
{d:4.5,f:null,c:'هلا! اليوم بنجهز صدر الدجاج على المقلاة، خطوة بخطوة.'},
{d:8,f:scale_,h:'الوزن',b:'حط الصحن على الميزان وصفّره، ثم زن صدر الدجاج.',c:[[0,'أول شيء، نحط الصحن على الميزان ونصفّره.'],[3,'الحين نوزن مية وخمسين جرام صدر دجاج.']]},
{d:7,f:season,h:'التتبيل',b:'رش البهارات المكتوبة في وصفتك على كامل السطح.',c:[[0,'نتبّل الدجاج بالبهارات المحددة في الوصفة.'],[3.5,'ونوزعها زين على الجهتين.']]},
{d:10,f:pan,h:'الطبخ',b:'سخّن المقلاة على نار متوسطة، واقلب القطعة بعد ما تتحمّر.',c:[[0,'نسخن المقلاة، ونحط الدجاج، ونخليه بدون ما نحركه.'],[4.7,'لما يتحمّر وجهه، نقلبه على الجهة الثانية.']]},
{d:7.5,f:therm,h:'التأكد من النضج',b:'دخّل ميزان الحرارة في أسمك جزء من القطعة.',c:[[0,'أهم خطوة: ندخل ميزان الحرارة في أسمك جزء.'],[4.2,'وصل أربعة وسبعين درجة؟ يعني استوى وصار آمن.']]},
{d:7,f:slice,h:'التقطيع',b:'اترك القطعة ترتاح قبل التقطيع عشان تبقى طرية.',c:[[0,'نطلعه ونخليه يرتاح، وبعدها نقطعه شرايح.']]},
{d:7,f:plate,h:'التقديم',b:'',c:[[0,'وهذا الشكل النهائي. بالعافية عليك!']]}];
const TOTAL=S.reduce((a,s)=>a+s.d,0);
function panel(i,t){rr(1240,0,680,1080,0,CREAM);rr(1240,0,8,1080,0,GREEN);const X=1850;
 for(let j=1;j<=6;j++){rr(X-(j)*96+14,70,80,12,6,j<i?GREEN:'#ddd6c5');if(j==i){const w=80*cl(t/S[i].d);rr(X-j*96+14+80-w,70,w,12,6,GREEN)}}
 const k=pr(t,.1,.5);g.save();g.globalAlpha=k;g.translate((1-k)*40,0);tx(`الخطوة ${i} من 6`,X,150,34,700,MUTE);tx(S[i].h,X,235,S[i].h.length>10?66:84,900,GREEN);
 if(i<6){let y=wrap(S[i].b,X,350,42,540,66,400,INK)+10;
 rr(1320,Math.max(y,600),530,170,28,'#fff','#e4dcc9',3);y=Math.max(y,600);tx('صدر دجاج',X-35,y+55,36,700,INK);tx('حسب مثالك',X-35,y+115,28,400,MUTE);g.direction='ltr';tx('150',1412,y+86,84,900,GREEN,'left','ltr');tx('جم',1368,y+95,36,700,GREEN,'center')}
 else{tx('القيم الغذائية',X,345,38,700,INK);['السعرات','البروتين','الكربوهيدرات','الدهون'].forEach((n,j)=>{const q=pr(t,.6+j*.25,.4);g.globalAlpha=q;rr(1320,395+j*112,530,94,22,'#fff','#e4dcc9',3);tx(n,X-32,443+j*112,36,700,INK);tx('من جدولك',1350,443+j*112,32,700,AMB,'left')})}
 g.restore()}
function cap(s,X=620){if(!s)return;g.font='700 42px C';g.direction='rtl';const w=g.measureText(s).width+80;rr(X-w/2,975,w,76,20,'rgba(20,30,26,.9)');tx(s,X,1015,42,700,'#fff','center')}
function title(t){table();g.fillStyle='rgba(246,241,230,.35)';g.fillRect(0,0,1240,1080);g.save();plate(Math.min(t+.3,9));g.restore();rr(1160,0,760,1080,[0,0,0,0],GREEN);const k=pr(t,.2,.7);g.globalAlpha=k;rr(1640,255,210,70,35,AMB);tx('الغداء',1745,290,38,700,INK,'center');tx('صدر دجاج',1850,420,104,900,'#fff');tx('على المقلاة',1850,555,104,900,'#fff');tx('150 جم',1850,690,60,700,'#f8d79b');g.globalAlpha=1}
function draw(T){let i=0,t=T;while(i<S.length-1&&t>=S[i].d)t-=S[i++].d;g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1080);
 if(!i)title(t);else{g.save();g.beginPath();g.rect(0,0,1240,1080);g.clip();
  g.translate(620,540);const z=1+.03*t/S[i].d;g.scale(z,z);g.translate(-620,-540);S[i].f(t);g.restore();ns();g.globalAlpha=1;panel(i,t)}
 const c=S[i].c;cap(typeof c=='string'?c:c.filter(q=>q[0]<=t).pop()[1]);
 tx('نموذج تصميم',40,45,28,700,i==3?'#fff':INK,'left');
 const f=Math.max(1-t/.3,(t-S[i].d+.25)/.25);if(f>0&&!(i==0&&t<.3)){g.globalAlpha=cl(f)*.85;g.fillStyle=CREAM;g.fillRect(0,0,1920,1080);g.globalAlpha=1}}
