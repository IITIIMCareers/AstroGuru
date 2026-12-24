const pick=$('prod');
PRODUCTS.forEach((p,i)=>{let g=pick.querySelector(`[label="${p.cat}"]`);if(!g){g=document.createElement('optgroup');g.label=p.cat;pick.append(g)}g.append(new Option(p.name,i))});
const show=()=>{$('tres').innerHTML='';$('fields').innerHTML=PRODUCTS[pick.value].fields.map(f=>{const [k,o]=Array.isArray(f)?f:[f];
return `<label>${k}${o?`<select data-k="${k}">${o.map(x=>`<option>${x}</option>`).join('')}</select>`:`<input data-k="${k}" type="${k.includes('date')?'date':k.includes('time')?'time':'text'}">`}</label>`}).join('')};
pick.onchange=show;show();
$('run').onclick=()=>{const v={};for(const e of $('fields').querySelectorAll('[data-k]')){if(!e.value){$('tres').textContent='Please fill in all fields.';return}v[e.dataset.k]=e.value}
$('tres').innerHTML=PRODUCTS[pick.value].run(v)};
document.querySelectorAll('[data-cat]').forEach(a=>a.addEventListener('click',()=>{pick.value=PRODUCTS.findIndex(p=>p.cat===a.dataset.cat);show()}));
const q=new URLSearchParams(location.search).get('cat');if(q){pick.value=Math.max(0,PRODUCTS.findIndex(p=>p.cat===q));show()}
