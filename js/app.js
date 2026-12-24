$('go').onclick=()=>{
 const o=$('out');
 if(!$('d').value||!$('t').value){o.textContent='Please enter both date and time of birth.';return}
 if(!window.Astronomy){o.textContent='Could not load the calculator. Please check your internet and reload.';return}
 const d=new Date($('d').value+'T'+$('t').value+':00+05:30'),[la,lo]=C[$('c').value],rad=Math.PI/180;
 const moon=sid(lon('Moon',d),d);
 const th=mod(Astronomy.SiderealTime(d)*15+lo)*rad,e=23.44*rad;
 const asc=sid(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(la*rad)*Math.sin(e)))/rad,d);
 const T=(d-Date.UTC(2000,0,1,12))/(36525*86400000),rahu=sid(125.0445-1934.1363*T,d);
 const g=[['Surya','Sun'],['Chandra','Moon'],['Mangal','Mars'],['Budh','Mercury'],['Guru','Jupiter'],['Shukra','Venus'],['Shani','Saturn']].map(([h,b])=>[h,sid(lon(b,d),d)]);
 g.push(['Rahu',rahu],['Ketu',mod(rahu+180)]);
 const now=new Date(),h=(Math.floor(sid(lon('Moon',now),now)/30)-Math.floor(moon/30)+12)%12;
 o.innerHTML=`<p><b>Rashi:</b> ${sign(moon)}<br><b>Nakshatra:</b> ${N[Math.floor(moon/(360/27))]}<br><b>Lagna:</b> ${sign(asc)}</p><table>${g.map(x=>`<tr><td>${x[0]}</td><td>${sign(x[1])}</td></tr>`).join('')}</table><p><b>Today:</b> the Moon is in house ${h+1} from your rashi, so ${F[h]}.</p>`;
 o.insertAdjacentHTML('beforeend',reading(g,asc,moon,d,Date.now())+'<p><a class="btn" href="#reports">Get my detailed report</a></p>');
};
for(const [i,n] of R.entries())$('r').add(new Option(n,i));
const day=()=>{if(!window.Astronomy){$('ro').textContent='Could not load. Please reload.';return}
const now=new Date(),h=(Math.floor(sid(lon('Moon',now),now)/30)-$('r').value+12)%12;
$('ro').textContent='Today: '+F[h]+'.'};
$('r').onchange=day;
const M=['Surya: leadership and confidence','Chandra: feeling and imagination','Guru: learning and optimism','Rahu: original thinking','Budh: communication and adaptability','Shukra: care, beauty and harmony','Ketu: reflection and intuition','Shani: patience and discipline','Mangal: energy and courage'];
$('md').onchange=()=>{const v=$('md').value;if(!v){$('mo').textContent='';return}
const n=(+v.slice(8)-1)%9+1;$('mo').textContent='Mulank '+n+'. Traditionally linked with '+M[n-1]+'.'};
day();
const route=()=>{let k=location.hash.slice(1);if(!['kundali','reports','tools'].includes(k))k='kundali';
document.querySelectorAll('.page').forEach(x=>x.hidden=x.id!==k);
document.querySelectorAll('.bar a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',route);route();
