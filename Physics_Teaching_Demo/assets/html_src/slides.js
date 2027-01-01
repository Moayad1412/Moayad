'use strict';
const V='<span class="m cV">v</span>',B='<span class="m cB">B</span>',I='<span class="m cI">I</span>',L='<span class="m">L</span>',EMF='<span class="m">EMF</span>',TH='<span class="m">θ</span>';
const SVG=(w,h,style,inner='',id='')=>`<svg ${id?`id="${id}"`:''} class="abs" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="${style}" role="img">${inner}</svg>`;
const mt=(x,y,t,c,s=46,extra='')=>`<text class="mt" x="${x}" y="${y}" style="fill:${c};font-size:${s}px" text-anchor="middle" ${extra}>${t}</text>`;
const tx=(x,y,t,s=28,c='#1b1b22',extra='')=>`<text x="${x}" y="${y}" style="fill:${c};font-size:${s}px" text-anchor="middle" direction="rtl" ${extra}>${t}</text>`;

/* ============ عناصر مشتركة ============ */
/* دراجة وراكب ليلاً؛ سطوع المصباح يتبع سرعة العجلة */
function bike(svg,{x,y,k=1}){const g=svgEl('g',{transform:`translate(${x} ${y}) scale(${-k} ${k})`},svg);
 g.innerHTML=`<defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#ffe08a" stop-opacity=".85"/><stop offset="1" stop-color="#ffc53d" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd468" stop-opacity=".7"/><stop offset="1" stop-color="#ffc53d" stop-opacity="0"/></radialGradient></defs>
 <g class="lit"><polygon points="334,-142 900,-250 900,95 560,95" fill="url(#beam)"/><circle cx="336" cy="-140" r="80" fill="url(#glow)"/></g>
 <g class="legB" fill="none" stroke="#22407a" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"><path/></g>
 ${[0,300].map(c=>`<g class="wh" data-c="${c}"><circle cx="${c}" cy="0" r="92" fill="none" stroke="#c8d6ec" stroke-width="9"/>${[...Array(10)].map((_,i)=>{const a=i*Math.PI/5;return`<line x1="${c}" y1="0" x2="${c+88*Math.cos(a)}" y2="${88*Math.sin(a)}" stroke="#7f97bf" stroke-width="2"/>`}).join('')}<circle cx="${c}" cy="0" r="9" fill="#c8d6ec"/></g>`).join('')}
 <path d="M0 0L115 10L85-150L245-150L115 10M0 0L92-112M300 0L245-150L238-182M74-158L104-158" fill="none" stroke="#4fb0ea" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
 <path d="M238-182L268-198" stroke="#c8d6ec" stroke-width="10" stroke-linecap="round"/><path d="M58-164L112-164" stroke="#c8d6ec" stroke-width="16" stroke-linecap="round"/>
 <rect x="316" y="-156" width="24" height="32" rx="6" fill="#c8d6ec"/><path d="M262-150L318-142" stroke="#c8d6ec" stroke-width="7"/>
 <g class="dyn"><rect x="222" y="-112" width="22" height="46" rx="6" fill="#ffc53d" transform="rotate(-38 233 -89)"/><path d="M230-112C232-150 280-120 316-138" fill="none" stroke="#ffc53d" stroke-width="4"/></g>
 <g class="crank"><line x1="0" y1="0" x2="38" y2="0" stroke="#c8d6ec" stroke-width="8"/><line x1="0" y1="0" x2="-38" y2="0" stroke="#c8d6ec" stroke-width="8"/></g><circle cx="115" cy="10" r="16" fill="#c8d6ec"/>
 <g class="legF" fill="none" stroke="#3a62ab" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"><path/></g>
 <path d="M84-186L160-300" stroke="#eef3fc" stroke-width="58" stroke-linecap="round"/><path d="M160-296L206-226L264-200" fill="none" stroke="#c9d8f0" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
 <circle cx="190" cy="-364" r="31" fill="#d9a77f"/><path d="M152-364a39 39 0 0 1 78-6l-4 8h-40l-14 26a36 36 0 0 1-20-28z" fill="#ff6b6b"/>`;
 const ik=(hx,hy,px,py,l)=>{const d=Math.min(Math.hypot(px-hx,py-hy),2*l-1),a=Math.atan2(py-hy,px-hx),b=Math.acos(d/2/l);return`M${hx} ${hy}L${hx+l*Math.cos(a-b)} ${hy+l*Math.sin(a-b)}L${px} ${py}`};
 let a=0;const wh=$$('.wh',g),cr=$('.crank',g),lf=$('.legF path',g),lb=$('.legB path',g),lit=$('.lit',g);
 return{g,move(dt,s){a+=dt*s*7;wh.forEach(w=>w.setAttribute('transform',`rotate(${a*57.3} ${w.dataset.c} 0)`));const c=a*.42;cr.setAttribute('transform',`translate(115 10) rotate(${c*57.3})`);
  lf.setAttribute('d',ik(84,-172,115+38*Math.cos(c),10+38*Math.sin(c),122));lb.setAttribute('d',ik(84,-172,115-38*Math.cos(c),10-38*Math.sin(c),122));lit.style.opacity=clamp(s*1.05,0,1)}}}
