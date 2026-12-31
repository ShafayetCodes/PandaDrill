'use strict';
// Progress is keyed by the original lesson IDs plus stable mock IDs.
// Practice never draws an unseen mock question.
const catalog=Object.keys(bank);
const skillInfo={
 numbers:['Number properties','Test divisibility with prime factors. For remainders, list one full cycle.'],
 ratios:['Ratios, rates & percent','Write units beside every number. Use the original amount as the base for percent change.'],
 algebra:['Algebra & functions','Write the restriction first. Substitute your result into the original expression.'],
 geometry:['Geometry','Sketch the figure, label the known lengths and check whether the question asks for length, area or volume.'],
 data:['Data & statistics','Check the column labels and the denominator. Use totals before combining averages.'],
 chance:['Probability & counting','Decide whether order matters. Count possible outcomes before favorable ones.'],
 completion:['Text completion','Mark the contrast or cause word. Predict a meaning for each blank before looking at the options.'],
 pair:['Sentence equivalence','Find two choices that fit the clue and produce sentences with the same meaning.'],
 ideas:['Reading for purpose','Summarize the author’s point in one line. Ask what job each example does.'],
 evidence:['Reading for evidence','Find the line supporting each claim. Reject choices that require an extra assumption.'],
 words:['Vocabulary','Recall a meaning before reading the options. Write one sentence for each word you miss.']
};
const skillKeys=Object.keys(skillInfo);
const reasonNames={concept:'Concept gap',read:'Misread',slip:'Careless error',time:'Time pressure'};
const purposeIds=[15,16,18,46,48,75,77,105,106,107,137,165,166,167,169,197,225,227,255,257,285,286,287];
const quantKeys=['numbers','ratios','ratios','ratios','algebra','algebra','numbers','algebra','geometry','geometry','geometry','algebra','data','data','chance','chance','numbers','algebra'];
function skillOf(id){
 const q=bank[id];
 if(q.skill)return q.skill;
 if(q.topic===0)return 'words';
 if(q.topic===2)return q.kind==='Sentence equivalence'?'pair':'completion';
 const i=+id.slice(1);
 if(q.topic===3)return purposeIds.includes(i)?'ideas':'evidence';
 if(i>=295)return ['ratios','chance','numbers','geometry','ratios'][i-295];
 if(i>=275)return ['algebra','geometry','numbers','chance','numbers'][i-275];
 const l=lessons[q.lesson];return quantKeys[l.u*2+(l.slot===5?1:0)];
}
const skillName=id=>skillInfo[skillOf(id)][0];
const sourceName=q=>q.form?q.form+' · '+skillName(q.id):lessons[q.lesson].title;
const measuredSide=i=>bank[i].topic===0?'words':bank[i].topic===1?'q':'v';
const scorable=(v,q)=>v.answered>=14&&q.answered>=14;
const scaled=a=>a.total?Math.round(130+40*a.right/a.total):null;
const totalScore=(v,q)=>scaled(v)+scaled(q);
const rate=a=>a.right/(a.total||1);
const mockSum=(m,side)=>{
 const parts=m.parts.filter(p=>p.side===side);
 return parts.reduce((a,p)=>({right:a.right+p.right,total:a.total+p.list.length,answered:a.answered+p.answered}),{right:0,total:0,answered:0});
};
function projection(){
 // A retake can replace a form but cannot give that form extra weight.
 const used=[], forms=[];
 for(const m of S.history){
  if(!used.includes(m.form)&&scorable(mockSum(m,'v'),mockSum(m,'q'))){used.push(m.form);forms.push(m);}
 }
 function evidence(side){
  const a={right:0,total:0,answered:0};
  if(forms.length){
   forms.forEach(m=>{const part=mockSum(m,side);for(const k of Object.keys(a))a[k]+=part[k];});
  }else{
   for(const id of ids){
    const r=S.log[id];
    if(!r||measuredSide(id)!==side)continue;
    // A v1.0 log with several attempts cannot recover its first response.
    const first=typeof r.first==='boolean'?r.first:r.attempts===1?r.right===1:null;
    if(first===null||r.firstBlank)continue;
    a.right+=Number(first);a.total++;a.answered++;
   }
  }
  return a;
 }
 return {v:evidence('v'),q:evidence('q'),forms};
}
const scene=`<svg class="summit" viewBox="0 0 162 116" aria-hidden="true">
 <circle cx="123" cy="39" r="21" fill="#ffd674"/>
 <path fill="#93ded4" d="M0 110L35 57 59 81 117 43 162 97V116H0Z"/>
 <path fill="#44bba9" d="M20 116L88 22 162 116Z"/>
 <path fill="#edfdf7" d="M64 55L88 22 113 54 93 48 85 59 76 49Z"/>
 <path fill="#008779" d="M0 116L42 74 84 107 128 70 162 99V116Z"/>
 <path d="M88 24V4" stroke="#185f60" stroke-width="3" stroke-linecap="round"/><path fill="#ff8050" d="M89 4h22l-5 6 5 6H89Z"/>
 <path d="M43 116Q96 91 80 76Q77 71 88 63" stroke="#fff8ce" fill="none" stroke-width="3" stroke-dasharray="4 6" stroke-linecap="round"/>
 </svg>`;
