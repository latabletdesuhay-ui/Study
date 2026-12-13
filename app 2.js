const $=(s,e=document)=>e.querySelector(s);
const DB={get(k,d){try{return JSON.parse(localStorage.getItem('sz_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('sz_'+k,JSON.stringify(v))}catch(e){}}};
const L=k=>DB.get(k,[]),S=()=>L('subjects'),sub=id=>S().find(s=>s.id===id);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=()=>iso(new Date());
const daysTo=d=>Math.round((new Date(d+'T00:00')-new Date(today()+'T00:00'))/864e5);
const add=(s,k)=>{const x=new Date(s+'T00:00');x.setDate(x.getDate()+k);return iso(x)};
const chip=id=>{const s=sub(id);return s?`<span class="chip" style="background:${s.color}">${esc(s.name)}</span>`:''};
const subOpts=(sel,l='— no subject —')=>`<option value="">${l}</option>`+S().map(s=>`<option value="${s.id}"${s.id===sel?' selected':''}>${esc(s.name)}</option>`).join('');
const dl=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click()};
const pages=[['index','Home','🏠'],['subjects','Subjects','📚'],['tasks','Homework','📝'],['planner','Planner','🗓️'],['calendar','Calendar','📅'],['timer','Timer','⏱️'],['flashcards','Flashcards','🃏'],['progress','Progress','📈'],['methods','Methods','💡'],['notebook','Notebook','📓']];
function bind(k,r){$('#list').onclick=e=>{const t=e.target,a=L(k);if(t.dataset.d){DB.set(k,a.filter(x=>x.id!==t.dataset.d));r()}if(t.dataset.k){a.find(x=>x.id===t.dataset.k).done=t.checked;DB.set(k,a);r()}}}
const init={
index(){
 $('#q').textContent=['Small steps every day beat cramming.','Future you says thanks ✿','Test yourself: it beats rereading.','Rest is part of studying.','Done is better than perfect.'][new Date().getDate()%5];
 $('#tiles').innerHTML=pages.slice(1).map(p=>`<a class="tile" href="${p[0]}.html"><i>${p[2]}</i>${p[1]}</a>`).join('');
 $('#exams').innerHTML=S().filter(s=>s.exam&&daysTo(s.exam)>=0).sort((a,b)=>a.exam>b.exam?1:-1).map(s=>`<div class="item">💀 <b>${esc(s.name)}</b>: <b>${daysTo(s.exam)}</b> days left (${s.exam})</div>`).join('')||'<p>Add exam dates in <a href="subjects.html">Subjects</a>.</p>';
 $('#today').innerHTML=L('plan').filter(x=>x.date===today()&&!x.done).map(x=>`<div class="item">📖 ${esc(x.topic)} ${chip(x.sub)}</div>`).join('')||'<p>Nothing planned today. Make a plan in <a href="planner.html">Planner</a>.</p>';
 $('#due').innerHTML=L('tasks').filter(x=>!x.done&&x.due).sort((a,b)=>a.due>b.due?1:-1).slice(0,6).map(x=>`<div class="item">📝 <b>${esc(x.title)}</b> ${chip(x.sub)} <small>due ${x.due} (${daysTo(x.due)}d)</small></div>`).join('')||'<p>No deadlines. Nice!</p>';
 $('#ex').onclick=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('sz_'))o[k]=localStorage.getItem(k)}dl('study-zone-backup.json',JSON.stringify(o))};
 $('#im').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{try{const o=JSON.parse(t);Object.keys(o).forEach(k=>k.startsWith('sz_')&&localStorage.setItem(k,o[k]));location.reload()}catch(x){alert('That file is not a valid backup.')}})};
},
subjects(){
 const r=()=>{$('#list').innerHTML=S().map(s=>{const t=L('tasks').filter(x=>x.sub===s.id);return `<div class="item" style="border-left:8px solid ${s.color}"><button class="btn sm" data-d="${s.id}">✕</button><b>${esc(s.name)}</b> ${s.exam?`<small>exam ${s.exam} (${daysTo(s.exam)}d)</small>`:''}<br><small>${t.filter(x=>x.done).length}/${t.length} tasks done · ${L('cards').filter(c=>c.sub===s.id).length} flashcards · ${L('notes').filter(c=>c.sub===s.id).length} notes</small></div>`}).join('')||'<p>No subjects yet. Add your first one above!</p>'};
 $('#add').onclick=()=>{const n=$('#n').value.trim();if(!n)return;DB.set('subjects',[...S(),{id:uid(),name:n,color:$('#c').value,exam:$('#e').value}]);$('#n').value='';$('#e').value='';r()};
 $('#list').onclick=e=>{const d=e.target.dataset.d;if(d&&confirm('Delete this subject? Its tasks stay, but lose the label.')){DB.set('subjects',S().filter(s=>s.id!==d));r()}};r()},
