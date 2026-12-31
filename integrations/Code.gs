const SPREADSHEET_ID = '1cKOTP9z7UWB1D7FW5K9wAOKxWzyJfeG7jSB5o0l8pfY';
const SCHEMA = {
  GSK_Users: ['id','email','name','created_at','last_seen'],
  GSK_Documents: ['id','user_id','kind','title','payload','updated_at'],
  GSK_Payments: ['id','user_id','amount','method','reference','status','created_at','reviewed_at','reviewed_by','terms_accepted_at','policy_version'],
  GSK_Downloads: ['id','user_id','document_id','format','created_at']
};
function setup() {
  const file = DriveApp.getFileById(SPREADSHEET_ID);
  if (file.getSharingAccess() !== DriveApp.Access.PRIVATE) throw new Error('Set Sheet General access to Restricted first.');
  const book = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SCHEMA).forEach(name => {
    let tab = book.getSheetByName(name);
    if (!tab) tab = book.insertSheet(name);
    if (tab.getLastRow() === 0) {
      tab.getRange(1,1,1,SCHEMA[name].length).setValues([SCHEMA[name]]).setFontWeight('bold').setBackground('#132f55').setFontColor('#ffffff');
      tab.setFrozenRows(1);
    }
  });
}
function sameSecret(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let difference=0;
  for(let i=0;i<a.length;i++) difference|=a.charCodeAt(i)^b.charCodeAt(i);
  return difference===0;
}
function reply(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
function safeCell(value) {
  if (value===null || value===undefined) return '';
  if (typeof value==='number') return value;
  const text=String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}
function doPost(e) {
  const lock=LockService.getScriptLock();
  try {
    const body=JSON.parse(e.postData.contents);
    const secret=PropertiesService.getScriptProperties().getProperty('GSK_SYNC_SECRET');
    if (!secret || !sameSecret(body.secret,secret)) return reply({ok:false,error:'Unauthorized'});
    if (body.action==='health') { setup(); return reply({ok:true}); }
    if (body.action!=='sync') return reply({ok:false,error:'Invalid action'});
    lock.waitLock(15000);
    setup();
    const book=SpreadsheetApp.openById(SPREADSHEET_ID);
    Object.keys(SCHEMA).forEach(name=>{
      const tab=book.getSheetByName(name);
      const rows=body.tables[name];
      if (!Array.isArray(rows)) throw new Error('Invalid table '+name);
      const fields=SCHEMA[name];
      const current=tab.getLastRow();
      if(current>1) tab.getRange(2,1,current-1,fields.length).clearContent();
      if(rows.length) tab.getRange(2,1,rows.length,fields.length).setValues(rows.map(row=>fields.map(field=>safeCell(row[field]))));
    });
    return reply({ok:true});
  } catch(error) { return reply({ok:false,error:String(error.message||error)}); }
  finally { if(lock.hasLock()) lock.releaseLock(); }
}
function createPaymentForm() {
  setup();
  const properties=PropertiesService.getScriptProperties();
  if(properties.getProperty('GSK_PAYMENT_FORM_ID')) return FormApp.openById(properties.getProperty('GSK_PAYMENT_FORM_ID')).getPublishedUrl();
  const form=FormApp.create('GSK Resume Builder - Payment reference');
  form.setDescription('Pay only after confirming the amount and recipient in your UPI app. Submitting this form does not verify payment or unlock downloads. Use your registered email. The owner will verify the bank receipt.');
  form.addTextItem().setTitle('Registered email').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Payment app').setChoiceValues(['Google Pay','PhonePe','Other UPI']).setRequired(true);
  form.addTextItem().setTitle('UTR / transaction reference').setRequired(true);
  form.addTextItem().setTitle('Amount paid (INR)').setRequired(true);
  form.setDestination(FormApp.DestinationType.SPREADSHEET,SPREADSHEET_ID);
  properties.setProperty('GSK_PAYMENT_FORM_ID',form.getId());
  return form.getPublishedUrl();
}
