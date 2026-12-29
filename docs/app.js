'use strict';
const model = window.WorkforceModel;
const $ = id => document.getElementById(id);
const money = v => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);
function tab(name) {
  if (!['overview','planner','integration','api','commercial'].includes(name)) name = 'overview';
  document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==name);
  document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===name);b.setAttribute('aria-current',b.dataset.tab===name?'page':'false');});
  if(location.hash!=='#'+name) location.hash=name;
}
document.querySelectorAll('[data-tab],[data-go]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab||b.dataset.go)));
window.addEventListener('hashchange',()=>tab(location.hash.slice(1)));
tab(location.hash.slice(1));
const daily = [12,12,15,14,20,21,26], risk = [1,1,2,2,3,4,5], days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function overview() {
  const period=Number($('period').value), m=period/7;
  const buckets = period===7?days:period===14?['Week 1','Week 2']:['Week 1','Week 2','Week 3','Week 4','Days 29–30'];
  const opens=period===7?daily:period===14?[120,120]:[120,120,120,120,24];
  const risks=period===7?risk:period===14?[18,18]:[18,18,18,18,2];
  $('opens').textContent=opens.reduce((a,b)=>a+b,0);
  $('risks').textContent=risks.reduce((a,b)=>a+b,0);
  $('spend').textContent=money(Math.round(72000*m));$('savings').textContent=money(Math.round(6600*m));
  $('chartLabel').textContent=(period===7?'Daily':'Weekly')+' demand · synthetic';
  $('chart').replaceChildren();
  buckets.forEach((d,i)=>{const col=document.createElement('div');col.className='bar-col';
    const value=document.createElement('span');value.textContent=opens[i];
    const bar=document.createElement('div');bar.className='bar';bar.style.height=(opens[i]/Math.max(...opens)*75)+'%';bar.title=opens[i]+' open, '+risks[i]+' high risk';
    const r=document.createElement('div');r.className='risk';r.style.height=(risks[i]/opens[i]*100)+'%';bar.append(r);
    const label=document.createElement('span');label.textContent=d;col.append(value,bar,label);$('chart').append(col);
  });
}
$('period').addEventListener('change',overview);overview();
Object.entries(model.specialties).forEach(([key,s])=>{
  const opt=document.createElement('option');opt.value=key;opt.textContent=s.name;$('role').append(opt);
  const tr=document.createElement('tr');[s.name,money(s.rate),money(s.low)+'–'+money(s.high),s.supply,s.supply<40?'Constrained':'Favorable'].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td);});$('marketTable').append(tr);
});
function rows(el, data) {el.replaceChildren();data.forEach(([label,value])=>{const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;div.append(dt,dd);el.append(div);});}
let plan;
function optimize(){
  const shifts=Number($('demand').value);$('internal').max=shifts;
  const internal=Math.min(shifts,Number($('internal').value));$('internal').value=internal;
  plan=model.forecast({role:$('role').value,hourlyRate:Number($('rate').value),leadHours:Number($('lead').value),shifts,internal});
  $('demandVal').textContent=shifts;$('internalVal').textContent=internal;$('rateVal').textContent=money(Number($('rate').value));$('leadVal').textContent=$('lead').value+' hours';
  $('prob').textContent=plan.fillProbability===null?'N/A':plan.fillProbability+'%';$('probBar').style.width=(plan.fillProbability||0)+'%';
  rows($('planRows'),[['Potential internal coverage',plan.internalCovered+' shifts'],['External shifts required',plan.external+' shifts'],['Expected external fills',plan.expectedExternalFills+' shifts'],['External shifts still at risk',plan.remainingRisk+' shifts'],['External spend if all filled',money(plan.externalSpendIfFilled)]]);
  $('advice').textContent=!plan.external?'All modeled gaps could be covered internally. Validate availability and eligibility.':plan.fillProbability>=85?'Strong modeled outlook. Validate the assumptions before release.': 'Test an offer near '+money(plan.recommendedRate)+'/hr or adjust posting lead time.';
  $('approval').textContent='';
}
['demand','internal','rate','lead'].forEach(id=>$(id).addEventListener('input',optimize));$('role').addEventListener('change',()=>{$('rate').value=model.specialties[$('role').value].rate;optimize();});optimize();
function log(text,status='Simulated') {const div=document.createElement('div'),a=document.createElement('span'),b=document.createElement('span');div.className='log';a.textContent=text;b.className='pill';b.textContent=status;div.append(a,b);$('logs').prepend(div);}
$('approve').onclick=()=>{$('approval').textContent='Simulated approval: '+plan.internalCovered+' internal and '+plan.external+' external shifts. No shifts were posted.';$('approval').className='success';log('Staffing scenario approved in demo');};
const connections=[['Scheduling','Open shifts and assignments',true],['HR / float pool','Potential internal availability',false],['Credentialing','License and qualification status',true],['Timekeeping','Completed shift hours',true],['Finance / ERP','Labor spend and reconciliation',false]];
function updateCount(){$('count').textContent=connections.filter(c=>c[2]).length+' of '+connections.length+' simulated connections active';}
connections.forEach((c,i)=>{const label=document.createElement('label');label.className='connector';const d=document.createElement('div'),b=document.createElement('strong'),s=document.createElement('small'),input=document.createElement('input');b.textContent=c[0];s.textContent=c[1];d.append(b,s);input.type='checkbox';input.checked=c[2];input.setAttribute('aria-label','Enable '+c[0]+' simulated connection');input.onchange=()=>{connections[i][2]=input.checked;updateCount();};label.append(d,input);$('connections').append(label);});updateCount();
log('Scheduling data mapped');log('Market intelligence retrieved');log('Timekeeping records synchronized');
$('sync').onclick=()=>{const n=connections.filter(c=>c[2]).length;log('Demo sync · '+n+' active connections',n?'Simulated':'No connections');};
const endpoints={
  'shift-fill-forecast':['Forecast fill probability and modeled external spend.',{role:'icu',hourlyRate:65,leadHours:72,shifts:20,internal:6}],
  'market-benchmark':['Retrieve the synthetic external labor rate benchmark.',{role:'med'}],
  'workforce-availability':['Retrieve simulated aggregate labor availability.',{role:'er'}],
  'credential-status':['Check a fictional professional credential status.',{professionalRef:'demo_001'}]
};
function endpoint(){const [desc,payload]=endpoints[$('endpoint').value];$('apiDesc').textContent=desc;$('request').value=JSON.stringify(payload,null,2);$('response').textContent='Run a request to inspect the JSON response.';$('apiStatus').textContent='Ready';}
$('endpoint').onchange=endpoint;endpoint();
$('run').onclick=async()=>{try{const payload=JSON.parse($('request').value),ep=$('endpoint').value;let result;
  // Offline/static hosting uses the same pure mock functions, never an external API.
  if(location.protocol==='file:' || !['localhost','127.0.0.1','[::1]'].includes(location.hostname)){result=model.api(ep,payload);$('apiMode').textContent='Browser mock mode';}
  else{const response=await fetch('/api/v1/'+ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});result=await response.json();if(!response.ok)throw new Error(result.error);$('apiMode').textContent='Local mock API';}
  $('response').textContent=JSON.stringify(result,null,2);$('apiStatus').textContent='200 · simulated';
}catch(error){$('response').textContent=JSON.stringify({error:error.message},null,2);$('apiStatus').textContent='Request error';}};
function revenue(){try{const f=Number($('fac').value),p=Number($('partners').value),m=Number($('monthly').value),a=Number($('annual').value);$('facVal').textContent=f;$('partnersVal').textContent=p;const r=model.recurringRevenue(f,m,p,a);rows($('revenueRows'),[['Facility subscription ARR',money(r.facilityARR)],['Partner API ARR',money(r.partnerARR)]]);$('total').textContent=money(r.total);}catch(e){$('revenueRows').replaceChildren();$('total').textContent='Invalid inputs';}}
['fac','partners','monthly','annual'].forEach(id=>$(id).oninput=revenue);revenue();
