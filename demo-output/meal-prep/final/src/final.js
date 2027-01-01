function snack(x,y,w,al=1){A(al,()=>{g.save();g.translate(x,y);const s=w/160;g.scale(s,s);sh(18,10,.28);rr(-80,-60,160,120,26,'#dfe9ec');ns();rr(-70,-50,140,100,20,'#f7fbfc');for(let i=0;i<9;i++)el(-44+(i%3)*44+(rnd(i)-.5)*12,-26+Math.floor(i/3)*27,15,10,['#b9783f','#cf9557','#9a5f2c'][i%3],'#8a5526',2);g.restore()})}
function meal(k,x,y,w){if(k==0){box(x,y,w,{v:1,c:0});g.save();g.translate(x,y);g.scale(w/300,w/300);[[70,-38],[70,38]].forEach(([a,b])=>{el(a,b,44,34,'#fff','#ece8dc',3);el(a,b,17,17,'#f2b233')});for(let i=0;i<3;i++)rr(-122+i*40,14,34,58,8,'#c98f4e','#a86f34',3);g.restore()}else if(k==1)box(x,y,w,FULL);else box(x,y,w,{p:1,v:1})}
const DAYS=['الفطور','سناك','الغدا','سناك','العشا'];
function sTable(t,q){bg();const a=q[0].a,k=pr(t,0,.6);A(k,()=>{card(260,190,1400,760);rr(260,190,1400,110,[28,28,0,0],GREEN);tx('الوجبة',1600,247,46,900,'#fff');tx('الأصناف',1130,247,46,900,'#fff','center');tx('الوزن',470,247,46,900,'#fff','center');
 const m=pr(t,a+1.1,.4),w=pr(t,a+2.7,.4);
 DAYS.forEach((s,i)=>{const y=300+i*130;if(i%2)rr(260,y,1400,130,i==4?[0,0,28,28]:0,'#f7f3ea');el(1570,y+65,20,20,m>i*.15?GREEN:'#ddd6c5');tx(s,1530,y+67,46,700,INK);rr(920,y+38,420,20,10,'#d9dedb');rr(1040,y+74,300,20,10,'#e6eae7');rr(360,y+28,220,74,18,'#e8f2ec');tx('جم',545,y+67,34,700,MUTE);rr(385,y+55,90,20,10,'#a9c9b8')});
 A(m*(1-w),()=>rr(1350,312,300,628,24,null,AMB,10));A(w,()=>rr(340,200,260,742,24,null,RED,10));
 })}
function sBoxes(t,q){bg();const[a,b,c]=q.map(z=>z.a);
 A(1-pr(t,b-.35,.35),()=>{['الفطور','الغدا','العشا'].forEach((s,i)=>{const k=pr(t,a+[1.6,2.5,3.3][i],.5),x=1560-i*600;A(k,()=>{g.save();g.translate(0,(1-k)*-60);meal(i,x,400,440);g.restore();tag(s,x,610,1)})});
  const k=pr(t,a+4.4,.5);[1200,720].forEach(x=>snack(x,775,210,k));A(k,()=>tag('السناك في علبة صغيرة',960,915,1,AMB))});
 A(pr(t,b-.1,.35)*(1-pr(t,c-.35,.35)),()=>{box(960,560,1050,FULL,1);rr(610,400,700,330,26,'#fff','#d5d9d5',5);[['اسم الوجبة','الغدا',1.4],['اليوم','اليوم 1',2.5],['تاريخ التجهيز','__ / __',3.3]].forEach(([n,v,d],i)=>{const y=465+i*100;tx(n,1270,y,46,700,MUTE);A(pr(t,b+d,.35),()=>tx(v,650,y,50,900,i==1?BLUE:GREEN,'left'))})});
 A(pr(t,c-.1,.35),()=>{for(let d=0;d<3;d++){const x=1560-d*600,k=pr(t,c+.1+d*.4,.5);A(k,()=>{card(x-270,200,540,740);rr(x-270,200,540,100,[28,28,0,0],[GREEN,'#2c7d5e','#3a8f6e'][d]);tx('اليوم '+(d+1),x,252,50,900,'#fff','center')});
  [0,1,2].forEach(i=>A(pr(t,c+.5+d*.4+i*.25,.4),()=>meal(i,x+75,400+i*185,255)));[0,1].forEach(i=>snack(x-160,470+i*240,130,pr(t,c+1.3+d*.4,.4)))}})}
const SEQ=[0,'T',1,2,3,'B',4,5,6,7],HD={T:'افتح الجدول',B:'رتّب العلب'};
const GR=SEQ.map(s=>Q.filter(q=>q.s==s));const GS=GR.map((c,i)=>i?c[0].a-.4:0);GS.push(END);
function draw(R){let n=SEQ.length-1;while(n&&R<GS[n])n--;const s=SEQ[n],c=GR[n],t0=GS[n],t1=GS[n+1];g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);
 if(s=='T'||s=='B')(s=='T'?sTable:sBoxes)(R-t0,c.map(z=>({...z,a:z.a-t0,b:z.b-t0})));
 else{const i0=Q0.findIndex(z=>z.s==s),last=i0+c.length,o=ST[s];const on=[t0,...c.slice(1).map(z=>z.a-.1),t1],oo=[o,...c.slice(1).map((z,i)=>Q0[i0+i+1].a-.1),last>=Q0.length?END0:Q0[last].s==s?Q0[last].a-.1:Q0[last].a-.5];
  let m=c.length-1;while(m&&R<on[m])m--;const T=Math.min(oo[m+1]-.001,oo[m]+(R-on[m])*(oo[m+1]-oo[m])/(on[m+1]-on[m]));F[s](T-o,sc(s).map(z=>({...z,a:z.a-o,b:z.b-o})))}
 ns();g.globalAlpha=1;
 if(n){rr(0,0,1920,150,0,CREAM);rr(0,146,1920,5,0,GREEN);tx(HD[s]||H[s],1850,78,68,900,GREEN);for(let j=1;j<=9;j++){const x=70+(9-j)*76;rr(x,70,60,12,6,j<n?GREEN:'#ddd6c5');if(j==n){const w=60*cl((R-t0)/(t1-t0));rr(x+60-w,70,w,12,6,GREEN)}}}
 const q=Q.find(z=>R>=z.a-.1&&R<z.b+.3);if(q){g.font='700 42px C';g.direction='rtl';const w=g.measureText(q.c).width+80;rr(960-w/2,988,w,76,20,'rgba(20,30,26,.94)');tx(q.c,960,1028,42,700,'#fff','center')}
 const f=Math.max(n?1-(R-t0)/.25:0,(R-t1+.2)/.2);if(f>0){g.globalAlpha=cl(f)*.85;g.fillStyle=CREAM;g.fillRect(0,0,1920,1080);g.globalAlpha=1}}
