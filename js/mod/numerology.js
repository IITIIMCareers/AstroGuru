const TRAIT=['leadership','sensitivity','learning','originality','communication','harmony','reflection','discipline','courage'];
const say=(l,n)=>`${l} ${n}: traditionally linked with ${TRAIT[n-1]}.`;
add('Numerology','Mulank',['date'],v=>say('Mulank',root(+v.date.slice(8))));
add('Numerology','Bhagyank',['date'],v=>say('Bhagyank',root(digits(v.date))));
add('Numerology','Name Numerology',['name'],v=>{const n=[...v.name.toUpperCase()].reduce((a,c)=>a+(+'12345835112345781234666517'[c.charCodeAt(0)-65]||0),0);return n?`Chaldean total ${n}. `+say('Name number',root(n)):'Please type your name in English letters.'});
