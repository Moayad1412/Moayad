'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg',COL={B:'#0a9440',v:'#e0252b',I:'#7a1fa2'};
const svgEl=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
/* سهم متجه قابل للتحديث كل إطار */
function arrow(p,color,w=7){const g=svgEl('g',{},p),l=svgEl('line',{stroke:color,'stroke-width':w,'stroke-linecap':'round'},g),h=svgEl('polygon',{fill:color},g);
 g.set=(x1,y1,x2,y2)=>{const d=Math.hypot(x2-x1,y2-y1);g.style.visibility=d<w*1.2?'hidden':'';if(d<w*1.2)return;const ux=(x2-x1)/d,uy=(y2-y1)/d,s=Math.min(w*3.2,d),bx=x2-ux*s,by=y2-uy*s,k=s*.48;
  l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',bx);l.setAttribute('y2',by);h.setAttribute('points',`${x2},${y2} ${bx-uy*k},${by+ux*k} ${bx+uy*k},${by-ux*k}`)};return g}
/* خطوط مجال قضيب مغناطيسي: تتبّع عددي لمجال قطبين، من N إلى S */
function fieldLines(nx,ny,sx,sy,n,lim){const out=[];for(let i=0;i<n;i++){const a=(i+.5)/n*2*Math.PI;let x=nx+14*Math.cos(a),y=ny+14*Math.sin(a),pts=[[x,y]];
 for(let k=0;k<900;k++){const f=(x,y)=>{const a=x-nx,b=y-ny,c=x-sx,d=y-sy,r1=Math.hypot(a,b)**3,r2=Math.hypot(c,d)**3;let u=a/r1-c/r2,v=b/r1-d/r2,m=Math.hypot(u,v)||1;return[u/m,v/m]};
  const h=8,[u,v]=f(x,y),[u2,v2]=f(x+u*h/2,y+v*h/2);x+=u2*h;y+=v2*h;if(k%2==0)pts.push([x,y]);if(Math.hypot(x-sx,y-sy)<14)break;if(Math.hypot(x-nx,y-ny)>lim)break}out.push(pts)}return out}
const dPath=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');
/* الصوت: مكتوم افتراضياً ولا يبدأ إلا بطلب المستخدم */
const Snd={on:false,ctx:null,tone(f,d,g=.05,type='sine',when=0){if(!this.on)return;const c=this.ctx,o=c.createOscillator(),a=c.createGain(),t=c.currentTime+when;o.type=type;o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(c.destination);o.start(t);o.stop(t+d)},
 step(){this.tone(620,.12,.03)},move(){this.tone(330,.35,.035);this.tone(495,.4,.025,'sine',.07)},good(){this.tone(660,.25,.05);this.tone(990,.4,.05,'sine',.12)},bad(){this.tone(220,.3,.045,'triangle')},
 toggle(){this.on=!this.on;if(this.on){this.ctx=this.ctx||new(window.AudioContext||window.webkitAudioContext)();this.ctx.resume();this.step()}}};
const slides=[];const slide=d=>slides.push(d);
/* الشريط الأحمر: يتحول شكله بين الشرائح كعناصر صفحات الكتاب */
const RED={cover:{w:1230,a:0,h:1900},corner:{w:225,a:0,h:190},band:{w:1920,a:168,h:168},none:{w:30,a:0,h:0}},red={...RED.cover};
const drawRed=()=>{const{w,a,h}=red,x=1920-w;$('#red path').setAttribute('d',`M1920 0H${x}V${a}C${x+.25*w} ${a+.75*(h-a)} ${x+.6*w} ${h} 1920 ${h}Z`);$('#red .o').setAttribute('d',$('#red path').getAttribute('d'))};
const Deck={i:-1,step:0,inst:null,el:null,frozen:false,auto:false,t:0,
 build(i,step,enter){const d=slides[i],el=document.createElement('section');el.className='slide';el.dataset.i=i;el.setAttribute('aria-label',d.name);el.innerHTML=d.html();
  $('#deck').append(el);this.el=el;this.i=i;this.step=0;this.t=0;
  $$('[data-s]',el).forEach(e=>gsap.set(e,{autoAlpha:0}));$$('[data-h]',el).forEach(e=>e.classList.add('hl'));
  gsap.to(red,{...RED[d.red||'corner'],duration:enter?1:.01,ease:'power3.inOut',overwrite:true,onUpdate:drawRed});gsap.to('#stage',{backgroundColor:d.bg||'#ffffff',duration:enter?.8:.01,overwrite:'auto'});
  this.inst=d.init?d.init(el)||{}:{};
  if(enter&&this.inst.enter)this.inst.enter();
  for(let k=1;k<=step;k++)this.play(k,true);this.ui()},
 play(k,instant){this.step=k;const tl=gsap.timeline(),els=$$(`[data-s="${k}"]`,this.el);
  if(els.length)tl.fromTo(els,{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.55,stagger:.12,ease:'power2.out'});
  const hs=$$(`[data-h="${k}"]`,this.el);if(hs.length)tl.fromTo(hs,{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%',duration:.8,ease:'power1.inOut'},.35);
  const f=this.inst.steps&&this.inst.steps[k];if(f)f(tl,instant);if(instant)tl.progress(1)},
 clear(){$$('.slide').forEach(e=>{gsap.killTweensOf([e,...$$('*',e)]);e.remove()})},
 go(i,step=0){if(i<0||i>=slides.length)return;this.freeze(false);const old=this.el,dir=i>this.i?1:-1;$$('.slide').forEach(e=>{if(e!==old)e.remove()});
  const first=this.i<0;this.build(i,step,true);const el=this.el;try{location.replace('#'+(i+1))}catch(e){}
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  gsap.to('#bg',{x:i*34,y:Math.sin(i*1.3)*60,rotation:i*2.2,duration:1.5,ease:'power3.inOut',transformOrigin:'50% 50%'});
  if(old&&!first){Snd.move();old.style.pointerEvents='none';const D=calm?.25:.75;
   gsap.to(old,{x:calm?0:dir*520,scale:calm?1:.94,autoAlpha:0,duration:D*.75,ease:'power2.in',onComplete:()=>{gsap.killTweensOf($$('*',old));old.remove()}});
   gsap.fromTo(el,{x:calm?0:-dir*620,autoAlpha:0},{x:0,autoAlpha:1,duration:D,delay:D*.4,ease:'power3.out',clearProps:'transform'})}},
 next(){if(this.step<slides[this.i].steps){this.freeze(false);Snd.step();this.play(this.step+1);this.ui()}else if(this.i<slides.length-1)this.go(this.i+1);else this.setAuto(false)},
 prev(){if(this.step>0){this.freeze(false);const i=this.i,s=this.step-1;this.clear();this.build(i,s,false)}else if(this.i>0)this.go(this.i-1,slides[this.i-1].steps)},
 replay(){this.freeze(false);const i=this.i;this.clear();this.build(i,0,true)},
 freeze(f){this.frozen=f;gsap.globalTimeline.paused(f);$('#bPause').classList.toggle('on',f)},
 setAuto(a){this.auto=a;this.at=0;$('#bAuto').classList.toggle('on',a)},
 ui(){$('#num').textContent=`${this.i+1} / ${slides.length}`;$$('#wire button').forEach((b,k)=>{b.className=k<this.i?'past':k==this.i?'cur':'';b.toggleAttribute('aria-current',k==this.i)});
  $('#wire .fill').style.width=Math.min(1,(this.i+this.step/(slides[this.i].steps+1))/(slides.length-1))*100+'%';this.at=0},
 tick(dt){if(this.frozen)return;this.t+=dt;if(this.inst&&this.inst.tick)this.inst.tick(this.t,dt);if(this.auto){this.at+=dt;if(this.at>(slides[this.i].auto||6)){this.at=0;this.next()}}}};
function start(){
 const fit=()=>{const s=Math.min(innerWidth/1920,innerHeight/1080);$('#stage').style.transform=`scale(${s}) translate(-50%,-50%)`};fit();addEventListener('resize',fit);
 const bg=$('#bg');fieldLines(1360,560,1360,1120,26,1500).forEach(p=>svgEl('path',{d:dPath(p),fill:'none',stroke:COL.B,'stroke-width':2.5},bg));
 const w=$('#wire');slides.forEach((d,k)=>{const b=document.createElement('button');b.style.right=k/(slides.length-1)*100+'%';b.title=d.name;b.setAttribute('aria-label',`${k+1}: ${d.name}`);b.onclick=()=>{Deck.go(k);b.blur()};w.append(b)});
 const act={bNext:()=>Deck.next(),bPrev:()=>Deck.prev(),bReplay:()=>Deck.replay(),bPause:()=>Deck.freeze(!Deck.frozen),bAuto:()=>Deck.setAuto(!Deck.auto),
  bSound:()=>{Snd.toggle();$('#bSound').classList.toggle('on',Snd.on);$('#bSound .off').style.display=Snd.on?'none':'';$('#bSound .onw').style.display=Snd.on?'':'none'},
  bFull:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{}),bHelp:()=>$('#help').classList.toggle('open')};
 for(const k in act)$('#'+k).onclick=e=>{act[k]();e.currentTarget.blur()};$('#help').onclick=()=>$('#help').classList.remove('open');
 addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,f=document.activeElement;if(f&&f.type==='range'&&k.startsWith('Arrow'))return;if(f&&f.tagName==='BUTTON'&&(k===' '||k==='Enter'))return;
  if($('#help').classList.contains('open')&&k==='Escape')return $('#help').classList.remove('open');
  const c=e.code;let a=['ArrowLeft','ArrowDown','PageDown',' ','Enter'].includes(k)?'bNext':['ArrowRight','ArrowUp','PageUp','Backspace'].includes(k)?'bPrev':{KeyR:'bReplay',KeyP:'bPause',KeyA:'bAuto',KeyM:'bSound',KeyF:'bFull',KeyH:'bHelp'}[c];
  if(k==='Home')Deck.go(0);else if(k==='End')Deck.go(slides.length-1);else if(a)act[a]();else return;e.preventDefault()});
 // اللمس: سحب للتنقل، ونقرة قصيرة للتقدم (الربع الأيمن للرجوع)
 let tx=null,ty0=0,tt=0;
 addEventListener('touchstart',e=>{const t=e.touches[0];tx=e.touches.length>1||e.target.closest('[data-drag],input,button,#help,#bar')?null:t.clientX;ty0=t.clientY;tt=e.timeStamp},{passive:true});
 addEventListener('touchend',e=>{if(tx===null)return;const t=e.changedTouches[0],d=t.clientX-tx,v=t.clientY-ty0,x0=tx;tx=null;
  if(Math.abs(d)>45&&Math.abs(d)>Math.abs(v))d>0?Deck.next():Deck.prev();
  else if(Math.hypot(d,v)<12&&e.timeStamp-tt<500)x0>innerWidth*.75?Deck.prev():Deck.next()},{passive:true});
 $('#mNext').onclick=()=>Deck.next();$('#mPrev').onclick=()=>Deck.prev();
 gsap.ticker.lagSmoothing(500,33);let last=performance.now();gsap.ticker.add(()=>{const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;Deck.tick(dt)});
 const h=parseInt(location.hash.slice(1));Deck.go(h>=1&&h<=slides.length?h-1:0)}
