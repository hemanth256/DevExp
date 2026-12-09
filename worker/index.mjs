const ownerEmail = 'hemanthmannattil@gmail.com';
const fieldTypes = {
  general: ['General enquiry', 'Topic', 'Your message', []],
  project: ['Project help', 'What are you building?', 'Where do you need help?', ['Idea','Design','Prototype','Testing']],
  startup: ['Startup collaboration', 'What problem are you solving?', 'How could Hemanth contribute?', ['Exploration','Validation','Building an MVP','Operating']]
};
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const privateHeaders = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function page(title,body,status=200) {
  return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' · V Hemanth</title><link rel="stylesheet" href="/style.css"><main class="review-page"><a href="/">V Hemanth</a><h1>'+escape(title)+'</h1>'+body+'</main></html>',{status,headers:{...privateHeaders,'Content-Type':'text/html; charset=utf-8'}});
}
function json(data,status=200,headers={}) {
  return Response.json(data,{status,headers:{...privateHeaders,...headers}});
}
function isReviewer(req) {
  return Boolean(req.headers.get('oai-authenticated-user-id')) && req.headers.get('oai-authenticated-user-email')?.toLowerCase() === ownerEmail;
}
async function receive(req,db) {
  const wantsJson = req.headers.get('Accept')?.includes('application/json');
  function invalid(message,status=400) {
    return wantsJson ? json({error:message},status) : page('Check your submission','<p>'+escape(message)+'</p><p>Use your browser’s Back button to edit your answers.</p>',status);
  }
  if (!req.headers.get('Content-Type')?.includes('application/x-www-form-urlencoded')) return invalid('Use the portfolio form to submit.',415);
  const reader=req.body?.getReader();
  if (!reader) return invalid('The form is empty.');
  const chunks=[]; let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>72000){await reader.cancel();return invalid('Submission is too large.',413)}chunks.push(value);}
  const form=new URLSearchParams(await new Blob(chunks).text());
  const val=k=>(form.get(k)||'').trim();
  const name=val('name'), email=val('email'), kind=val('kind');
  if(val('_honey') || !name || name.length>100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return invalid('Enter your name and a valid reply email.');
  const answers={'Your name':name,'Your email':email};
  let role='',quote='';
  if(kind==='testimonial'){
    role=val('role');quote=val('quote');
    if(!role||role.length>140||!quote||quote.length>1200||val('permission')!=='yes') return invalid('Include your role, your testimonial and permission to publish.');
    Object.assign(answers,{'Role or project':role,'Your testimonial':quote,'Permission to publish with attribution':'Yes'});
  }else if(kind==='enquiry' && Object.hasOwn(fieldTypes,val('Category'))){
    const [category,topic,message,stages]=fieldTypes[val('Category')];
    if(!val('Topic')||val('Topic').length>180||!val('message')||val('message').length>4000) return invalid('Complete the topic and message fields.');
    Object.assign(answers,{'Enquiry type':category,[topic]:val('Topic'),[message]:val('message')});
    if(stages.length){if(!stages.includes(val('Stage')))return invalid('Choose a project stage.'); answers['Current stage']=val('Stage');}
  }else return invalid('Choose a valid submission type.');
  const id=val('receipt')||crypto.randomUUID();
  if(!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id))return invalid('Reload the form and try again.');
  const payload=JSON.stringify(answers);
  const result=await db.prepare('INSERT INTO submissions(id,kind,name,email,answers,role,quote) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,kind,name,email,payload,role,quote).run();
  if(!result.meta.changes){
    const old=await db.prepare('SELECT answers,kind FROM submissions WHERE id=?').bind(id).first();
    if(old?.answers!==payload||old.kind!==kind)return invalid('Reload the form to start a new submission.',409);
  }
  return wantsJson ? json({id},201) : page(kind==='testimonial'?'Testimonial received for review':'Enquiry received','<p>Your reference is <strong>'+escape(id.slice(0,8))+'</strong>.</p><a href="/">Back to the portfolio</a>');
}
async function review(req,db){
  if(!isReviewer(req))return page('Portfolio inbox','<p>Sign in with the ChatGPT account for '+escape(ownerEmail)+' to review submissions.</p><a target="_top" href="/signin-with-chatgpt?return_to=%2Freview">Sign in to review</a>',403);
  if(req.method==='POST'){
    if(req.headers.get('Origin')!==new URL(req.url).origin)return json({error:'Invalid origin'},403);
    const data=await req.formData();
    if(!['publish','withdraw'].includes(data.get('decision')))return json({error:'Invalid decision'},400);
    await db.prepare("UPDATE submissions SET approved=? WHERE id=? AND kind='testimonial'").bind(Number(data.get('decision')==='publish'),data.get('id')).run();
    return Response.redirect(new URL('/review',req.url),303);
  }
  const {results}=await db.prepare('SELECT * FROM submissions ORDER BY received_at DESC, id DESC').all();
  return page('Portfolio inbox',results.map(row=>'<article><small>'+escape(row.received_at)+' UTC · '+escape(row.id.slice(0,8))+'</small><h2>'+escape(row.kind==='enquiry'?'Enquiry':'Testimonial')+' from '+escape(row.name)+'</h2><dl>'+Object.entries(JSON.parse(row.answers)).map(([k,v])=>'<dt>'+escape(k)+'</dt><dd>'+escape(v)+'</dd>').join('')+'</dl><a href="mailto:'+escape(encodeURIComponent(row.email))+'">Reply by email</a>'+(row.kind==='testimonial'?'<form method="post"><input type="hidden" name="id" value="'+escape(row.id)+'"><button class="btn" name="decision" value="'+(row.approved?'withdraw':'publish')+'">'+(row.approved?'Withdraw published testimonial':'Approve and publish')+'</button></form>':'')+'</article>').join('')||'<p>Your enquiries and testimonials will appear here.</p>');
}
export default {
  async fetch(req,env){
    const url=new URL(req.url),path=url.pathname;
    try{
      if(path==='/api/submit'&&req.method==='POST')return await receive(req,env.DB);
      if(path==='/review'&&['GET','POST'].includes(req.method))return await review(req,env.DB);
      if(path==='/api/testimonials'&&req.method==='GET'){
        const {results}=await env.DB.prepare("SELECT name,role,quote FROM submissions WHERE kind='testimonial' AND approved=1 ORDER BY received_at DESC").all();
        return json(results,200,{'Access-Control-Allow-Origin':'*'});
      }
      if(!['GET','HEAD'].includes(req.method))return json({error:'Method unavailable'},405);
      const key=path==='/'?'index.html':path.slice(1);
      if(!Object.hasOwn(assets,key))return page('Page unavailable','<a href="/">Return home</a>',404);
      const [type,bytes]=assets[key];
      return new Response(req.method==='HEAD'?null:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff'}});
    }catch(error){console.error('Portfolio request failed',path,error.name);return json({error:'The portfolio inbox is temporarily unavailable. Please retry.'},503);}
  }
};
