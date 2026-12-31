'use strict';
const $=selector=>document.querySelector(selector);
const main=$('#admin-main');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const money=amount=>'₹'+Number(amount||0).toLocaleString('en-IN');
const date=value=>value?new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}):'—';
const statuses={prepared:'Prepared',intent_requested:'Handoff requested',returned_unknown:'Returned · unconfirmed',app_success_unverified:'App reported success · unverified',app_failed_unverified:'App reported failure · unverified',app_pending_unverified:'App reported pending · unverified',app_cancelled:'Checkout dismissed',app_unavailable:'App unavailable',approved:'Approved',pending:'Awaiting review',rejected:'Rejected',locked:'Locked'};
let tab='overview',overview=null,search='',filter='pending',page=1,requestId=0,review=null,toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),4200)}
async function api(path,body){
 const response=await fetch('/api/'+path,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 if(response.status===401||response.status===403){location.assign('/gsk/admin/login/');throw new Error('Administrator sign-in required.')}
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||'Request could not be completed.');
 return data;
}
function heading(title,description,action='<button class="button outline" data-action="refresh">Refresh</button>'){return '<div class="heading"><div><h1>'+escape(title)+'</h1><p>'+escape(description)+'</p></div>'+action+'</div>'}
function badge(value){const tone={approved:'green',pending:'amber',rejected:'red',locked:'amber',app_failed_unverified:'red',app_pending_unverified:'amber',app_success_unverified:'amber'}[value]||'';return '<span class="tag '+tone+'">'+escape(statuses[value]||value)+'</span>'}
const customer=row=>'<strong>'+escape(row.name)+'</strong><br><span class="admin-meta">'+escape(row.email)+'</span>';
function table(headers,rows,empty='No records found.'){return rows.length?'<div class="table-wrap"><table class="payments-table"><thead><tr>'+headers.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<p class="muted">'+escape(empty)+'</p>'}
function paymentRows(records){return records.map(p=>[customer(p),escape(p.reference)+'<br><span class="admin-meta">'+escape(p.method)+'</span>',money(p.amount),badge(p.status),date(p.created_at),p.status==='pending'?'<button class="button small" data-review="'+escape(p.id)+'" data-decision="approved">Approve</button><button class="button danger small" data-review="'+escape(p.id)+'" data-decision="rejected">Reject</button>':'<span class="admin-meta">'+date(p.reviewed_at)+'</span>'])}
const paymentHeaders=['Customer','UTR / method','Amount','Status','Submitted','Action / reviewed'];
function renderOverview(){
 const c=overview.counts;const pending=overview.payments.filter(p=>p.status==='pending');
 main.innerHTML=heading('Overview','Monitor your GSK Resume Builder business.')+'<div class="stat-grid">'+[['Verified revenue',money(c.revenue)],['Today’s approved revenue',money(c.todayRevenue)],['Pending payments',c.pending],['Registered users',c.users],['Saved documents',c.documents],['Downloads',c.downloads]].map(([name,value])=>'<div class="stat"><span>'+escape(name)+'</span><strong>'+escape(value)+'</strong></div>').join('')+'</div><section class="panel"><h2>Payments requiring review</h2><div class="notice">Only approve a payment after confirming the money was credited to your account and the transaction reference matches.</div>'+table(paymentHeaders,paymentRows(pending.slice(0,10)),'There are no pending payments.')+'<div class="admin-overview-links"><button class="button outline" data-tab="payments">View payment review</button><button class="button outline" data-tab="attempts">View UPI attempts</button></div></section>';
}
function controls(placeholder,withFilter=false){return '<form id="admin-search" class="admin-controls"><input type="search" id="search" placeholder="'+escape(placeholder)+'" value="'+escape(search)+'" aria-label="Search records">'+(withFilter?'<select id="status-filter" aria-label="Payment status">'+[['all','All statuses'],['pending','Pending'],['approved','Approved'],['rejected','Rejected']].map(([key,name])=>'<option value="'+key+'" '+(key===filter?'selected':'')+'>'+name+'</option>').join('')+'</select>':'')+'<button class="button small" type="submit">Search</button><button class="button ghost small" type="button" data-action="clear">Clear</button></form>'}
function pager(total,limit){let max=Math.max(1,Math.ceil(total/limit));return '<div class="admin-pager"><span>'+total+' records · Page '+page+' of '+max+'</span><div><button class="button outline small" data-page="'+(page-1)+'" '+(page<=1?'disabled':'')+'>Previous</button> <button class="button outline small" data-page="'+(page+1)+'" '+(page>=max?'disabled':'')+'>Next</button></div></div>'}
function renderPayments(){
 const q=search.toLowerCase().trim(),list=overview.payments.filter(p=>(filter==='all'||p.status===filter)&&[p.name,p.email,p.reference,p.method].some(s=>String(s||'').toLowerCase().includes(q)));
 page=Math.min(page,Math.max(1,Math.ceil(list.length/25)));
 main.innerHTML=heading('Payment review','Approve or reject customer payment references after checking your bank.')+'<section class="panel"><div class="notice">An app-reported success, screenshot or UTR alone is not proof of payment. Confirm the actual ₹19 credit.</div>'+controls('Search name, email or reference',true)+table(paymentHeaders,paymentRows(list.slice((page-1)*25,page*25)))+pager(list.length,25)+'</section>';
}
const recordViews={
 users:{title:'Registered users',description:'Search accounts and their export-access status.',headers:['Customer','Registered','Last active','Saved documents','Export access'],row:r=>[customer(r),date(r.created_at),date(r.last_seen),escape(r.documents),badge(r.access)]},
 documents:{title:'Saved documents',description:'Review document activity without exposing private document content.',headers:['Customer','Document title','Type','Last updated'],row:r=>[customer(r),escape(r.title),escape(r.kind),date(r.updated_at)]},
 downloads:{title:'Downloads',description:'Track generated PDF and Word exports.',headers:['Customer','Document title','Format','Downloaded'],row:r=>[customer(r),escape(r.title),escape(String(r.format).toUpperCase()),date(r.created_at)]},
 attempts:{title:'UPI payment attempts',description:'App-reported results are not bank-confirmed payment statuses.',headers:['Customer','Order reference','Amount','Reported status','Transaction reference','Updated'],row:r=>[customer(r),escape(r.order_ref),money(r.amount),badge(r.status),escape(r.app_reference||'—'),date(r.updated_at)]}
};
function renderRecords(data,type){
 const v=recordViews[type];
 main.innerHTML=heading(v.title,v.description)+'<section class="panel">'+controls(type==='attempts'?'Search order, customer or reference':'Search by customer or document')+table(v.headers,data.records.map(v.row))+pager(data.total,data.limit)+'</section>';
}
function renderSettings(){
 const s=overview.sheet;
 main.innerHTML=heading('Settings & integrations','Manage payment mode and Google Sheet connection.')+'<section class="panel"><h2>Google Sheet database integration</h2><div class="notice '+(s.configured?'good':'info')+'">'+(s.configured?'Configured · Last sync: '+escape(s.lastSync?date(s.lastSync):'Not synced'):'Private Sheet synchronization is disabled. Customer records are safely stored in the site database.')+'</div><p class="muted">Keep customer resumes and payment references in private storage. Never store merchant credentials in a public spreadsheet.</p><div class="admin-overview-links"><a class="button outline small" href="https://docs.google.com/spreadsheets/d/1cKOTP9z7UWB1D7FW5K9wAOKxWzyJfeG7jSB5o0l8pfY/edit" target="_blank" rel="noopener">Open Google Sheet</a><a class="button ghost small" href="/api/admin/script">Download Apps Script</a><button class="button small" data-action="sync" '+(!s.configured?'disabled':'')+'>Sync database</button></div></section><section class="panel"><h2>Payment configuration</h2><p><strong>Price:</strong> ₹19 · One-time export access</p><p><strong>Mode:</strong> UPI QR and tracked intent with bank receipt review.</p><p class="muted">Automatic bank confirmation requires an approved merchant gateway and authentic server-side verification. Use private runtime configuration for gateway credentials.</p></section>';
}
async function loadTab(){
 const id=++requestId,current=tab;
 main.innerHTML=heading('Loading…','Retrieving authorized records.')+'<div class="panel">Please wait…</div>';
 try{
  if(recordViews[current]){
   const data=await api('admin/records?'+new URLSearchParams({type:current,page:String(page),q:search}));
   if(id===requestId)renderRecords(data,current);return;
  }
  overview=await api('admin/overview');
  if(id!==requestId)return;
  if(current==='payments')renderPayments();else if(current==='settings')renderSettings();else renderOverview();
 }catch(error){if(id===requestId)main.innerHTML=heading('Unable to load','Please refresh to try again.')+'<div class="notice">'+escape(error.message)+'</div>'}
}
function navigate(value){if(!['overview','payments','settings',...Object.keys(recordViews)].includes(value))return;tab=value;search='';page=1;filter='pending';document.querySelectorAll('#admin-nav [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));loadTab()}
function showReview(id,decision){
 const p=overview.payments.find(p=>p.id===id&&p.status==='pending');if(!p)return;
 review={id,decision};$('#dialog-title').textContent=decision==='approved'?'Approve payment?':'Reject payment?';
 $('#dialog-description').textContent=p.name+' · '+p.reference+' · '+money(p.amount)+(decision==='approved'?'. Approval grants download access.':'. Reject only if you cannot verify the actual receipt.');
 $('#confirm-bank').checked=false;$('#confirm-review').disabled=true;$('#confirm-review').textContent=decision==='approved'?'Approve verified payment':'Reject reference';
 $('#admin-dialog').showModal();
}
$('#confirm-bank').addEventListener('change',()=>{$('#confirm-review').disabled=!$('#confirm-bank').checked});
$('#cancel-review').addEventListener('click',()=>{$('#admin-dialog').close();review=null});
$('#confirm-review').addEventListener('click',async()=>{
 if(!review||!$('#confirm-bank').checked)return;
 const data={...review,confirmed:true};$('#confirm-review').disabled=true;
 try{await api('admin/review',data);$('#admin-dialog').close();review=null;toast('Payment '+data.decision+'.');await loadTab()}catch(e){toast(e.message);$('#confirm-review').disabled=false}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){navigate(b.dataset.tab);return}
 if(b.dataset.review){showReview(b.dataset.review,b.dataset.decision);return}
 if(b.dataset.page){page=Math.max(1,Number(b.dataset.page));loadTab();return}
 if(b.dataset.action==='refresh'){loadTab();return}
 if(b.dataset.action==='clear'){search='';page=1;loadTab();return}
 if(b.dataset.action==='sync'){b.disabled=true;try{await api('admin/sync',{});toast('Database synchronized.');await loadTab()}catch(e){toast(e.message);b.disabled=false}}
});
document.addEventListener('change',e=>{if(e.target.id==='status-filter'){filter=e.target.value;page=1;renderPayments()}});
document.addEventListener('submit',e=>{if(e.target.id==='admin-search'){e.preventDefault();search=$('#search').value;page=1;if(tab==='payments')filter=$('#status-filter').value;loadTab()}});
(async()=>{try{const session=await api('session');if(!session.user?.admin){location.assign('/gsk/admin/login/');return}$('#owner-name').textContent=session.user.name;await loadTab()}catch(e){toast(e.message)}})();
