/* نور - features.js : يضاف فوق index.html بدون تغيير الكود الأصلي */
(()=>{
const day=(d=new Date())=>d.toLocaleDateString('en-CA');
const hm=(d=new Date())=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
const TUN=[36.8065,10.1815];
const pos=()=>new Promise(r=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>r([p.coords.latitude,p.coords.longitude]),()=>r(TUN),{timeout:7000}):r(TUN));
const getLoc=async()=>{let l=store.get('loc');if(!l){l=await pos();store.set('loc',l);}return l;};
document.head.insertAdjacentHTML('beforeend',`<style>
.big b,.stats b{font-family:var(--ar)}
.tsel{display:flex;gap:8px;overflow-x:auto;padding:6px 2px;justify-content:flex-start}
.tsel .chip{white-space:nowrap;font-family:var(--ar);font-size:18px}
.dtx{font-family:var(--ar);font-size:34px;color:var(--accent);margin:4px 0}
.pt{display:flex;justify-content:space-between;padding:14px 18px;margin:8px 0;background:var(--card);border:1px solid var(--line);border-radius:14px;font-family:var(--ar);font-size:22px}
.pt.nx{background:var(--teal);color:var(--cr)}
.cmp{width:260px;margin:20px auto}.cmp svg{width:100%}
.act{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.act button{padding:6px 12px;border-radius:99px;border:1px solid var(--line);background:var(--bg);font-size:13px}
.sbtn{width:100%;padding:10px;border-radius:12px;border:1px solid var(--accent);background:none;margin:4px 0 8px}
</style>`);
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-fire" viewBox="0 0 24 24"><path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/></symbol></svg>');
TILES.push(['prayer','مواقيت الصلاة','sun'],['qibla','القبلة','kaaba']);

/* ---- السلسلة (streak) ---- */
const mark=()=>{const s=store.get('streak')||[],d=day();if(!s.includes(d)){s.push(d);store.set('streak',s.slice(-400));}};
const streak=()=>{const s=new Set(store.get('streak')||[]);let d=new Date(),c=0;if(!s.has(day(d)))d.setDate(d.getDate()-1);while(s.has(day(d))){c++;d.setDate(d.getDate()-1);}return c;};
document.addEventListener('click',e=>{if(e.target.closest('.ct,.big'))mark();},true);

/* ---- الرئيسية: متابعة القراءة + السلسلة + APK مباشر ---- */
const _rh=renderHome;
renderHome=function(){
  _rh();
  const last=store.get('last'),st=streak();
  let h='';
  if(last)h+=`<div class="rem-banner"><div><b>متابعة القراءة</b><small>${esc(last.name)} · الآية ${nd(last.i+1)}</small></div><button class="go-btn" id="goLast">تابع</button></div>`;
  h+=`<div class="rem-banner"><div><b>${nd(st)} يوم متتالي</b><small>سلسلة الأذكار والسبحة، حافظ عليها</small></div><svg class="ic" style="width:30px;height:30px;color:var(--gold)"><use href="#i-fire"/></svg></div>`;
  $('.grid').insertAdjacentHTML('beforebegin',h);
  if($('#goLast'))$('#goLast').onclick=async()=>{const l=await getSurahs();openSurah(last.n,l,last.i);};
  const a=$('.apk-card');
  if(a){a.href='https://github.com/SamiraWannassi/Nour-Almoslem-/releases/latest/download/Nour.apk';a.setAttribute('download','Nour.apk');a.removeAttribute('target');}
};

/* ---- السبحة بأنواع الأذكار ---- */
const DK=[['sub','سبحان الله'],['ham','الحمد لله'],['akb','الله أكبر'],['lil','لا إله إلا الله'],['ist','أستغفر الله'],['sal','اللهم صل على محمد'],['haw','لا حول ولا قوة إلا بالله']];
renderTasbih=function(){
  head('السبحة',()=>nav('home'));
  const st=Object.assign({target:33,cur:'sub',by:{}},store.get('tasbih2')||{});
  const g=()=>st.by[st.cur]||(st.by[st.cur]={cycle:0,cycles:0,total:0});
  const C=2*Math.PI*108;
  app.innerHTML=`<div class="tas"><div class="tsel">${DK.map(([k,t])=>`<button class="chip" data-d="${k}" aria-pressed="${st.cur===k}">${t}</button>`).join('')}</div>
  <div class="dtx" id="dt"></div>
  <div class="tgt">${[33,100,1000].map(n=>`<button class="chip" data-t="${n}" aria-pressed="${st.target===n}">${nd(n)}</button>`).join('')}<input id="cu" type="number" min="1" placeholder="عدد آخر"></div>
  <div class="ring"><svg viewBox="0 0 256 256"><circle class="tr" cx="128" cy="128" r="108"/><circle class="pg" id="pg" cx="128" cy="128" r="108" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><button class="big" id="go" aria-label="تسبيح"><b id="c"></b><span id="of"></span></button></div>
  <div class="badge" id="bd" role="status">أتممت الدورة ✓</div>
  <div class="stats"><div><b id="cy"></b><small>دورات</small></div><div><b id="tt"></b><small>الإجمالي</small></div></div>
  <div class="tgt"><button class="icon" id="r1" style="padding:0 16px">دورة جديدة</button><button class="icon" id="r2" style="padding:0 16px">تصفير الكل</button></div></div>`;
  const save=()=>store.set('tasbih2',st);
  const upd=()=>{const s=g();$('#dt').textContent=(DK.find(d=>d[0]===st.cur)||[])[1];$('#c').textContent=nd(s.cycle);$('#of').textContent='من '+nd(st.target);$('#cy').textContent=nd(s.cycles);$('#tt').textContent=nd(s.total);$('#pg').style.strokeDashoffset=C*(1-Math.min(1,s.cycle/st.target));};
  $('#go').onclick=()=>{const s=g();s.cycle++;s.total++;
    if(s.cycle>=st.target){s.cycles++;s.cycle=0;navigator.vibrate&&navigator.vibrate([120,60,120]);const b=$('#bd');b.classList.add('on');setTimeout(()=>b.classList.remove('on'),2200);}
    else navigator.vibrate&&navigator.vibrate(15);save();upd();};
  const setT=n=>{if(n>0){st.target=n;Object.values(st.by).forEach(s=>s.cycle=0);save();renderTasbih();}};
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setT(+b.dataset.t));
  document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{st.cur=b.dataset.d;save();renderTasbih();});
  $('#cu').onchange=e=>setT(parseInt(e.target.value));
  $('#r1').onclick=()=>{g().cycle=0;save();upd();};
  $('#r2').onclick=()=>{st.by[st.cur]={cycle:0,cycles:0,total:0};save();upd();};
  upd();
};

