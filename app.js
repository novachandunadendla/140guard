'use strict';
/* 140Guard core logic — Germany §16b student work-day account (140 full / 280 half days since 1 Mar 2024)
   Daily method: day <=4h = 0.5, >4h = 1. Weekly method: week <=20h in lecture period = 2.5 days.
   App picks the more favourable method per week. NOT legal advice. */
function isoWeekKey(dateStr){const d=new Date(dateStr+'T12:00:00');const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return d.toISOString().slice(0,10);}
function shiftHours(s){let h=(new Date('2000-01-01T'+s.end)-new Date('2000-01-01T'+s.start))/36e5;if(h<0)h+=24;return Math.max(0,h-(+s.breakMin||0)/60);}
function dayAccount(shifts,year){
  const byWeek={};
  shifts.filter(s=>+s.date.slice(0,4)===year && !s.universityJob).forEach(s=>{
    const k=isoWeekKey(s.date);byWeek[k]=byWeek[k]||{hours:0,days:{},lecture:false};
    const h=shiftHours(s);byWeek[k].hours+=h;byWeek[k].days[s.date]=(byWeek[k].days[s.date]||0)+h;
    if(s.lecturePeriod)byWeek[k].lecture=true;
  });
  let total=0;const weeks=[];
  Object.entries(byWeek).sort().forEach(([week,w])=>{
    const daily=Object.values(w.days).reduce((a,h)=>a+(h<=4?0.5:1),0);
    const weeklyEligible=!w.lecture||w.hours<=20;
    const charged=weeklyEligible?Math.min(daily,2.5):daily;
    total+=charged;weeks.push({week,hours:+w.hours.toFixed(2),daily,charged,method:charged<daily?'weekly 2.5':'daily'});
  });
  return{total:+total.toFixed(1),remaining:+(140-total).toFixed(1),weeks};
}
function weekHours(shifts,anyDate){const k=isoWeekKey(anyDate);return +shifts.filter(s=>isoWeekKey(s.date)===k).reduce((a,s)=>a+shiftHours(s),0).toFixed(2);}
function earnings(shifts,month){return +shifts.filter(s=>s.date.startsWith(month)).reduce((a,s)=>a+shiftHours(s)*(+s.rate||0),0).toFixed(2);}
function docStatus(doc,today){const days=Math.ceil((new Date(doc.expiry)-new Date(today))/864e5);return{days,level:days<0?'expired':days<=14?'urgent':days<=45?'soon':'ok'};}
if(typeof module!=='undefined')module.exports={isoWeekKey,shiftHours,dayAccount,weekHours,earnings,docStatus};

