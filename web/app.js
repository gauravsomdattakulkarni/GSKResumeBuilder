'use strict';
const $=s=>document.querySelector(s);
const main=$('#main');
const templates=[
 {id:'classic',name:'Classic Professional',category:'ATS friendly',color:'#1e4075',desc:'Clean, single-column layout'},
 {id:'modern',name:'Modern Edge',category:'Modern',color:'#245bd4',desc:'Bold header and clear structure'},
 {id:'executive',name:'Executive',category:'Professional',color:'#152f4e',desc:'Refined, leadership-focused layout'},
 {id:'minimal',name:'Minimal',category:'ATS friendly',color:'#333c4a',desc:'Simple and recruiter-friendly'},
 {id:'creative',name:'Creative Studio',category:'Creative',color:'#7b55ad',desc:'Distinctive headings and visual accents'},
 {id:'sidebar',name:'Focused',category:'Modern',color:'#167560',desc:'Strong accent strip and readable text'},
 {id:'technical',name:'Technical',category:'ATS friendly',color:'#2d567c',desc:'Structured for technical experience'},
 {id:'elegant',name:'Elegant',category:'Professional',color:'#945c30',desc:'Editorial-style typography'}
];
const UPI='gaurav.somdatta.kulkarni-2@okaxis';
const UPI_INTENT='upi://pay?pa=gaurav.somdatta.kulkarni-2%40okaxis&pn=Gaurav%20Somdatta%20Kulkarni&am=19.00&cu=INR&tn=GSK%20Resume%20Builder';
const QR='data:image/png;base64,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';
const kindNames={resume:'Resume',letter:'Cover letter',cover:'Cover page'};
const state={view:'home',kind:'resume',tab:'details',filter:'All templates',session:{user:null,unlocked:false,price:19},documents:[],id:null,title:'My resume',draft:{},busy:false,loaded:false};
const sample={name:'Aarav Sharma',role:'Software Developer',email:'aarav@example.com',phone:'+91 90000 00000',location:'Pune, India',website:'linkedin.com/in/aarav',summary:'Results-driven software developer with experience building scalable web applications. Skilled in problem solving, collaboration, and delivering quality software.',experience:'Software Developer | Example Technologies | 2023–Present\n• Developed responsive applications and REST APIs.\n• Improved system reliability and optimized database queries.',education:'Bachelor of Computer Applications | Example University | 2023',skills:'Java, Spring Boot, SQL, JavaScript, Git',projects:'Inventory Management System\nBuilt a full-stack application for tracking inventory and reports.',certificates:'Java Programming Certificate'};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const multiline=s=>escape(s).replace(/\n/g,'<br>');
const fmtDate=s=>s?new Date(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'—';
let toastTimer;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4200)}
async function api(path,options={}){
 const config={...options,headers:{...(options.body?{'Content-Type':'application/json'}:{}),...(options.headers||{})}};
 const response=await fetch('/api/'+path,config);
 if(!response.ok){let message='Request failed. Please try again.';try{message=(await response.json()).error||message}catch{}throw new Error(message)}
 return options.raw?response:response.json();
}
function defaultDraft(kind='resume',template='classic'){
 const t=templates.find(x=>x.id===template)||templates[0];
 return {template:t.id,accent:t.color,font:template==='elegant'?'Georgia':'Arial',size:11,spacing:'normal',name:'',role:'',email:'',phone:'',location:'',website:'',summary:'',experience:'',education:'',skills:'',projects:'',certificates:'',recipient:'',company:'',job:'',date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}),subject:'',body:'',closing:'Sincerely,',subtitle:''};
}
function signIn(){location.href='/signin-with-chatgpt?return_to=%2F'}
function signinButton(){return '<a class="button small" href="/signin-with-chatgpt?return_to=%2F" target="_top">Sign in</a>'}
function renderAccount(){
 const u=state.session.user;
 $('#account').innerHTML=u?'<a class="account-avatar" href="/signout-with-chatgpt?return_to=%2F" target="_top" title="Sign out"><b>'+escape((u.name||u.email||'G')[0].toUpperCase())+'</b><span>'+escape((u.name||'Member').split(' ')[0])+' · Sign out</span></a>':signinButton();
 $('#admin-nav').classList.toggle('hidden',!u?.admin);
 const top=$('.top-actions>[data-view="checkout"]');top.textContent=state.session.unlocked?'Access active':'Unlock · ₹19';
}
async function refreshSession(){
 try{state.session=await api('session');state.loaded=true;renderAccount();if(state.session.user)await loadDocuments()}catch(e){toast('Account service unavailable. You can still preview templates.');state.loaded=true}
}
async function loadDocuments(){if(!state.session.user)return;try{const r=await api('documents');state.documents=r.documents;return r.documents}catch(e){toast(e.message)}}
function heading(title,sub,action=''){return '<div class="heading"><div><h1>'+escape(title)+'</h1><p>'+escape(sub)+'</p></div>'+action+'</div>'}
function templateThumb(t){return '<div class="thumb"><div class="mini-paper '+t.id+'" style="--accent:'+t.color+'"><div class="m-name">AARAV SHARMA</div><div class="m-role">SOFTWARE DEVELOPER</div><div class="m-contact"></div>'+['PROFILE','EXPERIENCE','EDUCATION','SKILLS'].map((h,i)=>'<div class="m-head">'+h+'</div>'+Array.from({length:i===1?4:2},(_,j)=>'<div class="m-line" style="width:'+(j===1?73:94)+'%"></div>').join('')).join('')+'</div></div>'}
function cards(list){return '<div class="templates">'+list.map(t=>'<button class="template-card" data-template="'+t.id+'">'+templateThumb(t)+'<div class="template-info"><div><h3>'+t.name+'</h3><small>'+t.category+'</small></div><span class="tag">Use</span></div></button>').join('')+'</div>'}
function artDoc(front){return '<div class="art-sheet '+(front?'front':'')+'"><h3>'+(front?'AARAV SHARMA':'MAYA PATEL')+'</h3><small>'+(front?'SOFTWARE DEVELOPER':'PRODUCT DESIGNER')+'</small>'+['PROFILE','EXPERIENCE','EDUCATION','SKILLS'].map(t=>'<h4>'+t+'</h4><div class="line"></div><div class="line" style="width:84%"></div><div class="line" style="width:65%"></div>').join('')+'</div>'}
function home(){
 main.innerHTML='<div class="heading"><div><div class="eyebrow">YOUR CAREER WORKSPACE</div><h1>'+ (state.session.user?'Welcome, '+escape(state.session.user.name.split(' ')[0])+'!':'Welcome to GSK Studio')+'</h1><p>Create polished professional documents in minutes.</p></div><button class="button outline" data-view="documents">My documents</button></div><section class="hero"><div class="hero-copy"><div class="eyebrow">BUILD YOUR NEXT OPPORTUNITY</div><h1>Make your experience<br>stand out.</h1><p>Design a professional resume, tailored cover letter, or portfolio cover page with customizable layouts and live preview.</p><div class="hero-actions"><button class="button" data-kind="resume">Create my resume</button><button class="button outline" data-view="templates">Explore templates</button></div></div><div class="hero-art">'+artDoc(false)+artDoc(true)+'<div class="art-tag"><b>✓</b> Professional documents</div></div></section><div class="section-title"><div><h2>Start creating</h2><p>Choose the document you need.</p></div></div><div class="quick-grid"><button class="quick-card" data-kind="resume"><span class="quick-icon">▤</span><h3>Resume builder</h3><p>Showcase your skills and experience with a clear, customizable resume.</p><span class="action">Create resume</span></button><button class="quick-card" data-kind="letter"><span class="quick-icon">✉</span><h3>Cover letter</h3><p>Introduce yourself with a tailored, polished application letter.</p><span class="action">Create letter</span></button><button class="quick-card" data-kind="cover"><span class="quick-icon">▣</span><h3>Cover page</h3><p>Design a professional title page for a portfolio or application.</p><span class="action">Create cover page</span></button></div><div class="section-title"><div><h2>Popular templates</h2><p>Preview and customize any template for free.</p></div><button class="link-button" data-view="templates">View all templates</button></div>'+cards(templates.slice(0,4))+'<p class="footer-note">One-time ₹19 unlock includes PDF and editable Word exports after payment verification. No subscription. No ATS or hiring outcome is guaranteed.</p>';
}
function gallery(){
 const filters=['All templates','ATS friendly','Modern','Professional','Creative'];
 main.innerHTML=heading('Template gallery','Pick a layout, then customize your content, colors, and typography.')+'<div class="toolbar">'+filters.map(f=>'<button class="filter '+(state.filter===f?'active':'')+'" data-filter="'+f+'">'+f+'</button>').join('')+'</div>'+cards(templates.filter(t=>state.filter==='All templates'||t.category===state.filter))+'<p class="footer-note">ATS-friendly templates use simple headings and document structure. Compatibility varies by recruitment system.</p>';
}
function initDoc(kind,template='classic'){
 state.kind=kind;state.id=null;state.title='My '+kindNames[kind].toLowerCase();state.tab='details';state.draft=defaultDraft(kind,template);go('editor');
}
function field(key,label,placeholder='',type='text',extra=''){
 const value=state.draft[key]??'';
 return '<div class="field '+(type==='textarea'?'full':'')+'"><label for="f-'+key+'">'+label+'</label>'+(type==='textarea'?'<textarea id="f-'+key+'" data-field="'+key+'" placeholder="'+escape(placeholder)+'" maxlength="7000">'+escape(value)+'</textarea>':'<input id="f-'+key+'" data-field="'+key+'" type="'+type+'" value="'+escape(value)+'" placeholder="'+escape(placeholder)+'" maxlength="1200">')+(extra?'<span class="help">'+extra+'</span>':'')+'</div>';
}
function selectField(key,label,options){
 return '<div class="field"><label for="f-'+key+'">'+label+'</label><select data-field="'+key+'" id="f-'+key+'">'+options.map(o=>{const v=Array.isArray(o)?o[0]:o,n=Array.isArray(o)?o[1]:o;return '<option value="'+escape(v)+'" '+(String(state.draft[key])===String(v)?'selected':'')+'>'+escape(n)+'</option>'}).join('')+'</select></div>';
}
function editFields(){
 const d=state.draft,kind=state.kind;
 if(state.tab==='style')return '<div class="field-grid">'+selectField('template','Template',templates.map(t=>[t.id,t.name]))+field('accent','Accent color','','color')+selectField('font','Font',['Arial','Georgia','Calibri'])+selectField('size','Body size',[9,10,11,12,13])+selectField('spacing','Line spacing',[['compact','Compact'],['normal','Normal'],['relaxed','Relaxed']])+'</div><div class="notice info">PDF and Word exports use the selected typography and accent. The exact pagination can vary by document length.</div>';
 if(state.tab==='content'){
  if(kind==='letter')return '<div class="field-grid">'+field('recipient','Hiring manager','Hiring manager')+field('company','Company','Company name')+field('job','Position','Software Developer')+field('date','Date','31 December 2026')+field('subject','Subject','Application for Software Developer')+field('body','Letter body','Dear Hiring Manager,\n\nI am writing to apply for...','textarea','Use separate paragraphs and tailor the letter to the job.')+field('closing','Closing','Sincerely,')+'</div><button class="button ghost small" data-action="letter-example">Insert writing example</button>';
  if(kind==='cover')return '<div class="field-grid">'+field('subtitle','Subtitle / portfolio description','Portfolio · 2026','textarea')+field('summary','Additional text','Brief professional introduction','textarea')+'</div>';
  return '<div class="field-grid">'+field('summary','Professional summary','Summarize your experience, strengths, and goals.','textarea')+field('experience','Work experience','Job title | Company | Dates\n• Describe achievement with measurable results','textarea','Add roles newest first. Start each achievement on a new line.')+field('education','Education','Degree | University | Year','textarea')+field('skills','Skills','Java, SQL, Spring Boot, Communication','textarea')+field('projects','Projects','Project name\n• Describe your contribution and result','textarea')+field('certificates','Certifications','Certification | Issuer | Year','textarea')+'</div><button class="button ghost small" data-action="resume-example">Insert example content</button>';
 }
 return '<div class="field-grid">'+field('name','Full name','Your full name')+field('role',kind==='cover'?'Title / role':'Professional title','Software Developer')+field('email','Email address','you@example.com','email')+field('phone','Phone number','+91')+field('location','Location','Pune, India')+field('website','Portfolio / LinkedIn','linkedin.com/in/yourname')+'</div><button class="button outline small" data-tab="content">Continue to content</button>';
}
function editor(){
 const tabs=[['details','Personal details'],['content',state.kind==='resume'?'Resume content':state.kind==='letter'?'Letter content':'Cover content'],['style','Design']];
 main.innerHTML=heading(kindNames[state.kind]+' builder','Edit your content and see the result instantly.','<button class="button outline" data-action="save">Save document</button>')+'<div class="toolbar"><button class="filter '+(state.kind==='resume'?'active':'')+'" data-kind="resume">Resume</button><button class="filter '+(state.kind==='letter'?'active':'')+'" data-kind="letter">Cover letter</button><button class="filter '+(state.kind==='cover'?'active':'')+'" data-kind="cover">Cover page</button><span class="right"></span><button class="button ghost small" data-action="sample">Try example</button><button class="button small" data-action="download" data-format="pdf">Download PDF</button><button class="button outline small" data-action="download" data-format="docx">Word</button></div><div class="editor-grid"><section class="panel editor-form"><div class="editor-head"><h2>'+escape(state.title)+'</h2><div class="field" style="margin:0"><label for="document-title">Document name</label><input id="document-title" maxlength="90" value="'+escape(state.title)+'"></div></div><div class="editor-tabs">'+tabs.map(([id,name])=>'<button data-tab="'+id+'" class="'+(state.tab===id?'active':'')+'">'+name+'</button>').join('')+'</div><div class="fields">'+editFields()+'</div></section><section class="panel preview-panel"><div class="preview-bar"><strong>Live preview</strong><span id="save-state">'+(state.id?'Cloud document':'Unsaved draft')+'</span><span>A4</span></div><div class="sheet-wrap" id="preview"></div><div id="score" class="score-box"></div></section></div><p class="footer-note">Save your document to your account and download once your payment is approved. Your personal data is not written to the public Google Sheet.</p>';
 preview();
}
function preview(){
 const d=state.draft,k=state.kind,el=$('#preview');
 if(!el)return;
 const fallback=k==='resume'?'Your professional title':k==='letter'?'Professional application':'Professional Portfolio';
 const contact=[d.email,d.phone,d.location,d.website].filter(Boolean).join('  ·  ');
 let content='<h2 class="resume-name">'+escape(d.name||'Your Name')+'</h2><div class="resume-role">'+escape(d.role||fallback)+'</div><div class="contact">'+escape(contact||'you@example.com  ·  Phone  ·  Location')+'</div>';
 if(k==='resume'){
  const sec=[['Professional summary',d.summary],['Work experience',d.experience],['Education',d.education],['Skills',d.skills],['Projects',d.projects],['Certifications',d.certificates]];
  content+=sec.map(([t,v])=>v?'<h3>'+t+'</h3><p>'+escape(v)+'</p>':'').join('');
  if(!sec.some(x=>x[1]))content+='<h3>Professional summary</h3><p class="muted">Add your professional summary, work experience, education and skills in the editor.</p>';
 } else if(k==='letter'){
  content+='<p class="letter-info">'+escape(d.date||'')+'</p><p>'+escape([d.recipient,d.company].filter(Boolean).join('\n')||'Hiring Manager\nCompany name')+'</p><h3>'+escape(d.subject||(d.job?'Application for '+d.job:'Application for the position'))+'</h3><p>'+escape(d.body||'Dear Hiring Manager,\n\nIntroduce yourself, explain why you are a good fit for the position, and highlight your relevant qualifications.')+'</p><p>'+escape((d.closing||'Sincerely,')+'\n'+(d.name||'Your name'))+'</p>';
 }else content+='<div class="cover-line"></div><p>'+escape(d.subtitle||'Portfolio · Professional profile')+'</p><p>'+escape(d.summary||'')+'</p>';
 const font=['Arial','Georgia','Calibri'].includes(d.font)?d.font:'Arial';
 const tone=/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:'#1e4075';
 el.innerHTML='<article class="paper '+escape(d.template)+' '+(k==='cover'?'cover':'')+'" style="--accent:'+tone+';--body-size:'+Number(d.size||11)+'px;--leading:'+({compact:1.23,normal:1.45,relaxed:1.7}[d.spacing]||1.45)+';font-family:'+font+',sans-serif">'+content+'</article>';
 const keys=k==='resume'?['name','role','email','phone','summary','experience','education','skills']:k==='letter'?['name','email','company','job','body']:['name','role','subtitle','email'];
 const n=Math.round(100*keys.filter(key=>String(d[key]||'').trim()).length/keys.length);
 $('#score').innerHTML='<strong>Document completeness · '+n+'%</strong><div class="progress"><i style="width:'+n+'%"></i></div>Fill the key sections for a more complete document. This is not an ATS score.';
}
async function save(silent=false){
 if(!state.session.user){if(!silent)showDialog('Sign in to save','Create your account by signing in. Your document can then be saved and opened across devices.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'Sign in',action:signIn}]);return false}
 if(!state.draft.name.trim()){toast('Enter your full name before saving.');return false}
 try{
  const data=await api('documents',{method:'POST',body:JSON.stringify({id:state.id,kind:state.kind,title:state.title,payload:state.draft})});state.id=data.id;state.title=data.title;
  if($('#save-state'))$('#save-state').textContent='Saved to your account';if(!silent)toast('Document saved successfully.');return true;
 }catch(e){toast(e.message);return false}
}
async function download(format){
 if(!state.session.user){showDialog('Sign in to download','Sign in to save your document and link your one-time upgrade to your account.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'Sign in',action:signIn}]);return}
 if(!await save(true))return;
 if(!state.session.unlocked){showDialog('Unlock your downloads','A one-time ₹19 payment unlocks all resume, cover letter and cover page exports after verification.',[{label:'Keep editing',class:'ghost',action:closeDialog},{label:'View payment options',action:()=>{closeDialog();go('checkout')}}]);return}
 try{
  const response=await api('download',{method:'POST',body:JSON.stringify({id:state.id,format}),raw:true});
  const blob=await response.blob(),object=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=object;a.download=(state.draft.name||state.title).replace(/[^a-z0-9 _-]/gi,'').trim().replace(/\s+/g,'-')+'.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(object),2000);toast('Download ready.');
 }catch(e){toast(e.message)}
}
async function documents(){
 main.innerHTML=heading('My documents','Manage, edit and export your saved career documents.','<button class="button" data-kind="resume">New document</button>')+'<div class="panel empty-state">Loading documents…</div>';
 if(!state.session.user){main.innerHTML=heading('My documents','Manage, edit and export your saved career documents.')+'<div class="panel empty-state"><div class="empty-icon">▱</div><h2>Sign in to access your documents</h2><p>Your saved resumes and cover letters will appear here.</p>'+signinButton()+'</div>';return}
 await loadDocuments();if(state.view!=='documents')return;
 const list=state.documents;
 main.innerHTML=heading('My documents','Manage, edit and export your saved career documents.','<button class="button" data-kind="resume">New document</button>')+(list.length?'<div class="document-list">'+list.map(d=>'<div class="panel document-card"><div class="mini-icon">'+(d.kind==='resume'?'▤':d.kind==='letter'?'✉':'▣')+'</div><h3>'+escape(d.title)+'</h3><div class="doc-meta">'+escape(kindNames[d.kind])+' · Updated '+fmtDate(d.updated_at)+'</div><div class="doc-actions"><button class="button small" data-open="'+escape(d.id)+'">Edit</button><button class="button danger small" data-delete="'+escape(d.id)+'">Delete</button></div></div>').join('')+'</div>':'<div class="panel empty-state"><div class="empty-icon">▤</div><h2>No documents yet</h2><p>Create your first resume, then save it to your account.</p><button class="button" data-kind="resume">Create a resume</button></div>');
}
function paymentTable(list){return list.length?'<div class="table-wrap"><table class="payments-table"><thead><tr><th>Reference</th><th>Amount</th><th>Method</th><th>Status</th><th>Submitted</th></tr></thead><tbody>'+list.map(p=>'<tr><td>'+escape(p.reference)+'</td><td>₹'+p.amount+'</td><td>'+escape(p.method)+'</td><td><span class="tag '+({approved:'green',pending:'amber',rejected:'red'}[p.status]||'')+'">'+escape(p.status)+'</span></td><td>'+fmtDate(p.created_at)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No payment references submitted yet.</p>'}
const attemptMessages={prepared:'Ready to open your UPI app.',intent_requested:'UPI app handoff requested. Payment is not confirmed; check your app before paying again.',returned_unknown:'You returned to GSK. Your bank payment status is unknown. If you paid, submit the transaction reference below; do not pay twice.',app_success_unverified:'Google Pay reported success. Your bank credit still needs verification. Submit the reference below.',app_failed_unverified:'Google Pay reported failure. Check that no amount was debited before trying again.',app_pending_unverified:'Google Pay reported a pending payment. Wait for your bank to settle it; do not pay again.',app_cancelled:'The checkout was dismissed. Check your bank app before starting another payment.',app_unavailable:'The Google Pay checkout could not be opened here. Check your bank app, then use QR or direct UPI.'};
let currentAttempt=null, merchantConfig=null, handoffAttempt=null, handoffHidden=false, pendingReview=false, paymentPolling=false;
function attemptPanel(){
 const box=$('#attempt-panel');if(!box)return;
 if(!currentAttempt){box.innerHTML='<button class="button full" data-action="prepare-upi">Prepare UPI payment · ₹19</button>';return}
 const attempt=currentAttempt,prepared=attempt.status==='prepared';
 box.innerHTML='<div class="notice" role="status"><strong>Order '+escape(attempt.order_ref)+'</strong><br>'+escape(attemptMessages[attempt.status]||'Status unknown. Check your payment app.')+'</div>'+(prepared?'<a class="button full" data-upi-intent href="'+escape(UPI_INTENT+'&tr='+encodeURIComponent(attempt.order_ref))+'">Open UPI payment app · ₹19</a>'+(merchantConfig&&window.PaymentRequest?'<button class="button outline full" data-action="merchant-upi">Pay with Google Pay checkout</button>':''):'<button class="button outline full" data-action="new-upi">Start another attempt only if not debited</button>');
 const input=$('#payment-reference');
 if(input&&!input.value&&attempt.app_reference)input.value=attempt.app_reference;
}
async function prepareAttempt(confirmedNotDebited=false){
 try{const data=await api('payment-attempts',{method:'POST',body:JSON.stringify({confirmedNotDebited})});currentAttempt=data.attempt;attemptPanel()}catch(e){toast(e.message)}
}
async function reportAttempt(attempt,status,reference=''){
 if(!attempt)return;
 if(currentAttempt?.id===attempt.id){currentAttempt={...attempt,status,app_reference:reference||attempt.app_reference};attemptPanel()}
 try{
  const data=await api('payment-attempts/report',{method:'POST',body:JSON.stringify({id:attempt.id,status,reference}),keepalive:true});
  if(currentAttempt?.id===attempt.id&&currentAttempt.status===status){currentAttempt=data.attempt;attemptPanel()}
 }catch(e){toast('Status could not be saved. Check your UPI app and submit the reference.')}
}
async function merchantPay(){
 const attempt=currentAttempt;if(!attempt||attempt.status!=='prepared'||!merchantConfig||!window.PaymentRequest)return;
 let response;
 try{
  const request=new PaymentRequest([{supportedMethods:'https://tez.google.com/pay',data:{pa:merchantConfig.vpa,pn:'Gaurav Somdatta Kulkarni',mc:merchantConfig.mcc,tr:attempt.order_ref,url:location.origin+'/',tn:'GSK Resume Builder'}}],{total:{label:'GSK Resume Builder',amount:{currency:'INR',value:'19.00'}}});
  response=await request.show();
  let details=response.details||{};
  if(typeof details.tezResponse==='string'){try{details={...details,...JSON.parse(details.tezResponse)}}catch{}}
  const raw=String(details.Status||details.status||'').toUpperCase();
  const matches=details.txnRef===attempt.order_ref&&String(details.toVpa||'').toLowerCase()===merchantConfig.vpa.toLowerCase()&&Number(details.amount)===attempt.amount;
  let status=raw==='SUCCESS'&&matches?'app_success_unverified':['FAILURE','FAILED'].includes(raw)?'app_failed_unverified':['SUBMITTED','PENDING','IN_PROGRESS'].includes(raw)?'app_pending_unverified':'returned_unknown';
  let reference=status==='app_success_unverified'?String(details.ApprovalRefNo||details.approvalRefNo||details.txnId||details.txnid||''):'';
  reference=reference.replace(/[\s-]/g,'').toUpperCase();
  if(!/^[A-Z0-9]{8,40}$/.test(reference))reference='';
  await response.complete(status==='app_failed_unverified'?'fail':'unknown').catch(()=>{});
  await reportAttempt(attempt,status,reference);
 }catch(e){if(response)await response.complete('unknown').catch(()=>{});await reportAttempt(attempt,e.name==='AbortError'?'app_cancelled':'app_unavailable')}
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-upi-intent]');
 if(!link||!currentAttempt||currentAttempt.status!=='prepared')return;
 handoffAttempt=currentAttempt;handoffHidden=false;
 const attempt=handoffAttempt;
 setTimeout(()=>{if(handoffAttempt?.id===attempt.id)reportAttempt(attempt,'intent_requested')},0);
});
document.addEventListener('visibilitychange',()=>{
 if(!handoffAttempt)return;
 if(document.hidden){handoffHidden=true;return}
 if(handoffHidden){const attempt=handoffAttempt;handoffAttempt=null;handoffHidden=false;reportAttempt(attempt,'returned_unknown')}
});
setInterval(async()=>{
 if(state.view!=='checkout'||!state.session.user||document.hidden||paymentPolling)return;
 paymentPolling=true;
 try{
  const data=await api('payments');
  const pending=data.payments.some(p=>p.status==='pending');
  if(data.unlocked!==state.session.unlocked||pending!==pendingReview)await checkout();
 }catch{}finally{paymentPolling=false}
},15000);
async function checkout(){
 main.innerHTML=heading('Payments & access','One affordable upgrade. Create and edit for free, export after verification.','<button class="button outline" data-action="refresh-payments">Refresh status</button>')+'<div class="payment-grid"><section class="panel plan-card"><div class="eyebrow">GSK CAREER STUDIO</div><h2>Lifetime export access</h2><div class="price">₹19 <small>one time</small></div><p>Unlock your account once. Create as many tailored career documents as you need.</p><ul><li>8 professional layouts</li><li>Resume, cover letter and cover page</li><li>PDF and editable Word exports</li><li>Unlimited document edits</li><li>No monthly subscription</li></ul><p>Manual UPI verification protects your account from fraudulent transaction references.</p></section><section class="panel payment-card" id="pay-panel"><h2>Pay securely using UPI</h2><p class="muted">Loading account status…</p></section></div><section class="panel" style="margin-top:20px"><h2>Payment history</h2><div id="payment-history" class="muted">Loading…</div></section>';
 let payments=[],unlocked=state.session.unlocked;currentAttempt=null;merchantConfig=null;
 if(state.session.user){try{const data=await api('payments');payments=data.payments;currentAttempt=data.attempts?.[0]||null;merchantConfig=data.merchantConfig;unlocked=data.unlocked;state.session.unlocked=unlocked;renderAccount()}catch(e){toast(e.message)}}
 if(state.view!=='checkout')return;
 const pending=payments.some(p=>p.status==='pending');pendingReview=pending;
 const panel=$('#pay-panel');
 if(unlocked)panel.innerHTML='<h2>Download access active</h2><div class="notice good">Your payment is approved. You can now download all your documents.</div><button class="button full" data-view="editor">Open resume builder</button>';
 else if(!state.session.user)panel.innerHTML='<h2>Sign in before paying</h2><p class="muted">Your verified payment must be linked to your account. Please sign in first.</p>'+signinButton();
 else if(pending)panel.innerHTML='<h2>Payment under review</h2><div class="notice">Your transaction reference has been submitted. Do not pay again. Once the owner confirms receipt, download access will be activated.</div><button class="button outline full" data-action="refresh-payments">Check payment status</button>';
 else panel.innerHTML='<h2>Pay ₹19 with Google Pay / PhonePe</h2><p class="muted">Scan the QR or open your installed UPI app. Confirm the payee and amount before sending.</p><div class="policy-links">Please review the <a href="/terms-and-conditions" target="_blank">Terms &amp; Conditions</a>, <a href="/privacy-policy" target="_blank">Privacy Policy</a>, <a href="/refund-policy" target="_blank">Refund Policy</a> and <a href="/shipping-and-delivery" target="_blank">Digital Delivery Policy</a> before paying.</div><div class="qr-section"><img src="'+QR+'" alt="UPI QR code for ₹19 GSK Resume Builder payment"><div class="qr-text"><b>Gaurav Somdatta Kulkarni</b><span>'+UPI+'</span><br><span>UPI mobile: 9763237830</span><br><button class="link-button" data-action="copy-upi">Copy UPI ID</button></div></div><div id="attempt-panel"></div><div class="notice">UPI intent cannot confirm your bank payment. After you pay, enter the reference below. Download access is activated only after the actual receipt is verified. Payment status refreshes automatically every 15 seconds.</div><form id="payment-form"><div class="field"><label for="payment-method">Payment app</label><select id="payment-method" name="method" required><option>Google Pay</option><option>PhonePe</option><option>Other UPI</option></select></div><div class="field"><label for="payment-reference">UTR / transaction reference</label><input id="payment-reference" name="reference" maxlength="40" minlength="8" placeholder="Enter the UPI reference" required autocomplete="off"></div><div class="field"><label for="amount">Amount paid (INR)</label><input id="amount" name="amount" type="number" value="19" min="19" max="19" step="1" required></div><label class="consent"><input type="checkbox" name="acceptedTerms" required><span>I have read and agree to the Terms &amp; Conditions and Cancellation &amp; Refund Policy.</span></label><button class="button full" type="submit">Submit for verification</button></form>';
 $('#payment-history').innerHTML=paymentTable(payments);
 if($('#attempt-panel')){attemptPanel();if(!currentAttempt)await prepareAttempt()}
}
async function admin(){
 if(!state.session.user?.admin){go('home');return}
 main.innerHTML=heading('Admin dashboard','Review transactions, track customer activity and manage Sheet integration.','<button class="button outline" data-view="admin">Refresh</button>')+'<div class="panel">Loading administrative records…</div>';
 try{
  const data=await api('admin/overview');if(state.view!=='admin')return;
  const {counts,payments,attempts,sheet}=data;
  main.innerHTML=heading('Admin dashboard','Confirm UPI receipts before approving customer access.','<button class="button outline" data-view="admin">Refresh</button>')+'<div class="stat-grid">'+[['Registered users',counts.users],['Documents',counts.documents],['Downloads',counts.downloads],['Verified revenue','₹'+counts.revenue]].map(([a,b])=>'<div class="stat"><span>'+a+'</span><strong>'+b+'</strong></div>').join('')+'</div><section class="panel"><h2>Payment review</h2><div class="notice">Approve only after checking the transaction reference and ₹19 credit in your own bank or UPI app. A submitted UTR is not proof of payment.</div>'+(payments.length?'<div class="table-wrap"><table class="payments-table"><thead><tr><th>Customer</th><th>Reference</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>'+payments.map(p=>'<tr><td>'+escape(p.name)+'<br><small>'+escape(p.email)+'</small></td><td>'+escape(p.reference)+'<br><small>'+escape(p.method)+'</small></td><td>₹'+p.amount+'</td><td><span class="tag '+({approved:'green',pending:'amber',rejected:'red'}[p.status]||'')+'">'+escape(p.status)+'</span></td><td>'+(p.status==='pending'?'<button class="button small" data-review="'+p.id+'" data-decision="approved">Approve</button> <button class="button danger small" data-review="'+p.id+'" data-decision="rejected">Reject</button>':'Reviewed')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No payment submissions yet.</p>')+'</section><section class="panel" style="margin-top:18px"><h2>Google Sheet & payment gateway</h2><div class="notice '+(sheet.configured?'good':'info')+'">'+(sheet.configured?'Sheet connection configured. Last successful sync: '+escape(sheet.lastSync||'Not synced yet'):'Google Sheet synchronization is disabled because the supplied Sheet is public. Customer records are stored securely in the site database.')+'</div><p class="muted">A private Sheet is required before synchronizing customer records. The configuration tab may contain provider names and status, but never API keys, merchant secrets or passwords.</p><div class="toolbar"><a class="button outline small" target="_blank" rel="noopener" href="https://docs.google.com/spreadsheets/d/1cKOTP9z7UWB1D7FW5K9wAOKxWzyJfeG7jSB5o0l8pfY/edit">Open Google Sheet</a><a class="button ghost small" href="/api/admin/script">Download Apps Script</a><button class="button small" data-action="sync" '+(!sheet.configured?'disabled':'')+'>Sync database</button></div><p class="muted">Payment mode: Tracked UPI intent and QR with manual bank verification. An automatic checkout requires a merchant gateway configured with server-side credentials and verified callbacks.</p></section><section class="panel" style="margin-top:18px"><h2>Recent UPI attempts (not bank-confirmed)</h2>'+((attempts||[]).length?'<div class="table-wrap"><table class="payments-table"><thead><tr><th>Customer</th><th>Order</th><th>Reported status</th><th>App reference</th><th>Updated</th></tr></thead><tbody>'+(attempts||[]).map(a=>'<tr><td>'+escape(a.name)+'<br><small>'+escape(a.email)+'</small></td><td>'+escape(a.order_ref)+'</td><td>'+escape(attemptMessages[a.status]||a.status)+'</td><td>'+escape(a.app_reference||'—')+'</td><td>'+fmtDate(a.updated_at)+'</td></tr>').join('')+'</tbody></table></div>':'<p class="muted">No tracked attempts.</p>')+'</section>';
 }catch(e){main.innerHTML=heading('Admin dashboard','Administrative records are temporarily unavailable.')+'<div class="notice">'+escape(e.message)+'</div>'}
}
let dialogActions=[];
function showDialog(title,message,actions){
 const el=$('#dialog');dialogActions=actions;$('#dialog-content').innerHTML='<h2>'+escape(title)+'</h2><p>'+escape(message)+'</p><div class="dialog-actions">'+actions.map((a,i)=>'<button class="button '+(a.class||'')+'" data-dialog="'+i+'">'+escape(a.label)+'</button>').join('')+'</div>';el.showModal();
}
function closeDialog(){$('#dialog').close()}
function go(view){
 if(view==='editor'&&!Object.keys(state.draft).length){state.draft=defaultDraft();state.title='My resume'}
 state.view=view;document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));document.querySelectorAll('.side-link[data-kind]').forEach(x=>x.classList.toggle('active',view==='editor'&&x.dataset.kind===state.kind));
 ({home,gallery,editor,documents,checkout,admin}[view==='templates'?'gallery':view]||home)();window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('input',e=>{
 if(e.target.matches('[data-field]')){state.draft[e.target.dataset.field]=e.target.value;preview();if($('#save-state'))$('#save-state').textContent='Unsaved changes'}
 if(e.target.id==='document-title')state.title=e.target.value;
});
document.addEventListener('change',e=>{
 if(e.target.dataset.field==='template'){const t=templates.find(t=>t.id===e.target.value);if(t){state.draft.accent=t.color;editor()}}
});
document.addEventListener('submit',async e=>{
 if(e.target.id!=='payment-form')return;
 e.preventDefault();const form=new FormData(e.target),button=e.target.querySelector('button[type=submit]');button.disabled=true;
 try{await api('payments',{method:'POST',body:JSON.stringify({...Object.fromEntries(form),acceptedTerms:form.get("acceptedTerms")==="on"})});toast('Reference submitted. Awaiting verification.');checkout()}catch(err){toast(err.message);button.disabled=false}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a[data-view]');if(!b)return;
 if(b.dataset.dialog!==undefined){dialogActions[Number(b.dataset.dialog)]?.action();return}
 if(b.dataset.view){e.preventDefault();go(b.dataset.view);return}
 if(b.dataset.kind){
  if(state.view==='editor'&&state.kind===b.dataset.kind)return;
  if(state.view==='editor'&&Object.values(state.draft).some(v=>v&&v===state.draft.name)&&state.draft.name){showDialog('Start another document?','Save your current document first if you want to keep these changes.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'Start new',action:()=>{closeDialog();initDoc(b.dataset.kind)}}]);return}
  initDoc(b.dataset.kind);return
 }
 if(b.dataset.template){initDoc('resume',b.dataset.template);return}
 if(b.dataset.filter){state.filter=b.dataset.filter;gallery();return}
 if(b.dataset.tab){state.tab=b.dataset.tab;editor();return}
 if(b.dataset.open){const d=state.documents.find(x=>x.id===b.dataset.open);if(d){state.kind=d.kind;state.id=d.id;state.title=d.title;state.draft={...defaultDraft(d.kind),...JSON.parse(d.payload)};state.tab='details';go('editor')}return}
 if(b.dataset.delete){showDialog('Delete this document?','This permanently removes the saved document from your account.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'Delete',class:'danger',action:async()=>{closeDialog();try{await api('documents',{method:'DELETE',body:JSON.stringify({id:b.dataset.delete})});toast('Document deleted.');documents()}catch(err){toast(err.message)}}}]);return}
 if(b.dataset.review){const decision=b.dataset.decision;showDialog((decision==='approved'?'Approve':'Reject')+' payment?',decision==='approved'?'Confirm the exact UTR and ₹19 credit in your bank or UPI app. Approval grants lifetime export access.':'Confirm that this payment reference is invalid or cannot be verified.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'Confirm '+decision,action:async()=>{closeDialog();try{await api('admin/review',{method:'POST',body:JSON.stringify({id:b.dataset.review,decision,confirmed:true})});toast('Payment '+decision+'.');admin()}catch(err){toast(err.message)}}}]);return}
 switch(b.dataset.action){
  case 'save':await save();break;
  case 'download':await download(b.dataset.format);break;
  case 'sample':state.draft={...state.draft,...sample};if(state.kind==='letter')Object.assign(state.draft,{recipient:'Hiring Manager',company:'Example Company',job:'Software Developer',subject:'Application for Software Developer',body:'Dear Hiring Manager,\n\nI am excited to apply for the Software Developer position. My experience building responsive applications and REST APIs has prepared me to deliver reliable solutions.\n\nI would welcome the opportunity to discuss how I can contribute to your team.\n\nThank you for your consideration.'});if(state.kind==='cover')state.draft.subtitle='Professional Portfolio · 2026';editor();break;
  case 'letter-example':state.draft.body='Dear Hiring Manager,\n\nI am writing to express my interest in '+(state.draft.job||'the position')+'. My experience and skills align with the responsibilities outlined in the job description.\n\nI would welcome the opportunity to discuss my qualifications further. Thank you for your time and consideration.';editor();break;
  case 'resume-example':for(const k of ['summary','experience','education','skills','projects','certificates'])if(!state.draft[k])state.draft[k]=sample[k];editor();break;
  case 'refresh-payments':await checkout();break;
  case 'prepare-upi':await prepareAttempt();break;
  case 'new-upi':showDialog('Start another payment?','Check your bank or UPI app first. Continue only if no payment was debited.',[{label:'Cancel',class:'ghost',action:closeDialog},{label:'No debit, continue',action:()=>{closeDialog();prepareAttempt(true)}}]);break;
  case 'merchant-upi':await merchantPay();break;
  case 'copy-upi':try{await navigator.clipboard.writeText(UPI);toast('UPI ID copied.')}catch{toast('Copy the UPI ID displayed next to the QR.')}break;
  case 'sync':try{await api('admin/sync',{method:'POST',body:'{}'});toast('Google Sheet synchronized.');admin()}catch(err){toast(err.message)}break;
 }
});
go('home');refreshSession().then(()=>{if(state.view==='home')home();if(state.view==='checkout')checkout();});