tasks(){
 $('#s').innerHTML=subOpts();$('#fs').innerHTML=subOpts('','All subjects');
 const r=()=>{const f=$('#f').value,fs=$('#fs').value;$('#list').innerHTML=L('tasks').filter(x=>(f==='all'||(f==='done')===x.done)&&(!fs||x.sub===fs)).sort((a,b)=>(a.due||'9')>(b.due||'9')?1:-1).map(x=>`<div class="item${x.done?' done':''}"><button class="btn sm" data-d="${x.id}">✕</button><input type="checkbox" data-k="${x.id}"${x.done?' checked':''}> <b>${esc(x.title)}</b> ${chip(x.sub)} <small>${x.type}${x.due?' · due '+x.due+(x.done?'':' ('+daysTo(x.due)+'d)'):''}</small></div>`).join('')||'<p>Nothing here ✿</p>'};
 $('#add').onclick=()=>{const t=$('#t').value.trim();if(!t)return;DB.set('tasks',[...L('tasks'),{id:uid(),sub:$('#s').value,type:$('#ty').value,title:t,due:$('#d').value,done:false}]);$('#t').value='';r()};
 $('#f').onchange=$('#fs').onchange=r;bind('tasks',r);r()},
planner(){
 $('#s').innerHTML=subOpts();$('#gs').innerHTML=subOpts();
 $('#gs').onchange=()=>{const s=sub($('#gs').value);if(s&&s.exam)$('#g2').value=s.exam};$('#g1').value=today();
 const r=()=>{$('#list').innerHTML=L('plan').sort((a,b)=>a.date>b.date?1:-1).map(x=>`<div class="item${x.done?' done':''}"><button class="btn sm" data-d="${x.id}">✕</button><input type="checkbox" data-k="${x.id}"${x.done?' checked':''}> <b>${esc(x.topic)}</b> ${chip(x.sub)} <small>${x.date}</small></div>`).join('')||'<p>No study blocks yet.</p>'};
 $('#add').onclick=()=>{const t=$('#t').value.trim(),d=$('#d').value;if(!t||!d)return;DB.set('plan',[...L('plan'),{id:uid(),sub:$('#s').value,topic:t,date:d,done:false}]);$('#t').value='';r()};
 $('#gen').onclick=()=>{const T=$('#topics').value.split('\n').map(x=>x.trim()).filter(Boolean),a=$('#g1').value,b=$('#g2').value;
  if(!T.length||!a||!b||b<=a)return alert('Add topics, a start date, and an exam date after it.');
  const n=daysTo(b)-daysTo(a),sb=$('#gs').value,p=L('plan');
  T.forEach((t,i)=>p.push({id:uid(),sub:sb,topic:t,date:add(a,Math.floor(i*n/T.length)),done:false}));
  p.push({id:uid(),sub:sb,topic:'Final review',date:add(b,-1),done:false});DB.set('plan',p);$('#topics').value='';r()};
 bind('plan',r);r()},
