const PRICE=19;
const PAYMENT_PHONE='9763237830';
const UPI='gaurav.somdatta.kulkarni-2@okaxis';
const POLICY_VERSION='2026-12-31';
const encoder=new TextEncoder();
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(message,status=400)=>json({error:message},status);
const now=()=>new Date().toISOString();
const uuid=()=>crypto.randomUUID();
const rows=async(db,sql,...params)=>(await db.prepare(sql).bind(...params).all()).results||[];
const one=async(db,sql,...params)=>await db.prepare(sql).bind(...params).first();
const run=async(db,sql,...params)=>await db.prepare(sql).bind(...params).run();
const textVal=(v,max=500)=>String(v??'').trim().slice(0,max);
const allowedTemplates=['classic','modern','executive','minimal','creative','sidebar','technical','elegant'];
const allowedKinds=['resume','letter','cover'];
function identity(req,env){
  const id=req.headers.get('oai-authenticated-user-id');
  if(!id)return null;
  const email=req.headers.get('oai-authenticated-user-email')||'';
  let name=req.headers.get('oai-authenticated-user-full-name')||email.split('@')[0]||'Member';
  if(req.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'){try{name=decodeURIComponent(name)}catch{}}
  return {id,email,name,admin:email.toLowerCase()===String(env.ADMIN_EMAIL||'').toLowerCase()&&!!env.ADMIN_EMAIL};
}
async function account(env,user){
  await run(env.DB,'INSERT INTO accounts(id,email,name,created_at,last_seen) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,last_seen=excluded.last_seen',user.id,user.email,user.name,now(),now());
}
async function paid(env,id){return !!await one(env.DB,"SELECT id FROM payments WHERE user_id=? AND status='approved' LIMIT 1",id)}
async function syncSheet(env){
  if(!env.SHEET_WEB_APP_URL||!env.SHEET_SYNC_SECRET)return {connected:false};
  const target=new URL(env.SHEET_WEB_APP_URL);
  if(target.protocol!=='https:'||target.hostname!=='script.google.com'||!target.pathname.endsWith('/exec'))throw new Error('Invalid Apps Script web app URL');
  const tables={GSK_Users:await rows(env.DB,'SELECT * FROM accounts'),GSK_Documents:await rows(env.DB,'SELECT * FROM documents'),GSK_Payments:await rows(env.DB,'SELECT * FROM payments'),GSK_Downloads:await rows(env.DB,'SELECT * FROM downloads')};
  const response=await fetch(target,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.SHEET_SYNC_SECRET,action:'sync',tables}),redirect:'follow'});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new Error('Google Sheet sync rejected: '+String(result.error||response.status));
  await run(env.DB,'INSERT INTO sync_state(id,updated_at) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at',now());
  return {connected:true};
}
function queueSync(env,ctx){if(env.SHEET_WEB_APP_URL&&env.SHEET_SYNC_SECRET)ctx.waitUntil(syncSheet(env).catch(e=>console.error('Sheet sync:',e.message)))}
function normalizeDoc(raw){
  const input=raw&&typeof raw==='object'?raw:{};
  const result={template:allowedTemplates.includes(input.template)?input.template:'classic',accent:/^#[0-9a-fA-F]{6}$/.test(input.accent)?input.accent:'#1e4075',font:['Arial','Georgia','Calibri'].includes(input.font)?input.font:'Arial',size:Math.min(13,Math.max(9,Number(input.size)||11)),spacing:['compact','normal','relaxed'].includes(input.spacing)?input.spacing:'normal'};
  for(const k of ['name','role','email','phone','location','website','summary','skills','experience','education','projects','certificates','recipient','company','job','date','subject','body','closing','subtitle'])result[k]=textVal(input[k],['experience','education','projects','body','summary'].includes(k)?7000:1200);
  return result;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const clean=s=>String(s??'').replace(/[^\x20-\x7E\n]/g,'?');
function sections(d){
  return [['Professional summary',d.summary],['Experience',d.experience],['Education',d.education],['Skills',d.skills],['Projects',d.projects],['Certifications',d.certificates]].filter(x=>x[1]);
}
function docLines(d,kind){
  if(kind==='letter')return [{type:'title',text:d.name||'Your name'},{type:'small',text:[d.email,d.phone,d.location].filter(Boolean).join('  |  ')},{type:'space',text:''},{type:'body',text:d.date},{type:'body',text:[d.recipient,d.company].filter(Boolean).join('\n')},{type:'heading',text:d.subject||'Application for '+(d.job||'the position')},{type:'body',text:d.body},{type:'space',text:''},{type:'body',text:(d.closing||'Sincerely,')+'\n'+d.name}];
  if(kind==='cover')return [{type:'space',text:''},{type:'title',text:d.name||'Your name'},{type:'heading',text:d.role||'Professional Portfolio'},{type:'space',text:''},{type:'body',text:d.subtitle||d.summary},{type:'small',text:[d.email,d.phone,d.location,d.website].filter(Boolean).join('  |  ')}];
  return [{type:'title',text:d.name||'Your name'},{type:'role',text:d.role},{type:'small',text:[d.email,d.phone,d.location,d.website].filter(Boolean).join('  |  ')},...sections(d).flatMap(([heading,body])=>[{type:'heading',text:heading},{type:'body',text:body}])];
}
function pdf(d,kind){
  const hex=d.accent.slice(1),rgb=[0,2,4].map(i=>(parseInt(hex.slice(i,i+2),16)/255).toFixed(3)).join(' ');
  const serif=d.font==='Georgia', regular=serif?'Times-Roman':'Helvetica',bold=serif?'Times-Bold':'Helvetica-Bold';
  const compact=d.spacing==='compact',relaxed=d.spacing==='relaxed',base=d.size,margin=48, width=499;
  const pages=[];let commands=[],y=790;
  function begin(){commands=[];y=790;if(['modern','creative','sidebar','executive'].includes(d.template))commands.push(rgb+' rg 0 824 595 18 re f')}
  function finish(){pages.push(commands.join('\n'))}
  function addLine(line,size,bolded,color,x=margin){
    if(y<55){finish();begin()}
    const str=clean(line).replace(/[\\()]/g,m=>'\\'+m);
    commands.push('BT /'+(bolded?'F2':'F1')+' '+size+' Tf '+color+' rg 1 0 0 1 '+x+' '+y.toFixed(1)+' Tm ('+str+') Tj ET');
    y-=size*(compact?1.19:relaxed?1.55:1.38);
  }
  begin();
  for(const item of docLines(d,kind)){
    if(item.type==='space'){y-=20;continue}
    if(!item.text)continue;
    const size=item.type==='title'?25:item.type==='heading'?base+1:item.type==='role'?base+2:item.type==='small'?9:base;
    const isBold=['title','heading','role'].includes(item.type);
    if(item.type==='heading'){if(y<95){finish();begin()}y-=10}
    const color=['title','heading'].includes(item.type)?rgb:'0.12 0.16 0.22';
    const limit=Math.floor(width/(size*0.52));
    for(const paragraph of clean(item.text).split('\n')){
      if(!paragraph){y-=size*.6;continue}
      let line='';
      for(const word of paragraph.split(/\s+/)){
        if(line&&(line+' '+word).length>limit){addLine(line,size,isBold,color);line=''}
        if(word.length>limit){for(let j=0;j<word.length;j+=limit){if(j+limit<word.length)addLine(word.slice(j,j+limit),size,isBold,color);else line=word.slice(j)}}else line+=(line?' ':'')+word;
      }
      if(line)addLine(line,size,isBold,color);
    }
    if(item.type==='heading'&&d.template!=='minimal'){commands.push(rgb+' RG 0.6 w '+margin+' '+(y+3).toFixed(1)+' m 547 '+(y+3).toFixed(1)+' l S');y-=6}
    if(item.type==='small')y-=8;
  }
  finish();
  const objects=[null,'<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /'+regular+' >>','<< /Type /Font /Subtype /Type1 /BaseFont /'+bold+' >>'];
  const kids=[];
  for(const stream of pages){
    const page=objects.length,content=page+1;kids.push(page+' 0 R');
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+content+' 0 R >>','<< /Length '+encoder.encode(stream).length+' >>\nstream\n'+stream+'\nendstream');
  }
  objects[2]='<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+pages.length+' >>';
  let out='%PDF-1.4\n',offsets=[0];
  for(let i=1;i<objects.length;i++){offsets[i]=encoder.encode(out).length;out+=i+' 0 obj\n'+objects[i]+'\nendobj\n'}
  const xref=encoder.encode(out).length;out+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return encoder.encode(out);
}
const table=Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);return c>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zip(files){
  const chunks=[],central=[];let offset=0,totalCentral=0;
  function header(size){const b=new Uint8Array(size);return [b,new DataView(b.buffer)]}
  for(const [name,body] of Object.entries(files)){
    const n=encoder.encode(name),data=encoder.encode(body),crc=crc32(data);
    const [h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);chunks.push(h,n,data);
    const [c,w]=header(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint32(16,crc,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);central.push(c,n);totalCentral+=c.length+n.length;offset+=h.length+n.length+data.length;
  }
  const [end,e]=header(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,Object.keys(files).length,true);e.setUint16(10,Object.keys(files).length,true);e.setUint32(12,totalCentral,true);e.setUint32(16,offset,true);
  return new Blob([...chunks,...central,end]);
}
function docx(d,kind){
  const paras=docLines(d,kind).flatMap(item=>String(item.text||'').split('\n').map(line=>{
    const heading=['title','heading','role'].includes(item.type),size=item.type==='title'?50:item.type==='heading'?26:item.type==='small'?19:d.size*2,color=heading?d.accent.slice(1).toUpperCase():'243244';
    return '<w:p><w:pPr><w:spacing w:after="'+(item.type==='heading'?100:65)+'"/>'+(item.type==='heading'?'<w:keepNext/>':'')+'</w:pPr><w:r><w:rPr><w:rFonts w:ascii="'+esc(d.font)+'" w:hAnsi="'+esc(d.font)+'"/><w:color w:val="'+color+'"/><w:sz w:val="'+Math.round(size)+'"/>'+(heading?'<w:b/>':'')+'</w:rPr><w:t xml:space="preserve">'+esc(line)+'</w:t></w:r></w:p>';
  })).join('');
  return zip({'[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paras+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>'});
}
export default {async fetch(req,env,ctx){
  try{
    const url=new URL(req.url),p=url.pathname;
    if(req.method==='GET'&&['/gsk/admin','/gsk/admin/','/gsk/admin/login','/gsk/admin/login/','/gsk/admin/dashboard','/gsk/admin/dashboard/'].includes(p)){
      const visitor=identity(req,env),dashboard=p.includes('/dashboard');
      const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'};
      const redirect=path=>new Response(null,{status:302,headers:{...headers,Location:path}});
      if(!visitor)return dashboard?redirect('/gsk/admin/login/'):new Response(ASSETS.__admin_login,{headers});
      if(!visitor.admin)return new Response(ASSETS.__admin_denied,{status:403,headers});
      if(!dashboard)return redirect('/gsk/admin/dashboard/');
      return new Response(ASSETS.__admin_dashboard,{headers});
    }
    if(p in ASSETS&&req.method==='GET')return new Response(ASSETS[p],{headers:{'Content-Type':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.css')?'text/css; charset=utf-8':p.endsWith('.txt')?'text/plain; charset=utf-8':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}});
    if(!p.startsWith('/api/'))return new Response('Not found',{status:404});
    const user=identity(req,env);
    if(p==='/api/session'&&req.method==='GET'){
      if(!user)return json({user:null,unlocked:false,price:PRICE});
      await account(env,user);queueSync(env,ctx);
      return json({user,unlocked:await paid(env,user.id),price:PRICE});
    }
    if(!user)return fail('Sign in to continue.',401);
    if(req.method!=='GET'){
      if(req.headers.get('Origin')&&req.headers.get('Origin')!==url.origin)return fail('Invalid request origin.',403);
      if(!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('JSON request required.',415);
    }
    if(p.startsWith('/api/admin/')&&!user.admin)return fail('Administrator access required.',403);
    await account(env,user);
    const body=req.method==='POST'||req.method==='DELETE'?await req.json():{};
    if(p==='/api/documents'&&req.method==='GET')return json({documents:await rows(env.DB,'SELECT id,kind,title,payload,updated_at FROM documents WHERE user_id=? ORDER BY updated_at DESC',user.id)});
    if(p==='/api/documents'&&req.method==='POST'){
      const kind=allowedKinds.includes(body.kind)?body.kind:'resume',d=normalizeDoc(body.payload),title=textVal(body.title,90)||d.name||'Untitled document';
      const id=textVal(body.id,64)||uuid();
      if(!/^[a-zA-Z0-9-]{8,64}$/.test(id))return fail('Invalid document ID.');
      const existing=await one(env.DB,'SELECT user_id FROM documents WHERE id=?',id);
      if(existing&&existing.user_id!==user.id)return fail('Document not found.',404);
      await run(env.DB,'INSERT INTO documents(id,user_id,kind,title,payload,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,title=excluded.title,payload=excluded.payload,updated_at=excluded.updated_at WHERE documents.user_id=excluded.user_id',id,user.id,kind,title,JSON.stringify(d),now());
      queueSync(env,ctx);return json({id,title});
    }
    if(p==='/api/documents'&&req.method==='DELETE'){await run(env.DB,'DELETE FROM documents WHERE id=? AND user_id=?',textVal(body.id,64),user.id);queueSync(env,ctx);return json({ok:true})}
    if(p==='/api/payments'&&req.method==='GET'){
      const attempts=await rows(env.DB,'SELECT id,order_ref,amount,status,app_reference,created_at,updated_at FROM payment_attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 20',user.id);
      const mcc=String(env.UPI_MERCHANT_CATEGORY_CODE||'');
      const merchant=String(env.UPI_MERCHANT_VPA||'');
      return json({payments:await rows(env.DB,'SELECT id,amount,method,reference,status,created_at,reviewed_at FROM payments WHERE user_id=? ORDER BY created_at DESC',user.id),attempts,unlocked:await paid(env,user.id),merchantConfig:/^\d{4}$/.test(mcc)&&merchant===UPI?{mcc,vpa:merchant}:null});
    }
    if(p==='/api/payment-attempts'&&req.method==='POST'){
      if(await paid(env,user.id))return fail('Your account is already unlocked.',409);
      if(await one(env.DB,"SELECT id FROM payments WHERE user_id=? AND status='pending'",user.id))return fail('Payment review is already pending.',409);
      const recent=await one(env.DB,'SELECT id,order_ref,amount,status,app_reference,created_at,updated_at FROM payment_attempts WHERE user_id=? ORDER BY created_at DESC LIMIT 1',user.id);
      if(recent?.status==='prepared')return json({attempt:recent});
      if(recent&&body.confirmedNotDebited!==true)return fail('Check your bank app before starting another payment.',409);
      const id=uuid(),order_ref='GSK'+uuid().replaceAll('-','').slice(0,24).toUpperCase(),time=now();
      await run(env.DB,'INSERT INTO payment_attempts(id,user_id,order_ref,amount,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?)',id,user.id,order_ref,PRICE,'prepared',time,time);
      return json({attempt:{id,order_ref,amount:PRICE,status:'prepared',app_reference:null,created_at:time,updated_at:time}});
    }
    if(p==='/api/payment-attempts/report'&&req.method==='POST'){
      const id=textVal(body.id,64),status=textVal(body.status,40),reference=textVal(body.reference,40).replace(/[\s-]/g,'').toUpperCase();
      const allowed=['intent_requested','returned_unknown','app_success_unverified','app_failed_unverified','app_pending_unverified','app_cancelled','app_unavailable'];
      if(!allowed.includes(status))return fail('Invalid attempt status.');
      const attempt=await one(env.DB,'SELECT * FROM payment_attempts WHERE id=? AND user_id=?',id,user.id);
      if(!attempt)return fail('Payment attempt not found.',404);
      const previous=['prepared','intent_requested'];
      if(allowed.indexOf(status)>=2&&status!=='returned_unknown')previous.push('returned_unknown');
      if(status==='intent_requested')previous.splice(1);
      if(previous.includes(attempt.status)){
        await run(env.DB,'UPDATE payment_attempts SET status=?,app_reference=?,updated_at=? WHERE id=? AND user_id=? AND status=?',status,/^[A-Z0-9]{8,40}$/.test(reference)?reference:null,now(),id,user.id,attempt.status);
      }
      return json({attempt:await one(env.DB,'SELECT id,order_ref,amount,status,app_reference,created_at,updated_at FROM payment_attempts WHERE id=? AND user_id=?',id,user.id),unlocked:await paid(env,user.id)});
    }
    if(p==='/api/payments'&&req.method==='POST'){
      if(await paid(env,user.id))return fail('Your account is already unlocked.');
      if(body.acceptedTerms!==true)return fail('Accept the Terms & Conditions and Refund Policy before submitting payment.');
      const reference=textVal(body.reference,40).toUpperCase().replace(/[\s-]/g,''),method=textVal(body.method,20);
      if(!['Google Pay','PhonePe','Other UPI'].includes(method)||!/^[A-Z0-9]{8,40}$/.test(reference))return fail('Enter a valid UPI transaction reference (8–40 letters or digits).');
      if(Number(body.amount)!==PRICE)return fail('The payment amount must be ₹'+PRICE+'.');
      if(await one(env.DB,"SELECT id FROM payments WHERE user_id=? AND status='pending'",user.id))return fail('You already have a pending payment. Wait for review.');
      if(await one(env.DB,'SELECT id FROM payments WHERE reference=?',reference))return fail('This transaction reference has already been submitted.');
      await run(env.DB,"INSERT INTO payments(id,user_id,amount,method,reference,status,created_at,terms_accepted_at,policy_version) VALUES(?,?,?,?,?,'pending',?,?,?)",uuid(),user.id,PRICE,method,reference,now(),now(),POLICY_VERSION);
      queueSync(env,ctx);return json({status:'pending'});
    }
    if(p==='/api/download'&&req.method==='POST'){
      if(!await paid(env,user.id))return fail('A verified payment is required to download.',402);
      const doc=await one(env.DB,'SELECT * FROM documents WHERE id=? AND user_id=?',textVal(body.id,64),user.id);
      if(!doc)return fail('Save your document first.',404);
      const d=normalizeDoc(JSON.parse(doc.payload)),format=body.format==='docx'?'docx':'pdf';
      const file=(d.name||doc.title||'GSK-document').replace(/[^a-z0-9 _-]/gi,'').trim().replace(/\s+/g,'-').slice(0,70)||'GSK-document';
      const result=format==='docx'?docx(d,doc.kind):pdf(d,doc.kind);
      await run(env.DB,'INSERT INTO downloads(id,user_id,document_id,format,created_at) VALUES(?,?,?,?,?)',uuid(),user.id,doc.id,format,now());
      queueSync(env,ctx);return new Response(result,{headers:{'Content-Type':format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','Content-Disposition':'attachment; filename="'+file+'.'+format+'"','Cache-Control':'no-store'}});
    }
    if(p==='/api/admin/overview'&&req.method==='GET'){
      const payments=await rows(env.DB,'SELECT p.*,a.email,a.name FROM payments p JOIN accounts a ON p.user_id=a.id ORDER BY p.created_at DESC');
      const todayStart=new Date(Math.floor((Date.now()+19800000)/86400000)*86400000-19800000).toISOString();
      const counts={pending:payments.filter(p=>p.status==='pending').length,todayRevenue:payments.filter(p=>p.status==='approved'&&p.reviewed_at>=todayStart).reduce((a,p)=>a+p.amount,0),users:(await one(env.DB,'SELECT COUNT(*) AS n FROM accounts')).n,documents:(await one(env.DB,'SELECT COUNT(*) AS n FROM documents')).n,downloads:(await one(env.DB,'SELECT COUNT(*) AS n FROM downloads')).n,revenue:payments.filter(p=>p.status==='approved').reduce((a,p)=>a+p.amount,0)};
      const attempts=await rows(env.DB,'SELECT t.id,t.order_ref,t.status,t.app_reference,t.created_at,t.updated_at,a.email,a.name FROM payment_attempts t JOIN accounts a ON t.user_id=a.id ORDER BY t.created_at DESC LIMIT 100');
      return json({payments,attempts,counts,sheet:{configured:!!(env.SHEET_WEB_APP_URL&&env.SHEET_SYNC_SECRET),lastSync:(await one(env.DB,'SELECT updated_at FROM sync_state WHERE id=1'))?.updated_at||null}});
    }
    if(p==='/api/admin/records'&&req.method==='GET'){
      const type=url.searchParams.get('type'),page=Math.max(1,Math.min(1000000,Math.floor(Number(url.searchParams.get('page'))||1))),limit=25,query='%'+textVal(url.searchParams.get('q'),120).toLowerCase()+'%';
      const views={
        users:{select:"SELECT a.name,a.email,a.created_at,a.last_seen,(SELECT COUNT(*) FROM documents d WHERE d.user_id=a.id) AS documents,CASE WHEN EXISTS (SELECT 1 FROM payments p WHERE p.user_id=a.id AND p.status='approved') THEN 'approved' ELSE 'locked' END AS access",from:"FROM accounts a WHERE LOWER(a.name) LIKE ? OR LOWER(a.email) LIKE ?",order:'a.created_at DESC,a.id'},
        documents:{select:'SELECT d.title,d.kind,d.updated_at,a.name,a.email',from:'FROM documents d JOIN accounts a ON a.id=d.user_id WHERE LOWER(a.name) LIKE ? OR LOWER(a.email) LIKE ? OR LOWER(d.title) LIKE ?',order:'d.updated_at DESC,d.id'},
        downloads:{select:"SELECT l.format,l.created_at,a.name,a.email,COALESCE(d.title,'Deleted document') AS title",from:"FROM downloads l JOIN accounts a ON a.id=l.user_id LEFT JOIN documents d ON d.id=l.document_id WHERE LOWER(a.name) LIKE ? OR LOWER(a.email) LIKE ? OR LOWER(COALESCE(d.title,'')) LIKE ?",order:'l.created_at DESC,l.id'},
        attempts:{select:'SELECT t.order_ref,t.amount,t.status,t.app_reference,t.created_at,t.updated_at,a.name,a.email',from:"FROM payment_attempts t JOIN accounts a ON a.id=t.user_id WHERE LOWER(a.name) LIKE ? OR LOWER(a.email) LIKE ? OR LOWER(t.order_ref) LIKE ? OR LOWER(COALESCE(t.app_reference,'')) LIKE ?",order:'t.created_at DESC,t.id'}
      };
      if(!Object.hasOwn(views,type))return fail('Invalid record type.');
      const view=views[type],params=Array(type==='users'?2:type==='attempts'?4:3).fill(query);
      const total=(await one(env.DB,'SELECT COUNT(*) AS n '+view.from,...params)).n;
      return json({records:await rows(env.DB,view.select+' '+view.from+' ORDER BY '+view.order+' LIMIT ? OFFSET ?',...params,limit,(page-1)*limit),page,limit,total});
    }
    if(p==='/api/admin/review'&&req.method==='POST'){
      const decision=body.decision==='approved'?'approved':body.decision==='rejected'?'rejected':null;
      if(!decision||body.confirmed!==true)return fail('Confirm the bank record before reviewing.');
      const result=await run(env.DB,"UPDATE payments SET status=?,reviewed_at=?,reviewed_by=? WHERE id=? AND status='pending'",decision,now(),user.email,textVal(body.id,64));
      if(!result.meta.changes)return fail('Payment not found or already reviewed.',409);
      queueSync(env,ctx);return json({ok:true});
    }
    if(p==='/api/admin/sync'&&req.method==='POST')return json(await syncSheet(env));
    if(p==='/api/admin/script'&&req.method==='GET')return new Response(SHEET_SCRIPT,{headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="Code.gs"','Cache-Control':'no-store'}});
    return fail('Not found.',404);
  }catch(error){console.error(error.message);return fail('Unable to complete the request. Please try again.',500)}
}};
export {pdf,docx,normalizeDoc};
