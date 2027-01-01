const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),o=process.argv.slice(2);
const mk=async()=>{const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/page.html');await p.evaluate(()=>Promise.all([400,700,900].flatMap(w=>[document.fonts.load(w+' 40px C','ابج'),document.fonts.load(w+' 40px C','123')])));return p};
const shot=async(p,t,f)=>{const d=await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},t);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))};
const p0=await mk(),I=await p0.evaluate(()=>({Q,END}));
if(o[0]=='cues'){let i=0;for(const c of I.Q)await shot(p0,c.b-.15,`t${String(i++).padStart(2,'0')}.jpg`)}
else{const N=Math.round(I.END*25);await Promise.all([0,1,2,3].map(async w=>{const p=await mk();for(let i=w;i<N;i+=4)await shot(p,i/25,`frames/${String(i).padStart(5,'0')}.jpg`)}))}
await b.close()})()
