// Panchang calculations (Lahiri, approximate). Pure functions, so they can be tested.
(function(root){
const A=()=>root.Astronomy,mod=x=>((x%360)+360)%360,NAK=40/3;
const aya=d=>23.853+.013969*((d-Date.UTC(2000,0,1))/31557600000);
const lon=(b,d)=>A().Ecliptic(A().GeoVector(b,d,true)).elon;
const L=s=>s.split(',');
const TITHI=L('Pratipada,Dwitiya,Tritiya,Chaturthi,Panchami,Shashthi,Saptami,Ashtami,Navami,Dashami,Ekadashi,Dwadashi,Trayodashi,Chaturdashi');
const NK=L('Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati');
const YOGA=L('Vishkambha,Priti,Ayushman,Saubhagya,Shobhana,Atiganda,Sukarma,Dhriti,Shula,Ganda,Vriddhi,Dhruva,Vyaghata,Harshana,Vajra,Siddhi,Vyatipata,Variyana,Parigha,Shiva,Siddha,Sadhya,Shubha,Shukla,Brahma,Indra,Vaidhriti');
const KAR=L('Bava,Balava,Kaulava,Taitila,Gara,Vanija,Vishti');
const index={tithi:d=>Math.floor(mod(lon('Moon',d)-lon('Sun',d))/12),
nakshatra:d=>Math.floor(mod(lon('Moon',d)-aya(d))/NAK),
yoga:d=>Math.floor(mod(lon('Moon',d)+lon('Sun',d)-2*aya(d))/NAK),
karana:d=>Math.floor(mod(lon('Moon',d)-lon('Sun',d))/6)};
const name={tithi:i=>(i<15?'Shukla ':'Krishna ')+(i===14?'Purnima':i===29?'Amavasya':TITHI[i%15]),nakshatra:i=>NK[i],yoga:i=>YOGA[i],
karana:i=>i===0?'Kimstughna':i>56?['Shakuni','Chatushpada','Naga'][i-57]:KAR[(i-1)%7]};
function ends(fn,from){const v=fn(from);let a=+from,b=a;do{a=b;b+=18e5}while(fn(new Date(b))===v&&b-from<2e8);while(b-a>6e4){const m=(a+b)/2;fn(new Date(m))===v?a=m:b=m}return new Date(b)}
const CH=L('Udveg,Char,Labh,Amrit,Kaal,Shubh,Rog'),NIGHT=L('Shubh,Amrit,Char,Rog,Kaal,Labh,Udveg');
function panchang(date,lat,lng){ // date: YYYY-MM-DD in IST
const start=new Date(date+'T00:00:00+05:30'),obs=new (A().Observer)(lat,lng,0),find=(dir,t)=>A().SearchRiseSet('Sun',obs,dir,t,1.5).date;
const rise=find(1,start),set=find(-1,rise),nextRise=find(1,set),wd=new Date(+start+198e5).getUTCDay();
const part=(n)=>{const s=(set-rise)/8;return[new Date(+rise+(n-1)*s),new Date(+rise+n*s)]};
const slots=(from,to,list,first)=>Array.from({length:8},(_,i)=>({name:list[(list.indexOf(first)+i)%7],from:new Date(+from+i*(to-from)/8),to:new Date(+from+(i+1)*(to-from)/8)}));
const limbs=Object.keys(index).map(k=>({limb:k,name:name[k](index[k](rise)),ends:ends(index[k],rise)}));
return{rise,set,weekday:['Ravivar','Somvar','Mangalvar','Budhvar','Guruvar','Shukravar','Shanivar'][wd],limbs,
rahu:part([8,2,7,5,6,4,3][wd]),yamaganda:part([5,4,3,2,1,7,6][wd]),gulika:part([7,6,5,4,3,2,1][wd]),
day:slots(rise,set,CH,CH[[0,3,6,2,5,1,4][wd]]),night:slots(set,nextRise,NIGHT,['Shubh','Char','Kaal','Udveg','Amrit','Rog','Labh'][wd])}}
if(typeof module!=='undefined')module.exports=panchang;root.panchang=panchang;
})(typeof window!=='undefined'?window:globalThis);
