const PRODUCTS=[],add=(cat,name,fields,run)=>PRODUCTS.push({cat,name,fields,run});
const root=n=>(n-1)%9+1,digits=s=>[...s].filter(c=>c>='0'&&c<='9').reduce((a,c)=>a+ +c,0);
const THEME=['self and health','money and family','courage and effort','home','learning and children','work, debts and health','partnership','sudden change','fortune','career','gains','expenses and rest'];
const at=(day,time='12:00')=>new Date(day+'T'+time+':00+05:30');
const pos=(body,d)=>sid(lon(body,d),d);
const sg=x=>Math.floor(x/30),nk=x=>Math.floor(x/(360/27));
const house=(x,rashi)=>(sg(x)-rashi+12)%12;
