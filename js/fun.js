(()=>{
const $=i=>document.getElementById(i),el=(t,c,h)=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
document.head.append(el('style','',`@keyframes wig{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}@keyframes hop{50%{transform:translateY(-7px)}}
.badge{display:inline-block;padding:4px 12px;border-radius:99px;font-weight:700;font-size:13px}.good{background:#dff3df;color:#1b5e20;animation:hop 1.4s ease-in-out infinite}.care{background:#ffe9c7;color:#8a4b00;animation:wig 1.8s ease-in-out infinite}
.wheel{display:block;width:100%;max-width:360px;margin:auto}.orbs{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.orbs b{width:78px;height:78px;border-radius:50%;display:grid;place-items:center;font-size:32px;background:radial-gradient(circle at 30% 30%,#fff,#e8b65e);color:#39234f;animation:hop 2s ease-in-out infinite}
.product-art:hover svg{animation:wig .6s}#kp-panel input{width:100%;margin-top:10px}`));
// pictures and good/caution signs on results
const POS=[[50,27],[25,11],[11,26],[26,50],[11,76],[25,91],[50,75],[75,91],[89,76],[74,50],[89,26],[75,11]];
const SHORT=['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'],R='Mesh,Vrishabh,Mithun,Kark,Simha,Kanya,Tula,Vrishchik,Dhanu,Makar,Kumbh,Meen'.split(',');
function decorate(){
const out=$('out');if(!out||out.dataset.done===out.textContent)return;obs.disconnect();
out.querySelectorAll('section').forEach(s=>{const t=s.textContent,h=s.querySelector('h2');if(!h||s.querySelector('.badge'))return;
if(/well placed by sign/.test(t))h.after(el('span','badge good','🌟 Traditional support'));
else if(/weak by sign/.test(t))h.after(el('span','badge care','🐢 Go steady'))});
const sec=[...out.querySelectorAll('section')].find(s=>/Planet positions/.test(s.textContent));
if(sec&&!sec.querySelector('svg')){const rows=[...sec.innerHTML.matchAll(/(\w+): (\w+) [\d.]+°, house (\d+)/g)];
if(rows.length){const asc=(R.indexOf(rows[0][2])-rows[0][3]+13)%12;
const txt=POS.map(([x,y],i)=>`<text x="${x}" y="${y-3}" font-size="4" fill="#9a5f22">${(asc+i)%12+1}</text><text x="${x}" y="${y+3}" font-size="4.5" font-weight="700" fill="#39234f">${rows.map((r,k)=>+r[3]===i+1?SHORT[k]:'').filter(Boolean).join(' ')}</text>`).join('');
sec.querySelector('h2').after(el('div','',`<svg class="wheel" viewBox="0 0 100 100" text-anchor="middle" role="img" aria-label="Your lagna chart"><path d="M1 1H99V99H1Z M1 1L99 99 M99 1L1 99 M50 1L99 50L50 99L1 50Z" fill="#fff8e8" stroke="#c8963e" stroke-width=".6"/>${txt}</svg>`))}}
const nums=[...out.querySelectorAll('h2')].map(h=>h.textContent.match(/(Mulank|Bhagyank|Name number)[^:]*: (\d)/)).filter(Boolean);
if(nums.length&&!out.querySelector('.orbs'))out.prepend(el('div','orbs',nums.map(n=>`<div><b>${n[2]}</b><center><small>${n[1]}</small></center></div>`).join('')));
// rashifal: Moon in 1,3,6,7,10,11 from your rashi is traditionally favourable
if($('r')&&window.Astronomy){const now=new Date(),lon=Astronomy.Ecliptic(Astronomy.GeoVector('Moon',now,true)).elon-23.853-.013969*((now-Date.UTC(2000,0,1))/31557600000);
const h=(Math.floor((lon+360)%360/30)-$('r').value+12)%12+1,ok=[1,3,6,7,10,11].includes(h);
out.querySelector('.mood')?.remove();out.prepend(el('div','mood',`<span class="badge ${ok?'good':'care'}">${ok?'😎 Chandra is friendly: good day to act':'🐢 Chandra says: go gently today'}</span>`))}
out.dataset.done=out.textContent;obs.observe(out,{childList:true})}
const obs=new MutationObserver(decorate);if($('out')){obs.observe($('out'),{childList:true});decorate()}
// Chote Pandit: scripted, with safety first
const Q=[[/suicid|kill myself|want to die|end my life|marna chahta|marna chahti|jeena nahi/i,'This matters more than any graha. Please call Tele-MANAS on 14416 now, or 112 if you are in danger, and stay with someone you trust.'],
[/bad|dosh|manglik|sade|darr|scared|nazar/i,'Arre relax! No graha has a personal grudge against you. Doshas are traditional ideas, not a sentence. Chai piyo, then read calmly. ☕'],
[/shaadi|marriage|love|crush/i,'Shaadi ka sawaal! Kundali ka 7th house dekho. Par pehle unse baat bhi kar lo, grah WhatsApp nahi karte. 💌'],
[/job|career|paisa|money|salary/i,'10th house career, 2nd aur 11th paisa. Report mein sab hai. Resume bhejna phir bhi aapka kaam hai, Shani aapki taraf se apply nahi karenge. 📄'],
[/kundali|chart/i,'Date, time aur city do. Time sahi dena, “subah ke aaspaas” se Lagna confuse ho jaata hai! 🕰️'],
[/number|ank|mulank|bhagyank/i,'Mulank = birth day ka jod. Bhagyank = poori date ka jod. Maths class finally kaam aayi! 🔢'],
[/colour|color|rang|rashifal|today|aaj/i,'Rashifal page kholo: aaj ka rang aur mood meter wahan hai. Matching socks optional. 🧦']];
let p=$('kp-panel');if(!p){p=el('div','','<div class="kp-head"><div class="kp-avatar">🧙🏻‍♂️</div><strong>Chote Pandit</strong><button class="kp-close">×</button></div><div class="kp-body"></div>');p.id='kp-panel';
const b=el('button','','<span class="kp-face">🧙🏻‍♂️</span> Chote Pandit');b.id='kp-launch';document.body.append(b,p);b.onclick=()=>p.classList.toggle('open')}
p.querySelector('.kp-close').onclick=()=>p.classList.remove('open');
p.querySelector('.kp-body').innerHTML='<p class="kp-msg">Pranaam! Main Chote Pandit. Poochho, par lottery number mat maangna, mera khud ka nahi lagta. 😄</p><div class="kp-answer" aria-live="polite" hidden></div><form><input placeholder="Type: shaadi, job, kundali…" aria-label="Ask Chote Pandit"></form>';
p.querySelector('form').onsubmit=e=>{e.preventDefault();const i=p.querySelector('input'),a=p.querySelector('.kp-answer');if(!i.value.trim())return;
a.textContent=(Q.find(x=>x[0].test(i.value))||[0,'Hmm, gehra sawaal! Abhi main chhota hoon. Shaadi, job, kundali, number ya rang poochho. 🤓'])[1];a.hidden=false;i.value=''};
})();
// jelly buttons: lean to the cursor, wobble on hover, squash and bounce on press
(()=>{
const SEL='button,.btn,.pill,.buy';
const css=document.createElement('style');
css.textContent=`${SEL}{border-radius:999px!important;cursor:pointer;touch-action:manipulation;translate:var(--jx,0) var(--jy,0);transition:translate .18s ease-out,scale .25s cubic-bezier(.3,2.5,.5,1),box-shadow .25s!important;box-shadow:inset 0 3px 6px #ffffff90,inset 0 -4px 8px #7a4a1a33,0 6px 14px #39234f33!important}
:is(${SEL}):not(:disabled):hover{scale:1.08;animation:jelly .7s ease;box-shadow:inset 0 3px 8px #ffffffb0,inset 0 -4px 8px #7a4a1a33,0 12px 24px #39234f44!important}
:is(${SEL}).squish{scale:1.14 .8}
@keyframes jelly{0%,100%{transform:scale(1)}25%{transform:scale(1.18,.82)}45%{transform:scale(.86,1.14)}65%{transform:scale(1.08,.93)}82%{transform:scale(.97,1.03)}}`;
document.head.append(css);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const hit=e=>e.target.closest?.(SEL);
const rest=b=>{b.style.removeProperty('--jx');b.style.removeProperty('--jy')};
document.addEventListener('pointermove',e=>{const b=hit(e);if(!b||b.disabled||e.pointerType==='touch')return;
const r=b.getBoundingClientRect(),pull=v=>Math.max(-9,Math.min(9,v*.25))+'px';
b.style.setProperty('--jx',pull(e.clientX-r.left-r.width/2));b.style.setProperty('--jy',pull(e.clientY-r.top-r.height/2))});
document.addEventListener('pointerout',e=>{const b=hit(e);if(b&&!b.contains(e.relatedTarget))rest(b)});
let held;
const release=()=>{if(!held)return;const b=held;held=null;b.classList.remove('squish');rest(b);
b.animate?.([{transform:'scale(.85,1.2)'},{transform:'scale(1.15,.88)'},{transform:'scale(.95,1.05)'},{transform:'scale(1)'}],{duration:500,easing:'ease-out'})};
document.addEventListener('pointerdown',e=>{const b=hit(e);if(b&&!b.disabled){held=b;b.classList.add('squish')}});
addEventListener('pointerup',release);addEventListener('pointercancel',release);
})();
// Chote Pandit artwork
document.querySelectorAll('.kp-face,.kp-avatar').forEach(e=>e.innerHTML='<img src="img/pandit.png" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">');
