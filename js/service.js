(()=>{
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const order={'detailed-kundali':'Detailed Kundali','marriage-matching':'Marriage Matching','name-numerology':'Name Numerology'};
const alias={'':'basic-kundali',kundali:'basic-kundali',reports:'family-pack',tools:null};
const show=()=>{
 let h=location.hash.slice(1);
 if(h==='tools'){const c=new URLSearchParams(location.search).get('cat');h=(ALL.find(x=>x.g===c)||ALL[0]).id}
 if(h in alias)h=alias[h]||'basic-kundali';
 const s=ALL.find(x=>x.id===h),pack=h==='family-pack';
 if(!s&&!pack){location.hash='basic-kundali';return}
 const kundali=h==='basic-kundali'||h==='detailed-kundali',nazar=h==='nazar-shanti';
 q('#kundali').hidden=!kundali;q('#tools').hidden=kundali||nazar||pack;q('#reports').hidden=!(nazar||pack||order[h]);
 all('#kundali>section').forEach(e=>e.hidden=!e.querySelector('#go'));
 const [plans,naz]=all('#reports>section');plans.hidden=nazar;naz.hidden=!nazar;
 q('#svc').innerHTML=pack?'<h1>Report plans</h1><p class="m">Order written reports.</p>':`<p class="m">${s.i} ${s.g}</p><h1>${s.title}</h1><p class="m">${s.info}</p>`;
 if(s&&!q('#tools').hidden){$('prod').value=PRODUCTS.findIndex(p=>p.name===s.key);$('prod').onchange();q('#tools h2').textContent='Enter your details'}
 q('#rel').innerHTML=s?ALL.filter(x=>x.g===s.g&&x.id!==h).map(x=>`<a href="#${x.id}">${x.title}</a>`).join(''):'';
 all('#side a').forEach(a=>a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 scrollTo(0,0)};
addEventListener('hashchange',show);show()})();