/* ---- مواقيت الصلاة (أذان بالتنبيه) ---- */
const PN=[['Fajr','الفجر'],['Sunrise','الشروق'],['Dhuhr','الظهر'],['Asr','العصر'],['Maghrib','المغرب'],['Isha','العشاء']];
async function getPT(){
  const c=store.get('pt'); if(c&&c.d===day())return c.t;
  const [la,lo]=await getLoc(),n=new Date();
  const j=await(await fetch(`https://api.aladhan.com/v1/timings/${n.getDate()}-${n.getMonth()+1}-${n.getFullYear()}?latitude=${la}&longitude=${lo}&method=18`)).json();
  const t={};PN.forEach(([k])=>t[k]=j.data.timings[k].slice(0,5));
  store.set('pt',{d:day(),t});return t;
}
async function renderPrayer(){
  head('مواقيت الصلاة',()=>nav('home'));loading();
  let t;try{t=await getPT();}catch{return fail(renderPrayer);}
  const now=hm(),nx=(PN.find(([k])=>t[k]>now)||PN[0])[0],on=!!store.get('pn');
  app.innerHTML=PN.map(([k,a])=>`<div class="pt ${k===nx?'nx':''}"><span>${a}</span><span>${nd(t[k])}</span></div>`).join('')+
  `<div class="rem-box"><div class="rem-head"><div><b>تنبيه الأذان</b><small>إشعار عند كل صلاة (والتطبيق مفتوح أو في الخلفية)</small></div><button class="rem-pill" id="pn" aria-pressed="${on}">${on?'مفعّل ✓':'تفعيل'}</button></div></div>`;
  $('#pn').onclick=async()=>{if(!on&&'Notification' in window&&Notification.permission!=='granted')await Notification.requestPermission();store.set('pn',!on);renderPrayer();};
}
setInterval(()=>{
  if(!store.get('pn'))return;
  const c=store.get('pt');
  if(!c||c.d!==day()){getPT().catch(()=>{});return;}
  const sent=store.get('pn_sent')||{},now=hm();
  PN.forEach(([k,a])=>{if(k!=='Sunrise'&&c.t[k]===now&&sent[k]!==day()){sent[k]=day();store.set('pn_sent',sent);notifyUser('حان وقت صلاة '+a,'نور','noor-'+k);}});
},20000);

