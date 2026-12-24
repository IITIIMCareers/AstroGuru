(()=>{
const el=i=>document.getElementById(i);
const R='Mesh,Vrishabh,Mithun,Kark,Simha,Kanya,Tula,Vrishchik,Dhanu,Makar,Kumbh,Meen'.split(',');
const N='Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati'.split(',');
// number 1 to 9: planet, trait, day, colour
const M=[['Surya','leadership','Sunday','orange'],['Chandra','sensitivity','Monday','white'],['Guru','learning','Thursday','yellow'],['Rahu','original thinking','Saturday','grey'],['Budh','communication','Wednesday','green'],['Shukra','harmony','Friday','pink'],['Ketu','reflection','Tuesday','smoke grey'],['Shani','discipline','Saturday','dark blue'],['Mangal','courage','Tuesday','red']];
// number cards: title, value, quality
const INFO={'Mulank':'The digit from your birth day. It is read as your basic nature.','Bhagyank':'The digit from your full date of birth. It is read as your life path.','Name number':'The letters of your name turned into one number (Chaldean system). It is read as how others see you.','Personal year':'A number for the current year, from your birth day and month. It suggests a theme.','Lucky day and colour':'The day and colour that tradition links with your Mulank.','Born on':'The weekday of your birth.','Surya rashi':'The sign the Sun was in (sidereal). It is linked with your core self.','Chandra rashi':'The sign the Moon was in. It is linked with your mind and emotions. Two names mean the Moon changed sign that day.','Nakshatra':'One of 27 star divisions the Moon passes through. Two names mean the Moon changed nakshatra that day.'};
const root=n=>(n-1)%9+1,sum=s=>[...String(s)].reduce((a,c)=>a+(+c||0),0);
function profile(name,date){
const day=+date.slice(8),mu=root(day),bh=root(sum(date));
const nm=[...name.toUpperCase()].reduce((a,c)=>a+(+'12345835112345781234666517'[c.charCodeAt(0)-65]||0),0);
const py=root(sum(date.slice(5))+sum(new Date().getFullYear()));
const card=(t,v,x)=>`<div class="feature"><button type="button" class="why" data-t="${t}" aria-label="What is ${t}?">?</button><small>${t}</small><span class="num">${v}</span><span class="q">${x}</span></div>`;
let h=card('Mulank',mu,M[mu-1][0]+': '+M[mu-1][1])+card('Bhagyank',bh,M[bh-1][0]+': '+M[bh-1][1]);
if(nm)h+=card('Name number',root(nm),M[root(nm)-1][1]);
h+=card('Personal year',py,'A year themed on '+M[py-1][1])+card('Lucky day and colour',M[mu-1][2],M[mu-1][3])+card('Born on',new Date(date+'T12:00:00+05:30').toLocaleDateString('en-IN',{weekday:'long',timeZone:'Asia/Kolkata'}),'Day of the week');
if(window.Astronomy){
const pos=(b,t)=>{const d=new Date(date+'T'+t+':00+05:30');return ((Astronomy.Ecliptic(Astronomy.GeoVector(b,d,true)).elon-23.853-0.013969*((d-Date.UTC(2000,0,1))/31557600000))%360+360)%360};
const range=(b,list,size)=>[...new Set([pos(b,'00:00'),pos(b,'23:59')].map(x=>list[Math.floor(x/size)]))].join(' or ');
const note=()=>'';
const s=range('Sun',R,30),m=range('Moon',R,30),n=range('Moon',N,360/27);
h+=card('Surya rashi',s,note(s))+card('Chandra rashi',m,note(m))+card('Nakshatra',n,note(n))}
return h}
el('pf').onclick=()=>{const n=el('pn').value.trim(),d=el('pd').value;
el('pr').innerHTML=d?profile(n,d):'Please enter your date of birth.'};
const tip=document.createElement('dialog');tip.id='tip';document.body.append(tip);
tip.onclick=e=>{if(e.target===tip||e.target.id==='x')tip.close()};
el('pr').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tip.innerHTML=`<button id="x" aria-label="Close">⊗</button><h3>${t}</h3><p>${INFO[t]}</p>`;tip.showModal()};
window.profile=profile})();
