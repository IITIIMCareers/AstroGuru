const open_=()=>'Open the <a href="#kundali">Free Kundali page</a> for this.';
add('Kundali','Basic Kundali',[],open_);add('Kundali','Detailed Kundali (first version)',[],open_);
const LORD=[2,5,3,1,0,3,5,2,4,6,6,4],FR=[[1,2,4],[0,3],[0,1,4],[0,5],[0,1,2],[3,6],[3,5]],EN=[[5,6],[],[3],[1],[3,5],[0,1],[0,1,2]];
const rel=(a,b)=>a===b||FR[a].includes(b)?2:EN[a].includes(b)?0:1;
add('Kundali','Marriage Matching',['bride date','bride time','groom date','groom time'],v=>{
const b=pos('Moon',at(v['bride date'],v['bride time'])),g=pos('Moon',at(v['groom date'],v['groom time']));
const bs=sg(b),gs=sg(g),bn=nk(b),gn=nk(g);
const varna=s=>[3,2,1,4][s%4],tara=(x,y)=>[3,5,7].includes(((y-x+27)%27+1)%9)?0:1.5;
const gana=i=>'DMRMDMDDRRMMDRDRDRRMMDRRMMD'[i],pair=[gana(bn),gana(gn)].sort().join('');
const x=LORD[bs],y=LORD[gs],sum=rel(x,y)+rel(y,x),nadi=i=>[0,1,2,2,1,0][i%6];
const k=[['Varna',varna(gs)>=varna(bs)?1:0,1],['Tara',tara(bn,gn)+tara(gn,bn),3],
['Graha Maitri',x===y?5:[0,.5,[1,3][+(rel(x,y)===1&&rel(y,x)===1)],4,5][sum],5],
['Gana',gana(bn)===gana(gn)?6:{DM:5,DR:1,MR:0}[pair],6],
['Bhakoot',[2,5,6,8,9,12].includes((gs-bs+12)%12+1)?0:7,7],['Nadi',nadi(bn)===nadi(gn)?0:8,8]];
return `<b>${k.reduce((a,c)=>a+c[1],0)} of 30</b><ul>${k.map(c=>`<li>${c[0]}: ${c[1]}/${c[2]}</li>`).join('')}</ul><small>Six of the eight kootas. Vashya and Yoni are not included yet, and dosha exceptions are not checked.</small>`});
