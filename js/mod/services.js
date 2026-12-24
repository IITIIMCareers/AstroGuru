for(const [cat,name] of [['Vastu','Property Vastu Consultation'],['Gemstones','Gemstone Consultation'],['Gemstones','Gemstone Purchase'],['Puja','Puja Samagri Kit'],['Puja','Online Puja Booking']])
add(cat,name+' (by request)',[],()=>CONFIG.whatsapp?`<a href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent('I am interested in '+name)}">Enquire on WhatsApp</a>`:'Not open yet.');
