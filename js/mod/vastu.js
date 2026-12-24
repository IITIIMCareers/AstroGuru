const DIR=['N','NE','E','SE','S','SW','W','NW'];
const vastu=rules=>v=>{const r=Object.entries(rules),ok=r.filter(([k,g])=>g.includes(v[k]));
return `${ok.length} of ${r.length} follow common Vastu guidance.<ul>${r.map(([k,g])=>`<li>${k}: ${v[k]} ${g.includes(v[k])?'✓':'(preferred: '+g.join(', ')+')'}</li>`).join('')}</ul>`};
const form=(name,rules)=>add('Vastu',name,Object.keys(rules).map(k=>[k,DIR]),vastu(rules));
form('Home Vastu Report',{Entrance:['N','NE','E'],Kitchen:['SE','NW'],'Master bedroom':['SW'],'Puja room':['NE'],Toilet:['NW','W']});
form('Office Vastu Report',{Reception:['N','NE','E'],'Owner cabin':['SW'],Accounts:['N'],'Meeting room':['NW'],Pantry:['SE']});
