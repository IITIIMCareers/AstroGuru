
const $=id=>document.getElementById(id);
const R='Mesh (Aries),Vrishabh (Taurus),Mithun (Gemini),Kark (Cancer),Simha (Leo),Kanya (Virgo),Tula (Libra),Vrishchik (Scorpio),Dhanu (Sagittarius),Makar (Capricorn),Kumbh (Aquarius),Meen (Pisces)'.split(',');
const N='Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati'.split(',');
const C={Delhi:[28.61,77.21],Mumbai:[19.08,72.88],Kolkata:[22.57,88.36],Chennai:[13.08,80.27],Bengaluru:[12.97,77.59],Hyderabad:[17.39,78.49],Pune:[18.52,73.86],Ahmedabad:[23.02,72.57],Jaipur:[26.91,75.79],Lucknow:[26.85,80.95],Patna:[25.59,85.14],Bhopal:[23.26,77.41],Guwahati:[26.14,91.74],Chandigarh:[30.73,76.78],Kochi:[9.93,76.27]};
for(const k in C)$('c').add(new Option(k));
const F=['a day to care for yourself; keep plans simple','watch spending and choose words gently','a good day to start that pending task','home matters want your patience','think twice before big decisions','steady effort can clear old work','give time to people close to you','go slow and avoid needless arguments','learn something or ask an elder','focus on work; finish one thing well','notice small gains and thank someone','rest well and do not overcommit'];
const mod=x=>((x%360)+360)%360;
const aya=d=>23.853+0.013969*((d-Date.UTC(2000,0,1))/31557600000);
const lon=(b,d)=>Astronomy.Ecliptic(Astronomy.GeoVector(b,d,true)).elon;
const sid=(x,d)=>mod(x-aya(d));
const sign=x=>R[Math.floor(x/30)];
