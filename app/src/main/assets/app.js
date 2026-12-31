'use strict';
const $=s=>document.querySelector(s), app=$('#app'), overlay=$('#overlay');
const ids=catalog.filter(i=>!bank[i].form), topic=t=>ids.filter(i=>bank[i].topic===t);
const day=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
const fmtDate=d=>new Date(d*86400000).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'});
const esc=v=>String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const count=(n,w)=>n+' '+w+(n===1?'':'s');
const percent=(a,b)=>b?Math.round(100*a/b)+'%':'—';
const blank=()=>({days:{},log:{},best:{},saved:{},goal:10,unit:0,xp:0,run:null,last:null,drafts:{},notes:{},history:[],mock:null,target:null,sequence:0});
const KEY='trek-v1';
let S=blank(), storageOK=true, page='learn', pop=null, essay=0, showWords='', toastTimer;
try {S=Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{});}catch(e){storageOK=false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){storageOK=false;toast('Storage unavailable. Progress may be lost.');}}
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').classList.add('shown');toastTimer=setTimeout(()=>$('#toast').classList.remove('shown'),2600);}
function shuffle(a){let arr=a.slice();for(let k=arr.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[arr[j],arr[k]]=[arr[k],arr[j]]}return arr;}
function streak(){let d=day(),n=0;if(!S.days[d])d--;while(S.days[d--])n++;return n;}
function done(l){return S.best[l.id]!=null;}
function unitLessons(u){return lessons.slice(u*6,u*6+6);}
function nextLesson(u=S.unit){
 const here=unitLessons(u);
 return here.find(l=>!done(l))||lessons.find(l=>l.u>u&&!done(l))||lessons.find(l=>!done(l))||here.slice().sort((a,b)=>S.best[a.id]-S.best[b.id])[0];
}
function due(){return catalog.filter(i=>S.log[i]&&S.log[i].due!=null&&S.log[i].due<=day()).sort((a,b)=>S.log[a].due-S.log[b].due);}
const misses=()=>catalog.filter(i=>S.log[i]&&S.log[i].miss);
const bookmarks=()=>catalog.filter(i=>S.saved[i]);
const today=()=>S.days[day()]||0;
function action(act,content,cls='',aria='',off=false){
 return `<button type="button" class="${cls}" data-do="${esc(act)}" ${aria?'aria-label="'+esc(aria)+'"':''} ${off?'disabled':''}>${content}</button>`;
}
const iconBtn=(act,name,label,on=false)=>action(act,ic(name,23,on),'tap'+(on?' teal':''),label);
const primary=(act,label,off=false)=>action(act,label,'primary','',off);
const meter=(value,max)=>`<div class="meter"><div style="width:${Math.min(100,value*100/max)}%"></div></div>`;
const eyebrow=s=>`<div class="eyebrow">${s}</div>`;
function modal(title,html,small=false){
 overlay.innerHTML=`<div class="backdrop" data-do="cancel"></div><section class="sheet ${small?'small':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="row sheetTop"><h2>${title}</h2>${iconBtn('cancel','close','Close')}</div>${html}</section>`;
 document.body.classList.add('open');app.setAttribute('inert','');$('.sheetTop button').focus({preventScroll:true});
}
function dismiss(){overlay.innerHTML='';app.removeAttribute('inert');document.body.classList.remove('open');pop=null;}
function confirmBox(title,msg,label,cb){
 modal(title,`<p>${msg}</p>${primary('confirm',label)}${action('cancel','Cancel','plain full')}`,true);pop=cb;
}
function subHeader(title,back='home'){return `<header class="row subhead">${iconBtn(back,'back','Go back')}<b>${title}</b><i></i></header>`;}
function nav(){
 return '<nav>'+[['learn','Learn','learn'],['practice','Practice','target'],['mocks','Mocks','flag'],['review','Review','review'],['stats','Stats','stats']].map(([id,t,g])=>
 action('tab:'+id,`<span>${ic(g,25)}${id==='review'&&due().length?'<em></em>':''}</span>${t}`,page===id?'selected':'')).join('')+'</nav>';
}
function row(act,g,t,sub,c=0,number=''){
 return action(act,`<span class="chip color${c}">${ic(g,23)}</span><span class="grow"><b>${t}</b><small>${sub}</small></span>${number!==''?'<strong>'+number+'</strong>':''}${ic('right',18)}`,'listrow');
}
function main(html,tab=true,keep=false){
 const scroll=window.scrollY;
 app.innerHTML=`<div class="container${tab?' hasnav':''}">${html}</div>${tab?nav():''}`;
 window.scrollTo(0,keep?scroll:0);
}
function go(dest){dismiss();page=dest;render();}
function render(keep=false){
 ({learn,practice,review,stats,question,results,writing,editor,wordsList,mocks:mockHub,mockEssay,report:mockResults})[page](keep);
}
function learn(keep){
 const u=S.unit, list=unitLessons(u), next=nextLesson(), a=today();
 const ctl=S.run?'resume':'lesson:'+next.id, active=S.run?S.run.lesson:next.id;
 const title=S.run?'Resume':lessons.every(done)?'Practise again':'Start lesson';
 const brand=`<header class="brand row"><div class="name">${logo}Panda<span>Drill</span></div><div class="spacer"></div>${action('streak',ic('fire',25)+streak(),'currency',streak()+' day streak')}${action('xp',ic('bolt',25)+S.xp+' XP','currency',S.xp+' experience points')}</header>`;
 const hero=`<div class="hero"><div class="sky">
 ${action('goal',(a>=S.goal?'Goal met':'Daily goal')+ic('edit',16),'goal','Change daily goal')}
 <div class="goalstat"><b>${a}</b> / ${S.goal} questions</div>${meter(a,S.goal)}
 ${action(ctl,title+ic('arrow',19),'primary start')}</div></div>`;
 const path=list.map((l,j)=>{
 const current=l.id===active,finished=done(l);
 return action('lesson:'+l.id,`<span class="spot color${l.topic} ${current?'current':''} ${finished?'complete':''}">${node(l.topic,finished)}</span><span class="label"><b>${l.title}</b><small>${kinds[l.topic]} <i>·</i> ${finished?'Best '+S.best[l.id]+'/5':'5 questions'}</small></span>${current?'<span class="play"><svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 2.5q0-1 1.5-.5l8 5q1 .9 0 2l-8 5Q4 15 4 13Z" fill="currentColor"/></svg></span>':ic('right',19)}`,'stop pos'+j+(current?' active':''));
 }).join('');
 main(brand+hero+(S.run?`<div class="continue">${ic(S.run.timed?'clock':'flag',17)} ${S.run.title} · ${S.run.pos+1} of ${S.run.list.length}</div>`:'')+
 `<div class="row unit"><div>${eyebrow('Unit '+(u+1)+' of 10')}<h2>${units[u]}</h2></div>${action('units',ic('grid',17)+' All units','secondary compact')}</div>
 <div class="path"><svg class="trail" viewBox="0 0 116 540" preserveAspectRatio="none" aria-hidden="true"><path d="M42 45 C42 90 75 90 75 135 S42 180 42 225 S75 270 75 315 S42 360 42 405 S75 450 75 495" stroke="#D2E3DD" stroke-dasharray="3 9" stroke-linecap="round" fill="none" stroke-width="6"/></svg>${path}</div>
 ${action('unit:'+((u+1)%10),u===9?'Back to base camp':('Next unit · '+units[u+1])+ic('arrow',18),'secondary full')}`,true,keep);
}
function chooseUnit(){
 modal('All units',units.map((name,i)=>action('unit:'+i,`<span class="numtag">${i+1}</span><b class="grow">${name}</b>${unitLessons(i).filter(done).length}/6 ${ic(i===S.unit?'tick':'right',19)}`,'unitChoice '+(i===S.unit?'chosen':''))).join(''));
}
function chooseGoal(){
 modal('Daily goal','<p>Choose how many questions to answer each day. Every lesson has five questions.</p><div class="goalopts">'+[5,10,15,20,30,50].map(n=>action('setGoal:'+n,String(n),'secondary '+(S.goal===n?'chosen':''))).join('')+'</div>',true);
}
function practice(keep){
 main(`<h1>Practice</h1><div class="panel">
 ${row('tab:mocks','flag','Full mock tests','2 tests · 1 hr 58 min each',1)}
 ${row('drill:mixed','spark','Quick mix','5 questions across all skills',0)}
 ${row('words','cards','Word bank','100 words with examples',2)}
 ${row('writing','pen','Issue essays','10 prompts · 30 minutes each',3)}</div>
 <h3>Focus on a skill</h3><div class="tiles">${kinds.map((t,i)=>action('drill:'+i,`<span class="chip color${i}">${ic(['book','sum','msg','search'][i])}</span>${t}${ic('right',16)}`,'tile')).join('')}</div>
 <h3>Timed practice</h3><div class="panel">
 ${row('timed:q','clock','Quantitative reasoning','12 questions · 21 minutes',1)}
 ${row('timed:v','clock','Verbal reasoning','12 questions · 18 minutes',2)}</div>
 <p class="fine">Change answers and flag questions before submitting. Open Stats for your overall projection.</p>
 ${S.last?action('last','Last session results '+ic('right',17),'secondary full'):''}`,true,keep);
}
function review(keep){
 const urgent=due(), errors=misses(), marked=bookmarks();
 const upcoming=catalog.filter(i=>S.log[i]&&S.log[i].due>day()).sort((a,b)=>S.log[a].due-S.log[b].due);
 main(`<h1>Review</h1><div class="reviewHero">${ic('review',34)}<h2>${urgent.length?count(urgent.length,'question')+' due':errors.length?count(errors.length,'mistake')+' to revisit':'All caught up'}</h2>
 <p>${urgent.length?'Recall the answer before checking the choices.':upcoming.length?'Your next review is on '+fmtDate(S.log[upcoming[0]].due)+'.':'As you practise, vocabulary and missed questions return here.'}</p>
 ${primary(urgent.length?'drill:due':errors.length?'drill:miss':'drill:mixed',urgent.length?'Review '+Math.min(urgent.length,5)+' now':errors.length?'Retry '+Math.min(5,errors.length)+' now':'Try a quick mix')}</div>
 ${targeted()}<h3>Your collection</h3><div class="panel">${row('collect:miss','alert','Mistakes','Retry or add a correction',3,errors.length)}${row('collect:saved','mark','Bookmarks','Questions you saved',2,marked.length)}${row('collect:future','clock','Upcoming','Scheduled for later',1,upcoming.length)}</div>
 <h3>Review schedule</h3><p>Vocabulary returns after 1, 3, 7, 14 and 30 days. Missed questions return after 1, 7 and 21 days. Each correct review advances the schedule. A miss starts it again.</p>`,true,keep);
}
function collection(type){
 const a=type==='saved'?bookmarks():type==='miss'?misses():catalog.filter(i=>S.log[i]&&S.log[i].due>day()).sort((x,y)=>S.log[x].due-S.log[y].due);
 const name={miss:'Mistakes',saved:'Bookmarks',future:'Upcoming'}[type];
 modal(name, a.length?primary('drill:'+type,'Practise '+Math.min(a.length,5))+'<div class="collection">'+a.map(i=>{const q=bank[i];return `<div>${action('single:'+i,`<span class="grow"><small>${sourceName(q)}${type==='future'?' · '+fmtDate(S.log[i].due):''}</small><b>${esc(q.word||q.body)}</b></span>${ic('right',19)}`,'item')}${type==='miss'?action('note:'+i,S.notes[i]?'Edit correction':'Add correction','plain'):type==='saved'?action('unsave:'+i,'Remove bookmark','plain'):''}</div>`}).join('')+'</div>':'<p>'+({miss:'No pending mistakes. A correct retry clears a question from this list.',saved:'Tap the bookmark on any question to save it here.',future:'Complete a vocabulary lesson to schedule a review.'})[type]+'</p>');
}
function stats(keep){
 const seen=Object.values(S.log), completed=lessons.filter(done).length;
 const sum=a=>a.reduce((r,l)=>[r[0]+l.right,r[1]+l.attempts],[0,0]);
 const [ok,total]=sum(seen);
 main(`<h1>Stats</h1>${scoreCard()}
 ${action('tab:mocks',(S.history.length?'Mock tests & reports':'Take a full mock test')+' '+ic('arrow',17),'secondary full')}
 ${overview()}${mockTrends()}${skillBreakdown()}<h3>Overall activity</h3><div class="statsgrid">${[[ic('fire',25),streak(),'Day streak'],[ic('bolt',25),S.xp,'Total XP'],[ic('target',25),percent(ok,total),'Accuracy'],[ic('flag',25),completed+'/60','Lessons']].map(([g,n,t])=>`<div>${g}<b>${n}</b><small>${t}</small></div>`).join('')}</div>
 <h3>Last 7 days</h3><section class="panel week">${Array.from({length:7},(_,i)=>{const d=day()-6+i,n=S.days[d]||0;
 return `<div><b>${n}</b><span class="bar"><i style="height:${Math.min(100,100*n/S.goal)}%"></i></span>${['S','M','T','W','T','F','S'][new Date(d*86400000).getUTCDay()]}</div>`}).join('')}</section>
 ${action('goal','Daily goal · '+S.goal+' questions '+ic('edit',16),'plain goalLink')}
 <h3>Accuracy by skill</h3><div class="panel pad">${kinds.map((t,i)=>{const [r,n]=sum(catalog.filter(id=>bank[id].topic===i).map(id=>S.log[id]).filter(Boolean));
 return `<div class="skill color${i}"><div class="row"><b>${t}</b><small>${r} / ${n} correct</small><b>${percent(r,n)}</b></div>${meter(r,n||1)}</div>`}).join('')}</div>
 <p class="fine">${ids.filter(i=>S.log[i]).length} of 300 practice questions seen · ${total} answers checked across all modes, including retries and mocks.</p>
 ${badges()}
 ${action('about',ic('info',19)+' About PandaDrill','secondary full')}`,true,keep);
}