/* ---- القبلة ---- */
async function renderQibla(){
  head('القبلة',()=>nav('home'));loading();
  const [la,lo]=await getLoc(),r=Math.PI/180,K=[21.4225,39.8262],dl=(K[1]-lo)*r;
  const b=(Math.atan2(Math.sin(dl),Math.cos(la*r)*Math.tan(K[0]*r)-Math.sin(la*r)*Math.cos(dl))/r+360)%360;
  app.innerHTML=`<div class="tas"><div class="cmp"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="var(--line)" stroke-width="6"/><text x="100" y="14" text-anchor="middle" font-size="12" fill="var(--mute)">N</text><g id="ar"><path d="M100 22L116 100 100 88 84 100z" fill="var(--gold)"/><circle cx="100" cy="100" r="6" fill="var(--teal)"/></g></svg></div>
  <p>اتجاه القبلة ${nd(Math.round(b))}° من الشمال</p><button class="chip" id="cb">تفعيل البوصلة</button><p class="prog" id="ch">وجّه الهاتف أفقياً بعيداً عن المعادن</p></div>`;
  const rot=h=>$('#ar').setAttribute('transform',`rotate(${h==null?b:b-h} 100 100)`);rot(null);
  const on=e=>{const h=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.alpha!=null?360-e.alpha:null);if(h!=null)rot(h);};
  $('#cb').onclick=async()=>{
    try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return;}catch{return;}
    addEventListener('deviceorientationabsolute',on,true);addEventListener('deviceorientation',on,true);$('#cb').hidden=true;
  };
}
const _m=menu;
menu=k=>k==='prayer'?renderPrayer():k==='qibla'?renderQibla():_m(k);

/* ---- القرآن: بحث في الآيات ---- */
const _rq=renderQuran;
renderQuran=async function(){
  await _rq();
  const q=$('#q');if(!q)return;
  q.insertAdjacentHTML('afterend','<button class="sbtn" id="sb">بحث في نص الآيات</button><div id="sr"></div>');
  const go=async()=>{
    const w=q.value.trim();if(w.length<3)return;
    $('#sr').innerHTML='<div class="status">جاري البحث…</div>';
    try{
      const j=await(await fetch(`${API}/search/${encodeURIComponent(w)}/all/quran-simple`)).json();
      const m=(j.data&&j.data.matches||[]).slice(0,40),l=await getSurahs();
      $('#sr').innerHTML=m.length?m.map((x,i)=>rowHtml('book',x.text.slice(0,90),`${x.surah.name} ${nd(x.numberInSurah)}`,`data-i="${i}"`)).join(''):'<div class="status">ما لقيناش نتيجة.</div>';
      document.querySelectorAll('#sr .row').forEach(r=>r.onclick=()=>{const x=m[+r.dataset.i];openSurah(x.surah.number,l,x.numberInSurah-1);});
    }catch{$('#sr').innerHTML='<div class="status">تعذّر البحث. تأكد من الإنترنت.</div>';}
  };
  $('#sb').onclick=go;q.addEventListener('keydown',e=>{if(e.key==='Enter')go();});
};

