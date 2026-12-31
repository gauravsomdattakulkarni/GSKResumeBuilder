import {DatabaseSync} from 'node:sqlite';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
const sql=new DatabaseSync(':memory:');
sql.exec((await readFile('drizzle/0000_init.sql','utf8')).replaceAll('--> statement-breakpoint',''));
sql.exec((await readFile('drizzle/0001_payment_terms.sql','utf8')).replaceAll('--> statement-breakpoint',''));
sql.exec((await readFile('drizzle/0002_payment_attempts.sql','utf8')).replaceAll('--> statement-breakpoint',''));
const db = {
  prepare(query) {
    return {
      bind(...args) {
        const stmt = sql.prepare(query);
        return {
          async all() { return {results: stmt.all(...args)} },
          async first() { return stmt.get(...args) || null },
          async run() { return {meta: {changes: Number(stmt.run(...args).changes)}} }
        };
      }
    };
  }
};
const env={DB:db,ADMIN_EMAIL:'owner@example.test'};
const ctx={waitUntil(){}};
const req=async(path,body,who='customer',method)=>worker.fetch(new Request('https://example.test'+path,{method:method||(body?'POST':'GET'),headers:{...(who?{'oai-authenticated-user-id':who,'oai-authenticated-user-email':who==='owner'?'owner@example.test':'user@example.test','oai-authenticated-user-full-name':'Test User'}:{}),...(body?{'Content-Type':'application/json','Origin':'https://example.test'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env,ctx);
assert.equal((await req('/')).status,200);
for(const route of ['/privacy-policy','/terms-and-conditions','/refund-policy','/shipping-and-delivery','/contact-us']) { const result=await req(route,undefined,null); assert.equal(result.status,200); assert((await result.text()).includes('GSK Resume Builder')); }
assert.equal((await req('/api/documents',undefined,null)).status,401);
assert.equal((await req('/api/admin/overview')).status,403);
const publicHtml=await (await req('/',undefined,null)).text();
assert(!publicHtml.includes('Admin dashboard'));
const login=await req('/gsk/admin/login/',undefined,null);
assert.equal(login.status,200);
assert((await login.text()).includes('Administrator sign in'));
const dashboardAnon=await req('/gsk/admin/dashboard/',undefined,null);
assert.equal(dashboardAnon.status,302);
assert.equal(dashboardAnon.headers.get('Location'),'/gsk/admin/login/');
assert.equal((await req('/gsk/admin/login/')).status,403);
assert.equal((await req('/gsk/admin/dashboard/')).status,403);
const ownerLogin=await req('/gsk/admin/login/',undefined,'owner');
assert.equal(ownerLogin.status,302);
assert.equal(ownerLogin.headers.get('Location'),'/gsk/admin/dashboard/');
const ownerPage=await req('/gsk/admin/dashboard/',undefined,'owner');
assert.equal(ownerPage.status,200);
assert.equal(ownerPage.headers.get('Cache-Control'),'no-store');
assert((await ownerPage.text()).includes('Payment review'));
assert.equal((await req('/api/admin/records?type=users')).status,403);
assert.equal((await req('/api/admin/records?type=users',undefined,null)).status,401);

const session=await (await req('/api/session')).json();
assert.equal(session.unlocked,false);
const doc=await (await req('/api/documents',{kind:'resume',title:'Test resume',payload:{name:'Jane Developer',role:'Engineer',summary:'Builds software.',skills:'Java, SQL',template:'modern'}})).json();
assert(doc.id);
assert.equal((await req('/api/download',{id:doc.id,format:'pdf'})).status,402);
const attempt=(await (await req('/api/payment-attempts',{})).json()).attempt;
assert(attempt.order_ref.startsWith('GSK'));
assert.equal((await (await req('/api/payment-attempts',{})).json()).attempt.id,attempt.id);
assert.equal((await req('/api/payment-attempts/report',{id:attempt.id,status:'app_success_unverified'},'stranger')).status,404);
assert.equal((await req('/api/payment-attempts/report',{id:attempt.id,status:'approved'})).status,400);
assert.equal((await (await req('/api/payment-attempts/report',{id:attempt.id,status:'intent_requested'})).json()).attempt.status,'intent_requested');
assert.equal((await (await req('/api/payment-attempts/report',{id:attempt.id,status:'returned_unknown'})).json()).attempt.status,'returned_unknown');
assert.equal((await (await req('/api/payment-attempts/report',{id:attempt.id,status:'app_success_unverified',reference:'123456789012'})).json()).attempt.status,'app_success_unverified');
assert.equal((await (await req('/api/payments')).json()).unlocked,false);
assert.equal((await req('/api/download',{id:doc.id,format:'pdf'})).status,402);
assert.equal((await req('/api/payment-attempts',{})).status,409);
const retry=(await (await req('/api/payment-attempts',{confirmedNotDebited:true})).json()).attempt;
assert.notEqual(retry.order_ref,attempt.order_ref);
assert.equal((await (await req('/api/payment-attempts/report',{id:retry.id,status:'app_failed_unverified'})).json()).attempt.status,'app_failed_unverified');
assert.equal((await (await req('/api/payments')).json()).unlocked,false);
assert.equal((await req('/api/payments',{reference:'123456789012',method:'Google Pay',amount:19})).status,400);
assert.equal((await req('/api/payments',{reference:'123456789012',method:'Google Pay',amount:19,acceptedTerms:true})).status,200);
const overview=await (await req('/api/admin/overview',undefined,'owner')).json();
assert.equal(overview.payments.length,1);
assert.equal(overview.attempts.length,2);
assert.equal(overview.payments[0].status,'pending');
assert.equal(overview.payments[0].policy_version,'2026-12-31');
assert(overview.payments[0].terms_accepted_at);
assert.equal((await req('/api/admin/review',{id:overview.payments[0].id,decision:'approved',confirmed:true})).status,403);
assert.equal((await req('/api/admin/review',{id:overview.payments[0].id,decision:'approved',confirmed:true},'owner')).status,200);
assert.equal((await (await req('/api/payments')).json()).unlocked,true);
const accountRecords=await (await req('/api/admin/records?type=users&q=user%40example.test',undefined,'owner')).json();
assert(accountRecords.records.some(a=>a.access==='approved'));
const documentRecords=await (await req('/api/admin/records?type=documents&q=Test%20resume',undefined,'owner')).json();
assert.equal(documentRecords.records.length,1);
assert(!('payload' in documentRecords.records[0]));
const attemptRecords=await (await req('/api/admin/records?type=attempts',undefined,'owner')).json();
assert.equal(attemptRecords.total,2);
assert.equal((await req('/api/admin/records?type=invalid',undefined,'owner')).status,400);
const pdf=await req('/api/download',{id:doc.id,format:'pdf'});
assert.equal(pdf.status,200);
const pdfBytes=Buffer.from(await pdf.arrayBuffer());assert(pdfBytes.subarray(0,8).toString().startsWith('%PDF'));
const word=await req('/api/download',{id:doc.id,format:'docx'});
assert.equal(word.status,200);const wordBytes=Buffer.from(await word.arrayBuffer());assert.equal(wordBytes.subarray(0,2).toString(),'PK');
assert.equal((await req('/api/download',{id:doc.id,format:'pdf'},'stranger')).status,402);
const downloadRecords=await (await req('/api/admin/records?type=downloads',undefined,'owner')).json();
assert.equal(downloadRecords.total,2);
await writeFile('/tmp/gsk-test.pdf',pdfBytes);await writeFile('/tmp/gsk-test.docx',wordBytes);
console.log('PASS: protected admin login/dashboard, role authorization, paginated customer/document/download records, account access, registration, saved resume, payment submission, admin review, unique order references, app return and success/failure reporting, spoof prevention, lock enforcement, PDF and Word generation.');
