import {PRICES,json,db} from '../_lib/core.js';
export async function onRequestPost({request,env}){try{
const b=await request.json(),i=b.input||{},amount=PRICES[b.product];
const ok=amount&&/^.{2,80}$/.test(b.name)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)&&/^[0-9+ ]{10,15}$/.test(b.phone)&&/^\d{4}-\d\d-\d\d$/.test(i.date)
&&(b.product!=='Detailed Kundali'||(/^\d\d:\d\d$/.test(i.time)&&/^[+-]\d\d:\d\d$/.test(i.offset)&&Math.abs(i.lat)<=66&&Math.abs(i.lon)<=180));
if(!ok)return json({error:'Please check your details.'},400);
const r=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{Authorization:'Basic '+btoa(env.RAZORPAY_KEY_ID+':'+env.RAZORPAY_KEY_SECRET),'Content-Type':'application/json'},body:JSON.stringify({amount:amount*100,currency:'INR'})});
if(!r.ok)return json({error:'Payment could not be started ('+r.status+').'},502);
const order=await r.json();
await db(env,'','POST',{razorpay_order_id:order.id,product:b.product,amount,name:b.name,email:b.email,phone:b.phone,input:i});
return json({order_id:order.id,amount:order.amount,key:env.RAZORPAY_KEY_ID})}
catch(e){return json({error:'Server error: '+e.message},500)}}