/* ---- السورة: ترجمة + صوت + مشاركة صورة + علامة ---- */
const au=new Audio();
async function shareImg(text,ref){
  await document.fonts.load('40px Amiri');
  const c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d');
  x.fillStyle='#55775f';x.fillRect(0,0,1080,1080);x.strokeStyle='#f1d58a';x.lineWidth=6;x.strokeRect(40,40,1000,1000);
  x.direction='rtl';x.textAlign='center';x.fillStyle='#fbf8ee';x.font='46px Amiri,serif';
  const L=[];let cur='';text.split(' ').forEach(w=>{const t=cur?cur+' '+w:w;if(x.measureText(t).width>880){L.push(cur);cur=w;}else cur=t;});L.push(cur);
  const lh=84,y0=540-(L.length-1)*lh/2;L.forEach((l,i)=>x.fillText(l,540,y0+i*lh));
  x.fillStyle='#f1d58a';x.font='34px Amiri,serif';x.fillText(ref+'  ·  نور',540,980);
  const b=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([b],'ayah.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return;}catch{}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ayah.png';a.click();
}
openSurah=async function(n,list,go){
  const s=list.find(x=>x.n===n);head(s.name,renderQuran);loading();au.pause();
  let ays;try{ays=await getAyahs(n);}catch{return fail(()=>openSurah(n,list,go));}
  let sel=null,lang=store.get('taf_lang')||'ar';
  const off=list.filter(x=>x.n<n).reduce((a,x)=>a+x.c,0);
  const tx=ays.map((t,i)=>i===0&&n!==1&&n!==9&&t.startsWith(BSM)?t.split(' ').slice(4).join(' '):t);
  app.innerHTML=`<div class="bar"><span class="prog grow">${nd(s.c)} آية · ${s.t==='Meccan'?'مكية':'مدنية'}</span><button class="icon" id="fm">أ−</button><button class="icon" id="fp">أ+</button></div>
  <div class="taf-hint">اضغط على أي آية: تفسير، ترجمة (Français / English)، استماع، مشاركة</div><div id="tafBox"></div>
  ${n!==1&&n!==9?'<div class="bsm">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':''}
  <div class="ayah">${tx.map((t,i)=>`<span class="ay-span" data-ai="${i}">${esc(t)}<span class="no">﴿${nd(i+1)}﴾</span></span>`).join(' ')}</div>`;
  $('#fm').onclick=()=>fsStep(-2);$('#fp').onclick=()=>fsStep(2);
  const close=()=>{sel=null;au.pause();$('#tafBox').innerHTML='';document.querySelectorAll('.ay-span').forEach(e=>e.classList.remove('active'));};
  const play=i=>{au.src=`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${off+i+1}.mp3`;au.onended=()=>{if(i+1<tx.length){show(i+1,true);}};au.play().catch(()=>{});};
  async function show(i,auto){
    sel=i;store.set('last',{n,i,name:s.name});
    document.querySelectorAll('.ay-span').forEach(e=>e.classList.toggle('active',+e.dataset.ai===i));
    const el=document.querySelector(`.ay-span[data-ai="${i}"]`);if(auto||go!=null)el.scrollIntoView({block:'center',behavior:'smooth'});
    const box=$('#tafBox');let body='<div class="status" style="padding:10px">جاري التحميل…</div>';
    const draw=b=>{
      box.innerHTML=`<div class="taf-card"><div class="taf-top"><b>الآية ﴿${nd(i+1)}﴾</b><div class="taf-tabs">${Object.entries(TAF_EDITIONS).map(([k,v])=>`<button data-l="${k}" aria-pressed="${lang===k}">${v.label}</button>`).join('')}</div><button class="icon" id="cx" style="min-width:34px;height:34px">✕</button></div>${b}
      <div class="act"><button id="pl">▶ استماع</button><button id="sh">مشاركة كصورة</button></div></div>`;
      $('#cx').onclick=close;$('#pl').onclick=()=>play(i);$('#sh').onclick=()=>shareImg(tx[i],`${s.name} ﴿${nd(i+1)}﴾`);
      box.querySelectorAll('.taf-tabs button').forEach(b=>b.onclick=()=>{lang=b.dataset.l;store.set('taf_lang',lang);show(i);});
    };
    draw(body);if(auto)play(i);
    try{const t=await getTafsir(n,lang);if(sel!==i)return;draw(`<p class="taf-body ${TAF_EDITIONS[lang].dir}">${esc(t[i]||'')}</p>`);}
    catch{draw('<div class="status" style="padding:10px">تعذّر تحميل التفسير. تأكد من الإنترنت.</div>');}
  }
  document.querySelectorAll('.ay-span').forEach(e=>e.onclick=()=>show(+e.dataset.ai));
  if(go!=null)show(go);
};
nav('home');
})();