/* مشهد المجال المنتظم: N يساراً، S يميناً، B نحو اليمين، والسلك يمتد إلى عمق المشهد */
const DX=150,DY=-95;
function fieldScene(svg,{meter=true}={}){
 const blk=(x,l)=>`<polygon points="${x},140 ${x+DX},${140+DY} ${x+190+DX},${140+DY} ${x+190},140" fill="#adc2d3"/><polygon points="${x+190},140 ${x+190+DX},${140+DY} ${x+190+DX},${480+DY} ${x+190},480" fill="#57748d"/><rect x="${x}" y="140" width="190" height="340" fill="#7f9bb3"/><text class="mt" x="${x+95}" y="345" text-anchor="middle" style="font-size:110px;font-style:normal;fill:#0c1f45">${l}</text>`;
 svg.innerHTML=`<g class="n">${blk(40,'N')}</g><g class="lines"></g><g class="leadB"></g><g class="s">${blk(840,'S')}</g><g class="front"></g>
 ${meter?`<g class="meter"><rect x="374" y="594" width="392" height="204" rx="26" fill="#f2b32c" stroke="#b87d0c" stroke-width="4"/><rect x="400" y="616" width="340" height="128" rx="12" fill="#fff"/><path d="M450 735A125 125 0 0 1 690 735" fill="none" stroke="#0c1f45" stroke-width="4"/>${[-50,-25,0,25,50].map(a=>`<line x1="570" y1="648" x2="570" y2="664" stroke="#0c1f45" stroke-width="5" transform="rotate(${a} 570 765)"/>`).join('')}<line class="needle" x1="570" y1="760" x2="570" y2="656" stroke="#c22f3f" stroke-width="6" stroke-linecap="round"/><circle cx="570" cy="762" r="12" fill="#0c1f45"/><circle cx="420" cy="752" r="12" fill="#1b1b22"/><circle cx="720" cy="752" r="12" fill="#b5121b"/></g>`:''}`;
 const lines=$('.lines',svg),front=$('.front',svg),o={x:520,y:310,len:1};
 o.setLines=n=>{lines.innerHTML='';for(const[dep,op]of(meter?[[1,.45],[.5,.75],[0,1]]:[[1,.35],[0,1]]))for(let i=0;i<n;i++){const yy=(140+340*(i+.5)/n)+DY*dep,x0=(dep==0?232:232+DX*dep),x1=840+(dep?0:0);const a=arrow(lines,COL.B,dep==0?5:4);a.set(x0,yy,x1-6,yy);a.style.opacity=op}};o.setLines(4);
 const cable=svgEl('path',{fill:'none',stroke:'#2f86c9','stroke-width':9,'stroke-linecap':'round'},meter?$('.leadB',svg):front),cf=svgEl('path',{fill:'none',stroke:'#2f86c9','stroke-width':9,'stroke-linecap':'round'},front);
 const rod=svgEl('line',{stroke:'#cf7a35','stroke-width':26,'stroke-linecap':'round'},front),hit=svgEl('line',{stroke:'transparent','stroke-width':130,'stroke-linecap':'round'},front);
 const path=svgEl('path',{fill:'none',stroke:'none'},front),dots=[...Array(meter?26:7)].map(()=>svgEl('circle',{r:8,fill:COL.I,stroke:'#fff','stroke-width':2.5},front));
 const va=arrow(front,COL.v,11),vl=svgEl('text',{class:'mt','text-anchor':'middle',style:`fill:${COL.v};font-size:52px`},front);vl.textContent='v';const ia=arrow(front,COL.I,9),il=svgEl('text',{class:'mt','text-anchor':'middle',style:`fill:${COL.I};font-size:52px`},front);il.textContent='I';
 const need=$('.needle',svg);let ph=0,na=0;
 o.hit=hit;o.draw=(dt,vx,vy,emf,full,vs=170)=>{const{x,y}=o,bx=x+DX*o.len,by=y+DY*o.len;for(const l of[rod,hit]){l.setAttribute('x1',x);l.setAttribute('y1',y);l.setAttribute('x2',bx);l.setAttribute('y2',by)}
  if(meter){cable.setAttribute('d',`M${bx} ${by}C${bx+40} ${by-230},1290 -150,1290 300S 1010 760,720 752`);const c2=`M420 752C250 760,${x-200} ${y+330},${x} ${y}`;cf.setAttribute('d',c2);path.setAttribute('d',`M${x} ${y}L${bx} ${by}C${bx+40} ${by-230},1290 -150,1290 300S 1010 760,720 752${c2}`)}else path.setAttribute('d',`M${x} ${y}L${bx} ${by}`);
  const T=path.getTotalLength(),r=clamp(emf/full,-1.4,1.4);ph+=dt*r*260;dots.forEach((d,i)=>{const s=(((ph+i*T/dots.length)%T)+T)%T,p=path.getPointAtLength(s);d.setAttribute('cx',p.x);d.setAttribute('cy',p.y)});
  if(need){na+=(clamp(r*50,-58,58)-na)*Math.min(1,dt*14);need.setAttribute('transform',`rotate(${na} 570 762)`)}
  const mx=x,my=y,s=Math.hypot(vx,vy);if(s>.03){va.set(mx,my,mx+vx*vs,my-vy*vs);const u=(s*vs+38)/s;vl.setAttribute('x',mx+vx*u);vl.setAttribute('y',my-vy*u+14);vl.style.visibility=''}else{va.set(0,0,0,0);vl.style.visibility='hidden'}
  const on=Math.abs(r)>.06;il.style.visibility=on?'':'hidden';if(on){const ux=DX/178,uy=DY/178,mx2=(x+bx)/2+26,my2=(y+by)/2+40,h=(40+28*Math.min(1,Math.abs(r)))*Math.sign(r);ia.set(mx2-ux*h,my2-uy*h,mx2+ux*h,my2+uy*h);il.setAttribute('x',mx2+38);il.setAttribute('y',my2+46)}else ia.set(0,0,0,0);o.na=na};
 return o}
/* سلك على سكتين والمجال خارج من الصفحة (هندسة مثال 1 في الكتاب) */
function railScene(svg,{labels=false}={}){const X1=900,T=150,Bm=530;let s='';for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=70+i*104,y=70+j*136;s+=`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${COL.B}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="4.5" fill="${COL.B}"/>`}
 svg.innerHTML=`<g opacity=".85">${s}</g><path d="M30 ${T}H${X1}V${Bm}H30" fill="none" stroke="#2f86c9" stroke-width="12" stroke-linejoin="round"/><g class="mv"><rect x="-13" y="${T-28}" width="26" height="${Bm-T+56}" rx="13" fill="#cf7a35"/></g><g class="d"></g><circle cx="${X1}" cy="340" r="52" fill="#fff" stroke="#1b1b22" stroke-width="5"/><text class="mt" x="${X1}" y="358" text-anchor="middle" style="fill:#0c1f45;font-size:54px;font-style:normal">A</text><g class="a"></g>
 <text class="mt" x="128" y="35" style="fill:${COL.B};font-size:52px" text-anchor="middle">B</text>${labels?`<path d="M44 ${T}V${Bm}M30 ${T}h28M30 ${Bm}h28" stroke="#1b1b22" stroke-width="3"/><rect x="18" y="305" width="70" height="66" fill="#fdf3dc"/><text class="mt" x="44" y="356" text-anchor="middle" style="font-size:50px">L</text>`:''}`;
 const mv=$('.mv',svg),dg=$('.d',svg),p=svgEl('path',{fill:'none'},dg),dots=[...Array(22)].map(()=>svgEl('circle',{r:9,fill:COL.I,stroke:'#fff','stroke-width':2.5},dg)),ag=$('.a',svg),va=arrow(ag,COL.v,11),ia=arrow(ag,COL.I,11);
 const vl=svgEl('text',{class:'mt',style:`fill:${COL.v};font-size:56px`,'text-anchor':'middle'},ag),il=svgEl('text',{class:'mt',style:`fill:${COL.I};font-size:56px`,'text-anchor':'middle'},ag);vl.textContent='v';il.textContent='I';let ph=0;
 return{dg,draw(dt,x,r){mv.setAttribute('transform',`translate(${x} 0)`);p.setAttribute('d',`M${x} ${T}V${Bm}H${X1}V${T}Z`);const len=p.getTotalLength();ph+=dt*r*210;dots.forEach((d,i)=>{const q=p.getPointAtLength((((ph+i*len/22)%len)+len)%len);d.setAttribute('cx',q.x);d.setAttribute('cy',q.y)});
  const on=Math.abs(r)>.05;va.set(x,300,x+r*130,300);ia.set(x-46,on?340-r*65:0,x-46,on?340+r*65:0);vl.setAttribute('x',x+r*165);vl.setAttribute('y',316);il.setAttribute('x',x-88);il.setAttribute('y',358);vl.style.visibility=il.style.visibility=on?'':'hidden'}}}


const LR=t=>`<span dir="ltr" style="unicode-bidi:isolate">${t}</span>`,N_=(n,c='')=>`<i class="n ${c}">${n}</i>`;
const HD=(t,en='')=>`<h2>${t}${en?`<small dir="ltr">${en}</small>`:''}</h2>`;
/* أشكال الكتاب: FIG يضيفها build.py من book_figures */
const IMG=(k,st,alt)=>`<img class="abs fig" src="${FIG[k]}" alt="${alt}" style="${st}">`;
const CAP=(n,t,st)=>`<p class="abs cap" style="${st}"><i></i><b>الشكل ${LR(n)}</b> ${t}</p>`;
/* مشهد ليلي داخل إطار صورة كصور الكتاب */
const NIGHT=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1738"/><stop offset="1" stop-color="#274a86"/></linearGradient></defs><rect x="-700" y="-200" width="3300" height="1400" fill="url(#sky)"/>`;

