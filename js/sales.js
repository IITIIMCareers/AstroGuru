const box=$('plans');
CONFIG.plans.forEach(p=>{
 const el=document.createElement('div');el.className='plan'+(p.best?' best':'');
 el.innerHTML=`<b>${p.name}</b> <span>₹${p.price}</span><p>${p.info}</p><button>${CONFIG.whatsapp?'Order on WhatsApp':'WhatsApp ordering not set up'}</button>`;
 const btn=el.querySelector('button');btn.disabled=!CONFIG.whatsapp;
 btn.onclick=()=>{
  const m=`Namaste, I want the ${p.name} (₹${p.price}).`+($('d').value?` Birth: ${$('d').value} ${$('t').value}, ${$('c').value}.`:'');
  window.open('https://wa.me/'+CONFIG.whatsapp+'?text='+encodeURIComponent(m),'_blank','noopener')};
 box.append(el)});
