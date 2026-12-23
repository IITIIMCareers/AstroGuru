function reading(g,asc,moon,d,now){
const S=x=>Math.floor(x/30),H=(x,from)=>(S(x)-S(from)+12)%12+1;
const P={Surya:'confidence and authority',Chandra:'emotions and comfort',Mangal:'energy and drive',Budh:'thinking and speech',Guru:'wisdom and growth',Shukra:'love and enjoyment',Shani:'discipline and delay',Rahu:'ambition and unusual paths',Ketu:'detachment and insight'};
const T=['self and health','money and family','courage and siblings','home and mother','learning and children','work pressure, debts and health','marriage and partnership','sudden change and research','fortune, dharma and father','career and reputation','gains and friends','expenses, foreign lands and rest'];
const ex={Surya:0,Chandra:1,Mangal:9,Budh:5,Guru:3,Shukra:11,Shani:6};
const own={Surya:[4],Chandra:[3],Mangal:[0,7],Budh:[2,5],Guru:[8,11],Shukra:[1,6],Shani:[9,10]};
const p=Object.fromEntries(g);
const rows=g.map(([n,x])=>{const s=S(x),h=H(x,asc);
const dg=n in ex?(s===ex[n]?' (exalted, considered strong)':s===(ex[n]+6)%12?' (debilitated, considered weak)':own[n].includes(s)?' (own sign, considered steady)':''):'';
return `<li><b>${n}, house ${h}</b>${dg}: ${P[n]} in matters of ${T[h-1]}.</li>`});
const y=[];
if([1,4,7,10].includes(H(p.Guru,moon)))y.push('Gajakesari yoga: Guru is in a kendra from Chandra, linked with respect and good judgement.');
if(S(p.Surya)===S(p.Budh))y.push('Budhaditya yoga: Surya and Budh share a sign, linked with intellect.');
if(S(p.Chandra)===S(p.Mangal))y.push('Chandra-Mangal yoga: linked with enterprise and earning.');
if([1,4,7,8,12].includes(H(p.Mangal,asc)))y.push('Manglik placement by the Lagna rule. Traditions differ and recognise many exceptions; it is no reason for fear.');
const L=['Ketu','Shukra','Surya','Chandra','Mangal','Rahu','Guru','Shani','Budh'],Y=[7,20,6,10,7,18,16,19,17];
const span=360/27,nk=moon/span,yr=31557600000;
let i=Math.floor(nk)%9,start=d.getTime()-(nk%1)*Y[i]*yr,ds='';
for(let k=0;k<9;k++){const end=start+Y[i]*yr;
if(end>now)ds+=`<li>${L[i]}: ${new Date(Math.max(start,d)).getFullYear()} to ${new Date(end).getFullYear()}${start<=now?' <b>(running now)</b>':''}</li>`;
start=end;i=(i+1)%9}
return `<h2>Graha in bhava</h2><ul>${rows.join('')}</ul><h2>Yogas checked</h2><ul>${y.map(t=>`<li>${t}</li>`).join('')||'<li>None of the four checked here.</li>'}</ul><h2>Vimshottari mahadasha</h2><ul>${ds}</ul>`}