// Practice and timed sessions share question rendering and answer validation.
const indices=q=>q.opts?q.opts.map((_,i)=>i):[];
function correct(q){
 if(!q.opts)return [];
 if(q.two)return [0,3];
 return q.compare?[q.index]:indices(q).slice(0,q.n);
}
const numbers=/^(?:\d+(?:\.\d*)?|\.\d+)$/;
function numberOf(s){
 let p=String(s==null?'':s).trim().replace(/−/g,'-').replace(/^\+/,'').split('/');
 if(p.length>2||!p.every(x=>numbers.test(x.trim()))||Number(p[1])===0)return NaN;
 return Number(p[0])/(p.length>1?Number(p[1]):1);
}
const ready=(q,a)=>q.opts?Array.isArray(a)&&(q.n===1||q.two||q.kind==='Sentence equivalence'?a.length===q.n:a.length>0):Number.isFinite(numberOf(a));
const isGood=(q,a)=>ready(q,a)&&(q.opts?a.length===q.n&&correct(q).every(i=>a.includes(i)):Math.abs(numberOf(a)-q.answer)<1e-10);
function answerText(q,a){
 if(!ready(q,a))return 'Unanswered';
 return q.opts?a.slice().sort((i,j)=>i-j).map(i=>q.opts[i]).join(' · '):String(a);
}
function pick(pool,n){return shuffle(pool).sort((a,b)=>((S.log[a]||{}).attempts||0)-((S.log[b]||{}).attempts||0)).slice(0,n);}
function drill(t){
 let a, title={mixed:'Quick mix',saved:'Bookmarks',miss:'Mistakes',due:'Due review',future:'Early review'}[t]||kinds[+t];
 if(t==='mixed')a=shuffle([pick(topic(0),1)[0],...pick(topic(1),2),pick(topic(2),1)[0],pick(topic(3),1)[0]]);
 else if(t==='saved')a=shuffle(bookmarks());
 else if(t==='miss')a=orderPractice(misses());
 else if(t==='due')a=due();
 else if(t==='future')a=catalog.filter(i=>S.log[i]&&S.log[i].due>day()).sort((x,y)=>S.log[x].due-S.log[y].due);
 else if(+t===3)a=lessons[bank[pick(topic(3),1)[0]].lesson].list;
 else a=pick(topic(+t),5);
 start(a.slice(0,5),title);
}
function timed(t){
 const quant=t==='q',mins=quant?21:18;
 confirmBox(quant?'Timed Quant':'Timed Verbal',`You have ${mins} minutes for 12 questions. You can skip, flag or change answers. The timer continues if you leave. Answers are checked at the end.`,'Start timer',()=>{
 let a;
 if(quant)a=pick(topic(1),12);
 else {
 const rs=shuffle(lessons.filter(l=>l.topic===3));
 a=[...pick(topic(2),6),...pick(rs[0].list,3),...pick(rs[1].list,3)];
 }
 start(a,quant?'Timed Quant':'Timed Verbal',null,mins);
 });
}
function answerOrder(list){
 const order={};
 list.forEach(i=>{const q=bank[i];order[i]=q.two?shuffle([0,1,2]).concat(shuffle([3,4,5])):q.compare?indices(q):shuffle(indices(q));});
 return order;
}
function start(list,title,lessonId=null,mins=0,focus=null){
 if(S.mock)return;
 if(!list.length){dismiss();toast('No questions available here yet.');return;}
 const launch=()=>{
 const order=answerOrder(list);
 if(lessonId!=null)S.unit=lessons[lessonId].u;
 S.run={list,title,focus,lesson:lessonId,order,answers:{},graded:{},flags:{},pos:0,xp:0,timed:mins,end:mins?Date.now()+mins*60000:0,from:['review','practice','wordsList','stats','report'].includes(page)?page:'learn',reportAt:page==='report'?S.history[shown].finished:null};
 save();go('question');
 };
 if(!S.run)launch();
 else if(lessonId!=null&&S.run.lesson===lessonId)go('question');
 else confirmBox('Replace current session?',`“${S.run.title}” is unfinished. Previously checked answers stay in Stats. A new session replaces the unfinished one.`,'Start new session',launch);
}
function record(run,i){
 if(i in run.graded)return;
 const q=bank[i], a=run.answers[i], ok=isGood(q,a), d=day();
 run.graded[i]=ok;
 let r=S.log[i]||(S.log[i]={right:0,attempts:0});
 if(r.attempts===1&&r.first==null)r.first=r.right===1;
 if(!r.attempts){r.first=ok;r.firstBlank=!ready(q,a);}
 r.last=++S.sequence;
 r.skipped=!ready(q,a);
 r.flagged=!!(run.flags&&run.flags[i]);
 if(ok)r.reason=null;
 r.attempts++;
 const points=ok?10:0;
 if(ready(q,a)){S.days[d]=(S.days[d]||0)+1;if(S.days[d]===S.goal)run.goalHit=true;}
 if(ok){
  r.right++;r.miss=false;
  if(r.due!=null&&r.due<=d){
   const intervals=r.track==='word'?[1,3,7,14,30]:[1,7,21];
   r.step++;
   r.due=r.step<intervals.length?d+intervals[r.step]-intervals[r.step-1]:null;
  }else if(q.word&&!r.track){r.track='word';r.step=0;r.due=d+1;}
 }else{r.miss=true;r.step=0;r.due=d+1;r.track=q.word?'word':'error';}
 S.xp+=points;run.xp+=points;
}
function finish(){
 if(S.mock)return advanceMock(false);
 const r=S.run;if(!r)return;
 r.list.forEach(i=>record(r,i));
 const n=Object.values(r.graded).filter(Boolean).length;
 if(r.lesson!=null)S.best[r.lesson]=Math.max(S.best[r.lesson]||0,n);
 S.last=r;S.run=null;save();go('results');
}
function leaveQuiz(){
 if(S.mock)return mockExit();
 const r=S.run;
 if(!r)return go('learn');
 const leave=()=>{save();go('learn');toast('Session saved. Tap Resume to continue.');};
 if(r.timed)confirmBox('Leave timed practice?','Your answers are saved. The timer keeps running and submits when time is up.','Leave session',leave);
 else leave();
}
function select(i){
 const r=S.run,id=r.list[r.pos],q=bank[id];
 if(id in r.graded)return;
 let a=r.answers[id]||[];
 if(q.n===1)a=[i];
 else if(a.includes(i))a=a.filter(x=>x!==i);
 else if(q.two)a=a.filter(x=>Math.floor(x/3)!==Math.floor(i/3)).concat([i]);
 else if(q.kind==='Sentence equivalence'&&a.length>=2){toast('Deselect a word to change your pair.');return;}
 else a.push(i);
 r.answers[id]=a;save();
 document.querySelectorAll('[data-do^="opt:"]').forEach(btn=>{
 const on=a.includes(+btn.dataset.do.split(':')[1]);btn.classList.toggle('picked',on);btn.setAttribute('aria-pressed',String(on));
 });
 const b=$('[data-do="check"]');if(b)b.disabled=!ready(q,a);
}
function promptHTML(q){
 let html='';
 if(q.passage)html+=`<article class="passage">${esc(q.passage)}</article>`;
 if(q.table)html+=`<table><caption>${q.caption}</caption>${q.table.map((r,j)=>'<tr>'+r.map(k=>j?'<td>'+k+'</td>':'<th>'+k+'</th>').join('')+'</tr>').join('')}</table>`;
 if(q.word)html+=`<h2>What does <span class="teal">${q.word}</span> mean?</h2><p class="example">“${esc(q.body).replace(new RegExp('\\b'+q.word+'\\b','i'),m=>'<b>'+m+'</b>')}”</p>`;
 else html+=`<h2 class="qtext">${esc(q.body).replace(/____/g,'<span class="blank"></span>')}</h2>`;
 if(q.compare)html+='<div class="compare">'+q.compare.map((t,i)=>`<div>${eyebrow('Quantity '+(i?'B':'A'))}<b>${esc(t)}</b></div>`).join('')+'</div>';
 return html;
}
function choices(q,r,graded){
 const a=r.answers[q.id]||[], ans=correct(q);
 if(!q.opts)return `<label class="number">Your answer<input id="number" type="text" inputmode="decimal" autocomplete="off" maxlength="24" placeholder="Enter a number" ${graded?'readonly':''} value="${esc(r.answers[q.id])}"></label>`;
 const multi=q.n>1&&!q.two,se=q.kind==='Sentence equivalence';
 const hint=q.two?'Choose one word for each blank.':se?'Choose two words that give the same meaning.':multi?'Select all answers that apply.':'';
 return (hint?`<p class="hint">${hint}</p>`:'')+`<div class="options ${se||q.two?'duos':''}">`+r.order[q.id].map((i,j)=>{
 const picked=a.includes(i),hit=ans.includes(i);
 const state=graded?(hit?'good':picked?'bad':'faded'):picked?'picked':'';
 const symbol=graded&&(hit||picked)?ic(hit?'tick':'close',17):String.fromCharCode(65+j);
 return (q.two&&j%3===0?eyebrow('Blank '+(j?'(ii)':'(i)')):'')+
 `<button type="button" class="option ${state} ${multi?'multi':''}" data-do="opt:${i}" aria-pressed="${picked}" ${graded?'disabled':''}><span>${symbol}</span>${esc(q.opts[i])}</button>`;
 }).join('')+'</div>';
}
function solution(q,ok,own=false,a=null){
 const expected=answerText(q,q.opts?correct(q):q.answer);
 return `<section id="feedback" class="feedback ${ok?'yes':'no'}" aria-live="polite"><strong>${ic(ok?'tick':'alert',23)}${ok?'Correct':ready(q,a)?'Review this one':'Unanswered'}${ok&&!own?'<i>+10 XP</i>':''}</strong>
 ${own?'<div>Your answer · '+esc(answerText(q,a))+'</div>':''}
 ${ok?'':'<div>Answer · <b>'+esc(expected)+'</b></div>'}
 <p>${esc(q.why)}</p>${S.notes[q.id]?'<p class="note">'+esc(S.notes[q.id])+'</p>':''}
 ${ok?'':action('note:'+q.id,ic('edit',15)+(S.notes[q.id]?'Edit correction':'Add a correction'),'plain')}${reasonPicker(q.id)}</section>`;
}
function question(){
 const r=S.run;if(!r)return go('learn');
 const id=r.list[r.pos],q=bank[id],graded=id in r.graded,ok=r.graded[id],a=r.answers[id],last=r.pos===r.list.length-1;
 const header=`<header class="quiztop row">${iconBtn('leave','close',r.mock?'Test options':'Save and leave')}
 <div class="grow">${meter(r.pos+(graded?1:0),r.list.length)}</div><b>${r.pos+1}/${r.list.length}</b>
 ${r.timed?iconBtn('flag','flag','Flag question',r.flags[id]):''}${iconBtn('save:'+id,'mark',S.saved[id]?'Remove bookmark':'Bookmark question',S.saved[id])}</header>`;
 const foot=r.timed?`${iconBtn('grid','grid','Question list')}${action('prev','Back','secondary','',!r.pos)}${primary(last?'submit':'next',last?'Submit':'Next '+ic('arrow',19))}`:
 graded?primary('next',(last?'See results':'Continue')+ic('arrow',20)):primary('check','Check answer',!ready(q,a));
 main(`<div class="quiz">${header}
 ${r.mock?'<div class="examLine">'+formTitle(S.mock)+' · Section '+(S.mock.stage+1)+'/5 · '+r.title+'</div>':''}
 <div class="row qtype ${r.timed?'timedType':''}">${eyebrow(q.kind)}${q.topic===1?action('calculator',ic('sum',18),'calcBtn','Open calculator'):''}${r.timed?'<b class="clock" id="clock">'+timeLeft(r.end)+'</b>':''}</div>${promptHTML(q)}
 ${choices(q,r,graded)}${graded?solution(q,ok,false,a):''}</div><footer>${foot}</footer>`,false);
 if(graded)requestAnimationFrame(()=>{const f=$('#feedback');if(f&&f.getBoundingClientRect().bottom>innerHeight-95)f.scrollIntoView({block:'end'});});
}
function check(){
 const r=S.run;if(!r||r.timed)return;
 const id=r.list[r.pos];if(id in r.graded||!ready(bank[id],r.answers[id]))return;
 record(r,id);save();question();
}
function advance(pos){
 const r=S.run;if(!r||!r.timed&&!(r.list[r.pos] in r.graded))return;
 if(pos>=r.list.length)return r.timed?submit():finish();
 r.pos=Math.max(0,pos);save();dismiss();question();
}
function grid(){
 const r=S.run;
 modal('Question list','<p>Green means answered. Flags mark questions to revisit.</p><div class="qgrid">'+r.list.map((id,j)=>action('jump:'+j,(j+1)+(r.flags[id]?ic('flag',15,true):''),'secondary '+(ready(bank[id],r.answers[id])?'chosen':'')+(j===r.pos?' here':''))).join('')+'</div>'+primary('submit',r.mock?'Submit section':'Submit session'));
}
function submit(){
 if(S.mock)return submitSection();
 const r=S.run, unanswered=r.list.filter(id=>!ready(bank[id],r.answers[id])).length;
 confirmBox('Submit session?',unanswered?count(unanswered,'question')+' unanswered. These will count as incorrect.':'All questions are answered. Submit to see the solutions.','Submit answers',finish);
}
function answerReview(r,id,j){
 const q=bank[id];
 return `<details><summary><span class="${r.graded[id]?'teal':'red'}">${ic(r.graded[id]?'tick':'close',19)}</span><b><small>${skillName(id)}${r.flags[id]?' · Flagged':''}</small>${j+1}. ${esc(q.word||q.body)}</b>${ic('down',17)}</summary>${promptHTML(q)}${solution(q,r.graded[id],true,r.answers[id])}${action('save:'+id,ic('mark',18,S.saved[id])+(S.saved[id]?'Saved':'Bookmark'),'plain')}</details>`;
}
function results(keep){
 const r=S.last;if(!r)return go('practice');
 const n=r.list.filter(id=>r.graded[id]).length,miss=r.list.filter(id=>!r.graded[id]);
 const path=r.lesson!=null, perfect=n===r.list.length;
 main(`<section class="results"><div class="prize">${ic(perfect?'star':'medal',48)}</div>
 ${eyebrow(r.title)}<h1>${perfect?'Perfect round!':path?'Lesson complete':'Session complete'}</h1>
 ${r.goalHit?'<div class="goalHit">'+ic("tick",18)+' Daily goal reached</div>':''}<div class="scores"><div><b>${n}/${r.list.length}</b>Correct</div><div><b>+${r.xp}</b>XP</div><div><b>${percent(n,r.list.length)}</b>Accuracy</div></div>
 ${miss.length?primary('retry','Retry '+count(miss.length,'question')):path?primary('lesson:'+nextLesson().id,lessons.every(done)?'Practise again':'Next lesson '+ic('arrow',18)):primary('tab:practice','More practice')}
 ${r.from==='report'?action('report:'+Math.max(0,S.history.findIndex(m=>m.finished===r.reportAt)),'Back to mock results','secondary full'):action('tab:'+(path?'learn':r.from==='review'?'review':r.from==='stats'?'stats':'practice'),path?'Back to path':r.from==='review'?'Back to review':r.from==='stats'?'Back to stats':'Done','secondary full')}
 ${skillResult(r,n)}
 <h3>Answer review</h3>${r.list.map((id,j)=>answerReview(r,id,j)).join('')}</section>`,false,keep);
}
function note(i){
 modal('Add a correction',`<p>${esc(bank[i].body)}</p><label>What went wrong, and what will you check next time?<textarea maxlength="400" id="memo" rows="4" placeholder="For example, use the original price as the percentage base.">${esc(S.notes[i])}</textarea></label>${primary('store:'+i,'Save correction')}`,true);
}
function toggleMark(i,el){
 S.saved[i]=!S.saved[i];save();
 if(page==='question'){el.classList.toggle('teal',S.saved[i]);el.innerHTML=ic('mark',23,S.saved[i]);el.setAttribute('aria-label',S.saved[i]?'Remove bookmark':'Bookmark question');}
 else if(page==='results'||page==='report')el.innerHTML=ic('mark',18,S.saved[i])+(S.saved[i]?'Saved':'Bookmark');
 else if(page==='wordsList')el.innerHTML=ic('mark',18,S.saved[i])+(S.saved[i]?'Saved':'Bookmark');
 toast(S.saved[i]?'Saved to Review':'Bookmark removed');
}
function wordsList(keep){
 main(subHeader('Word bank','tab:practice')+`<div class="wordsearch">${ic('search',21)}<input id="search" autocomplete="off" placeholder="Find a word or meaning" value="${esc(showWords)}" aria-label="Search words"></div>
 ${primary('drill:0','Quiz me on 5 words')}<section id="words"></section>`,false,keep);
 listWords();
}
function listWords(){
 const a=topic(0).filter(i=>(bank[i].word+' '+bank[i].opts[0]).includes(showWords.trim().toLowerCase())).sort((a,b)=>bank[a].word.localeCompare(bank[b].word));
 $('#words').innerHTML=`<h3>${count(a.length,'word')}</h3>`+a.map(i=>{
 const q=bank[i];return `<details><summary><b>${q.word}</b>${ic('down',18)}</summary><p>${q.opts[0]}</p><p class="example">${q.body}</p><div class="row">${action('save:'+i,ic('mark',18,S.saved[i])+(S.saved[i]?'Saved':'Bookmark'),'plain')}${action('single:'+i,'Practise '+ic('arrow',17),'plain')}</div></details>`;
 }).join('');
}
const wordCount=t=>t.trim()?t.trim().split(/\s+/).length:0;
const checklist=['I state a clear position and qualify it where needed.','Each reason has a specific example.','I explain how each example supports my position.','I address a strong objection or exception.','I checked organization, grammar and word choice.'];
function writing(keep){
 main(subHeader('Issue essays','tab:practice')+`<h2>Choose a prompt</h2><p>Plan, write and revise in 30 minutes. Each prompt keeps one draft on this device. Use the checklist to assess your work.</p>
 ${prompts.map((t,i)=>{let d=S.drafts[i]||{};return action('essay:'+i,`<span class="grow">${eyebrow('Issue '+(i+1)+' · '+(d.end?(d.end>Date.now()?timeLeft(d.end)+' left':'Time up'):d.finished?'Reviewed':'New'))}<b>${t}</b>${d.text?'<small>'+count(wordCount(d.text),'word')+'</small>':''}</span>${ic('right',18)}`,'essaychoice');}).join('')}`,false,keep);
}
function timeLeft(end){
 let s=Math.ceil(Math.max(0,end-Date.now())/1000);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function editor(keep){
 const d=S.drafts[essay]||{text:''}, finished=d.finished||d.end&&d.end<=Date.now();
 main(subHeader('Issue '+(essay+1),'writing')+
 `<h2 class="qtext">${prompts[essay]}</h2><p>Discuss how far you agree. Use specific examples and consider circumstances that could change your conclusion.</p>`+
 (!d.end&&!d.finished?`<p class="example">The timer continues when you leave the app. Your work saves as you type.</p>${primary('startEssay','Begin 30-minute essay')}`:
 `<div class="row essaytime"><b id="clock">${finished?(d.finished?'Self-review':'Time’s up'):timeLeft(d.end)}</b><span id="wc">${count(wordCount(d.text),'word')}</span></div>
 <textarea rows="12" id="essay" aria-label="Your essay" placeholder="Write your response…" maxlength="30000" spellcheck="false" ${finished?'readonly':''}>${esc(d.text)}</textarea>
 ${finished?`<h3>Self-review</h3>${checklist.map((line,i)=>action('rubric:'+i,`<span class="check">${d.checks[i]?ic('tick',17):''}</span>${line}`,'rubric'+(d.checks[i]?' checked':''))).join('')}
 ${primary('writing','Back to prompts')}${action('restartEssay','Replace draft and retry','plain full')}`:primary('finishEssay','Finish & review',!d.text.trim())}`),false,keep);
}
function beginEssay(){
 S.drafts[essay]={end:Date.now()+1800000,text:'',checks:{}};
 save();editor();$('#essay').focus();
}
function tick(){
 if(S.mock){
  if(S.mock.end<=Date.now())return advanceMock(true);
  if($('#clock'))$('#clock').textContent=timeLeft(S.mock.end);
  return;
 }
 if(S.run&&S.run.timed){
   if(S.run.end<=Date.now()){
    const lastPage=page;
    if(lastPage==='question'){finish();toast('Time’s up. Answers submitted.');}
    else {
      const r=S.run;r.list.forEach(i=>record(r,i));S.last=r;S.run=null;save();
      if(['learn','review','stats','practice'].includes(page))render(true);
      toast('Time’s up. See results in Practice.');
    }
   }else if(page==='question'&&$('#clock'))$('#clock').textContent=timeLeft(S.run.end);
 }
 if(page==='editor'){
  const d=S.drafts[essay];
  if(d&&d.end&&$('#clock')&&$('#essay')&&!$('#essay').readOnly){
   if(d.end<=Date.now()){editor(true);toast('Time’s up. Your draft is saved.');}
   else $('#clock').textContent=timeLeft(d.end);
  }
 }
}
function trekBack(){
 if(overlay.childElementCount){dismiss();return true;}
 if(page==='learn')return false;
 if(S.mock)mockExit();
 else if(page==='report')go('mocks');
 else if(page==='question')leaveQuiz();
 else if(page==='editor')go('writing');
 else if(['wordsList','writing'].includes(page))go('practice');
 else go('learn');
 return true;
}
function handle(cmd,el){
 const [act,x]=cmd.split(':');
 switch(act){
 case 'calculator':return calculator();
 case 'calc':return calcPress(x);
 case 'cancel': return dismiss();
 case 'confirm': {const f=pop;dismiss();if(f)f();return;}
 case 'home':return go('learn');
 case 'tab':return go(x);
 case 'streak':return modal('Study streak',`<p>Answer at least one question each day to keep your streak. Your current streak is ${count(streak(),'day')}.</p>${primary('tab:stats','View stats')}`,true);
 case 'xp':return modal('Experience points',`<p>Earn 10 XP for each correct answer, including retries. You have ${S.xp} XP.</p>${primary('tab:stats','View stats')}`,true);
 case 'goal':return chooseGoal();
 case 'setGoal': S.goal=+x;save();dismiss();render(true);return;
 case 'units':return chooseUnit();
 case 'unit':S.unit=+x;save();go('learn');return;
 case 'about':return modal('PandaDrill 1.2','<p>Independent practice for the GRE® General Test. GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS. Scores are unofficial estimates.</p><p>Progress, notes and essays stay on this device. Removing the app or clearing its data can erase them. No account or internet connection is needed.</p><p>Nunito is distributed under the SIL Open Font License. The license is included in the app.</p>',true);
 case 'collect':return collection(x);
 case 'note':return note(x);
 case 'store':S.notes[x]=$('#memo').value.trim();save();dismiss();if(page==='review')collection('miss');else if(page==='question')question();else if(page==='results')results(true);else if(page==='report')mockResults(true);toast('Correction saved');return;
 case 'save':return toggleMark(x,el);
 case 'unsave':S.saved[x]=false;save();review(true);if(bookmarks().length)collection('saved');else dismiss();return;
 case 'lesson': {const l=lessons[+x];return start(l.list,l.title,l.id);}
 case 'drill':return drill(x);
 case 'single':return start([x],sourceName(bank[x]));
 case 'timed':return timed(x);
 case 'resume':if(S.run)return go('question');return go('learn');
 case 'leave':return leaveQuiz();
 case 'grid':return grid();
 case 'flag':{const r=S.run,id=r.list[r.pos];r.flags[id]=!r.flags[id];save();el.classList.toggle('teal',r.flags[id]);el.innerHTML=ic('flag',23,r.flags[id]);return;}
 case 'opt':return select(+x);
 case 'check':return check();
 case 'next':return advance(S.run.pos+1);
 case 'prev':return advance(S.run.pos-1);
 case 'jump':return advance(+x);
 case 'submit':return submit();
 case 'last':return go('results');
 case 'retry':return start(S.last.list.filter(i=>!S.last.graded[i]),'Retry mistakes');
 case 'words':showWords='';return go('wordsList');
 case 'writing':return go('writing');
 case 'essay':essay=+x;return go('editor');
 case 'startEssay':return beginEssay();
 case 'restartEssay':return confirmBox('Replace this draft?','The previous essay and checklist for this prompt will be replaced.','Replace and restart',beginEssay);
 case 'finishEssay':return confirmBox('Finish writing?','Your response will be saved for self-review. You can read it again at any time.','Finish essay',()=>{
 const d=S.drafts[essay];d.finished=true;d.end=0;save();editor();});
 case 'rubric':{const d=S.drafts[essay];d.checks[x]=!d.checks[x];save();el.classList.toggle('checked',d.checks[x]);el.firstElementChild.innerHTML=d.checks[x]?ic('tick',17):'';return;}
 default:return trainingAction(cmd,el);
 }
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');
 if(!b||b.disabled||overlay.childElementCount&&!overlay.contains(b))return;
 if((S.mock&&S.mock.end<=Date.now())||(S.run&&S.run.timed&&S.run.end<=Date.now())){tick();return;}
 handle(b.dataset.do,b);
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='mockText')return mockInput(t);
 if(t.id==='number'){
  if(S.run&&S.run.timed&&S.run.end<=Date.now())return tick();
  const r=S.run,id=r.list[r.pos];if(id in r.graded)return;
  r.answers[id]=t.value;save();const btn=$('[data-do="check"]');if(btn)btn.disabled=!ready(bank[id],t.value);
 }else if(t.id==='search'){showWords=t.value;listWords();}
 else if(t.id==='essay'){
 const d=S.drafts[essay];if(!d||d.finished||d.end<=Date.now()){editor(true);return;}
 d.text=t.value;save();$('#wc').textContent=count(wordCount(d.text),'word');$('[data-do="finishEssay"]').disabled=!d.text.trim();
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')trekBack();
 if(e.key==='Enter'&&e.target.id==='number')check();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();if(!overlay.childElementCount&&['learn','stats','review'].includes(page))render(true);}});