calendar(){let d=new Date(),sel=today();d.setDate(1);
 const pad=n=>String(n).padStart(2,'0');
 const ev=()=>{const m={},a=(k,t)=>(m[k]=m[k]||[]).push(t);L('plan').forEach(x=>a(x.date,`📖 ${esc(x.topic)} ${chip(x.sub)}${x.done?' ✔':''}`));L('tasks').forEach(x=>x.due&&a(x.due,`📝 ${esc(x.title)} ${chip(x.sub)}${x.done?' ✔':''}`));S().forEach(s=>s.exam&&a(s.exam,`💀 <b>EXAM: ${esc(s.name)}</b>`));return m};
 const r=()=>{const m=ev(),y=d.getFullYear(),mo=d.getMonth(),f=(new Date(y,mo,1).getDay()+6)%7,n=new Date(y,mo+1,0).getDate();
  $('#ttl').textContent=d.toLocaleString('en',{month:'long',year:'numeric'});
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(f);
  for(let i=1;i<=n;i++){const k=`${y}-${pad(mo+1)}-${pad(i)}`;h+=`<div data-k="${k}" class="${k===today()?'t ':''}${k===sel?'s':''}">${i}${m[k]?`<em>${m[k].length}</em>`:''}</div>`}
  $('#g').innerHTML=h;$('#dt').textContent=sel;$('#day').innerHTML=(m[sel]||['Nothing on this day ✿']).map(x=>`<div class="item">${x}</div>`).join('')};
 $('#pv').onclick=()=>{d.setMonth(d.getMonth()-1);r()};$('#nx').onclick=()=>{d.setMonth(d.getMonth()+1);r()};
 $('#g').onclick=e=>{const k=e.target.closest('[data-k]');if(k){sel=k.dataset.k;r()}};r()},
timer(){let mode='focus',left=0,iv=null,end=0;
 const set=()=>{left=(+$(mode==='focus'?'#f':'#b').value||25)*60};
 const show=()=>{const m=Math.floor(left/60),s=left%60;$('#clock').textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;document.title=$('#clock').textContent+' · Study Zone';$('#mode').textContent=mode==='focus'?'★ FOCUS ★':'☕ BREAK ☕'};
 const tot=()=>{$('#tot').textContent=L('sessions').filter(x=>x.date===today()).reduce((a,x)=>a+x.min,0)};
 const beep=()=>{try{const c=new AudioContext(),o=c.createOscillator();o.connect(c.destination);o.start();setTimeout(()=>o.stop(),500)}catch(e){}};
 const stop=()=>{clearInterval(iv);iv=null;$('#go').textContent='Start'};
 const tick=()=>{left=Math.max(0,Math.round((end-Date.now())/1000));show();if(!left){stop();beep();if(mode==='focus'){const a=L('sessions');a.push({date:today(),min:+$('#f').value||25,sub:$('#s').value});DB.set('sessions',a);tot()}mode=mode==='focus'?'break':'focus';set();show()}};
 $('#go').onclick=()=>{if(iv){stop();return}end=Date.now()+left*1000;iv=setInterval(tick,500);$('#go').textContent='Pause'};
 $('#rs').onclick=()=>{stop();mode='focus';set();show()};
 $('#f').onchange=$('#b').onchange=()=>{if(!iv){set();show()}};
 $('#s').innerHTML=subOpts('','Studying: (any)');set();show();tot()},
flashcards(){let D=[],i=0,fl=false;const A=()=>L('cards');
 $('#s').innerHTML=subOpts();$('#fs').innerHTML=subOpts('','All subjects');
 const show=()=>{const c=D[i];$('#card').className='fc'+(fl?' back':'');$('#card').textContent=c?(fl?c.a:c.q):'No cards yet. Add one above!';$('#cnt').textContent=D.length?`Card ${i+1} of ${D.length} · click the card to flip`:'';
  $('#list').innerHTML=A().map(c=>`<div class="item"><button class="btn sm" data-d="${c.id}">✕</button>${esc(c.q)} ${chip(c.sub)} <small>level ${c.box}/5</small></div>`).join('')};
 const load=()=>{const f=$('#fs').value;D=A().filter(c=>!f||c.sub===f).sort((a,b)=>a.box-b.box||Math.random()-.5);i=0;fl=false;show()};
 const rate=ok=>{const c=D[i];if(!c)return;const a=A(),x=a.find(y=>y.id===c.id);x.box=ok?Math.min(5,x.box+1):0;DB.set('cards',a);i++;fl=false;i>=D.length?load():show()};
 $('#card').onclick=()=>{fl=!fl;show()};$('#ok').onclick=()=>rate(true);$('#no').onclick=()=>rate(false);$('#fs').onchange=load;$('#shuf').onclick=load;
 $('#add').onclick=()=>{const q=$('#q').value.trim(),a=$('#a').value.trim();if(!q||!a)return;DB.set('cards',[...A(),{id:uid(),sub:$('#s').value,q,a,box:0}]);$('#q').value=$('#a').value='';load()};
 $('#list').onclick=e=>{if(e.target.dataset.d){DB.set('cards',A().filter(c=>c.id!==e.target.dataset.d));load()}};load()},
