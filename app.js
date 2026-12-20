'use strict';
const plan=JSON.parse(document.getElementById('plan-data').textContent);
const KEY='rebirth-2027-v1', $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=x=>JSON.parse(JSON.stringify(x));
const fresh=()=>({version:1,weeks:{},months:{},workouts:{},days:{},applications:[],cancellations:{Sky:{},Vitality:{}}});
let state=fresh(), storageOK=true;
try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(valid(x))state=x;else throw Error('Invalid saved data');}}catch(e){storageOK=false;}
function valid(x){return x&&x.version===1&&['weeks','months','workouts','days','cancellations'].every(k=>x[k]&&typeof x[k]==='object'&&!Array.isArray(x[k]))&&Array.isArray(x.applications);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch(e){storageOK=false;toast('Storage unavailable. Export a backup before closing.');}}
let timer;function toast(s){$('notice').textContent=s;$('notice').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('notice').classList.remove('show'),3000);}
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function parseDate(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);}
function addDays(s,n){const d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d);}
function monday(s){const d=parseDate(s);return addDays(s,-((d.getDay()+6)%7));}
const today=dateKey(new Date()), initial=today.startsWith('2027')?today:'2027-01-04';
const ui={view:'Overview',week:monday(initial),month:initial.slice(0,7),day:initial,workout:0,service:'Sky'};
const pages=[['Overview','◈'],['Weekly','▦'],['Payday','£'],['Training','◆'],['Nutrition','◉'],['Career','▤'],['To-dos','✓'],['Settings','⚙']];
const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:2,minimumFractionDigits:0}).format(Number(n)||0);
const num=n=>Math.max(0,Number(n)||0);
const sum=a=>a.reduce((t,n)=>t+num(n),0);
const fmt=s=>parseDate(s).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function get(path){return path.reduce((a,k)=>a?.[k],state);}
function put(path,value){let a=state;for(let i=0;i<path.length-1;i++){const k=path[i];if(['__proto__','constructor','prototype'].includes(k))return;if(a[k]==null)a[k]=typeof path[i+1]==='number'?[]:{};a=a[k];}const k=path.at(-1);if(!['__proto__','constructor','prototype'].includes(k))a[k]=value;}
function week(){return state.weeks[ui.week]??=( {goal:'',habits:{},spending:Object.fromEntries(plan.categories.map(c=>[c,Array.from({length:3},()=>({item:'',amount:''}))])),budgets:clone(plan.weeklyBudgets),win:'',change:''} );}
function month(){const i=Math.max(0,Math.min(11,Number(ui.month.slice(5))-1));return state.months[ui.month]??={net:3000,budget:clone(plan.months[i].budget),pots:clone(plan.months[i].pots),actual:Array(9).fill(''),done:{},notes:''};}
function training(){return state.workouts[ui.week]??={};}
function day(){return state.days[ui.day]??={meals:{},weight:'',notes:''};}
function cancel(){return state.cancellations[ui.service]??={tasks:{},date:'',balance:'',number:'',notes:''};}
const attr=p=>' data-path="'+esc(JSON.stringify(p))+'"';
function inp(p,value,type='text',label='',extra=''){return '<input class="input" type="'+type+'"'+attr(p)+' value="'+esc(value)+'" aria-label="'+esc(label||p.at(-1))+'" '+(type==='number'?'min="0" step="any" ':'')+extra+'>';}
function ctl(label,p,value,type='text',extra=''){return '<label class="control">'+esc(label)+inp(p,value,type,label,extra)+'</label>';}
function area(label,p,value){return '<label class="control">'+esc(label)+'<textarea'+attr(p)+'>'+esc(value)+'</textarea></label>';}
function tick(label,p,value){return '<label class="checkline"><input type="checkbox"'+attr(p)+(value?' checked':'')+'><span>'+esc(label)+'</span></label>';}
function button(label,act,extra='',cls='secondary'){return '<button type="button" class="'+cls+'" data-action="'+act+'" '+extra+'>'+esc(label)+'</button>';}
function card(title,body,cls=''){return '<section class="card '+cls+'">'+(title?'<h2>'+esc(title)+'</h2>':'')+body+'</section>';}
function head(k,t,s){return '<div class="eyebrow">'+esc(k)+'</div><h1>'+esc(t)+'</h1><p class="sub">'+esc(s)+'</p>';}
function datebar(kind){const val=ui[kind],type=kind==='month'?'month':'date';return '<div class="datebar">'+button('‹','period','data-kind="'+kind+'" data-dir="-1"')+'<label class="control">'+(kind==='week'?'Week commencing':kind==='month'?'Pay month':'Date')+'<input class="input" type="'+type+'" data-ui="'+kind+'" value="'+val+'" '+(kind==='month'?'min="2027-01" max="2027-12"':'')+'></label>'+button('›','period','data-kind="'+kind+'" data-dir="1"')+'</div>';}
function live(id,text){return '<span data-live="'+id+'">'+esc(text)+'</span>';}
function metric(v,label){return '<div class="metric"><b>'+esc(v)+'</b><span>'+esc(label)+'</span></div>';}
function budgetTotals(m){const savings=sum(m.pots),out=sum(m.budget.slice(0,7))+savings;return {savings,out,buffer:Number(m.net||0)-out};}
function renderOverview(){
 const m=month(),t=budgetTotals(m),w=week(),done=Object.values(w.habits).filter(Boolean).length;
 return head('Personal dashboard','Rebirth 2027','Labour and prepare in the first half. Apply when eligible and keep earning until your confirmed start.')+
 '<div class="grid metrics">'+metric('£18,000','Savings target')+metric('£4,000','Parents repayment')+metric('90 kg','Bodyweight goal')+'</div>'+
 card('This week','<p class="muted">'+fmt(ui.week)+' – '+fmt(addDays(ui.week,6))+'</p><p><strong>Goal</strong> '+esc(w.goal||'Set your weekly goal')+'</p><div class="bar"><i style="width:'+Math.min(100,done/42*100)+'%"></i></div><p class="muted small">'+done+' of 42 habit ticks</p>'+button('Open weekly tracker','go','data-view="Weekly"','primary'))+
 card('Payday snapshot','<p>'+esc(ui.month)+' · example or edited budget</p><p>Long-term savings planned <strong>'+money(t.savings)+'</strong></p><p>Unallocated buffer <strong class="'+(t.buffer<0?'dangertext':'')+'">'+money(t.buffer)+'</strong></p>'+button('Open payday sheet','go','data-view="Payday"','primary'))+
 card('Year roadmap','<div class="steps"><div class="step"><b>JAN–APR</b><span>Repay parents</span></div><div class="step"><b>MAY–JUN</b><span>Prepare</span></div><div class="step"><b>JUL–DEC</b><span>Apply</span></div><div class="step"><b>ALL YEAR</b><span>Earn & recover</span></div></div><p class="muted">Running targets are stretch goals. Prioritise recovery around shifts.</p>')+
 card('Quick access','<div class="row">'+['Training','Nutrition','Career','To-dos'].map(v=>button(v,'go','data-view="'+v+'"')).join('')+'</div>');
}
function renderWeekly(){
 const w=week(),days=Array.from({length:7},(_,i)=>addDays(ui.week,i)), labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 let spent=plan.categories.reduce((a,c)=>a+sum(w.spending[c].map(r=>r.amount)),0),budget=sum(Object.values(w.budgets));
 let cats=plan.categories.map(c=>{
  const rows=w.spending[c].map((r,i)=>'<div class="spendrow">'+inp(['weeks',ui.week,'spending',c,i,'item'],r.item,'text',c+' item '+(i+1))+inp(['weeks',ui.week,'spending',c,i,'amount'],r.amount,'number',c+' amount '+(i+1))+button('×','removeSpend','aria-label="Remove item" data-cat="'+c+'" data-i="'+i+'"','remove')+'</div>').join('');
  return card(c+' · '+money(w.budgets[c]),ctl('Weekly limit £',['weeks',ui.week,'budgets',c],w.budgets[c],'number')+rows+button('+ Add item','addSpend','data-cat="'+c+'"'));
 }).join('');
 let matrix='<div class="scroll"><table class="habits"><thead><tr><th>Habit</th>'+days.map((d,i)=>'<th>'+labels[i]+'<br><span class="tag">'+fmt(d)+'</span></th>').join('')+'</tr></thead><tbody>'+plan.habits.map((h,j)=>'<tr><td>'+esc(h)+'</td>'+days.map((d,i)=>'<td><input type="checkbox" aria-label="'+esc(h+' '+labels[i])+'"'+attr(['weeks',ui.week,'habits',j+'_'+i])+(w.habits[j+'_'+i]?' checked':'')+'></td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 return head('Weekly tracker','Weekly tick sheet','Log purchases by item, set your goal and tick daily habits.')+datebar('week')+
 card('Weekly goal',area('What matters this week?',['weeks',ui.week,'goal'],w.goal))+
 card('Spending summary','<div class="grid metrics">'+metric('','')+'</div>') .replace('<div class="grid metrics">'+metric('','')+'</div>',
 '<div class="grid metrics"><div class="metric"><b data-live="weekBudget">'+money(budget)+'</b><span>Budget</span></div><div class="metric"><b data-live="weekSpent">'+money(spent)+'</b><span>Spent</span></div><div class="metric"><b data-live="weekLeft">'+money(budget-spent)+'</b><span>Left</span></div></div>')+
 '<div class="grid">'+cats+'</div>'+card('Daily commitments',matrix+'<p class="footerhint">Scroll sideways on a small screen to see every day.</p>')+
 card('Sunday review','<div class="inlineform">'+area('One win',['weeks',ui.week,'win'],w.win)+area('One change',['weeks',ui.week,'change'],w.change)+'</div>');
}
function renderPayday(){
 const m=month(),t=budgetTotals(m),potNames=['Cash ISA emergency fund','LISA','Monzo Adventurous','S&P 500'];
 const rows=plan.budgetNames.map((n,i)=>'<div class="amountrow"><span class="label">'+esc(n)+'</span>'+(i<7?inp(['months',ui.month,'budget',i],m.budget[i],'number',n+' planned'): '<strong data-live="'+(i===7?'monthSavings':'monthBuffer')+'">'+money(i===7?t.savings:t.buffer)+'</strong>')+inp(['months',ui.month,'actual',i],m.actual[i],'number',n+' actual')+'</div>').join('');
 const pots=potNames.map((n,i)=>ctl(n+' £',['months',ui.month,'pots',i],m.pots[i],'number')).join('');
 const actions=['Check take-home and work costs','Pay parents if due','Set aside bills and motorbike insurance','Transfer planned savings','Leave buffer unallocated'].map((v,i)=>tick(v,['months',ui.month,'done',i],m.done[i])).join('');
 return head('Monthly money','Payday tick sheet','Edit the plan to match actual take-home. Buffer updates automatically.')+datebar('month')+
 card('Take-home pay',ctl('Net pay £',['months',ui.month,'net'],m.net,'number')+'<p class="footerhint">The starting example is £3,000 per month.</p>')+
 card('Monthly targets','<div class="amountrow"><span class="tag">Account</span><strong>Planned £</strong><strong>Actual £</strong></div>'+rows+
 '<p class="footerhint">A negative buffer means the plan exceeds take-home. Insurance savings are reserved for premiums.</p>')+
 card('Long-term savings pots','<div class="inlineform">'+pots+'</div><p class="notice">Total transfer <strong data-live="monthSavings">'+money(t.savings)+'</strong>. LISA funding depends on eligibility and allowances.</p>')+
 card('Payday checklist',actions+area('Notes',['months',ui.month,'notes'],m.notes));
}
function renderTraining(){
 const w=training(),planW=plan.workouts[ui.workout],base=['workouts',ui.week,String(ui.workout)];w[String(ui.workout)]??={};
 const session=w[String(ui.workout)];session.exercises??={};
 const rows=planW.exercises.map((ex,i)=>{const r=session.exercises[i]??={done:false,weight:''};const p=[...base,'exercises',i];return '<div class="exercise"><input type="checkbox" aria-label="'+esc(ex.name+' completed')+'"'+attr([...p,'done'])+(r.done?' checked':'')+'><span>'+esc(ex.name)+'</span><span class="tag">'+esc(ex.reps)+'</span><div class="weight">'+inp([...p,'weight'],r.weight,'text',ex.name+' weight','placeholder="Weight"')+'</div></div>';}).join('');
 return head('Training log','Gym sessions','Record each exercise and weight for the selected week. Reduce volume if fatigued.')+datebar('week')+
 '<div class="row">'+plan.workouts.map((v,i)=>button(v.day+' · '+v.name,'workout','data-i="'+i+'"',ui.workout===i?'primary':'secondary')).join('')+'</div>'+
 card(planW.day+' · '+planW.name,rows+'<p class="footerhint">Warm up. Keep neck work gentle and seek coaching on technique.</p>')+
 card('Session notes',area('Recovery, form or next target',[...base,'notes'],session.notes||''));
}
function renderNutrition(){
 const d=day();
 return head('Daily nutrition','Food & recovery','Tick meals as completed. Adjust portions to appetite, activity and weight trend.')+datebar('day')+
 card('Meal checklist',plan.meals.map((m,i)=>'<div class="listrow"><div class="grow"><h3>'+esc(m.name)+'</h3><p class="muted">'+esc(m.food)+'</p></div><input type="checkbox" aria-label="'+esc(m.name+' completed')+'"'+attr(['days',ui.day,'meals',i])+(d.meals[i]?' checked':'')+'></div>').join(''))+
 card('Daily notes',ctl('Weight kg (optional)',['days',ui.day,'weight'],d.weight,'number')+area('Energy / recovery',['days',ui.day,'notes'],d.notes))+
 card('Supplement safety','<p>The previous 8,000 IU daily vitamin D dose exceeded the NHS general adult limit of 4,000 IU. Do not follow it unless prescribed and monitored. Ask a pharmacist or GP to review the full stack.</p><p class="muted">Keep cooked rice chilled promptly. Drink to your needs and avoid forcing fluids.</p>');
}
function renderCareer(){
 const app=state.applications.map((a,i)=>card('Application '+(i+1),'<div class="inlineform">'+ctl('Service',['applications',i,'service'],a.service)+ctl('Deadline',['applications',i,'deadline'],a.deadline,'date')+ctl('Stage',['applications',i,'stage'],a.stage)+ctl('Next action',['applications',i,'next'],a.next)+'</div>'+button('Remove entry','removeApp','data-i="'+i+'"','danger'))).join('');
 return head('Firefighter preparation','Application tracker','Check official service requirements and apply when recruitment opens.')+
 card('Application path','<div class="steps">'+['Shortlist','Prepare','Apply','Assess'].map((x,i)=>'<div class="step"><b>0'+(i+1)+'</b><span>'+x+'</span></div>').join('')+'</div><p>January–June · Gather documents, references and real examples of teamwork, safety and communication.</p><p>July–December · Check vacancies weekly, tailor applications and track assessment dates. Keep earning until a confirmed start.</p>')+
 '<div class="row between"><h2>Service log</h2>'+button('+ Add application','addApp','','primary')+'</div>'+(app||'<div class="empty">No applications yet. Add a service to start tracking it.</div>');
}
function renderTodos(){
 const s=ui.service,info=plan.cancellations[s],v=cancel();v.tasks??={};
 return head('Action list','Cancellation to-dos','Track overdue payments and keep written confirmations.')+
 '<div class="row">'+['Sky','Vitality'].map(x=>button(x,'service','data-service="'+x+'"',x===s?'primary':'secondary')).join('')+'</div>'+
 card(s+' checklist','<p><a href="'+esc(info.url)+'" target="_blank" rel="noopener noreferrer">Open official contact page ↗</a></p>'+
 (s==='Vitality'?'<p class="muted small">Check your cover type and whether anyone depends on the policy before cancelling.</p>':'<p class="muted small">Check notice periods, charges and equipment return requirements.</p>')+
 info.tasks.map((t,i)=>tick(t,['cancellations',s,'tasks',i],v.tasks[i])).join('')+
 '<div class="inlineform">'+ctl('Contact date',['cancellations',s,'date'],v.date,'date')+ctl('Final balance £',['cancellations',s,'balance'],v.balance,'number')+ctl('Account / policy number',['cancellations',s,'number'],v.number)+'</div>'+area('Notes',['cancellations',s,'notes'],v.notes))+
 card('Email draft','<p><strong>'+esc(info.subject)+'</strong></p><pre id="draft">'+esc(info.body.replace('[Enter account number]',v.number||'[Enter account number]').replace('[Enter policy number]',v.number||'[Enter policy number]'))+'</pre>'+button('Copy draft','copyDraft','','primary')+'<p class="footerhint">Review before sending. The app does not send emails.</p>');
}
function renderSettings(){
 return head('Data & privacy','Settings','Your data is stored locally in this browser. Export a backup to move it between devices.')+
 card('Backup & restore','<p>Export regularly, especially before clearing browser data or changing devices. There is no automatic iCloud sync.</p><div class="row">'+button('Export backup','export','','primary')+button('Import backup','import')+'</div>')+
 card('Local data','<p>Reset removes all saved entries from this browser after confirmation.</p>'+button('Reset all data','reset','','danger'))+
 card('Install','<p>On iPhone, open the hosted app in Safari, then Share → Add to Home Screen. On Mac, use Safari’s Add to Dock when available or keep the app in a browser tab.</p><p class="muted">Installation and offline caching require HTTPS or localhost. A standalone HTML copy can also be opened on Mac.</p>');
}
const renderers={Overview:renderOverview,Weekly:renderWeekly,Payday:renderPayday,Training:renderTraining,Nutrition:renderNutrition,Career:renderCareer,'To-dos':renderTodos,Settings:renderSettings};
function render(){
 $('navigation').innerHTML=pages.map(([p,ic])=>'<button type="button" data-action="go" data-view="'+esc(p)+'"'+(ui.view===p?' aria-current="page"':'')+'><span class="navicon" aria-hidden="true">'+ic+'</span>'+esc(p)+'</button>').join('');
 $('main').innerHTML=(!storageOK?'<div class="notice dangertext">Local storage is unavailable. Export a backup before closing.</div>':'')+renderers[ui.view]();
 updateLive();
}
function updateLive(){
 if(ui.view==='To-dos'){const v=cancel(),el=$('draft'),info=plan.cancellations[ui.service];if(el)el.textContent=info.body.replace('[Enter account number]',v.number||'[Enter account number]').replace('[Enter policy number]',v.number||'[Enter policy number]');}
 if(ui.view==='Weekly'){const w=week(),b=sum(Object.values(w.budgets)),s=plan.categories.reduce((a,c)=>a+sum(w.spending[c].map(r=>r.amount)),0);
 for(const [k,v] of Object.entries({weekBudget:b,weekSpent:s,weekLeft:b-s})){const el=document.querySelector('[data-live="'+k+'"]');if(el)el.textContent=money(v);}}
 if(ui.view==='Payday'){const t=budgetTotals(month());document.querySelectorAll('[data-live="monthSavings"]').forEach(el=>el.textContent=money(t.savings));document.querySelectorAll('[data-live="monthBuffer"]').forEach(el=>{el.textContent=money(t.buffer);el.classList.toggle('dangertext',t.buffer<0);});}
}
function go(v){if(!renderers[v])return;ui.view=v;render();window.scrollTo(0,0);}
document.addEventListener('input',e=>{
 const el=e.target;if(!el.dataset.path)return;
 const path=JSON.parse(el.dataset.path),value=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?'':num(el.value)):el.value;
 put(path,value);save();updateLive();
});
document.addEventListener('change',e=>{
 const el=e.target;if(el.dataset.ui){let v=el.value;if(!v)return;const k=el.dataset.ui;ui[k]=k==='week'?monday(v):v;render();}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action,idx=Number(b.dataset.i);
 if(a==='go')return go(b.dataset.view);
 if(a==='period'){const k=b.dataset.kind,n=Number(b.dataset.dir);if(k==='month'){const [y,m]=ui.month.split('-').map(Number),d=new Date(y,m-1+n,1);if(d.getFullYear()!==2027)return;ui.month=dateKey(d).slice(0,7);}else ui[k]=addDays(ui[k],n*(k==='week'?7:1));render();return;}
 if(a==='workout'){ui.workout=idx;render();return;}
 if(a==='service'){ui.service=b.dataset.service;render();return;}
 if(a==='addSpend'){week().spending[b.dataset.cat].push({item:'',amount:''});}
 else if(a==='removeSpend'){week().spending[b.dataset.cat].splice(idx,1);if(!week().spending[b.dataset.cat].length)week().spending[b.dataset.cat].push({item:'',amount:''});}
 else if(a==='addApp'){state.applications.push({service:'',deadline:'',stage:'',next:''});}
 else if(a==='removeApp'){if(!confirm('Remove this application entry?'))return;state.applications.splice(idx,1);}
 else if(a==='export'){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='Rebirth-backup-'+today+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}
 else if(a==='import'){$('importFile').click();return;}
 else if(a==='reset'){if(!confirm('Delete all saved Rebirth data on this device? Export a backup first.'))return;state=fresh();}
 else if(a==='copyDraft'){const s=$('draft').textContent;try{await navigator.clipboard.writeText(s);toast('Draft copied.');}catch(err){const t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();toast('Draft copied where supported.');}return;}
 else return;
 save();render();
});
$('importFile').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!valid(x))throw Error();if(confirm('Replace current data with this backup?')){state=x;save();render();toast('Backup restored.');}}catch(err){toast('That file is not a valid Rebirth backup.');}e.target.value='';
});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
