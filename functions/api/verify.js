import {json,sign,fulfil} from '../_lib/core.js';
export async function onRequestPost({request,env}){try{
const b=await request.json();
if(await sign(env.RAZORPAY_KEY_SECRET,b.razorpay_order_id+'|'+b.razorpay_payment_id)!==b.razorpay_signature)return json({error:'Payment not verified.'},400);
return json({link:await fulfil(env,new URL(request.url).origin,b.razorpay_order_id,b.razorpay_payment_id)})}
catch(e){return json({error:'Server error: '+e.message},500)}}
