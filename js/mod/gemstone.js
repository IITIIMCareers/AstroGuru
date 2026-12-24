add('Gemstones','Gemstone Report',['date','time',['city',Object.keys(C)]],v=>{
const d=at(v.date,v.time),[la,lo]=C[v.city],r=Math.PI/180,th=mod(Astronomy.SiderealTime(d)*15+lo)*r,e=23.44*r;
const asc=sg(sid(Math.atan2(Math.cos(th),-(Math.sin(th)*Math.cos(e)+Math.tan(la*r)*Math.sin(e)))/r,d));
const stone=['Ruby','Pearl','Red coral','Emerald','Yellow sapphire','Diamond or white sapphire','Blue sapphire'][LORD[asc]];
return `Lagna: ${R[asc]}. The stone traditionally tied to your lagna lord is <b>${stone}</b>.<br><small>Gemstones have no proven effect. Ask an astrologer before wearing one, and do not buy out of worry.</small>`});