/* ---------- UI ---------- */
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('140guard_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('140guard_'+k,JSON.stringify(v))}};
let shifts=store.get('shifts',[]),docs=store.get('docs',[]),editId=null;
const today=new Date().toISOString().slice(0,10);
$('date').value=today;$('docExpiry').value=today;
function save(){store.set('shifts',shifts);store.set('docs',docs);render();}
function eur(n){return '€'+n.toFixed(2)}
function render(){
  const year=+today.slice(0,4),acc=dayAccount(shifts,year),wh=weekHours(shifts,today),earn=earnings(shifts,today.slice(0,7));
  $('daysUsed').textContent=acc.total;$('daysLeft').textContent=acc.remaining+' of 140 days left in '+year;
  $('dayBar').style.width=Math.min(100,acc.total/140*100)+'%';
  $('weekHours').textContent=wh+' / 20 h';$('weekBar').style.width=Math.min(100,wh/20*100)+'%';
  $('weekWarn').textContent=wh>20?'⚠️ Over 20h in lecture period: Werkstudent privilege + weekly counting at risk.':'Within the 20h lecture-period line.';
  $('weekWarn').className=wh>20?'warn':'ok';
  $('earn').textContent=eur(earn);
  $('earnWarn').textContent=earn>603?'⚠️ Above €603 Minijob line for 2026 — check your contract type.':'Minijob line 2026: €603/month.';
  $('shiftList').innerHTML=shifts.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(s=>
    `<li><div><b>${s.date}</b> ${s.employer||'Shift'}<br><small>${s.start}–${s.end} · ${shiftHours(s).toFixed(2)}h · ${eur(shiftHours(s)*(+s.rate||0))}${s.universityJob?' · Uni job (exempt)':''}${s.lecturePeriod?' · Lecture period':' · Break'}</small></div>
     <span><button data-edit="${s.id}">Edit</button><button data-del="${s.id}">Delete</button></span></li>`).join('')||'<li>No shifts yet. Add one above or load demo data.</li>';
  $('docList').innerHTML=docs.map(d=>{const st=docStatus(d,today);return `<li><div><b>${d.name}</b><br><small>Expires ${d.expiry} · ${st.days<0?Math.abs(st.days)+' days ago':st.days+' days left'}</small></div><span class="pill ${st.level}">${st.level}</span><button data-docdel="${d.id}">Delete</button></li>`}).join('')||'<li>No documents tracked yet.</li>';
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{shifts=shifts.filter(s=>s.id!=b.dataset.del);save();});
  document.querySelectorAll('[data-docdel]').forEach(b=>b.onclick=()=>{docs=docs.filter(d=>d.id!=b.dataset.docdel);save();});
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const s=shifts.find(x=>x.id==b.dataset.edit);editId=s.id;
    ['date','start','end','breakMin','rate','employer'].forEach(f=>$(f).value=s[f]??'');$('lecturePeriod').checked=!!s.lecturePeriod;$('universityJob').checked=!!s.universityJob;
    $('addShift').textContent='Save changes';window.scrollTo({top:0,behavior:'smooth'});});
}
$('shiftForm').onsubmit=e=>{e.preventDefault();
  const s={id:editId||Date.now(),date:$('date').value,start:$('start').value,end:$('end').value,breakMin:+$('breakMin').value||0,rate:+$('rate').value||0,employer:$('employer').value.trim(),lecturePeriod:$('lecturePeriod').checked,universityJob:$('universityJob').checked};
  if(shiftHours(s)<=0){alert('End time must give positive hours after break.');return;}
  shifts=editId?shifts.map(x=>x.id===editId?s:x):[...shifts,s];editId=null;$('addShift').textContent='Add shift';e.target.reset();$('date').value=today;$('lecturePeriod').checked=true;save();};
$('docForm').onsubmit=e=>{e.preventDefault();docs=[...docs,{id:Date.now(),name:$('docName').value.trim(),expiry:$('docExpiry').value}];e.target.reset();$('docExpiry').value=today;save();};
$('demo').onclick=()=>{const y=today.slice(0,4);
  shifts=[{id:1,date:y+'-01-05',start:'15:00',end:'21:00',breakMin:30,rate:14.5,employer:'Delivery (demo)',lecturePeriod:true},
          {id:2,date:y+'-01-07',start:'16:00',end:'20:00',breakMin:0,rate:14.5,employer:'Delivery (demo)',lecturePeriod:true},
          {id:3,date:today,start:'12:00',end:'16:00',breakMin:0,rate:15,employer:'Warehouse (demo)',lecturePeriod:true}];
  const exp=new Date(Date.now()+21*864e5).toISOString().slice(0,10);
  docs=[{id:1,name:'Courier bag certification (demo)',expiry:exp},{id:2,name:'Residence permit (demo)',expiry:y+'-12-31'}];save();};
$('clear').onclick=()=>{if(confirm('Delete all shifts and documents on this device?')){shifts=[];docs=[];save();}};
$('export').onclick=()=>{const rows=[['date','employer','start','end','break_min','hours','rate_eur','earnings_eur','lecture_period','university_job'],
  ...shifts.map(s=>[s.date,s.employer,s.start,s.end,s.breakMin,shiftHours(s).toFixed(2),s.rate,(shiftHours(s)*s.rate).toFixed(2),s.lecturePeriod,s.universityJob])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='140guard-shifts.csv';a.click();};
render();
}
