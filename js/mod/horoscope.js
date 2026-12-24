const RASHI=['rashi',R];
const month=(body,d,v)=>house(pos(body,d),R.indexOf(v.rashi));
add('Horoscope','Daily Horoscope',[RASHI],v=>`Today the Moon highlights ${THEME[month('Moon',new Date(),v)]}.`);
add('Horoscope','Monthly Horoscope',[RASHI],v=>{const d=new Date();d.setDate(15);return `This month the Sun highlights ${THEME[month('Sun',d,v)]}.`});
add('Horoscope','Annual Horoscope 2027',[RASHI],v=>{const d=at('2027-07-01'),j=month('Jupiter',d,v),s=month('Saturn',d,v);
return `Mid-2027: Guru supports growth in ${THEME[j]}. Shani asks for patience in ${THEME[s]}.${[11,0,1].includes(s)?' This falls in Sade Sati, a period for steady effort, not fear.':''}`});
