import fs from 'fs';
const A = {}; fs.readFileSync('research/data/area_kkm2.txt','utf8').trim().split(/\s+/).forEach(s=>{const [k,v]=s.split(':');A[k]=+v;});
const src = fs.readFileSync('src/videos/habitantes.ts','utf8'); const raw = src.match(/const RAW = '([^']+)'/)[1];
const P = {}; raw.split(' ').forEach(s=>{const [k,v]=s.split(':');P[k]=+v;});
const L = {
 en:'US CA GB IE AU NZ NG GH ZA UG ZM ZW MW BW NA LR SL GM SS JM BS BZ GY TT PG SG LS SZ FJ SB VU BB AG DM GD KN LC VC',
 zh:'CN TW HK MO', hi:'IN', es:'MX GT HN SV NI CR PA CU DO PR CO VE EC PE BO CL AR PY UY ES GQ',
 ar:'SA YE OM AE QA BH KW IQ SY JO LB PS EG SD LY TN DZ MA EH MR', fr:'FR LU MC SN ML BF NE GN CI TG BJ CM CF TD CG GA CD BI DJ MG KM HT',
 pt:'BR PT AO MZ GW ST CV TL', ru:'RU BY KZ KG', bn:'BD', ms:'ID MY BN', ur:'PK', de:'DE AT CH LI', ja:'JP', sw:'TZ KE', tr:'TR CY-N',
 vi:'VN', ko:'KR KP', fa:'IR AF TJ', it:'IT SM VA', th:'TH', tl:'PH', nl:'NL BE SR', sh:'HR BA RS ME', ro:'RO MD', el:'GR CY', pl:'PL', uk:'UA',
};
Object.assign(A,{TW:36,EH:266,VA:0,'CY-N':3});Object.assign(P,{TW:23.4,EH:0.6,'CY-N':0.4});const ids0=new Set(JSON.parse(fs.readFileSync('public/world.json','utf8')).countries.map(c=>c.id));const realA = Object.entries(A).filter(([k])=>ids0.has(k)).sort((a,b)=>b[1]-a[1]);
const realP = Object.entries(P).sort((a,b)=>b[1]-a[1]);
for (const [k,v] of Object.entries(L)) { const ids=v.split(' '); const a=ids.reduce((s,i)=>s+(A[i]||0),0), p=ids.reduce((s,i)=>s+(P[i]||0),0);
  const ra = realA.filter(([,x])=>x>a).length+1, rp = realP.filter(([,x])=>x>p).length+1;
  const miss = ids.filter(i=>A[i]===undefined).join(',');
  console.log(k, ids.length, 'area', Math.round(a), 'k km2 (rank', ra+')', 'pop', p.toFixed(1), 'M (rank', rp+')', miss?'noArea:'+miss:''); }
console.log('top areas', realA.slice(0,6).map(x=>x.join(':')).join(' '));
