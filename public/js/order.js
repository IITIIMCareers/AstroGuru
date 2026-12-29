// Buy a report: details -> Razorpay -> report link and email.
(()=>{
const PLACES='https://jagannatha-hora-359167915530.europe-west1.run.app/location/autocomplete?limit=6&q=';
const s=document.createElement('section');s.id='order';
s.innerHTML=`<h2>Get your report by email</h2><form>
<label>Report<select name="product"><option value="Detailed Kundali">Detailed Kundali · ₹299</option><option value="Name Numerology">Name Numerology · ₹99</option></select></label>
<label>Full name<input name="name" required minlength="2" maxlength="80"></label>
<label>Email<input name="email" type="email" required></label>
<label>Mobile number<input name="phone" type="tel" required pattern="[0-9+ ]{10,15}"></label>
<label>Date of birth<input name="date" type="date" required></label>
<div class="kd"><label>Time of birth<input name="time" type="time" required></label>
<label>Birthplace (type, then choose below)<input name="q" required autocomplete="off"></label><select name="place" required aria-label="Matching places"></select></div>
<label><input type="checkbox" required style="width:auto"> I agree that Kalchakra may store these details to prepare and send my report.</label>
<button>Pay securely</button></form><p role="status"></p>`;
document.querySelector('main').append(s);
const f=s.querySelector('form'),F=f.elements,msg=s.querySelector('[role=status]'),btn=f.querySelector('button'),kd=s.querySelector('.kd');
let list=[],timer;
F.product.onchange=()=>{const k=F.product.value==='Detailed Kundali';kd.hidden=!k;kd.querySelectorAll('input,select').forEach(x=>x.disabled=!k)};
F.q.oninput=()=>{clearTimeout(timer);F.place.length=0;timer=setTimeout(async()=>{try{const j=await(await fetch(PLACES+encodeURIComponent(F.q.value))).json();list=j.results||[];F.place.length=0;list.forEach((p,i)=>F.place.add(new Option(p.displayName||p.place,i)))}catch(e){msg.textContent='Place search is unavailable. Please try again.'}},350)};
const post=async(u,b)=>{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}),j=await r.json().catch(()=>({error:'Server not set up ('+r.status+')'}));if(!r.ok)throw new Error(j.error);return j};
const offset=(tz,date,time)=>{const h=Number(tz),m=Math.round(Math.abs(h)*60),p=n=>String(n).padStart(2,'0');return(h<0?'-':'+')+p(m/60|0)+':'+p(m%60)};
const load=()=>window.Razorpay?Promise.resolve():new Promise((ok,no)=>{const c=document.createElement('script');c.src='https://checkout.razorpay.com/v1/checkout.js';c.onload=ok;c.onerror=()=>no(new Error('Could not load Razorpay'));document.head.append(c)});
f.onsubmit=async e=>{e.preventDefault();btn.disabled=true;msg.textContent='Starting payment…';
try{const product=F.product.value,v={product,name:F.name.value.trim(),email:F.email.value.trim(),phone:F.phone.value.trim(),input:{date:F.date.value}};
if(product==='Detailed Kundali'){const p=list[F.place.value];if(!p)throw new Error('Please choose your birthplace from the list.');
let tz=p.timezone;try{const h=await post(PLACES.split('/location')[0]+'/horoscope',{date:F.date.value,time:F.time.value+':00',place:p.displayName,latitude:p.latitude,longitude:p.longitude,timezone:p.timezone});tz=h.birth_details?.timezone_used??tz}catch(x){}
Object.assign(v.input,{time:F.time.value,lat:+p.latitude,lon:+p.longitude,offset:offset(tz)})}
const o=await post('/api/create-order',v);await load();
new Razorpay({key:o.key,order_id:o.order_id,amount:o.amount,currency:'INR',name:'Kalchakra',description:product,prefill:{name:v.name,email:v.email,contact:v.phone},
modal:{ondismiss:()=>{btn.disabled=false;msg.textContent='Payment cancelled.'}},
handler:async r=>{msg.textContent='Preparing your report…';try{const {link}=await post('/api/verify',r);msg.innerHTML='Payment received. <a></a> We are also emailing it to you.';const a=msg.querySelector('a');a.href=link;a.textContent='Open your report.';f.reset()}catch(x){msg.textContent='If money was debited, keep this payment ID: '+r.razorpay_payment_id+'. '+x.message}btn.disabled=false}}).open();msg.textContent=''}
catch(x){msg.textContent=x.message;btn.disabled=false}};
})();
