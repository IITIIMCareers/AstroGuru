// [group, icon, [PRODUCTS name, what you get]]
const MENU=[['Kundali','☸',[['Basic Kundali','Rashi, nakshatra, lagna and graha positions.'],['Detailed Kundali (first version)','Graha in houses, yogas and mahadasha.'],['Marriage Matching','Guna score from both birth details (six of eight kootas).']]],
['Horoscope','☾',[['Daily Horoscope','Today’s theme from the Moon.'],['Monthly Horoscope','This month’s theme from the Sun.'],['Annual Horoscope 2027','Guru and Shani themes for 2027.']]],
['Numerology','✧',[['Mulank','Your birth-day number.'],['Bhagyank','Your full-date number.'],['Name Numerology','The Chaldean number of your name.']]],
['Muhurat','◷',[['Marriage Muhurat','A shortlist of dates to check with a pandit.'],['Griha Pravesh Muhurat','A shortlist of house-warming dates.'],['Business / Vehicle Muhurat','A shortlist of dates to begin or buy.']]],
['Vastu','⌂',[['Home Vastu Report','A direction check for your home.'],['Office Vastu Report','A direction check for your office.'],['Property Vastu Consultation (by request)','Ask for a personal consultation.']]],
['Gemstones','◆',[['Gemstone Report','The stone tradition links to your lagna.'],['Gemstone Consultation (by request)','Ask before you wear a stone.'],['Gemstone Purchase (by request)','Ask about buying a stone.']]],
['Puja','🪔',[['Puja Recommendation','A puja and mantra for your purpose.'],['Puja Samagri Kit (by request)','Ask for a kit.'],['Online Puja Booking (by request)','Ask for a priest-led puja.'],['Nazar Shanti','Simple free rituals for peace of mind.']]]];
const ALL=MENU.flatMap(([g,i,l])=>l.map(([key,info])=>({g,i,key,info,title:key.replace(/ \((by request|first version)\)/,''),id:key.toLowerCase().replace(/\(.*?\)/g,'').trim().replace(/[^a-z0-9]+/g,'-')})));
(()=>{const base=document.getElementById('svc')?'':'app.html';
const a=document.createElement('aside');a.id='side';
a.innerHTML='<a class="logo" href="index.html">☼ Kalchakra</a>'+MENU.map(([g,i])=>`<h4>${i} ${g}</h4>`+ALL.filter(x=>x.g===g).map(x=>`<a href="${base}#${x.id}">${x.title}</a>`).join('')).join('')+'<h4>Reports</h4><a href="'+base+'#family-pack">Family Pack</a>';
const b=document.createElement('button');b.id='mt';b.textContent='☰ Services';b.onclick=()=>a.classList.toggle('open');
a.onclick=e=>{if(e.target.tagName==='A')a.classList.remove('open')};
const l=document.createElement('link');l.rel='stylesheet';l.href='css/menu.css';document.head.append(l);document.body.append(a,b)})();
