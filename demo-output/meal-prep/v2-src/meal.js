const BLUE='#2f7fb8',ICE='#5aa9d6';
const sc=i=>Q0.filter(q=>q.s==i);
const ST=[...Array(8)].map((_,i)=>i?sc(i)[0].a-.5:0);
// food box, top view
function box(x,y,w,f={},lid=0,lab='',al=1){const h=w*.66;g.save();g.globalAlpha*=al;g.translate(x,y);const s=w/300;g.scale(s,s);
 sh(22,12,.28);rr(-150,-99,300,198,30,'#dfe9ec');ns();rr(-138,-87,276,174,22,'#f7fbfc');
 g.strokeStyle='#cfdde1';g.lineWidth=5;g.beginPath();g.moveTo(5,-85);g.lineTo(5,85);g.moveTo(-136,0);g.lineTo(5,0);g.stroke();
 if(f.p){g.save();g.globalAlpha*=f.p;for(let i=0;i<5;i++){g.save();g.translate(34+i*21,(1-f.p)*-90+(i%2)*4);g.rotate(.12);rr(-10,-62,19,124,9,'#a8622a');rr(-6,-56,11,112,6,'#f3d9b0');g.restore()}g.restore()}
 if(f.c){g.save();g.globalAlpha*=f.c;g.translate(0,(1-f.c)*-90);rr(-130,8,127,72,16,'#fffdf4');for(let i=0;i<70;i++){g.save();g.translate(-122+rnd(i)*112,15+rnd(i+90)*58);g.rotate(rnd(i+30)*3);el(0,0,7,2.6,i%3?'#fff':'#f0e8d0','#ddd2b4',1);g.restore()}g.restore()}
 if(f.v){g.save();g.globalAlpha*=f.v;g.translate(0,(1-f.v)*-90);for(let i=0;i<13;i++){const X=-118+(i%5)*25+(i>4)*6,Y=-66+Math.floor(i/5)*25;for(let j=0;j<4;j++)el(X+(j%2)*10-5,Y+(j>1)*10-5,9,9,['#3f8f46','#57a655','#2f7a3c'][(i+j)%3]);if(i%4==3)el(X,Y,11,11,'#ef8a35','#d76f1e',2)}g.restore()}
 if(lid){g.save();g.globalAlpha*=lid;rr(-150,-99,300,198,30,'rgba(190,222,232,.5)','#9cc3d0',6);g.restore()}
 if(lab){rr(-62,-34,124,68,12,'#fff','#d5d9d5',3);tx(lab,0,2,46,900,GREEN,'center')}
 g.restore()}
const FULL={p:1,c:1,v:1};
function bg(){const G=g.createLinearGradient(0,150,1920,1080);G.addColorStop(0,'#efe5d0');G.addColorStop(1,'#dfceb0');g.fillStyle=G;g.fillRect(0,0,1920,1080);g.strokeStyle='rgba(140,110,70,.1)';g.lineWidth=2;for(let i=2;i<16;i++){g.beginPath();g.moveTo(0,i*72);g.bezierCurveTo(600,i*72+22,1300,i*72-22,1920,i*72+8);g.stroke()}}
function card(x,y,w,h,f='#fff'){sh(26,10,.14);rr(x,y,w,h,28,f);ns()}
function A(k,f){if(k<=0)return;g.save();g.globalAlpha*=cl(k);f();g.restore()}
function fridge(x,y,w,h,frz){sh(40,20,.3);rr(x,y,w,h,36,frz?'#dfeaf1':'#f3f5f4');ns();const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,frz?'#bfe0f2':'#fbfeff');G.addColorStop(1,frz?'#9dcbe6':'#dbeaf0');rr(x+20,y+20,w-40,h-40,22,G);g.fillStyle='rgba(255,255,255,.8)';g.fillRect(x+20,y+h/2+34,w-40,9);
 rr(x+w/2-190,y-34,380,68,34,frz?BLUE:GREEN);tx(frz?'الفريزر \u200e-18°\u200e':'الثلاجة \u200e4°\u200e',x+w/2,y+2,32,700,'#fff','center')}
