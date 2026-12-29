// Deeper Kundali readings, each with its basis. Uses the report page's chart helpers.
(()=>{
const JOB=['government, administration, leadership roles','hospitality, care, public-facing work, food','engineering, defence, sport, surgery, real estate','analytics, sales, writing, accounting, trade','teaching, finance advisory, law, consulting','design, media, fashion, luxury, entertainment','operations, manufacturing, construction, large systems','technology, foreign companies, aviation, new-age fields','research, data, healing, niche specialist work'];
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const box=(t,big,text,why)=>`<section class="deep"><h2>${t}</h2><p style="font-size:1.25rem"><b>${big}</b></p>${text}<details><summary>Why we say this</summary><p>${why}</p></details></section>`;
function read(){
const d=new Date($('d').value+'T'+$('t').value+':00'+(window.TZ||'+05:30')),[la,lo]=C[$('c').value],r=Math.PI/180,e=23.44*r,th=mod(Astronomy.SiderealTime(d)*15+lo)*r;
const asc=sg(sid(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(la*r)*Math.sin(e)))/r,d));
const P=planets(d),H=i=>(sg(P[i])-asc+12)%12+1,lord=h=>LORD[(asc+h-1)%12],inH=h=>G.map((_,i)=>i).filter(i=>H(i)===h);
const nk=P[1]/(360/27),first=Math.floor(nk)%9,begin=d.getTime()-(nk%1)*YRS[first]*YR;
const dasha=t=>{let s=begin;for(let k=0;k<18;k++){const i=(first+k)%9,end=s+YRS[i]*YR;if(t<end){const x=periods(s,YRS[i],i).find(p=>t<p.e)||{i};return[DL[i],DL[x.i]]}s=end}return[]};
const moving=(t,b)=>pos(b,new Date(t));
// career
const l10=lord(10),who=[...new Set([...inH(10),l10])].slice(0,3);
const career=box('💼 Your ideal work',JOB[who[0]].split(',')[0].replace(/^./,c=>c.toUpperCase()),`<ul>${who.map(i=>`<li>${JOB[i]}</li>`).join('')}</ul>`,`Your 10th house (career) is ${R[(asc+9)%12]}. Its lord ${G[l10]} sits in house ${H(l10)}. Graha in the 10th: ${inH(10).map(i=>G[i]).join(', ')||'none'}.`);
// love or arranged
const l5=lord(5),l7=lord(7),clues=[];
if(l5===l7||sg(P[l5])===sg(P[l7]))clues.push('the 5th lord (romance) and 7th lord (marriage) are joined');
if(H(l5)===7||H(l7)===5)clues.push('the romance and marriage houses exchange attention');
if([2,7].some(i=>i!==5&&sg(P[i])===sg(P[5])))clues.push('Shukra is with Mangal or Rahu');
if([5,7].includes(H(7)))clues.push('Rahu is in the 5th or 7th');
const love=clues.length>0;
const style=box('💞 Love or arranged?',love?'Leans towards love, or a partner you choose':'Leans towards a family-introduced match','<p>This is a tendency, and your own choice decides it.</p>',love?'Clues found: '+clues.join('; ')+'.':'None of the four common love-marriage clues (links between the 5th and 7th lords, or Shukra and Rahu placements) appear.');
// marriage windows: age 21 to 40
const sig=new Set([l7,5,...inH(7)]),wins=[];
for(let m=21*12;m<40*12;m++){const t=d.getTime()+m*YR/12,[a,b]=dasha(t);
const diff=(sg(moving(t,'Jupiter'))-(asc+6)%12+12)%12;
if((sig.has(a)||sig.has(b))&&[0,8,6,4].includes(diff)){const w=wins[wins.length-1];if(w&&t-w.e<YR/6)w.e=t;else wins.push({s:t,e:t})}}
const good=wins.filter(w=>w.e-w.s>YR/6),next=[...good.filter(w=>w.e>Date.now()),...good.filter(w=>w.e<=Date.now()).reverse()].slice(0,3);
const when=box('💍 Marriage windows',next.length?`${fmt(next[0].s)} to ${fmt(next[0].e)}`:'No strong window found between 21 and 40',next.length?`<ul>${next.map(w=>`<li>${fmt(w.s)} to ${fmt(w.e)}${w.e<Date.now()?' (past)':''}</li>`).join('')}</ul><p>These are periods tradition favours, not a fixed date.</p>`:'<p>This does not mean no marriage. This method checks only two factors.</p>',`A window needs a dasha or antardasha of ${[...sig].map(i=>G[i]).join(', ')}, while transiting Guru is in or aspects your 7th house.`);
// children
const l5h=H(l5),kind=inH(5).includes(4)||H(4)===1||H(4)===9||l5h===5||[1,4,7,10].includes(l5h),hard=[6,8,12].includes(l5h);
const kids=box('👶 Children',kind?'The chart reads as supportive':hard?'Tradition advises patience':'A mixed, ordinary reading','<p>We don’t give a number. A chart can’t tell how many children you will have, and family planning or health questions belong with a doctor.</p>',`5th house ${R[(asc+4)%12]}, lord ${G[l5]} in house ${l5h}; Guru, the natural marker for children, is in house ${H(4)}.`);
// money in 2027
const scores=MON.map((_,m)=>{const t=new Date(2027,m,15).getTime(),[a,b]=dasha(t),moon=sg(P[1]),from=x=>(sg(moving(t,x))-moon+12)%12+1;
return 1+([a,b].some(g=>[lord(2),lord(11)].includes(g))?2:0)+([2,5,7,9,11].includes(from('Jupiter'))?1:0)+([3,6,11].includes(from('Saturn'))?1:0)});
const top=Math.max(...scores),money=box('💰 Money in 2027',`Strongest: ${MON.filter((_,m)=>scores[m]===top).join(', ')}`,`<div style="display:flex;align-items:flex-end;gap:4px;height:110px">${scores.map((v,m)=>`<div style="flex:1;text-align:center;font-size:10px"><div style="height:${v*18}px;background:${v===top?'#2e7d32':'#e8b65e'};border-radius:8px 8px 0 0"></div>${MON[m]}</div>`).join('')}</div><p>We don’t predict a rupee amount. Your pay depends on your work, skills and market, which a chart cannot see.</p>`,`Each month scores higher when your dasha involves the 2nd or 11th lord (${G[lord(2)]}, ${G[lord(11)]}), and when Guru or Shani transit helpful houses from your Moon.`);
return career+when+style+money+kids}
const out=$('out');
new MutationObserver(()=>{if(location.hash==='#numbers'||out.querySelector('.deep')||!/At a glance/.test(out.textContent))return;
const first=out.querySelector('section');first.insertAdjacentHTML('afterend',read())}).observe(out,{childList:true});
})();
