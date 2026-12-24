const muhurat=(stars,seasonal)=>v=>{const out=[],d=at(v['from date']);
for(let i=0;i<120&&out.length<8;i++,d.setTime(d.getTime()+864e5)){
const m=pos('Moon',d),s=pos('Sun',d),tithi=Math.floor(mod(m-s)/12)+1,day=new Date(d.getTime()+198e5).getUTCDay();
if(!stars.includes(nk(m))||[4,9,14,19,24,29,30].includes(tithi)||day===2||(seasonal&&[8,11].includes(sg(s))))continue;
out.push(`<li>${d.toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'full'})}: ${N[nk(m)]}</li>`)}
return `<ul>${out.join('')||'<li>No match in 120 days.</li>'}</ul><small>A shortlist from nakshatra, tithi and weekday at noon. Lagna, Chaturmas, Guru or Shukra asta and Bhadra are not checked, so confirm with a pandit.</small>`};
add('Muhurat','Marriage Muhurat',['from date'],muhurat([3,4,9,11,12,14,16,18,20,25,26],true));
add('Muhurat','Griha Pravesh Muhurat',['from date'],muhurat([3,4,11,13,16,20,25,26],true));
add('Muhurat','Business / Vehicle Muhurat',['from date'],muhurat([0,3,4,7,11,12,13,16,20,21,22,25,26],false));