function scoreCard(m=null){
 const {v,q,forms}=m?{v:mockSum(m,'v'),q:mockSum(m,'q'),forms:[m]}:projection();
 const fromMock=forms.length>0, valid=fromMock?scorable(v,q):Math.min(v.total,q.total)>=10;
 const label=fromMock?(m?mockForms[m.form].name:count(forms.length,'mock')):'First attempts';
 const n=valid?totalScore(v,q):0;
 const detail=(name,d)=>`<div><small>${name}</small><b>${(fromMock?d.answered>=14:d.total>=10)?scaled(d):'—'}</b><small>${d.right}/${d.total} correct</small></div>`;
 const desc=valid?(fromMock?(forms.some(f=>f.repeat)?'Includes a retake. Familiar questions can raise your score.':'Based on '+(m?'this test.':'your latest eligible result for each mock.')):'Early estimate from practice. Take a timed mock to update it.'):
 fromMock?'Answer at least 14 questions in each measure for a complete estimate.':
 'Take a mock or answer 10 new questions each in Verbal and Quant. Vocabulary drills are separate.';
 return `<section class="prediction"><div class="predTop">${scene}
 <div class="row">${eyebrow('Projected score')}</div>
 <div class="bigNum">${valid?n:'—'}<span> / 340</span></div><b class="origin">${label}</b></div>
 <div class="subscores">${detail('Verbal',v)}${detail('Quant',q)}
 ${action('setTarget','<small>My goal</small><b>'+(S.target||'Set '+ic('edit',16))+'</b><small>'+(S.target&&valid?(n>=S.target?'Goal met':(S.target-n)+' to go'):'Edit goal')+'</small>','scoregoal')}</div>
 <div class="explain"><b>Unofficial estimate.</b> ${desc} ${action('method','How it works','inlineLink')}</div></section>`;
}
function method(){
 modal('How the estimate works',`<p>Each measure starts at 130. We add 40 times your fraction correct and round to a whole point. For example, 18 out of 27 gives about 157. The two measures add to 260–340.</p>
 <p>We use the latest eligible result per mock, pooling up to two different tests. Answer at least 14 of 27 questions on each side. Skipped items count as incorrect. Familiarity may inflate retakes.</p>
 <p>Until then, each side needs 10 distinct first answers in regular practice. We exclude vocabulary drills, skipped first answers, retries and older entries whose first answer is unknown.</p>
 <p>We don’t adjust scores for difficulty. ETS uses equating and section difficulty, so your actual result can differ. Use an official POWERPREP test as a benchmark. Writing is self-reviewed separately.</p>${primary('cancel','Got it')}`);
}
function targetDialog(){
 modal('Set a score goal',`<p>Choose a combined Verbal and Quant target between 260 and 340.</p><label>Target score<input type="number" min="260" max="340" inputmode="numeric" id="target" value="${S.target||''}" placeholder="260–340"></label><small id="targetError" role="alert"></small>${primary('targetSave','Save goal')}${S.target?action('targetClear','Clear goal','plain full'):''}`,true);
}
function diagnostics(list=catalog,report=null){
 const groups=skillKeys.map(k=>({k,right:0,total:0,miss:0,repeat:0,unanswered:0}));
 const byKey={};for(const g of groups)byKey[g.k]=g;
 for(const id of list){
  const r=S.log[id];if(!report&&!r)continue;
  const g=byKey[skillOf(id)], hit=report?report.graded[id]:!r.miss;
  g.total++;if(hit)g.right++;else g.miss++;
  if(!report&&r.miss&&r.attempts-r.right>=2)g.repeat++;
  if(report?!ready(bank[id],report.answers[id]):r.skipped)g.unanswered++;
 }
 // Prefer topics with repeated, unresolved errors over an isolated slip.
 groups.forEach(g=>g.priority=(g.miss+2*g.repeat+0.5*g.unanswered)/(g.total+4));
 return groups.sort((a,b)=>b.priority-a.priority||b.miss-a.miss||a.total-b.total);
}
function skillRow(g){
 const info=skillInfo[g.k], style=!g.total?'new':g.total<4?'early':rate(g)>=.8?'strong':rate(g)<.6?'weak':'early';
 return action('skill:'+g.k,`<div class="grow"><div class="row"><b>${info[0]}</b><b>${percent(g.right,g.total)}</b></div>
 ${meter(g.right,g.total||1)}<small>${g.total?g.right+' of '+g.total+' correct'+(g.repeat?' · '+g.repeat+' repeat misses':g.total<4?' · Early signal':g.miss?' · '+g.miss+' to review':''):'No attempts yet'}</small></div>${ic('right',17)}`,'indicator '+style);
}
function insight(g,kind){
 const strength=kind==='strong', missing=kind==='new';
 return `<div class="insight ${kind}"><div class="row">${ic(strength?'star':missing?'search':'target',20)}${eyebrow(strength?'Strength':missing?'Check next':'Focus next')}</div>
 <b>${skillInfo[g.k][0]}</b><p>${missing?'No attempts yet. Try five questions to check this skill.':
 g.right+' of '+g.total+' correct. '+(strength?'Keep this skill sharp with a short drill.':skillInfo[g.k][1])}</p>
 ${action('focus:'+g.k, (strength?'Maintain':missing?'Check this skill':'Review this skill')+' '+ic('arrow',16),'inlineLink')}</div>`;
}
function overview(report=null){
 const groups=report?diagnostics(report.list,report):diagnostics();
 const weak=groups.find(g=>g.miss&&rate(g)<.8);
 const strong=groups.filter(g=>g.total>=4&&rate(g)>=.8&&g!==weak).sort((a,b)=>rate(b)-rate(a)||b.total-a.total)[0];
 const gap=groups.find(g=>!g.total&&!report);
 const unknown=groups.filter(g=>!g.total).length;
 return `<h3>${report?'Test analysis':'Strengths & weaknesses'}</h3>${weak?insight(weak,'weak'):gap?insight(gap,'new'):''}${strong?insight(strong,'strong'):'<p class="fine">A strength needs at least 80% correct on four or more distinct questions in a skill.</p>'}
 ${!report&&unknown?'<small>'+count(unknown,'skill')+' still untested. Tap a skill below to practise it.</small>':''}
 ${!report?writingInsight():''}`;
}
function mockTrends(){
 const exams=S.history.filter(m=>scorable(mockSum(m,'v'),mockSum(m,'q'))).slice(0,5);
 if(!exams.length)return '';
 const m=exams[0],v=mockSum(m,'v'),q=mockSum(m,'q');
 const trend=exams.map((a,i)=>{
   const va=mockSum(a,'v'),qa=mockSum(a,'q');
   const val=totalScore(va,qa);
   return action('report:'+S.history.indexOf(a),`<div class="grow"><div class="row"><b>${mockRow(a)}</b><b>${val}</b></div>
   ${meter(val-260,80)}<small>Verbal ${scaled(va)} · Quant ${scaled(qa)}${a.repeat?' · Retake':''}</small></div>${ic('right',17)}`,'indicator strong');
 }).join('');
 const delta=exams.length>1?totalScore(v,q)-totalScore(mockSum(exams[1],'v'),mockSum(exams[1],'q')):null;
 const recent=delta===null?'':delta===0?'Your last two estimates are level. ':
  count(Math.abs(delta),'point')+(delta>0?' higher':' lower')+' than your previous mock. ';
 const skips=54-v.answered-q.answered;
 const side=skips?(q.answered<v.answered?'q':'v'):(q.right<v.right?'q':'v');
 const area=side==='q'?'Quant':'Verbal';
 const advice=skips?count(skips,'skip')+' on your latest test. Try a timed '+area+' drill and flag questions that slow you down.':
 q.right===v.right?'You finished both measures with the same accuracy. Check the skill breakdown for specific gaps.':
 'You got '+count(Math.abs(q.right-v.right),'question')+' fewer right in '+area+'. Start your next timed drill there.';
 return `<h3>Mock progress</h3><div class="panel">${trend}</div>
 <p class="fine">${recent}${advice}</p>${skips||q.right!==v.right?action('timed:'+side,'Timed '+area+' drill '+ic('clock',18),'secondary full'):''}`;
}
function writingInsight(){
 const essays=Object.values(S.drafts).filter(d=>d.text.trim()&&(d.finished||d.end<=Date.now())).concat(S.history.filter(m=>m.text.trim()));
 const assessed=essays.filter(d=>Object.values(d.checks).some(Boolean));
 const labels=['state and qualify your position','give a concrete example for each reason','connect each example to your claim','respond to a strong objection','revise structure and wording'];
 const gaps=labels.map((t,i)=>({t,n:assessed.filter(d=>!d.checks[i]).length})).sort((a,b)=>b.n-a.n);
 const advice=!essays.length?'Write one timed essay to assess your argument.':!assessed.length?'Use the self-review checklist after writing.':gaps[0].n?'Next time, '+gaps[0].t+'. Unchecked in '+gaps[0].n+' of '+assessed.length+' started checklists.':'All started checklists are complete. Try a new issue.';
 return `<div class="panel writingInsight">${row('writing','pen','Analytical writing',count(essays.length,'response')+' · '+assessed.length+' self-assessed',3)}<p>${advice} Writing is unscored.</p></div>`;
}
function skillBreakdown(){
 const g=diagnostics(), block=keys=>keys.map(k=>skillRow(g.find(a=>a.k===k))).join('');
 return `<h3>Skill breakdown</h3><p class="fine">Each question counts once, using its latest result. A focused retry can change your profile. Tap any row for a drill.</p>
 ${eyebrow('Quantitative reasoning')}<div class="panel breakdown">${block(skillKeys.slice(0,6))}</div>
 ${eyebrow('Verbal & vocabulary')}<div class="panel breakdown">${block(skillKeys.slice(6))}</div>`;
}
function skillDialog(k){
 const g=diagnostics().find(x=>x.k===k), info=skillInfo[k];
 const pending=misses().filter(i=>skillOf(i)===k);
 modal(info[0],`<p>${g.total?g.right+' of '+g.total+' correct on the latest try. '+g.unanswered+' unanswered. '+g.repeat+' missed repeatedly.':'No results here yet.'}</p>
 <p class="example">${info[1]}</p>${primary('focus:'+k,'Practise 5 questions')}
 ${pending.length?action('weakOnly:'+k,'Retry '+Math.min(5,pending.length)+' missed here','secondary full'):''}`,true);
}
function orderPractice(list){
 const urgency=i=>{
  const r=S.log[i];if(!r)return 3;
  if(r.due!=null&&r.due<=day())return 0;
  if(r.miss)return r.attempts-r.right>1?1:2;
  return r.flagged?4:5;
 };
 return shuffle(list).sort((a,b)=>urgency(a)-urgency(b)||((S.log[a]||{}).last||0)-((S.log[b]||{}).last||0));
}
function focusSkill(k,onlyErrors=false){
 const pool=catalog.filter(i=>skillOf(i)===k&&(S.log[i]||!bank[i].form)&&(!onlyErrors||S.log[i]&&S.log[i].miss));
 start(orderPractice(pool).slice(0,5),skillInfo[k][0],null,0,k);
}
function pools(){
 const errors=misses();
 const sets=[
  ['repeat','Repeat misses','Missed at least twice',errors.filter(i=>S.log[i].attempts-S.log[i].right>=2)],
  ['skips','Unanswered','Practise questions you skipped',errors.filter(i=>S.log[i].skipped)],
  ['flags','Flagged','From timed sections and mocks',catalog.filter(i=>S.log[i]&&S.log[i].flagged)],
  ['mock','Mock mistakes','Unresolved test questions',errors.filter(i=>bank[i].form)]
 ];
 for(const key of Object.keys(reasonNames))sets.push([key,reasonNames[key],'From your error tags',errors.filter(i=>S.log[i].reason===key)]);
 return sets.filter(a=>a[3].length);
}
function targeted(){
 const groups=diagnostics(), focus=groups.find(g=>g.miss)||groups.find(g=>!g.total)||groups[0], sets=pools();
 return `<h3>Targeted review</h3>${insight(focus,focus.miss||focus.total&&focus.total<4?'weak':focus.total?'strong':'new')}
 ${sets.length?'<div class="panel">'+sets.map(([k,t,sub,a])=>row('pattern:'+k,'alert',t,sub,3,a.length)).join('')+'</div>':'<p class="fine">Tag a wrong answer to group mistakes by cause. Flag hard questions in timed practice to revisit them here.</p>'}
 ${action('chooseSkill','Choose from 11 skills '+ic('right',17),'secondary full')}`;
}
function reasonPicker(id){
 const r=S.log[id];if(!r||!r.miss)return '';
 return `<div class="causes"><small>Why did you miss it?</small>${Object.keys(reasonNames).map(k=>action('reason:'+id+':'+k,reasonNames[k],'cause '+(r.reason===k?'chosen':''))).join('')}</div>`;
}
function tagError(id,k,el){
 const r=S.log[id];r.reason=r.reason===k?null:k;save();
 el.parentElement.outerHTML=reasonPicker(id);
}
function skillResult(r,n){
 return r.focus?`<div class="takeaway">${eyebrow('Targeted review')}<b>${skillInfo[r.focus][0]}</b>
 <p>${n===r.list.length?'Clear round. Revisit this skill later to check retention.':skillInfo[r.focus][1]}</p>${action('focus:'+r.focus,'Another set '+ic('arrow',17),'inlineLink')}</div>`:'';
}

