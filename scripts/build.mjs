import {readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
const assets={};
const footer=await readFile('web/footer.html','utf8');
for(const file of ['index.html','style.css','app.js','admin.css','admin.js']) {
  let fileContent=await readFile('web/'+file,'utf8');
  if(file==='index.html')fileContent=fileContent.replace('<!--FOOTER-->',footer);
  assets['/'+file]=fileContent;
}
assets['/']=assets['/index.html'];
for(const page of ['login','denied','dashboard'])assets['__admin_'+page]=await readFile('web/admin-'+page+'.html','utf8');
const policies=JSON.parse(await readFile('web/policies.json','utf8'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function legalPage(title,content){
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+escape(title)+' — GSK Resume Builder"><title>'+escape(title)+' | GSK Resume Builder</title><link rel="stylesheet" href="/style.css"><meta name="theme-color" content="#152d51"></head><body><header class="legal-header"><a class="brand" href="/"><span class="brand-mark">G</span><span>GSK <strong>Resume Builder</strong><small>CAREER STUDIO</small></span></a><a href="/" class="button outline small">Back to builder</a></header><main class="policy-main">'+content+'</main>'+footer+'</body></html>';
}
for(const [path,p] of Object.entries(policies)){
  const content='<div class="policy-heading"><div class="eyebrow">GSK RESUME BUILDER · POLICIES</div><h1>'+escape(p.title)+'</h1><p>'+escape(p.intro)+'</p><span class="policy-date">Effective 31 December 2026</span></div>'+p.sections.map(([title,body])=>'<section class="policy-section"><h2>'+escape(title)+'</h2><p>'+escape(body)+'</p></section>').join('')+'<div class="policy-support"><strong>Need help?</strong><p><a href="/contact-us">Contact our support team</a> for questions about this policy.</p></div>';
  assets[path]=legalPage(p.title,content);
}
assets['/contact-us']=legalPage('Contact Us',await readFile('web/contact.html','utf8'));
assets['/robots.txt']='User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /gsk/admin/\n';
const source=await readFile('worker/index.js','utf8');
const integration=await readFile('integrations/Code.gs','utf8');
await writeFile('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\nconst SHEET_SCRIPT='+JSON.stringify(integration)+';\n'+source);
await cp('.openai/hosting.json','dist/.openai/hosting.json');
await cp('drizzle','dist/drizzle',{recursive:true});
