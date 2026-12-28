// Order enquiries saved to Supabase. The publishable key is public by design; table rules protect the data.
(()=>{
const URL_='https://qnxuhktsauyypqmvytaj.supabase.co/rest/v1/enquiries',KEY='sb_publishable_dNDO9ke8W_FzLNKmIDRt4Q_G8Ic3tjX';
const s=document.createElement('section');s.id='order';
s.innerHTML=`<h2>Request a detailed report</h2>
<form>
<label>Your name<input name="name" required minlength="2" maxlength="80" autocomplete="name"></label>
<label>Mobile number<input name="phone" type="tel" required pattern="[0-9+ ]{10,15}" autocomplete="tel"></label>
<label>Report<select name="product"><option value="Detailed Kundali">Detailed Kundali · ₹299</option><option value="Marriage Matching">Marriage Matching · ₹199</option><option value="Name Numerology">Name Numerology · ₹99</option><option value="Family Pack">Family Pack · ₹449</option></select></label>
<label><input type="checkbox" required style="width:auto"> I agree that Kalchakra may store my name and number and contact me about this request.</label>
<button>Send request</button></form>
<p role="status"></p><small>No payment is taken here. We will contact you first.</small>`;
document.querySelector('main').append(s);
const f=s.querySelector('form'),msg=s.querySelector('[role=status]'),btn=f.querySelector('button');
f.onsubmit=async e=>{e.preventDefault();btn.disabled=true;msg.textContent='Sending…';
const v=Object.fromEntries(['name','phone','product'].map(k=>[k,f.elements[k].value.trim()]));
try{const r=await fetch(URL_,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(v)});
if(!r.ok)throw new Error(r.status);f.reset();msg.textContent='Thank you! Your request has reached us.'}
catch(err){msg.textContent='Sorry, the request could not be sent ('+err.message+'). Please try again.'}
btn.disabled=false};
})();