// A single active test owns the exam screens until submitted or discarded.
// Use wall-clock deadlines, including while the WebView is in the background.
const stages=[
 {title:'Analytical writing',mins:30,side:'w',n:1},
 {title:'Verbal 1',mins:18,side:'v',n:12},
 {title:'Quant 1',mins:21,side:'q',n:12},
 {title:'Verbal 2',mins:23,side:'v',n:15},
 {title:'Quant 2',mins:26,side:'q',n:15}
];
const formTitle=m=>mockForms[m.form].name;
const mockRow=m=>`${formTitle(m)} · ${fmtDate(m.date)}`;
let shown=0, reportFilter='miss';
function mockHub(keep){
 const past=S.history.map((m,i)=>{
  const v=mockSum(m,'v'),q=mockSum(m,'q');
  const result=scorable(v,q)?totalScore(v,q)+'/340':'Partial';
  return row('report:'+i,'stats',mockRow(m),v.right+' V · '+q.right+' Q correct'+(m.repeat?' · Retake':''),i%2?1:0,result);
 }).join('');
 main(`<h1>Mock tests</h1>
 <div class="mockHero">${scene}${eyebrow('Full-length practice')}<h2>Test your pace</h2><b>${ic('clock',16)} 1 hr 58 min</b>
 <div class="sequence">${stages.map(s=>'<div><b>'+(s.side==='w'?'Issue':s.title)+'</b><small>'+s.mins+' min</small></div>').join('')}</div></div>
 <p>Write one essay and tackle 54 questions. The second section of each measure adapts to your first. Get solutions and a score estimate at the end.</p>
 <div class="panel">${mockForms.map((f,i)=>{
  const pastCount=S.history.filter(m=>m.form===i).length;
  return row('overview:'+i,'flag',f.name,pastCount?'Retake · '+count(pastCount,'attempt'):'New · 5 sections',i?2:1);
 }).join('')}</div>
 ${past?'<h3>Test history</h3><div class="panel">'+past+'</div><p class="fine">Open a test for pacing, answers and your essay. Scores are unofficial practice estimates.</p>':''}
 ${action('tab:stats','View score & skill analysis '+ic('arrow',16),'secondary full')}`,true,keep);
}
function mockPreview(index){
 const repeat=S.history.some(m=>m.form===index);
 modal(mockForms[index].name,`${eyebrow('1 hr 58 min · Continuous timer')}
 <p>The next section starts when you submit or time runs out. You can revisit questions only within the active section. The timer keeps running if you leave.</p>
 <div class="schedule">${stages.map((s,j)=>'<div class="row"><b>'+(j+1)+'. '+s.title+'</b><small>'+(s.side==='w'?'1 essay':s.n+' items')+' · '+s.mins+' min</small></div>').join('')}</div>
 <p>Verbal and Quant each have two routes. Eight or more correct in the first 12 unlocks a harder second section. This is PandaDrill’s own rule. The essay uses self-review.</p>
 ${repeat?'<p class="example">You’ve taken this form before. Some questions will repeat.</p>':''}
 ${S.run?'<p class="example">Your current practice session will be replaced. Checked answers are saved.</p>':''}
 ${primary('beginMock:'+index,'Start '+mockForms[index].name+' '+ic('arrow',18))}${action('cancel','Maybe later','plain full')}`);
}
function beginMock(index){
 if(S.mock)return;
 const now=Date.now();
 S.mock={form:index,stage:0,repeat:S.history.some(m=>m.form===index),text:'',checks:{},end:now+stages[0].mins*60000,parts:[],list:[],answers:{},flags:{},graded:{},xp:0};
 S.run=null;save();go('mockEssay');
}
function mockEssay(){
 const m=S.mock;
 main(`<header class="row quiztop">${iconBtn('leaveMock','close','Test options')}<b>${formTitle(m)} · 1 of 5</b><b class="clock" id="clock">${timeLeft(m.end)}</b></header>
 <div class="quiz">${eyebrow('Analytical writing')}<h2 class="qtext">${mockForms[m.form].issue}</h2>
 <p>Explain how far you agree. Support your position with specific examples and consider when it might not apply.</p>
 <div class="row"><b>Your essay</b><small id="wc">${count(wordCount(m.text),'word')}</small></div>
 <textarea rows="14" maxlength="20000" aria-label="Your mock essay" id="mockText" placeholder="Write your response…" spellcheck="false">${esc(m.text)}</textarea>
 <small>Your draft saves automatically.</small></div><footer>${primary('submit','Submit essay '+ic('arrow',18))}</footer>`,false);
}
function mockExit(){
 modal('Test in progress',`<p>Use your phone’s Home button to leave the app. Your answers are saved. The test clock will keep running and each section will submit at its deadline.</p>
 ${primary('cancel','Continue test')}${action('discardMock','Discard this attempt','plain full red')}`,true);
}
function mockPart(m){
 const s=stages[m.stage],sets=mockForms[m.form][s.side];
 const first=m.parts.find(p=>p.side===s.side);
 const route=!first?'Core':first.right>=8?'Advanced':'Standard';
 const list=!first?sets[0].slice():sets[1].concat(sets[route==='Advanced'?3:2]);
 return {list,route,order:answerOrder(list),title:s.title,timed:s.mins,lesson:null,answers:{},graded:{},flags:{},pos:0,xp:0,mock:true,end:m.end};
}
function submitSection(){
 const m=S.mock,r=S.run,next=stages[m.stage+1];
 const missing=r?r.list.filter(i=>!ready(bank[i],r.answers[i])).length:0;
 const warning=!r&&!m.text.trim()?'Your essay is blank. ':missing?count(missing,'question')+' unanswered. Skips count as incorrect. ':'';
 confirmBox(next?'Submit this section?':'Finish the test?',warning+'You can’t return to this section. '+(next?next.title+' starts immediately.':'You’ll see your results and explanations.'),next?'Submit & continue':'Finish test',()=>advanceMock(false));
}
function advanceMock(expired){
 let m=S.mock;if(!m)return;
 dismiss();
 do{
  const s=stages[m.stage],r=S.run,stop=expired?m.end:Date.now();
  const elapsed=s.mins*60-Math.ceil(Math.max(0,m.end-stop)/1000);
  if(r){
   let right=0,answered=0;
   for(const i of r.list){
    if(isGood(bank[i],r.answers[i]))right++;
    if(ready(bank[i],r.answers[i]))answered++;
   }
   m.parts.push({side:s.side,title:s.title,list:r.list,route:r.route,right,answered,elapsed});
   m.list=m.list.concat(r.list);
   Object.assign(m.answers,r.answers);Object.assign(m.flags,r.flags);
  }else m.writeTime=elapsed;
  S.run=null;m.stage++;
  if(m.stage===stages.length){
   for(const id of m.list)record(m,id);
   m.date=day();m.finished=Date.now();S.history.unshift(m);S.mock=null;save();
   return openReport(0);
  }
  m.end=stop+stages[m.stage].mins*60000;
  S.run=mockPart(m);
  expired=m.end<=Date.now();
 }while(expired);
 save();go('question');toast(stages[m.stage].title+' · '+stages[m.stage].mins+' minutes');
}
function openReport(i){shown=i;reportFilter='miss';go('report');}
function mockResults(keep){
 const m=S.history[shown];if(!m)return go('mocks');
 const errors=m.list.filter(i=>!m.graded[i]), flags=m.list.filter(i=>m.flags[i]);
 const blanks=m.list.filter(i=>!ready(bank[i],m.answers[i]));
 const filter={all:m.list,miss:errors,flags,blank:blanks};
 const label={all:'All',miss:'Missed',flags:'Flagged',blank:'Skipped'};
 const sections=m.parts.map(p=>`<div class="stageResult"><div class="row"><b>${p.title}</b><b>${p.right}/${p.list.length} correct</b></div>${meter(p.right,p.list.length)}
 <small>${p.route} · ${Math.floor(p.elapsed/60)}m ${p.elapsed%60}s used · ${p.list.length-p.answered} skipped</small></div>`).join('');
 const summary=m.parts.reduce((n,p)=>n+p.right,0);
 const timing=blanks.length?'You left '+count(blanks.length,'question')+' blank. Flag slow items and leave time for a second pass.':'You submitted an answer for every question.';
 main(subHeader(mockRow(m),'tab:mocks')+scoreCard(m)+`
 <div class="scores testNumbers"><div><b>${summary}/54</b>Correct</div><div><b>${blanks.length}</b>Skipped</div><div><b>+${m.xp}</b>XP</div></div>
 ${errors.length?primary('mockRetry','Retry '+Math.min(errors.length,5)+' mistakes '+ic('arrow',17)):''}
 <h3>Section results</h3><div class="panel pad">${sections}</div><p class="fine">${timing}</p>
 <details class="essayReport"><summary>${ic('pen',19)}<b>Essay · ${count(wordCount(m.text),'word')}</b>${ic('down',18)}</summary>
 ${eyebrow('Self-review · '+Math.floor(m.writeTime/60)+'m '+m.writeTime%60+'s used')}<p>${mockForms[m.form].issue}</p>
 <article class="passage">${esc(m.text||'No response submitted.')}</article>
 ${m.text.trim()?checklist.map((line,j)=>action('self:'+j,'<span class="check">'+(m.checks[j]?ic('tick',17):'')+'</span>'+line,'rubric'+(m.checks[j]?' checked':''))).join(''):''}</details>
 ${overview(m)}<h3>Answer review</h3>
 <div class="filters">${Object.keys(filter).map(k=>action('filter:'+k,label[k]+' '+filter[k].length,'cause '+(reportFilter===k?'chosen':''))).join('')}</div>
 <div id="mockAnswers">${filter[reportFilter].map(i=>answerReview(m,i,m.list.indexOf(i))).join('')||'<p>No questions in this group.</p>'}</div>
 ${action('tab:mocks','Back to mock tests','secondary full')}`,false,keep);
}
function mockInput(el){
 if(!S.mock)return;
 if(S.mock.end<=Date.now())return advanceMock(true);
 S.mock.text=el.value;save();$('#wc').textContent=count(wordCount(S.mock.text),'word');
}
function trainingAction(cmd,el){
 const [a,x,y]=cmd.split(':');
 switch(a){
  case 'overview':return mockPreview(+x);
  case 'beginMock':return beginMock(+x);
  case 'leaveMock':return mockExit();
  case 'discardMock':return confirmBox('Discard this test?','This unfinished attempt and its essay will be lost. Earlier test results stay saved.','Discard attempt',()=>{S.run=null;S.mock=null;save();go('mocks');});
  case 'report':return openReport(+x);
  case 'filter':reportFilter=x;mockResults(true);return;
  case 'self':{
   const m=S.history[shown];m.checks[x]=!m.checks[x];save();
   el.classList.toggle('checked',m.checks[x]);el.firstElementChild.innerHTML=m.checks[x]?ic('tick',17):'';return;
  }
  case 'mockRetry':{
   const m=S.history[shown];return start(orderPractice(m.list.filter(i=>!m.graded[i])).slice(0,5),'Mock corrections');
  }
  case 'method':return method();
  case 'setTarget':return targetDialog();
  case 'targetSave':{
   const v=Number($('#target').value);
   if(!Number.isInteger(v)||v<260||v>340){$('#targetError').textContent='Enter a whole number from 260 to 340.';return;}
   S.target=v;save();dismiss();render(true);return;
  }
  case 'targetClear':S.target=null;save();dismiss();render(true);return;
  case 'chooseSkill':return modal('Choose a skill',diagnostics().map(skillRow).join(''));
  case 'skill':return skillDialog(x);
  case 'focus':return focusSkill(x);
  case 'weakOnly':return focusSkill(x,true);
  case 'reason':return tagError(x,y,el);
  case 'pattern':{
   const p=pools().find(a=>a[0]===x);if(p)start(orderPractice(p[3]).slice(0,5),p[1]);return;
  }
 }
}