/* ============ 1 الغلاف ============ */
slide({name:'الغلاف',steps:0,auto:7,red:'cover',html:()=>`${SVG(1920,1080,'left:0;top:0','<defs><linearGradient id="cm"><stop offset=".36" stop-color="#fff"/><stop offset=".47" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="mk"><rect x="-200" y="-200" width="2120" height="1500" fill="url(#cm)"/></mask></defs><g mask="url(#mk)"><g class="fl" fill="none"></g><g class="pt"></g></g><g class="mag"></g>')}
 <div class="abs c0" style="right:110px;top:150px;font-size:42px;font-weight:600;color:var(--hl)">الفصل 4، الدرس ${LR('4-1')}</div>
 <h1 class="abs" style="right:110px;top:225px;width:830px;font-size:82px;color:#fff">التيار الكهربائي الناتج عن تغيّر المجالات المغناطيسية</h1>
 <p class="abs c2" style="right:110px;top:615px;font-size:38px;color:#fff">الفيزياء ${LR('3-2')}، الصف الثالث الثانوي</p>
 <div class="abs c3" style="right:110px;top:745px;color:#fff"><div style="font-size:60px;font-weight:600;color:var(--hl)">شذى حمدان</div><div style="font-size:38px;margin-top:6px">مدارس باب المعرفة</div></div>`,
 init(el){const c=[400,540],a=-.42,h=150,n=[c[0]+h*Math.sin(-a),c[1]-h*Math.cos(a)],s=[c[0]-h*Math.sin(-a),c[1]+h*Math.cos(a)],ls=fieldLines(...n,...s,22,2300),fl=$('.fl',el),pt=$('.pt',el);
  const ps=ls.map(p=>svgEl('path',{d:dPath(p),stroke:COL.B,'stroke-width':3.5,opacity:.75},fl));
  const par=ps.map((p,i)=>{const len=p.getTotalLength();return[...Array(Math.max(1,Math.min(5,Math.round(len/420))))].map((_,k,A)=>({p,len,s:len*(k+.5)/A.length+i*37,e:svgEl('polygon',{points:'15,0 -11,9 -6,0 -11,-9',fill:COL.B},pt)}))}).flat();
  const ax=(n[0]+s[0])/2,ay=(n[1]+s[1])/2,ang=Math.atan2(n[1]-s[1],n[0]-s[0])*57.2958+90;
  $('.mag',el).innerHTML=`<g transform="translate(${ax} ${ay}) rotate(${ang})"><rect x="-58" y="-195" width="116" height="195" rx="10" fill="#c4161c"/><rect x="-58" y="0" width="116" height="195" rx="10" fill="#1f4e9e"/><text class="mt" y="-75" text-anchor="middle" style="font-size:92px;font-style:normal;fill:#fff">N</text><text class="mt" y="130" text-anchor="middle" style="font-size:92px;font-style:normal;fill:#fff">S</text></g>`;
  return{enter(){const tl=gsap.timeline();ps.forEach((p,i)=>{const l=p.getTotalLength();tl.fromTo(p,{strokeDasharray:l,strokeDashoffset:l},{strokeDashoffset:0,duration:2.2,ease:'power2.inOut'},.2+(i%11)*.04)});tl.from(pt,{opacity:0,duration:1},1.9).from($('h1',el),{autoAlpha:0,x:-60,duration:1,ease:'power3.out'},.7).from($$('.c0,.c2,.c3',el),{autoAlpha:0,x:-40,duration:.8,stagger:.2,ease:'power3.out'},1.2)},
   tick(t,dt){for(const q of par){q.s=(q.s+dt*95)%q.len;const a=q.p.getPointAtLength(q.s),b=q.p.getPointAtLength(Math.min(q.len,q.s+4));if(q.s<q.len-4)q.r=Math.atan2(b.y-a.y,b.x-a.x)*57.3;q.e.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${q.r||0})`)}}}}});


/* ============ 2 اللغز ============ */
slide({name:'لغز الدراجة',steps:2,auto:6,html:()=>`${HD('مصباح يضيء بلا بطارية')}
 <div class="abs pic" style="left:70px;top:215px;width:1130px;height:720px"><svg viewBox="150 200 1300 828" width="1130" height="720">${NIGHT}<g class="st"></g><g class="c1" fill="#1c3a70"></g><g class="c2" fill="#142b57"></g><rect x="-700" y="860" width="3300" height="320" fill="#0b1738"/><g class="rd" stroke="#8fa9d4" stroke-width="7"></g><g class="bk"></g></svg></div>
 <div class="abs" style="right:110px;top:250px;width:560px"><p style="margin-bottom:36px">دراجة تسير ليلاً، ومصباحها مضيء، ولا توجد فيها بطارية.</p><p data-s="1" style="margin-bottom:46px">توقفت العجلة، <b>فانطفأ المصباح</b>.</p><p class="big" data-s="2" style="font-size:60px;color:var(--red)">من أين جاءت الكهرباء؟</p></div>
 <button class="btn abs tg" style="right:110px;top:850px">أوقفي الدراجة</button>`,
 init(el){const st=$('.st',el);for(let i=0;i<70;i++)svgEl('circle',{cx:(i*397)%1900,cy:(i*i*53)%520,r:1+(i%3)*.8,fill:'#eef3fc',opacity:.25+(i%4)*.15},st);
  const city=(g,base,sc,seed)=>{let d='';for(let r=0;r<2;r++)for(let i=0;i<14;i++){const x=r*1960+i*140,h=sc*(70+((i*seed)%7)*26);d+=`M${x} ${base}v${-h}h${104+(i%3)*14}v${h}z`}for(let r=0;r<2;r++){const x=r*1960+980;d+=`M${x-45} ${base}C${x-58} ${base-200*sc},${x-52} ${base-330*sc},${x-40} ${base-430*sc}C${x-34} ${base-310*sc},${x+34} ${base-310*sc},${x+40} ${base-430*sc}C${x+52} ${base-330*sc},${x+58} ${base-200*sc},${x+45} ${base}z`;const y=r*1960+420;d+=`M${y-60} ${base}L${y} ${base-400*sc}L${y+60} ${base}z`}svgEl('path',{d},g)};
  city($('.c1',el),862,1,5);city($('.c2',el),862,.55,3);const rd=$('.rd',el);for(let i=0;i<26;i++)svgEl('line',{x1:i*160,x2:i*160+80,y1:955,y2:955},rd);
  const b=bike($('.bk',el),{x:1230,y:748,k:1.28}),s={v:1};let p=0;const btn=$('.tg',el);const set=(on,d=1.6)=>{gsap.to(s,{v:on?1:0,duration:d,overwrite:true,ease:'power1.inOut'});btn.textContent=on?'أوقفي الدراجة':'حرّكي الدراجة'};btn.onclick=()=>set(btn.textContent.startsWith('حر'));
  return{steps:{1:(tl,ins)=>{if(ins){s.v=0;set(false,0)}else{set(false);tl.delay(1.3)}},2:(tl)=>{tl.from($('.big',el),{scale:.92,transformOrigin:'100% 50%',duration:.7},0)}},
   tick(t,dt){p+=dt*s.v*430;$('.c1',el).setAttribute('transform',`translate(${(p*.12)%1960-1960} 0)`);$('.c2',el).setAttribute('transform',`translate(${(p*.3)%1960-1960} 0)`);rd.setAttribute('transform',`translate(${p%160-1700} 0)`);b.move(dt,s.v)}}}});


/* ============ 3 الأهداف ============ */
slide({name:'الأهداف والمفردات',steps:4,auto:4,html:()=>`${HD('ماذا ستتعلمين اليوم؟')}
 <ol class="abs goals" style="right:110px;top:235px;width:1010px">${['توضيح كيف يولّد تغيّر المجال المغناطيسي تياراً كهربائياً','تحديد اتجاه التيار الحثي باليد اليمنى','تعريف القوة الدافعة الكهربائية الحثية','حل مسائل على سلك يتحرك في مجال مغناطيسي'].map((t,i)=>`<li data-s="${i+1}">${N_(i+1)}<span>${t}</span></li>`).join('')}</ol>
 <div class="abs vocab" style="left:110px;top:235px;width:590px"><h3><b class="tri"></b>المفردات</h3>${['الحث الكهرومغناطيسي','القاعدة الرابعة لليد اليمنى','القوة الدافعة الكهربائية الحثية','التيار الكهربائي الحثي'].map((t,i)=>`<p><span data-h="${i+1}">${t}</span></p>`).join('')}</div>`});

/* ============ 4 المختبر ============ */
const B5=.4,L5=.2,FULL5=.06;
slide({name:'المختبر',steps:5,auto:9,html:()=>`<div class="exp abs"><b>تجربة</b><span>حرّكي السلك وراقبي المؤشر</span></div>${SVG(1300,800,'left:70px;top:270px;transform:scale(.85);transform-origin:0 0','','lab')}
 <ol class="log">${[['السلك ساكن','لا يتولد تيار'],['يتحرك موازياً لخطوط المجال','لا يتولد تيار'],['يقطع خطوط المجال','يتولد تيار، وينعكس بانعكاس الحركة'],['يقطعها بسرعة أكبر','يتولد تيار أكبر']].map(([a,b],i)=>`<li>${N_(i+1)}<b>${a}</b><span data-a="${b}">؟</span></li>`).join('')}</ol>
 <p class="abs box" data-s="5" style="right:110px;top:694px;width:640px;font-size:34px;line-height:1.45;padding:14px 26px"><b class="cR">الخلاصة:</b> يتولد التيار <span data-h="5">عندما يقطع السلك خطوط المجال</span>.</p>
 <div class="abs" style="right:110px;top:832px;width:640px;display:flex;gap:10px">${['ساكن','موازٍ للمجال','يقطع المجال','أسرع'].map((t,i)=>`<button class="btn" style="padding:10px 18px;font-size:25px" data-m="${i+1}">${t}</button>`).join('')}</div>
 <p class="abs mute" style="right:110px;top:902px;width:640px;font-size:22px">يمكنك سحب السلك. نموذج مبسّط لمجال منتظم: <span class="m"><i>B = 0.40 T</i></span>، <span class="m"><i>L = 0.20 m</i></span></p>
 <div class="abs rd" style="left:735px;top:800px;width:330px;direction:ltr;text-align:left;font-size:34px;font-family:Stix;font-style:italic"></div>`,
 init(el){const svg=$('#lab',el),s=fieldScene(svg),lis=$$('.log li',el),rd=$('.rd',el);let mode=1,tm=0,drag=null,px=s.x,py=s.y,vx=0,vy=0,tx,ty,auto=true;
  const set=m=>{mode=m;tm=0;drag=null;$$('[data-m]',el).forEach(b=>b.classList.toggle('on',+b.dataset.m===m))};
  const fill=(k,ins)=>{const li=lis[k-1],sp=$('span',li);if(li.classList.contains('done'))return;li.classList.add('done');li.classList.remove('cur');sp.textContent=sp.dataset.a;if(!ins){gsap.from(sp,{autoAlpha:0,x:24,duration:.5});Snd.good()}};
  const run=k=>(tl,ins)=>{lis.forEach((l,i)=>l.classList.toggle('cur',i==k-1));set(k);for(let j=1;j<k;j++)fill(j,true);ins?fill(k,true):tl.call(()=>fill(k),null,2.6)};
  $$('[data-m]',el).forEach(b=>b.onclick=()=>set(+b.dataset.m));
  const pt=e=>{const m=svg.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)};
  s.hit.style.cursor='grab';s.hit.style.touchAction='none';s.hit.dataset.drag=1;
  s.hit.addEventListener('pointerdown',e=>{const p=pt(e);set(0);drag={dx:s.x-p.x,dy:s.y-p.y};tx=s.x;ty=s.y;s.hit.setPointerCapture(e.pointerId);e.preventDefault()});
  s.hit.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);tx=clamp(p.x+drag.dx,285,655);ty=clamp(p.y+drag.dy,165,470)});
  const up=()=>{drag=null;if(mode===0)mode=-1};s.hit.addEventListener('pointerup',up);s.hit.addEventListener('pointercancel',up);set(1);
  return{dbg:()=>({x:s.x,y:s.y,vx,vy,emf:s.emf,na:s.na}),steps:{1:run(1),2:run(2),3:run(3),4:run(4),5:(tl,ins)=>{for(let j=1;j<5;j++)fill(j,true);if(ins)set(3)}},tick(t,dt){tm+=dt;let X=s.x,Y=s.y;const k=Math.min(1,dt*6);
   if(mode===0&&drag){X=tx;Y=ty}else if(mode===1){X=s.x;Y=s.y}else if(mode===2){const g=470+150*Math.sin(tm*1.9);X=lerp(s.x,g,tm<.8?k:1);Y=s.y}else if(mode>=3){const w=mode===3?1.7:4.2,g=315+118*Math.sin(tm*w);X=s.x;Y=lerp(s.y,g,tm<.8?k:1)}
   /* 1 px = 1 mm */const nvx=(X-s.x)/dt/1000,nvy=-(Y-s.y)/dt/1000,f=mode===0?Math.min(1,dt*16):1;vx+=(nvx-vx)*f;vy+=(nvy-vy)*f;s.x=X;s.y=Y;if(mode<=1&&!drag){vx*=.8;vy*=.8}
   const emf=s.emf=B5*L5*vy;/* BLv sinθ، وθ بين v و B */const sp=Math.hypot(vx,vy);s.draw(dt,vx,vy,emf,FULL5,330);
   rd.innerHTML=`<span class="cV">v</span> = ${sp.toFixed(2)} <span style="font-style:normal">m/s</span><br>EMF = ${(Math.abs(emf)*1000).toFixed(0)} <span style="font-style:normal">mV</span>`}}}});


/* ============ 5 المفهوم ============ */
slide({name:'الحث الكهرومغناطيسي',steps:5,auto:7,html:()=>`${HD('كيف يتولد التيار؟','Electromagnetic Induction')}<div class="figs">${IMG('fig4-1_up','left:70px;top:270px;width:500px','السلك يتحرك إلى أعلى بين قطبي المغناطيس فينحرف مؤشر الجلفانومتر')}${IMG('fig4-1_down','left:590px;top:270px;width:500px','السلك يتحرك إلى أسفل فينحرف المؤشر في الاتجاه المعاكس')}<p class="abs" style="left:70px;top:745px;width:500px;text-align:center"><b>السلك إلى أعلى</b></p><p class="abs" style="left:590px;top:745px;width:500px;text-align:center"><b>السلك إلى أسفل</b></p>${CAP('4-1','عندما يتحرك السلك داخل المجال يتولد تيار، وينعكس اتجاهه بانعكاس الحركة.','left:70px;top:835px;width:1020px')}</div><div class="rw">${SVG(980,680,'left:90px;top:235px','','rail')}<p class="abs stt" style="left:90px;top:925px;width:980px;text-align:center;font-size:32px;direction:rtl"></p></div>
 <div class="abs" style="right:110px;top:225px;width:710px"><ol class="chain">${['يقطع السلك خطوط المجال.','يؤثر المجال بقوة في الشحنات داخل السلك.','تتحرك الشحنات، فيسري <b class="cI">تيار حثي</b> في الدائرة المغلقة.'].map((t,i)=>`<li data-s="${i+1}">${N_(i+1)}<span>${t}</span></li>`).join('')}</ol>
 <p class="box" data-s="4" style="margin:10px 0 22px"><b data-h="4">الحث الكهرومغناطيسي</b><br>توليد تيار كهربائي في دائرة مغلقة بحركة نسبية بين السلك والمجال المغناطيسي.</p>
 <p data-s="5">حركة السلك أو حركة المغناطيس: <b>النتيجة واحدة</b>.</p></div>`,
 init(el){const r=railScene($('#rail',el)),st=$('.stt',el);gsap.set($('.rw',el),{autoAlpha:0});return{steps:{2:tl=>tl.to($('.figs',el),{autoAlpha:0,duration:.35},0).to($('.rw',el),{autoAlpha:1,duration:.5},.3)},tick(t,dt){const c=t%6.8,sg=c<3.4?1:-1,u=c%3.4,a=u<2.4?u/2.4:1,pr=(a-Math.sin(2*Math.PI*a)/(2*Math.PI)),sp=u<2.4?(1-Math.cos(2*Math.PI*a))/2:0,x=sg>0?210+470*pr:680-470*pr;r.draw(dt,x,sg*sp);const s=sp<.05?'السلك ساكن: لا تيار':sg>0?'يتحرك السلك يميناً: يسري التيار فيه إلى أسفل':'يتحرك السلك يساراً: ينعكس التيار';if(st.textContent!==s)st.textContent=s}}}});


/* ============ 6 اليد اليمنى ============ */
slide({name:'القاعدة الرابعة لليد اليمنى',steps:5,auto:5,html:()=>`${HD('في أي اتجاه يسري التيار؟','Fourth Right-Hand Rule')}${SVG(1090,690,'left:60px;top:205px',`<image href="${FIG['fig4-2_magnets']}" x="0" y="10" width="620" height="668"/><image class="hd" href="${FIG['fig4-2_hand']}" x="600" y="70" width="480" height="557"/><g class="aB"></g><g class="aV"></g><g class="aI"></g>`,'hand')}${CAP('4-2','اليد اليمنى تحدد اتجاه التيار في السلك.','left:70px;top:905px;width:1040px')}
 <div class="abs" style="right:110px;top:225px;width:660px"><p style="margin-bottom:24px">ابسطي يدك اليمنى، ثم:</p><ol class="chain"><li data-s="1">${N_(1,'nV')}<span><b class="cV">الإبهام</b> مع حركة السلك ${V}</span></li><li data-s="2">${N_(2,'nB')}<span><b class="cB">الأصابع</b> مع المجال المغناطيسي ${B}</span></li><li data-s="3">${N_(3,'nI')}<span><b class="cI">العمودي على باطن الكف</b> نحو الخارج هو اتجاه التيار ${I}</span></li></ol></div>
 <p class="abs box" data-s="4" style="right:110px;top:680px;width:660px">ماذا لو انعكست حركة السلك؟</p><p class="abs" data-s="5" style="right:110px;top:800px;width:660px;padding:0 30px"><b class="cI">ينعكس اتجاه التيار:</b> يصبح في السلك إلى أسفل.</p>`,
 init(el){const o={v:0,b:0,i:0,d:1},gb=$('.aB',el),gv=$('.aV',el),gi=$('.aI',el),A=(g,c,w,p)=>{const a=arrow(g,c,w);return k=>{a.style.opacity=Math.abs(k)>.04?1:0;const[x1,y1,x2,y2]=p;k<0?a.set(x2,y2,x2-(x2-x1)*-k,y2-(y2-y1)*-k):a.set(x1,y1,x1+(x2-x1)*k,y1+(y2-y1)*k)}};
  /* الإحداثيات مأخوذة من أسهم الشكل الأصلي */
  const vs=[A(gv,COL.v,13,[410,331,552,354]),A(gv,COL.v,13,[734,371,999,421])],bs=[A(gb,COL.B,9,[203,353,278,258]),A(gb,COL.B,9,[366,385,445,277]),A(gb,COL.B,13,[734,371,867,85])],is=[A(gi,COL.I,13,[283,213,283,76]),A(gi,COL.I,13,[392,611,392,500]),A(gi,COL.I,13,[734,371,734,76])];
  gv.insertAdjacentHTML('beforeend',mt(575,372,'v',COL.v,58,'class="mt lv" text-anchor="start"'));gi.insertAdjacentHTML('beforeend',mt(228,160,'I',COL.I,58)+mt(436,575,'I',COL.I,58));const lv=gv.lastElementChild,li=[...gi.querySelectorAll('text')],hd=$('.hd',el);
  const pop=(k)=>tl=>tl.to(o,{[k]:1,duration:.9,ease:'power3.out'},.1);
  return{o,steps:{1:pop('v'),2:pop('b'),3:pop('i'),5:tl=>tl.to(o,{d:.22,duration:.5},0).to(o,{v:0,i:0,duration:.4,ease:'power2.in'},0).to(o,{v:-1,duration:.8,ease:'power3.out'},.5).to(o,{i:-1,duration:.8,ease:'power3.out'},1.2)},
   tick(){vs[0](o.v);vs[1](o.v>0?o.v:0);bs.forEach((f,j)=>f(j===2&&o.d<.6?0:o.b));is[0](o.i);is[1](o.i);is[2](o.i>0?o.i:0);hd.style.opacity=o.d;lv.style.opacity=Math.abs(o.v);li.forEach(t=>t.style.opacity=Math.abs(o.i))}}}});

/* ============ 7 بناء القانون ============ */
slide({name:'قانون القوة الدافعة الحثية',steps:5,auto:7,html:()=>`${HD('ما الذي يزيد القوة الدافعة الحثية؟','Induced EMF')}${SVG(1300,560,'left:60px;top:225px;transform:scale(.84);transform-origin:0 0','','law')}
 <div class="abs box" style="left:90px;top:722px;width:900px;height:158px"></div><div class="abs eq" style="left:130px;top:742px;font-size:108px"><span class="r">EMF</span> <span class="r">=</span> <span class="cB" data-s="1">B</span><span data-s="2">L</span><span class="cV" data-s="3">v</span><span data-s="4">&thinsp;<span class="r">sin</span> θ</span></div>
 <div class="abs" style="right:110px;top:205px;width:660px;direction:rtl">${[['B','شدة المجال','cB',2,10,1],['L','طول السلك','',5,25,1],['v','سرعة السلك','cV',1,9,.1],['θ','الزاوية بينهما','',0,90,1]].map(([m,t,c,a,b,s])=>`<label class="ctl"><span>${t} <span class="m ${c}">${m}</span></span><input type="range" aria-label="${t}" data-k="${m}" min="${a}" max="${b}" step="${s}" style="--c:${c=='cB'?COL.B:c=='cV'?COL.v:'#1b1b22'}"><output></output></label>`).join('')}
 <div style="margin-top:26px"><div style="font-size:30px;margin-bottom:14px">القوة الدافعة الحثية <span class="m" style="font-size:42px;color:var(--I);font-style:normal" id="ev"></span></div><div style="height:34px;border-radius:10px;background:#e9e6ee;direction:ltr;overflow:hidden"><div id="eb" style="height:100%;background:var(--I);border-radius:10px"></div></div></div></div>
 <div class="abs" data-s="5" style="right:110px;top:700px;width:740px"><p style="font-size:35px"><b data-h="5">القوة الدافعة الكهربائية الحثية</b> هي فرق الجهد المتولد بين طرفي السلك، وتقاس بوحدة الفولت <span class="m"><i>V</i></span>.</p><p style="font-size:35px;margin-top:8px">عند الحركة العمودية <span class="m"><i>sin 90° = 1</i></span>، فيصبح القانون <span class="m"><i>EMF</i> = BLv</span>.</p></div>
 <p class="abs hint" style="left:112px;top:893px;font-size:35px;font-weight:600;color:var(--red);width:900px"></p>`,
init(el){const s=fieldScene($('#law',el),{meter:false}),q={B:4,L:10,v:4,'θ':90},rs=$$('input',el),u={B:x=>(x/100).toFixed(2)+' T',L:x=>(x/100).toFixed(2)+' m',v:x=>(+x).toFixed(1)+' m/s','θ':x=>Math.round(x)+'°'};s.x=470;s.y=330;let ln=0;const h=$('.hint',el);
  const svg=$('#law',el),ex=svgEl('g',{},svg),comp=svgEl('line',{stroke:COL.v,'stroke-width':6,'stroke-dasharray':'10 12'},ex),arc=svgEl('path',{fill:'none',stroke:'#1b1b22','stroke-width':4},ex),th=svgEl('text',{class:'mt','text-anchor':'middle',style:'font-size:44px'},ex);th.textContent='θ';const base=svgEl('line',{stroke:'#1b1b22','stroke-width':3,'stroke-dasharray':'6 8'},ex);
  rs.forEach(r=>r.oninput=()=>{gsap.killTweensOf(q);q[r.dataset.k]=+r.value;h.textContent=''});
  const say=(tl,t,x)=>tl.call(()=>{h.textContent=x},null,t);
  const val=()=>q.B/100*q.L/100*q.v*Math.sin(q['θ']*Math.PI/180);
  return{val,q,steps:{1:tl=>{say(tl.to(q,{B:8,duration:1.4,ease:'power2.inOut'},.3),1.2,'ضاعفنا المجال، فتضاعفت EMF.')},2:tl=>{tl.set(q,{B:8},0);say(tl.to(q,{L:20,duration:1.4,ease:'power2.inOut'},.3),1.2,'ضاعفنا الطول داخل المجال، فتضاعفت EMF.')},3:tl=>{tl.set(q,{B:8,L:20},0);say(tl.to(q,{v:8,duration:1.4,ease:'power2.inOut'},.3),1.2,'ضاعفنا السرعة، فتضاعفت EMF.')},
   4:tl=>{tl.set(q,{B:8,L:20,v:8},0).to(q,{'θ':30,duration:1.5,ease:'power2.inOut'},.3);say(tl,1.5,'عند 30° تنخفض EMF إلى النصف.');tl.to(q,{'θ':0,duration:1.3,ease:'power2.inOut'},3.6);say(tl,4.6,'الحركة موازية للمجال، فتصبح EMF صفراً.')},5:tl=>{tl.to(q,{'θ':90,duration:1.1,ease:'power2.inOut'},0);say(tl,.8,'الحركة عمودية على المجال، فتكون EMF أكبر ما يمكن.')}},
   tick(t,dt){const n=Math.round(q.B);if(n!==ln){ln=n;s.setLines(n)}s.len=q.L/20;const a=q['θ']*Math.PI/180,e=val();s.draw(dt,q.v/9*Math.cos(a),q.v/9*Math.sin(a),e,.128,200);
    const ln2=q.v/9*200,X=s.x+ln2*Math.cos(a),Y=s.y-ln2*Math.sin(a);const sh=q['θ']>4&&q['θ']<86;ex.style.visibility=sh?'':'hidden';comp.setAttribute('x1',X);comp.setAttribute('x2',X);comp.setAttribute('y1',s.y);comp.setAttribute('y2',Y+12);base.setAttribute('x1',s.x);base.setAttribute('x2',s.x+215);base.setAttribute('y1',s.y);base.setAttribute('y2',s.y);arc.setAttribute('d',`M${s.x+70} ${s.y}A70 70 0 0 0 ${s.x+70*Math.cos(a)} ${s.y-70*Math.sin(a)}`);th.setAttribute('x',s.x+98*Math.cos(a/2));th.setAttribute('y',s.y-98*Math.sin(a/2)+14);
    rs.forEach(r=>{const k=r.dataset.k;if(document.activeElement!==r)r.value=q[k];r.closest('label').querySelector('output').textContent=u[k](q[k])});$('#ev',el).textContent=e.toFixed(3)+' V';$('#eb',el).style.width=clamp(e/.225,0,1)*100+'%'}}}});


/* ============ 8 المثال ============ */
slide({name:'مثال محلول',steps:5,auto:8,red:'none',html:()=>`<div class="exbox abs"><div class="exh"><b><i class="tri y"></i>مثال 1</b><span>كم فولتاً يولّد هذا السلك؟</span></div></div>${SVG(980,680,'left:120px;top:165px;transform:scale(.8);transform-origin:0 0','','ex')}
 <div class="abs" style="right:110px;top:160px;width:810px"><p style="font-size:34px;line-height:1.6">يتحرك سلك مستقيم طوله <span class="m"><i>0.20 m</i></span> بسرعة ثابتة <span class="m"><i>7.0 m/s</i></span> عمودياً على مجال مغناطيسي شدته <span class="m"><i>8.0 × 10<sup>−2</sup> T</i></span>. مقاومة الدائرة <span class="m"><i>0.50 Ω</i></span>. احسبي <span class="m"><i>EMF</i></span> والتيار واتجاهه.</p></div>
 <div class="abs" data-s="1" style="left:120px;top:735px;width:800px"><h3 class="sh">${N_(1)}المعلوم والمجهول</h3><div class="kn"><span class="m cB">B = <i>8.0 × 10<sup>−2</sup> T</i></span><span class="m">L = <i>0.20 m</i></span><span class="m cV">v = <i>7.0 m/s</i></span><span class="m">R = <i>0.50 Ω</i></span><span class="m cR"><i>EMF</i> = <i>?</i></span><span class="m cR">I = <i>?</i></span></div></div>
 <div class="abs" style="right:110px;top:395px;width:810px"><h3 class="sh" data-s="2">${N_(2)}إيجاد الكمية المجهولة</h3><div class="work"><div data-s="2"><span class="r">EMF</span> = <span class="cB">B</span>L<span class="cV">v</span> <span class="r">= (<span class="cB">8.0 × 10<sup>−2</sup></span>)(0.20)(<span class="cV">7.0</span>)</span></div><div data-s="3" style="margin-top:6px"><span class="r">EMF</span> = <span class="ans">0.11 V</span></div>
 <div data-s="4" style="margin-top:16px"><span class="cI">I</span> = <span class="frac"><span class="r">EMF</span><span>R</span></span> = <span class="frac r"><span>0.11</span><span>0.50</span></span> = <span class="ans">0.22 A</span></div></div></div>
 <div class="abs" data-s="5" style="right:110px;top:790px;width:810px"><h3 class="sh">${N_(3)}تحديد الاتجاه</h3><p style="font-size:34px;line-height:1.5">التيار إلى أسفل في السلك، أي <b class="cI">عكس عقارب الساعة</b> في الدائرة.</p></div>`,
 init(el){const svg=$('#ex',el),r=railScene(svg,{labels:true}),ag=$('.a',svg),o={i:0};const iv=$$('.a > *',svg);return{steps:{4:tl=>tl.to(o,{i:1,duration:.8},0),5:tl=>{tl.to(svg.querySelector('.d'),{opacity:.3,duration:.25,yoyo:true,repeat:3},0)}},tick(t,dt){const c=t%5,f=Math.min(1,c/.4,(5-c)/.4);r.draw(dt,210+96*c,1);ag.style.opacity=f;$('.mv',svg).style.opacity=f;r.dg.style.opacity=f*o.i;iv[1].style.opacity=iv[3].style.opacity=o.i}}}});


/* ============ 9 الميكروفون ============ */
slide({name:'الميكروفون',steps:4,auto:6,html:()=>`${HD('كيف يصبح الصوت تياراً؟','Microphone')}${SVG(1700,640,'left:70px;top:290px;transform:scale(.68);transform-origin:0 0',`<g class="wv" fill="none" stroke="#1f3f8f" stroke-width="6" stroke-linecap="round"></g>
 <g><path d="M420 60H880V150H500V470H880V560H420Z" fill="#7f9bb3"/><rect x="500" y="262" width="360" height="96" fill="#adc2d3"/><text class="mt" x="650" y="122" text-anchor="middle" style="font-size:54px;font-style:normal;fill:#0c1f45">S</text><text class="mt" x="650" y="534" text-anchor="middle" style="font-size:54px;font-style:normal;fill:#0c1f45">S</text><text class="mt" x="560" y="329" text-anchor="middle" style="font-size:54px;font-style:normal;fill:#0c1f45">N</text></g><g class="fb"></g>
 <g class="cone"><path d="M850 215V405" stroke="#4b5563" stroke-width="10"/><rect x="690" y="204" width="165" height="20" rx="6" fill="#4b5563"/><rect x="690" y="396" width="165" height="20" rx="6" fill="#4b5563"/><g class="wd"></g><path d="M850 215L1010 110M850 405L1010 510" stroke="#4b5563" stroke-width="9"/><path d="M1010 110Q1045 310 1010 510" fill="none" stroke="#4b5563" stroke-width="13" stroke-linecap="round"/></g>
 <g data-s="1">${tx(1450,612,'1. موجات صوتية',50)}</g><g data-s="2">${tx(1060,612,'2. غشاء يهتز',50)}</g><g data-s="3">${tx(650,612,'3. ملف يقطع المجال',50)}</g>
 <g data-s="4"><rect x="0" y="150" width="340" height="320" rx="20" fill="#fff" stroke="#b9b4c7" stroke-width="4"/><line x1="0" x2="340" y1="310" y2="310" stroke="#b9b4c7" stroke-width="3"/><path class="sg" fill="none" stroke="#7a1fa2" stroke-width="7" stroke-linejoin="round"/>${tx(190,612,'4. إشارة كهربائية',50)}</g>`,'mic')}
 ${IMG('fig4-4','right:60px;top:200px;width:590px','مقطع في الميكروفون: غشاء وملف ومغناطيس')}${CAP('4-4','مقطع في الميكروفون.','right:110px;top:800px;width:520px')}<div class="abs" style="right:110px;top:862px;display:flex;gap:16px"><button class="btn on" data-v=".55">صوت هادئ</button><button class="btn" data-v="1">صوت قوي</button></div>
 <p class="abs" data-s="4" style="left:110px;top:862px;width:1160px;font-size:35px">الجهد الناتج صغير، من رتبة <span class="m"><i>10<sup style="font-size:.65em">−3</sup> V</i></span>، لذلك يُضخَّم بأدوات إلكترونية.</p>`,
init(el){const fb=$('.fb',el),wd=$('.wd',el),wv=$('.wv',el);for(const x of[700,760,820]){arrow(fb,COL.B,5).set(x,258,x,156);arrow(fb,COL.B,5).set(x,362,x,464)}
  for(let i=0;i<5;i++)for(const y of[214,406])svgEl('circle',{cx:708+i*32,cy:y,r:14,fill:'#cf7a35',stroke:'#1b1b22','stroke-width':2.5},wd);const ws=[...Array(5)].map(()=>svgEl('path',{},wv)),sg=$('.sg',el),cone=$('.cone',el),s={a:.55},W=5.2,hist=[...Array(114)].map((_,i)=>.55*Math.cos(-W*i/60));
  $$('[data-v]',el).forEach(b=>b.onclick=()=>{gsap.to(s,{a:+b.dataset.v,duration:.5});$$('[data-v]',el).forEach(x=>x.classList.toggle('on',x===b))});
  /* الإزاحة x=A sin ωt والإشارة تتبع السرعة A cos ωt */
  return{tick(t,dt){cone.setAttribute('transform',`translate(${-20*s.a*Math.sin(W*t)} 0)`);ws.forEach((w,i)=>{const ph=((t*W/6.283/2+i/5)%1),x=1690-ph*600;w.setAttribute('d',`M${x} ${310-150}Q${x-52} 310 ${x} ${310+150}`);w.style.opacity=s.a*Math.min(1,ph*6,(1-ph)*6)});
   hist.unshift(s.a*Math.cos(W*t));if(hist.length>114)hist.pop();sg.setAttribute('d','M'+hist.map((h,i)=>`${340-i*3} ${(310-h*125).toFixed(1)}`).join('L'))}}}});


/* ============ 10 المولد ============ */
slide({name:'المولد الكهربائي',steps:2,auto:8,html:()=>`${HD('كيف يعمل المولد الكهربائي؟','Electric Generator')}${IMG('fig4-5','left:60px;top:235px;width:600px','ملف يدور بين قطبي مغناطيس فيضيء مصباح')}${CAP('4-5','يدور الملف داخل المجال، فيضيء المصباح.','left:70px;top:745px;width:580px')}
 ${SVG(900,760,'left:690px;top:225px;transform:scale(.6);transform-origin:0 0',`<g class="mg"><rect x="20" y="230" width="200" height="300" fill="#7f9bb3"/><rect x="680" y="230" width="200" height="300" fill="#7f9bb3"/><text class="mt" x="120" y="415" text-anchor="middle" style="font-size:100px;font-style:normal">N</text><text class="mt" x="780" y="415" text-anchor="middle" style="font-size:100px;font-style:normal">S</text><g class="f"></g></g><g class="co"><line x1="270" x2="630" y1="380" y2="380" stroke="#cf7a35" stroke-width="16"/><circle cx="270" cy="380" r="38" fill="#fff" stroke="#cf7a35" stroke-width="10"/><circle cx="630" cy="380" r="38" fill="#fff" stroke="#cf7a35" stroke-width="10"/></g><g class="sy"></g><circle cx="450" cy="380" r="9" fill="#1b1b22"/>`,'gen')}
 <p class="abs mute" style="left:690px;top:700px;width:540px;text-align:center;font-size:32px">منظر جانبي: مقطع في الملف</p>
 <ol class="abs chain" style="right:110px;top:215px;width:540px">${['يدور الملف، فيقطع خطوط المجال.','ينعكس التيار فيه كل نصف دورة.','تتحول الطاقة الميكانيكية إلى طاقة كهربائية.'].map((t,i)=>`<li>${N_(i+1)}<span>${t}</span></li>`).join('')}</ol>
 ${SVG(790,330,'right:110px;top:545px;transform:scale(.684);transform-origin:100% 0','<line x1="0" x2="790" y1="165" y2="165" stroke="#b9b4c7" stroke-width="4"/><path class="gr" fill="none" stroke="#7a1fa2" stroke-width="9" stroke-linejoin="round"/><circle class="gp" r="15" fill="#7a1fa2"/>','gg')}
 <p class="abs mute" style="right:110px;top:775px;width:540px;font-size:30px">التيار في الملف مع الزمن</p>
 <div class="abs" style="left:690px;top:765px;width:540px;display:flex;justify-content:center;gap:16px"><button class="btn on" data-g="c">يدور الملف</button><button class="btn" data-g="m">يدور المغناطيس</button></div>
 <p class="abs box" data-s="2" style="left:70px;right:110px;top:862px;text-align:center;padding:14px 30px">ثبت الملف ودار المغناطيس، فتولد التيار نفسه: <b data-h="2">المهم هو الحركة النسبية</b>.</p>`,
 init(el){const g=$('#gen',el),f=$('.f',g);for(const y of[270,325,380,435,490])arrow(f,COL.B,5).set(232,y,668,y);let mode='c',ph=0;const mg=$('.mg',g),co=$('.co',g),sy=$('.sy',g),hist=[...Array(250)].map((_,i)=>Math.cos(-1.5*i/60)),gr=$('.gr',el),gp=$('.gp',el);
  const sym=[0,1].map(()=>{const k=svgEl('g',{},sy);k.innerHTML=`<circle r="13" fill="${COL.I}"/><path d="M-15-15L15 15M15-15L-15 15" stroke="${COL.I}" stroke-width="8" stroke-linecap="round"/>`;return k});
  const set=m=>{mode=m;$$('[data-g]',el).forEach(b=>b.classList.toggle('on',b.dataset.g===m))};$$('[data-g]',el).forEach(b=>b.onclick=()=>set(b.dataset.g));let am=0,ac=0;
  return{dbg:()=>({am,ac,e:hist[0]}),steps:{1:()=>set('m')},tick(t,dt){const d=dt*1.5;if(mode==='c')ac+=d;else am-=d;/* الزاوية النسبية */ph=ac-am;const e=Math.cos(ph);
   mg.setAttribute('transform',`rotate(${-am*57.2958} 450 380)`);co.setAttribute('transform',`rotate(${-ac*57.2958} 450 380)`);
   sym.forEach((k,i)=>{const s=i?1:-1,X=450+s*180*Math.cos(ac),Y=380-s*180*Math.sin(ac),q=e*s;k.setAttribute('transform',`translate(${X} ${Y}) scale(${Math.sqrt(Math.abs(e))})`);k.children[0].style.display=q<0?'':'none';k.children[1].style.display=q>0?'':'none'});
   hist.unshift(e);if(hist.length>250)hist.pop();gr.setAttribute('d','M'+hist.map((h,i)=>`${760-i*3} ${(165-h*120).toFixed(1)}`).join('L'));gp.setAttribute('cx',760);gp.setAttribute('cy',165-e*120)}}}});

/* ============ 11 التقويم ============ */
const Q=[{q:'سلك يتحرك بموازاة خطوط المجال المغناطيسي. ما مقدار القوة الدافعة الكهربائية الحثية؟',o:['أكبر ما يمكن','صفر','تعتمد على السرعة فقط'],a:1,w:`السلك لا يقطع خطوط المجال. الزاوية بين ${V} و${B} صفر، و<span class="m"><i>sin 0° = 0</i></span>.`},
 {q:'سلك طوله <span class="m"><i>0.5 m</i></span> يتحرك بسرعة <span class="m"><i>20 cm/s</i></span> عمودياً على مجال شدته <span class="m"><i>0.4 T</i></span>. ما مقدار EMF؟',o:['4 V','0.04 V','0.1 V'],a:1,ltr:1,w:`نحوّل السرعة أولاً: <span class="m"><i>20 cm/s = 0.20 m/s</i></span>، ثم <span class="m"><i>0.4 × 0.5 × 0.20 = 0.04 V</i></span>.`},
 {q:'المجال نحو اليمين والسلك يتحرك إلى أعلى. ما اتجاه التيار الحثي؟',o:['خارج من الصفحة','لا يتولد تيار','داخل إلى الصفحة'],a:2,w:'الإبهام إلى أعلى والأصابع نحو اليمين، فيتجه باطن الكف إلى داخل الصفحة.'}];
slide({name:'تقويم سريع',steps:5,auto:7,red:'band',bg:'#fdf3dc',html:()=>`<h2 class="onred">اختبري فهمك</h2><div class="abs cnt" style="left:110px;top:62px;font-size:38px;color:#fff"></div><div class="qz abs" style="right:110px;top:215px;width:1020px"></div>${SVG(600,600,'left:110px;top:230px','<g class="l"></g><g class="w"></g>','qd')}<p class="abs why" style="right:110px;top:822px;width:1020px;font-size:36px;visibility:hidden"></p>`,
 init(el){const z=$('.qz',el),why=$('.why',el),d=$('#qd',el),gl=$('.l',d),gw=$('.w',d);let cur=0,done=false;
  const draw=k=>{gl.innerHTML='';gw.innerHTML='';if(k!==1)for(const y of[80,190,300,410,520])arrow(gl,COL.B,6).set(20,y,580,y);else for(let i=0;i<5;i++)for(let j=0;j<5;j++){svgEl('circle',{cx:60+i*120,cy:60+j*120,r:14,fill:'none',stroke:COL.B,'stroke-width':3},gl);svgEl('circle',{cx:60+i*120,cy:60+j*120,r:5,fill:COL.B},gl)}
   gw.innerHTML=k===1?`<rect x="-13" y="120" width="26" height="360" rx="13" fill="#cf7a35"/>`:`<circle r="44" fill="#cf7a35" stroke="#1b1b22" stroke-width="5"/><g class="sy" style="visibility:hidden"><path d="M-20-20L20 20M20-20L-20 20" stroke="#0c1f45" stroke-width="10" stroke-linecap="round"/></g>`;const a=arrow(gw,COL.v,12);k===0?a.set(52,0,170,0):k===1?a.set(20,300,140,300):a.set(0,-52,0,-170);gw.insertAdjacentHTML('beforeend',k===0?mt(205,18,'v',COL.v,60):k===1?mt(175,318,'v',COL.v,60):mt(44,-130,'v',COL.v,60))};
  const show=k=>{cur=k;done=false;$('.cnt',el).textContent=`السؤال ${k+1} من 3`;why.style.visibility='hidden';z.innerHTML=`<p style="font-size:42px;line-height:1.5;margin-bottom:30px;min-height:126px">${Q[k].q}</p>`+Q[k].o.map((t,i)=>`<button class="opt" data-o="${i}"><em>${"ABC"[i]}</em><span ${Q[k].ltr?'dir="ltr"':''}>${t}</span></button>`).join('');draw(k);$$('.opt',z).forEach(b=>b.onclick=()=>pick(+b.dataset.o));gsap.from($$('.opt',z),{autoAlpha:0,x:-40,stagger:.1,duration:.45,clearProps:'all'})};
  const pick=i=>{if(done)return;const ok=i===Q[cur].a,b=$$('.opt',z);if(!ok){b[i].classList.add('bad');b[i].disabled=true;Snd.bad();gsap.fromTo(b[i],{x:-10},{x:0,duration:.5,ease:'elastic.out(1,.3)'});return}reveal(true)};
  const reveal=(snd)=>{if(done)return;done=true;const b=$$('.opt',z);b.forEach(x=>x.disabled=true);b[Q[cur].a].classList.add('good');why.innerHTML=Q[cur].w;why.style.visibility='';gsap.from(why,{opacity:0,y:14,duration:.45});const sy=$('.sy',gw);if(sy&&cur===2)sy.style.visibility='';if(snd)Snd.good()};
  show(0);return{pick,steps:{1:(t,i)=>reveal(!i),2:()=>show(1),3:(t,i)=>reveal(!i),4:()=>show(2),5:(t,i)=>reveal(!i)},tick(t){const c=(t%3)/3,e=Math.min(1,c*8,(1-c)*8);gw.style.opacity=e;gw.setAttribute('transform',cur===0?`translate(${120+230*c} 300)`:cur===1?`translate(${100+260*c} 0)`:`translate(300 ${470-230*c})`)}}}});


/* ============ 12 الخاتمة ============ */
slide({name:'حل اللغز',steps:5,auto:5,html:()=>`${HD('من أين جاءت كهرباء المصباح؟')}<div class="abs pic" style="left:70px;top:215px;width:900px;height:660px"><svg id="fin" viewBox="0 0 940 690" width="900" height="660">${NIGHT}<rect x="-60" y="623" width="1100" height="120" fill="#0b1738"/><g class="bk"></g><circle class="hl" r="70" fill="none" stroke="#ffe600" stroke-width="6"/></svg></div>
 ${SVG(8,420,'right:129px;top:245px','<path class="ln" d="M4 0V400" stroke="#c9c5d6" stroke-width="5"/>')}
 <ol class="abs chain" style="right:110px;top:225px;width:800px">${['تدير العجلة مغناطيساً بجوار ملف داخل مولد الدراجة.','حركة نسبية: خطوط المجال تُقطع.',`تتولد قوة دافعة كهربائية حثية:<br><span class="m" style="font-size:52px;line-height:1.3"><i>EMF</i> = <span class="cB">B</span>L<span class="cV">v</span> <i>sin</i> θ</span>`,'يسري <b class="cI">تيار حثي</b>، فيضيء المصباح.'].map((t,i)=>`<li data-s="${i+1}">${N_(i+1)}<span>${t}</span></li>`).join('')}</ol>
 <p class="abs box" data-s="5" style="right:110px;top:715px;width:800px">ومصدر الطاقة الأول: <b data-h="5">الطاقة الكيميائية المختزنة</b> في جسم راكب الدراجة.</p>
 <p class="abs mute" style="right:110px;top:912px;width:1700px;font-size:24px">المرجع: الفيزياء ${LR('3-2')}، التعليم الثانوي، نظام المسارات، السنة الثالثة. المركز الوطني للمناهج، طبعة 1447هـ، ص 105–114.</p>`,
 init(el){const svg=$('#fin',el),b=bike($('.bk',svg),{x:760,y:520,k:1.12}),hl=$('.hl',svg),ln=$('.ln',el),o={l:0,v:.15};hl.setAttribute('cx',760-233*1.12);hl.setAttribute('cy',520-89*1.12);
  gsap.set(ln,{strokeDasharray:400,strokeDashoffset:400});const st={};[1,2,3,4].forEach(k=>st[k]=tl=>{tl.to(ln,{strokeDashoffset:400-[10,112,206,345][k-1],duration:.6},0).to(o,{v:[.35,.5,.75,1][k-1],duration:.8},0)});
  return{steps:st,tick(t,dt){b.move(dt,o.v);hl.setAttribute('r',66+6*Math.sin(t*4))}}}});

start();