function chicken2(x,y,w,n){for(let i=0;i<n;i++)chicken(x+(i%3-1)*w*.27,y+(Math.floor(i/3)-.5)*w*.27,w/1000,-.2,1,1)}
function scl(x,y,w,val,un='جم'){const h=w*.86;sh(40,20,.28);rr(x-w/2,y-h*.42,w,h,46,'#fdfdfb');ns();rr(x-w/2+26,y-h*.42+26,w-52,h*.68,30,'#e8ebe8');rr(x-w*.3,y+h*.355,w*.6,h*.17,18,'#1d2b26');tx(String(val),x-22,y+h*.442,w*.12,900,'#9df0c4','center','ltr');tx(un,x+w*.2,y+h*.442,w*.06,700,'#9df0c4','center')}
const F=[
(t,q)=>{bg();const k=pr(t,.1,.7);for(let i=0;i<6;i++)A(pr(t,.3+i*.15,.4),()=>box(330+(i%2)*330,330+Math.floor(i/2)*245,290,FULL));
 rr(1000,0,920,1080,0,GREEN);A(k,()=>{tx('تجهيز الوجبات',1830,270,108,900,'#fff');tx('لأول مرة',1830,400,74,700,'#f8d79b')});
 ['كم تحط في العلبة','كيف توزعها','متى تحفظها','متى تطلعها'].forEach((s,i)=>A(pr(t,q[1].a+i*1,.4),()=>{el(1800,540+i*92,24,24,AMB);tx(String(i+1),1800,542+i*92,30,900,INK,'center');tx(s,1750,542+i*92,48,700,'#fff')}))},
(t,q)=>{bg();const b=q[1].a,C=(x,y,w,v,l,k,col=INK)=>A(k,()=>{card(x,y,w,250);tx(v,x+w/2,y+105,100,900,col,'center','ltr');tx(l,x+w/2,y+200,36,700,MUTE,'center')});
 C(1390,230,400,'150','جرام في الوجبة',pr(t,.8,.5));A(pr(t,2.4,.4),()=>tx('×',1330,355,90,900,AMB,'center'));C(870,230,400,'6','علب',pr(t,2.7,.5));A(pr(t,b+3.3,.4),()=>tx('=',810,355,90,900,AMB,'center'));C(150,230,600,String(Math.round(900*pr(t,b+3.4,1))),'جرام دجاج ني',pr(t,b+3.3,.4),GREEN);
 for(let i=0;i<6;i++)A(pr(t,b+i*.45,.4),()=>{box(1640-i*272,720,240,{});chicken(1640-i*272,720,.42,-.2,0);tx('150',1640-i*272,850,42,900,INK,'center')})},
(t,q)=>{bg();const b=q[1].a,c=q[2].a,w=pr(t,.8,2.2);scl(1500,500,560,Math.round(900-240*w));for(let i=0;i<6;i++)chicken(1500+(i%3-1)*155,395+Math.floor(i/3)*140,.36*(1-.1*w),-.2,w);if(w<1)steam(1500,400,t,5,.5);
 A(pr(t,1,.4)*(1-pr(t,b,.4)),()=>{card(160,350,880,250);tx('900  ←  660 جرام'.replace('900  ←  660','900 ← 660'),600,440,74,900,INK,'center');tx('الفرق موية تبخرت، والبروتين باقي',600,540,38,700,MUTE,'center')});
 A(pr(t,b,.5),()=>{card(160,230,880,200,'#fff');tx('الوزن بعد الطبخ ÷ عدد العلب',600,335,54,900,GREEN,'center')});
 A(pr(t,c,.4),()=>{g.direction='ltr';tx('660 ÷ 6 = 110',600,500,92,900,INK,'center','ltr');tx('جرام في كل علبة (مثال)',600,590,42,700,MUTE,'center')});
 for(let i=0;i<6;i++){const k=pr(t,c+2+i*.35,.4);A(pr(t,b+.5,.4),()=>{box(930-(i%3)*330+0,710+Math.floor(i/3)*150,195,{p:k})})}},
(t,q)=>{bg();const T=[q[0],q[1],q[2]],e=i=>T[i].b-T[i].a;const p=pr(t,T[0].b-1.5,.8),c=pr(t,T[1].b-1.6,.8),v=pr(t,T[2].a+2,.8);
 const z=t<T[1].a+1?p:t<T[2].a+.8?c:v,tare=(t>T[0].a+2.3&&t<T[0].b-1.5)||(t>T[1].a+.6&&t<T[1].b-1.6)||(t>T[2].a+.6&&t<T[2].a+2);
 const val=t<T[1].a+1?(p?Math.round(110*p):0):(z>0&&!tare?'؟':0);scl(1400,500,720,val);box(1400,450,460,{p,c,v});
 if(tare)tag('صفّر الميزان',1400,190,1,RED);
 [['البروتين','110 جم','#a8622a',p,0],['الكارب','من جدولك','#d9b95c',c,1],['الخضار','من جدولك','#3f8f46',v,2]].forEach(([n,w,col,k,i])=>{A(.3+.7*pr(t,T[i].a,.4),()=>{card(160,220+i*215,780,180);rr(900,220+i*215,40,180,[0,28,28,0],col);tx(n,860,310+i*215,58,900,INK);A(k,()=>tx(w,210,310+i*215,i?44:58,900,i?AMB:GREEN,'left'))})})},
(t,q)=>{bg();const a=q[1].a,l=q[2].a;
 A(1-pr(t,a-.3,.4),()=>{g.save();g.translate(1500,520);sh(30,14,.2);el(0,0,210,210,'#fff');ns();el(0,0,180,180,null,'#ece7da',18);const h=pr(t,.6,3);g.beginPath();g.arc(0,0,180,-1.57,-1.57+6.283*h);g.strokeStyle=h>.99?RED:AMB;g.lineWidth=18;g.stroke();tx('ساعتين',0,-20,74,900,INK,'center');tx('حد أقصى',0,55,38,700,MUTE,'center');g.restore();tag('الجو حار فوق 32 مئوية؟ ساعة وحدة بس',1400,810,pr(t,2.4,.4),RED);for(let i=0;i<6;i++)box(300+(i%3)*300,420+Math.floor(i/3)*230,260,FULL,pr(t,3.4+i*.2,.3))});
 A(pr(t,a-.1,.4),()=>{fridge(1020,240,760,640,0);fridge(140,240,760,640,1);for(let i=0;i<6;i++){const fz=i>2,k=pr(t,a+.4+i*.22+(fz?1.6:0),.7),X=fz?520:1400,tx_=[X+170,X-170,X][i%3],ty=[430,430,720][i%3];box(L(960,tx_,k),L(1000,ty,k),300,FULL,1,t>l?'':String(i+1),pr(k,0,.3))}
  A(pr(t,a+1,.4),()=>tag('الأيام 1 و 2 و 3',1400,925,1));A(pr(t,a+3,.4),()=>tag('الأيام 4 و 5 و 6',520,925,1,BLUE));
  A(pr(t,l,.4),()=>{g.fillStyle='rgba(30,40,35,.5)';g.fillRect(0,150,1920,930);box(960,520,760,FULL,1);rr(730,420,460,210,18,'#fff','#d5d9d5',4);tx('دجاج ورز',1160,475,50,900,INK);tx('التجهيز: ____',1160,535,38,700,MUTE);tx('العلبة رقم 4',1160,590,38,700,BLUE)})})},
(t,q)=>{bg();const a=q[0].a+2.4,b=q[1].a,c=q[2].a,d=t<a?0:t<b?1+pr(t,a+1.8,.1):t<c?3:4+(t>c+2.4)+(t>c+4);const X=i=>1740-i*260;
 for(let i=0;i<7;i++){const on=Math.round(d)==i;card(X(i)-118,180,236,210,on?GREEN:'#fff');tx(i?'اليوم '+i:'التجهيز',X(i),222,36,900,on?'#fff':INK,'center')}
 const band=(y,c,n)=>{rr(60,y,1800,215,30,c);tx(n,1740,y+107,50,900,'#fff','center')};band(430,GREEN,'الثلاجة');band(690,BLUE,'الفريزر');
 const at=i=>i<=2?a+(i-1)*1.8:i==3?b:i==4?c+.2:i==5?c+2.5:c+4.1;
 for(let n=1;n<=6;n++){const ex=X(n),ey=318,ek=pr(t,at(n)+.3,.6),mv=n>3?pr(t,(n==4?b+2.2:n==5?c+1.3:c+3.2),.9):1;const fy=n>3?L(797,537,mv):537;
  if(n>3&&mv>0&&mv<1)arrow(ex+125,800,ex+125,520,mv,RED);box(ex,L(fy,ey,ek),L(210,150,ek),FULL,1,String(n),1)}
 A(pr(t,b+1.8,.4),()=>tag('انقلها قبلها بيوم كامل، عشان تذوب بأمان',870,950,1,RED))},
(t,q)=>{bg();const b=q[1].a;const k=pr(t,.3,.7);
 A(1-pr(t,b-.2,.4),()=>{fridge(1060,260,740,620,0);box(1600,450,270,FULL,1,'2');box(1600,735,270,FULL,1,'3');const m=pr(t,1,.9);
  sh(40,20,.3);rr(120,330,800,500,36,'#2b3237');ns();rr(160,370,560,420,24,'#12171a');rr(160,370,560,420,24,`rgba(255,190,90,${.25*pr(t,2.2,.5)})`);rr(750,390,140,70,12,'#0c1113');const v=Math.round(L(5,74,pr(t,2.6,3)));tx(v+'°',820,426,46,900,v>=74?'#9df0c4':'#ffc768','center','ltr');for(let i=0;i<6;i++)el(785+(i%2)*70,520+Math.floor(i/2)*75,24,24,'#4a545a');
  box(L(1240,440,m),L(450,590,m),L(270,400,m),FULL,1-pr(t,2,.3),'');if(t>3)steam(440,540,t,4,.5);tag('74 درجة مئوية',440,255,pr(t,4.6,.4))});
 A(pr(t,b,.4),()=>{[[1400,'داخل الثلاجة',GREEN,1],[520,'على الطاولة',RED,0]].forEach(([x,s,c,ok],i)=>A(pr(t,b+(i?0:1.8),.5),()=>{card(x-360,230,720,600);if(ok)fridge(x-250,310,500,360,0);else{rr(x-270,560,540,40,12,'#9a6434');rr(x-230,600,34,90,4,'#845227');rr(x+196,600,34,90,4,'#845227')}box(x,ok?490:485,ok?260:250,FULL,1);
  tx(s,x+40,760,52,900,c,'center');g.strokeStyle=c;g.lineWidth=14;g.lineCap='round';g.beginPath();const X=x-190;if(ok){g.moveTo(X-26,760);g.lineTo(X-6,782);g.lineTo(X+30,736)}else{g.moveTo(X-22,738);g.lineTo(X+22,782);g.moveTo(X+22,738);g.lineTo(X-22,782)}g.stroke()}))})},
(t,q)=>{bg();[['احسب','وزن الوجبة × عدد العلب',GREEN],['زن','كل المطبوخ ÷ عدد العلب',GREEN],['وزّع','بروتين، كارب، خضار. صفّر الميزان قبل كل صنف',GREEN],['احفظ','3 أيام ثلاجة، والباقي فريزر. انقل علبة بكرة قبلها بيوم',BLUE],['سخّن','74 درجة، وقت الأكل فقط',RED]].forEach(([a,b,c],i)=>A(pr(t,.2+i*.45,.5),()=>{card(160,185+i*152,1600,130);rr(1480,185+i*152,280,130,[0,28,28,0],c);tx(a,1620,252+i*152,58,900,'#fff','center');tx(b,1430,252+i*152,46,700,INK)}))}];
const H=['','احسب الكمية','اقسم بعد الطبخ','وزّع العلبة','الثلاجة أو الفريزر؟','متى تنقلها؟','وقت الأكل','الخلاصة'];
const ON=[0,...Q.slice(1).map((q,i)=>q.s!=Q[i].s?q.a-.4:q.a-.1),END],OO=[0,...Q0.slice(1).map((q,i)=>q.s!=Q0[i].s?q.a-.5:q.a-.1),END0];
function draw(R){let n=ON.length-2;while(n&&R<ON[n])n--;const T=Math.min(OO[n+1]-.001,OO[n]+(R-ON[n])*(OO[n+1]-OO[n])/(ON[n+1]-ON[n]));let i=7;while(i&&T<ST[i])i--;const o=ST[i],t=T-o,q=sc(i).map(c=>({...c,a:c.a-o,b:c.b-o}));g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);F[i](t,q);ns();g.globalAlpha=1;
 if(i){rr(0,0,1920,150,0,CREAM);rr(0,146,1920,5,0,GREEN);tx(H[i],1850,78,68,900,GREEN);for(let j=1;j<=7;j++){rr(70+(7-j)*86,70,70,12,6,j<i?GREEN:'#ddd6c5');if(j==i){const e=(ST[i+1]||END0)-o,w=70*cl(t/e);rr(70+(7-j)*86+70-w,70,w,12,6,GREEN)}}}
 const c=Q.find(c=>R>=c.a-.1&&R<c.b+.3);if(c){g.font='700 42px C';g.direction='rtl';const w=g.measureText(c.c).width+80,X=i?960:960;rr(X-w/2,988,w,76,20,'rgba(20,30,26,.94)');tx(c.c,X,1028,42,700,'#fff','center')}
 const e=(ST[i+1]||END0)-o,f=Math.max(i?1-t/.25:0,(t-e+.2)/.2);if(f>0){g.globalAlpha=cl(f)*.85;g.fillStyle=CREAM;g.fillRect(0,0,1920,1080);g.globalAlpha=1}}
