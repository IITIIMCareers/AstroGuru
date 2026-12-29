import {json,sign,fulfil} from '../_lib/core.js';
// Backup: sends the report even if the buyer closes the page after paying.
export async function onRequestPost({request,env}){
const raw=await request.text();
if(await sign(env.RAZORPAY_WEBHOOK_SECRET,raw)!==request.headers.get('x-razorpay-signature'))return json({error:'bad signature'},400);
const e=JSON.parse(raw);
if(e.event==='payment.captured'){const p=e.payload.payment.entity;try{await fulfil(env,new URL(request.url).origin,p.order_id,p.id)}catch(x){return json({error:x.message},500)}}
return json({ok:true})}
