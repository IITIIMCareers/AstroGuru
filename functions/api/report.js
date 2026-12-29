import {db,report} from '../_lib/core.js';
export async function onRequestGet({request,env}){
const id=new URL(request.url).searchParams.get('id')||'';
const [o]=/^[0-9a-f-]{36}$/.test(id)?await db(env,'?status=eq.paid&id=eq.'+id):[];
return o?new Response(report(o),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}}):new Response('Report not found',{status:404})}
