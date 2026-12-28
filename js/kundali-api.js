// Full Janam Kundali. Place search and historical time zone: Kundli Studio API (credit required).
(()=>{
const API='https://jagannatha-hora-359167915530.europe-west1.run.app',out=$('out');
const NK='Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati'.split(',');
const SH=['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'],esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let place=null,timer;
const old=$('c').closest('label');old.hidden=true;
old.insertAdjacentHTML('afterend','<label>Place of birth<input id="pl" placeholder="Search city or birthplace" autocomplete="off"></label><div id="sug"></div><small>Your birth date, time and place are sent to Kundli Studio to find the place and time zone.</small>');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
function offer(list){$('sug').innerHTML='';list.forEach(p=>{const b=document.createElement('button');b.type='button';b.textContent=p.displayName||p.place;b.onclick=()=>{place=p;$('pl').value=b.textContent;$('sug').innerHTML=''};$('sug').append(b)})}
$('pl').oninput=()=>{place=null;clearTimeout(timer);const q=$('pl').value.trim();if(q.length<2)return offer([]);
timer=setTimeout(async()=>{try{const j=await get(API+'/location/autocomplete?limit=6&q='+encodeURIComponent(q));if(q===$('pl').value.trim())offer(j.results||[])}
catch(e){offer(Object.keys(C).filter(k=>k.toLowerCase().startsWith(q.toLowerCase())).map(k=>({displayName:k,latitude:C[k][0],longitude:C[k][1],timezone:5.5})))}},300)};
const offset=h=>{const m=Math.round(Math.abs(h)*60),p=n=>String(n).padStart(2,'0');return(h<0?'-':'+')+p(m/60|0)+':'+p(m%60)};
function chart(title,asc,signs){
const P=[[50,27],[25,11],[11,26],[26,50],[11,76],[25,91],[50,75],[75,91],[89,76],[74,50],[89,26],[75,11]];
return `<figure style="flex:1 1 250px;margin:0;text-align:center"><svg viewBox="0 0 100 100" text-anchor="middle" style="width:100%" role="img" aria-label="${title}"><path d="M1 1H99V99H1Z M1 1L99 99 M99 1L1 99 M50 1L99 50L50 99L1 50Z" fill="#fff8e8" stroke="#c8963e" stroke-width=".6"/>${P.map(([x,y],i)=>{const s=(asc+i)%12,n=signs.map((v,k)=>v===s?SH[k]:'').filter(Boolean),row=(a,o)=>`<text x="${x}" y="${y+o}" font-size="4.3" font-weight="700" fill="#39234f">${a.join(' ')}</text>`;return `<text x="${x}" y="${y-4}" font-size="3.5" fill="#9a5f22">${s+1}</text>`+row(n.slice(0,3),2)+row(n.slice(3),7)}).join('')}</svg><figcaption><b>${title}</b></figcaption></figure>`}
const table=(head,rows)=>`<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px"><tr>${head.map(h=>`<th align="left">${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td style="border-top:1px solid #eadfd3;padding:4px 6px 4px 0">${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
function full(d,city,api){
const [la,lo]=C[city],r=Math.PI/180,e=23.44*r,th=mod(Astronomy.SiderealTime(d)*15+lo)*r;
const lag=sid(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(la*r)*Math.sin(e)))/r,d),asc=sg(lag);
const P=planets(d),next=planets(new Date(+d+864e5)),H=i=>(sg(P[i])-asc+12)%12+1,nak=x=>Math.floor(x/(360/27)),pada=x=>Math.floor(x/(360/108))%4+1,d9=x=>Math.floor(x*9/30)%12;
const retro=i=>i>1&&i<7&&mod(next[i]-P[i])>180;
let h=card('Your birth charts',`<div style="display:flex;flex-wrap:wrap;gap:14px">${chart('Lagna chart (D1)',asc,P.map(sg))}${chart('Navamsa chart (D9)',d9(lag),P.map(d9))}</div>`);
h+=card('Janma Rashi and Nakshatra',`<p>Janma Rashi <b>${R[sg(P[1])]}</b> · Nakshatra <b>${NK[nak(P[1])]}</b>, pada ${pada(P[1])} · Lagna <b>${R[asc]}</b></p>`);
h+=card('Planetary positions',table(['Graha','Rashi','Degree','House','Nakshatra','D9'],[['Lagna',R[asc],(lag%30).toFixed(2)+'°',1,NK[nak(lag)],R[d9(lag)]],...G.map((g,i)=>[g+(retro(i)?' (R)':''),R[sg(P[i])],(P[i]%30).toFixed(2)+'°',H(i),NK[nak(P[i])]+' '+pada(P[i]),R[d9(P[i])]])]));
h+=card('12 houses and their lords',table(['House','Rashi','Lord','Lord sits in','Graha here','Area'],THEME.map((t,i)=>{const s=(asc+i)%12,l=LORD[s];return[i+1,R[s],G[l],'House '+H(l),G.filter((_,k)=>H(k)===i+1).join(', ')||'–',t]})));
const nk=P[1]/(360/27),first=Math.floor(nk)%9;let s=+d-(nk%1)*YRS[first]*YR;
h+=card('Vimshottari Dasha',Array.from({length:9},(_,k)=>{const i=(first+k)%9,a=s,b=s+=YRS[i]*YR,now=Date.now();return `<details${now>=a&&now<b?' open':''}><summary><b>${G[DL[i]]}</b> ${fmt(Math.max(a,d))} to ${fmt(b)}${now>=a&&now<b?' · running now':''}</summary>${periods(a,YRS[i],i).filter(x=>x.e>d).map(x=>`<div>${G[DL[x.i]]}: ${fmt(Math.max(x.s,d))} to ${fmt(x.e)}</div>`).join('')}</details>`}).join(''));
const from=(i,base)=>(sg(P[i])-base+12)%12+1,mars=[['Lagna',asc],['Moon',sg(P[1])],['Venus',sg(P[5])]].filter(([,b])=>[1,4,7,8,12].includes(from(2,b))).map(x=>x[0]);
const side=[0,1,2,3,4,5,6].map(i=>mod(P[i]-P[7])<180),found=[];
found.push(['Mangal Dosha',mars.length?`Present from ${mars.join(', ')}.${[0,7,9].includes(sg(P[2]))?' Mars is in its own or exalted sign, which many traditions read as a cancellation.':' Traditions recognise several other exceptions.'}`:'Not present from Lagna, Moon or Venus.']);
found.push(['Kaal Sarp',side.every(x=>x===side[0])?'All seven planets lie on one side of the Rahu–Ketu axis. Its classical basis is debated.':'Not present.']);
found.push(['Surya with Rahu or Ketu',[7,8].some(i=>sg(P[i])===sg(P[0]))?'Present. Some traditions call this Pitra dosha.':'Not present.']);
found.push(['Kemadruma',[2,3,4,5,6].some(i=>[1,2,12].includes(from(i,sg(P[1]))))?'Not present.':'Present by the basic rule; cancellations are common.']);
[[2,'Ruchaka'],[3,'Bhadra'],[4,'Hamsa'],[5,'Malavya'],[6,'Shasha']].forEach(([i,n])=>{const own={2:[0,7,9],3:[2,5],4:[8,11,3],5:[1,6,11],6:[9,10,6]}[i];if(own.includes(sg(P[i]))&&[1,4,7,10].includes(H(i)))found.push([n+' yoga',`${G[i]} is strong in a kendra, one of the five Mahapurusha yogas.`])});
const list=[...(api?.horoscope?.yogas?.raja_yoga_list||[]),...(api?.horoscope?.yogas?.yoga_list||[])],names=[...new Set(list.map(y=>y?.name||y?.yoga_name).filter(n=>typeof n==='string'))].slice(0,12);
h+=card('Doshas and important Yogas',table(['Check','Result'],found)+(names.length?`<p><b>Also reported by Kundli Studio:</b> ${names.map(esc).join(', ')}</p>`:''));
return h+'<p><small>Place and time zone data: <a href="https://kundli.studio">Kundli Studio</a></small></p>'}
const run=$('go').onclick;
$('go').onclick=async()=>{
if(location.hash==='#numbers')return run();
const date=$('d').value,time=$('t').value;
if(!date||!time||!place){out.textContent=place?'Please enter date and time of birth.':'Please choose your birthplace from the suggestions.';return}
out.textContent='Generating your Kundali…';
const name=place.displayName||place.place,lat=+place.latitude,lon=+place.longitude;
let api=null,tz=+place.timezone;
try{const r=await fetch(API+'/horoscope',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({date,time:time.slice(0,5)+':00',place:name,latitude:lat,longitude:lon,timezone:tz})});
if(r.ok){api=await r.json();const u=Number(api.birth_details?.timezone_used);if(Number.isFinite(u))tz=u}}catch(e){}
C[name]=[lat,lon];$('c').add(new Option(name,name));$('c').value=name;window.TZ=offset(tz);
run();
[...out.querySelectorAll('section')].find(x=>x.querySelector('h2')?.textContent==='Planet positions')?.remove();
out.querySelector('section')?.insertAdjacentHTML('beforebegin',full(new Date(date+'T'+time+':00'+window.TZ),name,api));
if(!api&&tz!==5.5)out.insertAdjacentHTML('afterbegin','<p>The time zone could not be confirmed. Daylight saving may not be applied.</p>')};
})();
