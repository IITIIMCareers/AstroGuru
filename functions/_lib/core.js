import * as Astro from 'astronomy-engine';
export const PRICES={'Detailed Kundali':299,'Name Numerology':99};
export const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'Content-Type':'application/json'}});
export async function db(env,query,method='GET',body){const r=await fetch(env.SUPABASE_URL+'/rest/v1/orders'+query,{method,headers:{apikey:env.SUPABASE_SECRET_KEY,'Content-Type':'application/json',Prefer:'return=representation'},body:body&&JSON.stringify(body)});if(!r.ok)throw new Error('database '+r.status);return r.json()}
export async function sign(secret,text){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return[...new Uint8Array(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(text)))].map(b=>b.toString(16).padStart(2,'0')).join('')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),L=s=>s.split('|');
const R=L('Mesh|Vrishabh|Mithun|Kark|Simha|Kanya|Tula|Vrishchik|Dhanu|Makar|Kumbh|Meen'),G=L('Surya|Chandra|Mangal|Budh|Guru|Shukra|Shani|Rahu|Ketu');
const NK=L('Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati');
const LORD=[2,5,3,1,0,3,5,2,4,6,6,4],EX=[0,1,9,5,3,11,6];
const THEME=L('self and health|money and family|courage and effort|home and mother|learning and children|work, debts and health|marriage and partnership|sudden change|fortune and dharma|career and reputation|gains and friends|expenses and foreign lands');
const IN=L('grows through your own initiative|depends on savings, speech and family support|grows through repeated effort and skill|is tied to home, property and inner comfort|benefits from study and creativity|asks for service and routine|develops through partners and clients|moves through changes, so keep a buffer|is helped by mentors and higher learning|shows through action and responsibility|can bring gains through networks|may involve expense, distance or behind-the-scenes work');
const ACT=L('lead where you can, without forcing|look after routine and emotional rest|put energy into exercise and one hard goal|learn, write and put agreements on paper|study, find a mentor and avoid over-committing|nurture relationships and budget comforts|build slowly and be patient|test big ideas in small steps|simplify, reflect and finish old matters');
const YRS=[7,20,6,10,7,18,16,19,17],DL=[8,5,0,1,2,7,4,6,3],YR=31557600000;
const mod=x=>((x%360)+360)%360,sg=x=>Math.floor(x/30),sid=(x,d)=>mod(x-23.853-.013969*((d-Date.UTC(2000,0,1))/YR));
const fmt=t=>new Date(t).toLocaleDateString('en-IN',{month:'short',year:'numeric'});
const table=(h,rows)=>`<table cellpadding="5" style="border-collapse:collapse;width:100%"><tr>${h.map(x=>`<th align="left">${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td style="border-top:1px solid #ddd">${x}</td>`).join('')}</tr>`).join('')}</table>`;
function kundali(i){
const d=new Date(`${i.date}T${i.time}:00${i.offset}`),lon=b=>sid(Astro.Ecliptic(Astro.GeoVector(b,d,true)).elon,d);
const P=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'].map(lon),rahu=sid(125.0445-1934.1363*((d-Date.UTC(2000,0,1,12))/3155760000000),d);P.push(rahu,mod(rahu+180));
const r=Math.PI/180,e=23.44*r,th=mod(Astro.SiderealTime(d)*15+i.lon)*r,lag=sid(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(i.lat*r)*Math.sin(e)))/r,d),asc=sg(lag);
const H=k=>(sg(P[k])-asc+12)%12+1,dig=k=>k>6?'':sg(P[k])===EX[k]?' (exalted)':sg(P[k])===(EX[k]+6)%12?' (debilitated)':LORD[sg(P[k])]===k?' (own sign)':'';
const nk=P[1]/(360/27),first=Math.floor(nk)%9;
const area=(t,n)=>{const s=(asc+n-1)%12,l=LORD[s];return`<h2>${t}</h2><p>Your ${n}th house is <b>${R[s]}</b>. Its lord <b>${G[l]}</b> is in house ${H(l)}${dig(l)}, so this area ${IN[H(l)-1]}.</p><p>Graha in this house: ${G.filter((_,k)=>H(k)===n).join(', ')||'none'}.</p>`};
let s=+d-(nk%1)*YRS[first]*YR;const periods=[],end=Date.now()+10*YR;
for(let m=0;m<9;m++){const a=(first+m)%9;let t=s;for(let n=0;n<9;n++){const b=(a+n)%9,u=t+YRS[a]*YRS[b]/120*YR;if(u>Date.now()&&t<end)periods.push([G[DL[a]]+' / '+G[DL[b]],fmt(t)+' to '+fmt(u),THEME[H(DL[b])-1],ACT[DL[b]]]);t=u}s+=YRS[a]*YR}
return`<p>Lagna <b>${R[asc]}</b> · Janma Rashi <b>${R[sg(P[1])]}</b> · Nakshatra <b>${NK[Math.floor(nk)]}</b></p>`
+`<h2>Planetary positions</h2>`+table(['Graha','Rashi','Degree','House','Navamsa'],G.map((g,k)=>[g+dig(k),R[sg(P[k])],(P[k]%30).toFixed(2),H(k),R[Math.floor(P[k]*9/30)%12]]))
+area('Career',10)+area('Marriage and partnership',7)+area('Money and savings',2)+area('Gains and income',11)+area('Education and children',5)+area('Health and vitality',1)
+`<h2>Mangal Dosha</h2><p>${[1,4,7,8,12].includes(H(2))?'Mars is in a Manglik position from your Lagna. Traditions recognise many exceptions; it is no reason for fear.':'Not present from your Lagna.'}</p>`
+`<h2>12 houses</h2>`+table(['House','Rashi','Lord','Area'],THEME.map((t,n)=>[n+1,R[(asc+n)%12],G[LORD[(asc+n)%12]],t]))
+`<h2>Your next 10 years</h2>`+table(['Dasha','When','Focus','Advice'],periods)}
function numerology(i){
const N=L('leadership|sensitivity|learning|original thinking|communication|harmony|reflection|discipline|courage'),root=n=>(n-1)%9+1,sum=s=>[...String(s)].reduce((a,c)=>a+(+c||0),0);
const nm=[...i.name.toUpperCase()].reduce((a,c)=>a+(+'12345835112345781234666517'[c.charCodeAt(0)-65]||0),0),y=new Date().getFullYear(),py=root(sum(i.date.slice(5))+sum(y));
const rows=[['Mulank',root(+i.date.slice(8))],['Bhagyank',root(sum(i.date))]];if(nm)rows.push(['Name number',root(nm)]);
return table(['Number','Value','Traditional quality'],rows.map(([t,n])=>[t,n,N[n-1]]))+`<h2>${y}: personal year ${py}</h2><p>Theme: ${N[py-1]}.</p>`+table(['Month','Theme'],Array.from({length:12},(_,m)=>[new Date(y,m).toLocaleString('en-IN',{month:'long'}),N[root(py+m+1)-1]]))}
export const report=o=>`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><div style="max-width:720px;margin:auto;padding:16px;font-family:Georgia,serif;color:#281d32"><h1>Kalchakra · ${esc(o.product)}</h1><p>Prepared for <b>${esc(o.name)}</b></p>${o.product==='Detailed Kundali'?kundali(o.input):numerology({...o.input,name:o.name})}<p><small>Based on traditional beliefs, for reflection only. It does not predict events. Calculations are approximate.</small></p></div>`;
export async function fulfil(env,origin,orderId,paymentId){
const q='?razorpay_order_id=eq.'+encodeURIComponent(orderId);
await db(env,q+'&status=eq.created','PATCH',{status:'paid',razorpay_payment_id:paymentId});
const [o]=await db(env,q);if(!o||o.status!=='paid')throw new Error('order not found');
const link=origin+'/api/report?id='+o.id;
const [claim]=await db(env,q+'&email_sent=is.false','PATCH',{email_sent:true});
if(claim){try{const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'Kalchakra',email:env.SENDER_EMAIL},to:[{email:o.email,name:o.name}],subject:'Your Kalchakra '+o.product,htmlContent:`<p><a href="${link}">Open your report online</a></p>`+report(o)})});if(!r.ok)throw 0}
catch(e){await db(env,q,'PATCH',{email_sent:false})}}
return link}