progress(){const T=L('tasks'),P=L('plan'),C=L('cards'),Se=L('sessions');
 const pct=(a,b)=>b?Math.round(a/b*100):0;
 const bar=(l,a,b)=>`<div>${l}: <b>${a}/${b}</b> (${pct(a,b)}%)<div class="bar"><i style="width:${pct(a,b)}%"></i></div></div>`;
 let st=0,dd=new Date();if(!Se.some(x=>x.date===iso(dd)))dd.setDate(dd.getDate()-1);
 while(Se.some(x=>x.date===iso(dd))){st++;dd.setDate(dd.getDate()-1)}
 $('#ov').innerHTML=bar('Homework & projects',T.filter(x=>x.done).length,T.length)+bar('Study plan blocks',P.filter(x=>x.done).length,P.length)+bar('Flashcards mastered (level 4+)',C.filter(c=>c.box>=4).length,C.length)+`<p>⏱️ <b>${Se.reduce((a,x)=>a+x.min,0)}</b> min studied in total · 🔥 streak: <b>${st}</b> days</p>`;
 let w='';for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);const k=iso(x),v=Se.filter(s=>s.date===k).reduce((a,s)=>a+s.min,0);w+=`<div>${v}<i style="height:${Math.min(100,v/3)}%"></i>${x.toLocaleString('en',{weekday:'short'})}</div>`}
 $('#wk').innerHTML=w;
 $('#bs').innerHTML=S().map(s=>{const a=[...T,...P].filter(x=>x.sub===s.id);return bar(chip(s.id),a.filter(x=>x.done).length,a.length)}).join('')||'<p>Add subjects to see progress per subject.</p>'},
methods(){},
notebook(){let cur=null;const A=()=>L('notes');
 $('#ns').innerHTML=subOpts();
 const list=()=>{const q=$('#q').value.toLowerCase();$('#list').innerHTML=A().filter(n=>(n.title+n.body).toLowerCase().includes(q)).map(n=>`<div class="item${n.id===cur?' on':''}" data-o="${n.id}">${esc(n.title||'Untitled')} ${chip(n.sub)}</div>`).join('')||'<p>No notes yet.</p>'};
 const open=id=>{cur=id;const n=A().find(x=>x.id===id);$('#nt').value=n.title;$('#nb').value=n.body;$('#ns').value=n.sub;list()};
 const save=()=>{if(!cur)return;const a=A(),n=a.find(x=>x.id===cur);n.title=$('#nt').value;n.body=$('#nb').value;n.sub=$('#ns').value;DB.set('notes',a);list()};
 $('#new').onclick=()=>{const a=A(),id=uid();a.unshift({id,title:'',body:'',sub:''});DB.set('notes',a);open(id);$('#nt').focus()};
 $('#list').onclick=e=>{const o=e.target.closest('[data-o]');if(o)open(o.dataset.o)};
 $('#q').oninput=list;$('#nt').oninput=$('#nb').oninput=$('#ns').onchange=save;
 $('#del').onclick=()=>{if(cur&&confirm('Delete this note?')){DB.set('notes',A().filter(n=>n.id!==cur));cur=null;$('#nt').value=$('#nb').value='';list()}};
 $('#dl').onclick=()=>cur&&dl(($('#nt').value||'note')+'.txt',$('#nb').value);
 list();if(A()[0])open(A()[0].id)}
};
document.addEventListener('DOMContentLoaded',()=>{const p=document.body.dataset.page;
 document.body.insertAdjacentHTML('afterbegin',`<header><div class="marq"><span>★ STUDY ZONE 2000 ★ you can do this ★ drink some water ★ one topic at a time ★ best viewed with a cup of tea ★</span></div><h1>✧ Study Zone ✧</h1><nav>${pages.map(x=>`<a class="btn${x[0]===p?' on':''}" href="${x[0]}.html">${x[2]} ${x[1]}</a>`).join('')}</nav></header>`);
 document.body.insertAdjacentHTML('beforeend','<footer>~ made with ♥ · your data is saved in this browser only, so export a backup on Home ~</footer>');
 (init[p]||(()=>{}))()});
