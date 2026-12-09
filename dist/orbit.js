/* Orbit keeps a short, tab-local conversation and reads the same project data as the site. */
const root = document.body.dataset.base;
const currentProject = document.body.dataset.project;
const projectById = new Map(portfolio.projects.map(p => [p.slug,p]));
const transcriptKey = 'hemanth.orbit.conversation.v3';
let turns = [];
try {
  const saved = JSON.parse(sessionStorage.getItem(transcriptKey) || '[]');
  if (Array.isArray(saved)) turns = saved.filter(t => typeof t.q === 'string' && typeof t.a === 'string' && Array.isArray(t.ids)).slice(-6);
} catch {}
const route = document.body.dataset.route || '';
const pageProject = currentProject || (route.includes('sentinelcore-in-field') ? 'sentinelcore' : '');
let targets = pageProject ? [pageProject] : turns.at(-1)?.ids || [];
let pending = false;
let worker, modelReady = false, nativeReady = false, nativeSession;
const log = $('#log'), engine = $('#engine'), enable = $('#enableAI');
const patterns = {
  simple:/plain|simple|beginner|new to|layman|non.?technical|eli5|easy|explain like/i,
  progress:/status|stage|progress|finished|built yet|already|complete|result|outcome|published|prototype yet|working yet/i,
  tools:/tools|tech stack|technolog|language|component|built with|software|hardware used|sensors.*use|what.*use/i,
  impact:/why|purpose|benefit|problem|useful|impact|solve|motivation/i,
  design:/how|design|architecture|approach|pipeline|workflow|work inside|technical/i
};
const normalize = text => text.toLowerCase().replace(/risc[ -]?v/g,'riscv').replace(/edge[ -]?ai/g,'edgeai').replace(/sentinel core/g,'sentinelcore').replace(/kine guard/g,'kineguard').match(/[a-z0-9]+/g) || [];
const stop = new Set('the a an to do does how it its is are was in and of for me he his her this that them those projects project with what which use uses using can work on has explain about show tell more i would like'.split(' '));
function rankedProjects(q) {
  const words=normalize(q).filter(w=>!stop.has(w));
  return portfolio.projects.map(p=>{
    const names=normalize(p.n), tags=normalize(p.keys+' '+p.c+' '+p.tech);
    const score=words.reduce((n,w)=>n+(names.includes(w)?10:tags.includes(w)?4:normalize(p.approach+' '+p.status).includes(w)?1:0),0);
    return {p,score,named:words.some(w=>names.includes(w))};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
function linkFor(p){return {label:p.n,href:root+'projects/'+p.slug+'.html'}}
function result(text,ps=[],links=ps.map(linkFor)){return {text,ps,links}}
function guide(q){
  const previous = targets.map(id=>projectById.get(id)).filter(Boolean);
  const rank=rankedProjects(q), named=rank.filter(r=>r.named).map(r=>r.p);
  const ctx=named.length?named:previous;
  const about=[{label:'About Hemanth',href:root+'about.html'}], contact=[{label:'Contact Hemanth',href:root+'contact.html'}];
  const referential = /\b(it|its|that|this|them|those|there|the project|the role|the first|the second|the other)\b/i.test(q);
  const previousQuestion = turns.at(-1)?.q || '';
  const contextualTopic = referential && !named.length ? previousQuestion + ' ' + q : q;
  const pageLink = (label,file) => [{label,href:root+file}];
  if (/case stud|latest (article|post)|review paper/i.test(q)) return result('The featured case study asks how an edge AI chip can check its own work. It walks through SentinelCore’s configurable array, what the Artix-7 tests established and how an independent checker could catch a corrupted matrix.',[projectById.get('sentinelcore')],pageLink('Read the SentinelCore case study','writing/sentinelcore-in-field-diagnostics.html'));
  if (/testimonial|recommendation from/i.test(q)) return result('The homepage invites collaborators to share a reflection. Open the testimonial form to describe the project and your experience working with Hemanth.',[],pageLink('Write a testimonial','testimonials.html#write'));
  if (/iedc/i.test(contextualTopic) || (route==='experience.html' && /current|latest/i.test(q))) return result('Since 2026 Hemanth has been Student Lead at JCET’s Innovation and Entrepreneurship Development Centre in Palakkad. His earlier entrepreneurship role was IEEE Region 10 ACEI Ambassador for Kerala in 2025.',[],pageLink('Explore the leadership timeline','experience.html'));
  if (/ieee|webmaster|ambassador/i.test(contextualTopic) && !/myosa|kit|kineguard/i.test(contextualTopic)) return result('In 2025 Hemanth worked on the IEEE Circuits and Systems Society Kerala Chapter’s web presence as webmaster and technical lead. He also represented Kerala as an IEEE Region 10 ACEI Entrepreneurship Ambassador.',[],pageLink('View IEEE roles','experience.html'));
  if (/r&d|research and development|research directions/i.test(q)) return result('Hemanth’s research covers reliability checks for SentinelCore, sensor fusion for contactless respiratory monitoring, and BioTrace’s proposed study of repeat laboratory measurements. The R&D page explains the evidence and next experiment for each.',[],pageLink('Explore R&D','research.html'));
  if (/software|hardware/i.test(q) && /which|show|list|browse|projects/i.test(q) && !named.length && !/both|compare/i.test(q)) {
    const track = /software/i.test(q) ? 'Software' : 'Hardware';
    const items = portfolio.projects.filter(p => p.track === track);
    return result(track+' projects include '+items.map(p=>p.n).join(', ')+'.',items);
  }
  const focus = named[0] || (referential || !rank.length ? previous[0] : undefined);
  if ((focus?.slug==='sentinelcore' || (!named.length && pageProject==='sentinelcore')) && /timing|clock|verified|coverage|mhz|tested/i.test(q)) return result('The reported Artix-7 implementation met its 100 MHz target. The PE testbench passed 1,000 randomized tests, and integrated functional coverage reached 72.50%. That coverage measures exercised behavior, not fault-detection rate.',[projectById.get('sentinelcore')],pageLink('See the verification evidence','writing/sentinelcore-in-field-diagnostics.html'));
  if (focus?.slug==='biotrace' && /validat|accuracy|tested|results|clinical|deployed/i.test(q)) return result('BioTrace is at the literature-review and study-design stage. Its proposed evaluation compares population-only features with personal history on held-out patients. Clinical performance has yet to be measured.',[focus]);
  if (previous.length>1 && referential && /first|second|last/i.test(q) && !named.length) {
    const p=/first/i.test(q)?previous[0]:/second/i.test(q)?previous[1]:previous.at(-1);
    return result(p.n+' — '+(patterns.progress.test(q)?p.status:patterns.tools.test(q)?p.tech:p.plain),[p]);
  }
  if (/^(thanks|thank you|cool|great)[!. ]*$/i.test(q)) return result('You’re welcome. What else would you like to explore?',previous);
  if (/^(hi|hey|hello)[!. ]*$/i.test(q)) return result('Hi! Are you exploring Hemanth’s engineering work, or looking to get in touch?',previous);
  if (/salary|stipend|accuracy|latency|clock speed|measured power|budget|pricing|availability|available for|github|source code/i.test(q)) return result('I don’t have a verified answer to that detail. Hemanth can give you the latest information directly.',ctx,contact);
  if (/résumé|resume|\bcv\b/i.test(q)) return result('You can download Hemanth’s résumé from About. It includes his hardware projects, research, education and leadership roles.',[],about);
  if (/contact|email|reach out|collaborat|hire|startup help|project help|help me|mentor/i.test(q)) return result('You can reach Hemanth at hemanthmannattil@gmail.com. '+(/startup/i.test(q)?'The startup form asks about your problem, stage and where he could contribute.':/project/i.test(q)?'The project form asks what you’re building, its stage and where you’re stuck.':'The Contact page offers general enquiries, project help, startup collaboration and testimonials.'),[],contact);
  if (/leadership|ambassador|webmaster|iedc/i.test(q)) return result(portfolio.facts[2][1],[],[{label:"Experience",href:root+"experience.html"}]);
  if (/robotics|physical ai/i.test(q)&&/work|experience|show|focus/i.test(q)&&!named.length) return result('For autonomous robotics, Niti Vahan explores how a simulated vehicle plans a path and follows it. KineGuard takes a different route into physical AI: it senses human movement and gives wearable feedback.',[portfolio.projects[5],portfolio.projects[4]]);
  if (/recruit|candidate|suitable|strongest|strengths|speciali[sz]|what.*bring/i.test(q)&&!named.length) return result('Hemanth’s strongest documented areas are RTL design, processor architecture and embedded sensing. The RISC-V project shows hands-on datapath and control design; SentinelCore shows his work on low-precision AI hardware and reliability.',[portfolio.projects[2],portfolio.projects[0]]);
  if (/education|degree|graduate|college|university|stud(y|ying)|qualification/i.test(q))return result(portfolio.facts[1][1],[],about);
  if (/where.*(live|based|from)|location/i.test(q)) return result('Hemanth is based in Palakkad, Kerala, India.',[],about);
  if (/who is|introduce|background|tell me about (him|hemanth)|who.s hemanth/i.test(q))return result('Hemanth is an ECE undergraduate in Palakkad who builds processors, sensors and embedded systems. SentinelCore brings together two of his main interests: AI acceleration and hardware reliability.',[portfolio.projects[0]],about);
  if (/award|recognition|achievement/i.test(q)&&!named.length)return result('Hemanth received Outstanding Student of the Year (2025–2026) for technical innovation. KineGuard earned a USD 250 development kit, and CareLink placed fourth nationally in PALS ANALYZE.',[portfolio.projects[4],portfolio.projects[6]]);
  if (/patent|journal|publication|research paper/i.test(q)&&!named.length)return result(portfolio.projects[1].status,[portfolio.projects[1]]);
  if (/skills|expertise|proficient|experience with/i.test(q)&&!named.length&&!rank.length)return result(portfolio.facts[0][1],[],about);
  if (/compare|difference|versus|\bvs\b|differ|both/i.test(q)&&ctx.length>=2) {
    const pair=ctx.slice(0,2);
    return result(pair.map(p=>p.n+' focuses on '+p.d.charAt(0).toLowerCase()+p.d.slice(1)+' '+p.plain).join('\n\n'),pair);
  }
  const list=/which project|what projects|recommend|portfolio for|interested in|good fit|best fit|experience with|show me.*projects/i.test(q);
  if(list&&rank.length){const ps=rank.filter(r=>r.score>=Math.max(3,rank[0].score*.45)).slice(0,3).map(r=>r.p);
    if(ps.length)return result(ps.map((p,i)=>(i===0?'I’d start with ':'Also worth exploring is ')+p.n+'. '+p.plain).join('\n\n'),ps)}
  if(/list|all (eight|8)|what projects|which projects|show.*work/i.test(q)&&!rank.length)return result('The portfolio covers '+portfolio.projects.map(p=>p.n).join(', ')+'. If you tell me which field interests you, I can narrow it down.',[],[{label:'Browse the projects',href:root+'projects.html'}]);
  const follow=/\b(it|its|this|that|they|those|them|one|both|more)\b|simpler|say that again|how so|what tools|what stage|why does|go deeper/i.test(q)||Object.values(patterns).some(re=>re.test(q));
  let ps=named.length?named:referential && previous.length?previous:rank[0]?.score>=4?[rank[0].p]:follow?previous:[];
  if(ps.length){const p=ps[0];let text;
    if(patterns.simple.test(q))text=p.plain;
    else if(patterns.progress.test(q))text=p.status;
    else if(patterns.tools.test(q))text=p.n+' uses '+p.tech.split(', ').join(', ')+'. '+p.approach;
    else if(patterns.impact.test(q))text=p.problem+' '+p.approach;
    else if(patterns.design.test(q))text=p.approach+' '+p.detail;
    else text=p.plain+' '+p.status;
    return result(text,ps)}
  if(/space|moon|rover/i.test(q))return result('The satellite scene illustrates Hemanth’s interest in space hardware. The other homepage scenes point to robotics and medical sensing. For a project with a real hardware reliability focus, start with SentinelCore.',[portfolio.projects[0]]);
  return result('I couldn’t pin that down from the portfolio. Do you mean Hemanth’s background, a particular design decision, or a project result?',[],about);
}

function message(text, type, links=[]) {
  const item=document.createElement('p'); item.className=type; item.textContent=text;
  links.forEach(link=>{const anchor=document.createElement('a');anchor.className='source';anchor.href=link.href;anchor.textContent=link.label;item.append(anchor)});
  log.append(item);log.scrollTop=log.scrollHeight;return item;
}
for(const t of turns){message(t.q,'user');message(t.a,'bot',t.links ? t.links.map(link=>({label:link.label,href:root+link.file})) : t.ids.map(id=>projectById.get(id)).filter(Boolean).map(linkFor))}
if(!turns.length)message(currentProject?'You’re looking at '+projectById.get(currentProject).n+'. What would you like to unpack?':'Hi, I’m Orbit. Are you exploring Hemanth’s work or looking for someone to collaborate with?','bot');
function suggestions(){const box=$('#suggest');box.replaceChildren();const opts=targets.length?['Explain it simply','What stage is it at?']:['Which projects use ESP32?','Tell me about Hemanth'];for(const q of opts){const b=document.createElement('button');b.textContent=q;b.onclick=()=>ask(q);box.append(b)}}
suggestions();
const instructions='You are Orbit, the assistant for V Hemanth’s engineering portfolio. Speak like a helpful colleague in concise, natural English. Answer the visitor’s actual question in 1–4 sentences. Resolve follow-ups using the conversation, current page and reference facts. Use only those facts for claims about Hemanth; never invent measurements, roles or deployment status. If a detail is missing, say so. A published patent application is not a granted patent.';
function promptFor(q,r){
 const records=(r.ps.length?r.ps:portfolio.projects).map(p=>[p.n,p.d,p.tech,p.detail,p.status,p.plain].join(' ')).join('\n');
 return 'Current page: '+document.title+'\nRelevant portfolio facts: '+records+'\nProfile: '+portfolio.facts.map(f=>f[1]).join(' ')+'\nAdditional reference: '+r.text+'\nRecent conversation:\n'+turns.slice(-3).map(t=>'Visitor: '+t.q+'\nOrbit: '+t.a).join('\n')+'\nVisitor asks: '+q;
}
const nativeOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]};
async function checkNative(){
 try{if(window.LanguageModel&&await LanguageModel.availability(nativeOptions)==='available'){nativeReady=true;engine.textContent='On-device AI ready';enable.hidden=true}}
 catch{}
}
checkNative().then(async()=>{
  let optedIn=false;
  try{optedIn=sessionStorage.getItem('orbit.localModel')==='ready'}catch{}
  if(!nativeReady && optedIn) await prepareModel();
});
let workerRequest;
let liveBubble;
function stopWorker(){worker?.terminate();worker=null;modelReady=false;enable.disabled=false;enable.hidden=false;enable.textContent='Enable on-device AI'}
function runWorker(type,prompt=''){
  return new Promise((resolve,reject)=>{
    if(!worker){
      worker=new Worker(root+'model-worker.js',{type:'module'});
      worker.onmessage=({data})=>{
        if(data.type==='token'){if(liveBubble){liveBubble.className='bot';liveBubble.textContent=data.text;log.scrollTop=log.scrollHeight}return}
        if(data.type==='progress'){engine.textContent=data.text;return}
        if(!workerRequest)return;
        const request=workerRequest;workerRequest=null;clearTimeout(request.timeout);
        if(data.error)request.reject(new Error(data.error));else request.resolve(data.text);
      };
      worker.onerror=()=>{if(workerRequest){const r=workerRequest;workerRequest=null;clearTimeout(r.timeout);r.reject(new Error('Model runtime unavailable'))}};
    }
    const timeout=setTimeout(()=>{workerRequest=null;stopWorker();reject(new Error('Model timed out'))},type==='load'?300000:180000);
    workerRequest={resolve,reject,timeout};worker.postMessage({type,prompt,instructions});
  });
}
async function prepareModel(){
  enable.disabled=true;engine.textContent='Loading language model…';
  try{
    await runWorker('load');modelReady=true;engine.textContent='On-device AI';enable.hidden=true;
    try{sessionStorage.setItem('orbit.localModel','ready')}catch{}
  }catch{
    stopWorker();engine.textContent='Download unavailable · Guide active';
    try{sessionStorage.removeItem('orbit.localModel')}catch{}
  }
}
enable.onclick=async()=>{
  const dlg=document.createElement('dialog');dlg.innerHTML='<h2>Enable on-device AI?</h2><p>Orbit can compose answers on this device. The first download is several hundred MB and may take a few minutes. Use Wi-Fi and keep this page open.</p><div class="actions"><button class="btn black" value="yes">Download model</button><button class="btn" value="no">Cancel</button></div>';
  document.body.append(dlg);dlg.showModal();dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  dlg.onclick=async e=>{if(!e.target.matches('button'))return;const yes=e.target.value==='yes';dlg.close();if(yes)await prepareModel();
  };
};
async function ask(q){
 if(pending||!q.trim())return; q=q.trim().slice(0,600);pending=true;
 $('#ask').value='';$('#chatinput button').disabled=true;message(q,'user');
 const indicator=message('','thinking');indicator.innerHTML='<small>Thinking</small><span></span><span></span><span></span>';
 liveBubble=indicator;
 const r=guide(q);targets=r.ps.map(p=>p.slug);let text=r.text;
 const showIndicator=new Promise(resolve=>setTimeout(resolve,330));
 try{
  if(nativeReady){
    nativeSession ||= await LanguageModel.create({...nativeOptions,initialPrompts:[{role:'system',content:instructions}]});
    const local=nativeSession;nativeSession=null;
    try{text=await local.prompt(promptFor(q,r),{signal:AbortSignal.timeout(26000)})||text}finally{local.destroy()}
    engine.textContent='On-device AI';
  }else if(modelReady){text=await runWorker('answer',promptFor(q,r))||text;engine.textContent='On-device AI'}
 }catch{nativeReady=false;stopWorker();engine.textContent='Portfolio guide · AI unavailable'}
 await showIndicator;liveBubble=null;indicator.remove();message(text,'bot',r.links);
 turns.push({q,a:text,ids:targets,links:r.links.map(link=>({label:link.label,file:link.href.slice(root.length)}))});turns=turns.slice(-6);
 try{sessionStorage.setItem(transcriptKey,JSON.stringify(turns))}catch{}
 pending=false;$('#chatinput button').disabled=false;suggestions();
 if(!$('#chat').hidden)$('#ask').focus();
}
function toggleChat(open){$('#chat').hidden=!open;$('.chatlaunch').setAttribute('aria-expanded',open);(open?$('#ask'):$('.chatlaunch')).focus()}
$('.chatlaunch').onclick=()=>toggleChat($('#chat').hidden);$('.closechat').onclick=()=>toggleChat(false);
$('.askproject')?.addEventListener('click',()=>{targets=[currentProject];suggestions();toggleChat(true)});
$('#chatinput').onsubmit=e=>{e.preventDefault();ask($('#ask').value)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&!$('#chat').hidden)toggleChat(false)});