page=S.mock&&!S.mock.stage?'mockEssay':S.run&&S.run.timed?'question':'learn';render();tick();setInterval(tick,500);
if(!storageOK)toast('Storage unavailable. Progress may be lost.');

// Four-function calculator used on Quant screens only.
let calc={display:'0',left:null,op:'',replace:true};
function calculator(){
 const keys=['C','±','√','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='];
 modal('Calculator',`<section class="display"><small id="expression"></small><b id="result" aria-live="polite"></b></section>
 <div class="keyboard">${keys.map(k=>action('calc:'+k,k,('÷×−+='.includes(k)?'op':'')+(k==='='?' equals':''))).join('')}</div>${action('cancel','Back to question','plain full')}`);
 showCalc();
}
function showCalc(){
 $('#expression').textContent=calc.op?calc.left+' '+calc.op:'';
 $('#result').textContent=calc.display;
}
function calcPress(k){
 const c=calc;
 function set(x){c.display=Number.isFinite(x)?String(Number(x.toPrecision(12))):'Error';c.replace=true;}
 function apply(){
  const a=c.left, b=+c.display;
  if(c.op)set(c.op==='+'?a+b:c.op==='−'?a-b:c.op==='×'?a*b:a/b);
  c.op='';c.left=null;
 }
 if(k==='C'||c.display==='Error'){
  Object.assign(c,{display:'0',op:'',left:null,replace:true});
  if(k==='C'){showCalc();return;}
 }
 if(/^[0-9.]$/.test(k)){
  if(c.replace){c.display='0';c.replace=false;}
  if(k==='.'&&!c.display.includes('.'))c.display+='.';
  else if(k!=='.'&&c.display.length<14)c.display=c.display==='0'?k:c.display+k;
 }else if(k==='⌫'){
  if(!c.replace)c.display=c.display.slice(0,-1).replace(/^-$|^$/,'0');
  else{c.display='0';c.replace=false;}
 }else if(k==='√'){set(Math.sqrt(+c.display));c.replace=false;}
 else if(k==='±'){set(-Number(c.display));c.replace=false;}
 else if(k==='='){apply();c.replace=true;}
 else{
   if(!c.replace)apply();
   if(c.display!=='Error'){c.left=Number(c.display);c.op=k;c.replace=true;}
 }
 showCalc();
}
function badges(){
 const completed=lessons.filter(done).length, nWords=topic(0).filter(i=>S.log[i]&&S.log[i].right).length;
 const earned=[
  ['flag','First steps','Finish a lesson',completed>0],
  ['star','Perfect round','Score 5 out of 5',Object.values(S.best).includes(5)],
  ['book','Word collector','Get 50 words right',nWords>=50],
  ['medal','Summit','Finish all 60 lessons',completed===60]
 ];
 return '<h3>Achievements</h3><div class="tiles">'+earned.map(([g,t,desc,yes])=>`<section class="badge ${yes?'won':''}">${ic(g,25)}<b>${t}</b><small>${desc}</small>${yes?'<em>Earned</em>':''}</section>`).join('')+'</div>';
}
