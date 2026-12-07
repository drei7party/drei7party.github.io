/**
 * Drei's 7th Birthday — PRIVATE Google Sheets RSVP backend.
 * Install from the existing Google Sheet: Extensions > Apps Script.
 * Deploy as a Web app: Execute as Me, Access Anyone.
 * Do NOT change the Google Sheet sharing to public.
 *
 * Responses are stored in an "RSVP" tab in the bound spreadsheet.
 * Public GET requests disclose ONLY aggregate child counts or receipt existence.
 */
const RSVP_TAB = 'RSVP';
const BIRTHDAY_DATE = "Saturday, January 9, 2027 (Drei's birthday is Friday, January 8)";
const BIRTHDAY_TIME = '10:00 AM–12:30 PM (guest arrival & play from 10:00 AM; party-room celebration begins at 10:30 AM, UAE time)';
const LOCATION_NAME = 'Leo & Loona Kids Park, Level 1, Yas Mall, Abu Dhabi';
const INVITE_URL = 'https://drei7party.github.io/';
const COLS = ['Updated at (UAE)', 'Receipt ID', 'Parent email', 'Parent mobile', 'Children first names', 'Children count', 'RSVP', 'Notes', 'Reminder opted in', 'Confirmation emailed', 'Reminder emailed'];

function getRsvpSheet_() {
  // Works both as a spreadsheet-bound script and as a standalone Apps Script project.
  // This ID is a locator, not a password. Keep the Sheet's general access RESTRICTED.
  const book = SpreadsheetApp.openById('1BRIy0lFIcnPgFFin8N9bl_v4eINs4gwXpzlxyqFaoXk');
  let sheet = book.getSheetByName(RSVP_TAB);
  if (!sheet) {
    sheet = book.insertSheet(RSVP_TAB);
    sheet.appendRow(COLS);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:K1').setFontWeight('bold');
  }
  return sheet;
}
function json_(obj, callback) {
  const json = JSON.stringify(obj);
  if (callback && /^dreiRsvp_cb_[a-z0-9]{3,32}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  try {
    const p = e && e.parameter || {};
    const sheet = getRsvpSheet_();
    if (p.action === 'status') {
      const id = String(p.id || '').trim();
      if (!/^[a-zA-Z0-9_-]{12,90}$/.test(id)) return json_({received:false}, p.callback);
      const last = sheet.getLastRow();
      let received = false;
      if (last > 1) {
        const ids = sheet.getRange(2,2,last-1,1).getDisplayValues();
        received = ids.some(row => row[0] === id);
      }
      return json_({received:received}, p.callback);
    }
    const last = sheet.getLastRow();
    let coming=0, maybe=0;
    if(last>1) {
      const rows=sheet.getRange(2,6,last-1,2).getValues();
      rows.forEach(row => {
        const count = Math.max(0, Math.min(20, Number(row[0]) || 0));
        if(row[1] === 'Yes') coming += count;
        if(row[1] === 'Maybe') maybe += count;
      });
    }
    return json_({coming:coming, maybe:maybe, label:'children',updatedAt:Utilities.formatDate(new Date(),'Asia/Dubai',"yyyy-MM-dd'T'HH:mm:ss")},p.callback);
  } catch(err) { return json_({error:'Temporarily unavailable'}, e && e.parameter && e.parameter.callback); }
}
function clean_(v,max) { return String(v == null ? '' : v).trim().slice(0,max); }
function doPost(e) {
  try {
    const input = JSON.parse(e.postData.contents || '{}');
    if (input.honey) return json_({accepted:false});
    const id = clean_(input.receiptId,90);
    const email = clean_(input.email,160).toLowerCase();
    const phone = clean_(input.phone,30);
    const attendance = clean_(input.attendance,10);
    const names = clean_(input.children,380).split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
    const children = attendance === 'No' ? [] : names;
    const count=children.length;
    const notes=clean_(input.notes,450);
    const reminder=input.reminder === true;
    if (!/^[a-zA-Z0-9_-]{12,90}$/.test(id)) throw Error('Invalid receipt');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error('Invalid email');
    if (!['Yes','Maybe','No'].includes(attendance)) throw Error('Invalid response');
    if (attendance!=='No' && (count<1 || count>12)) throw Error('Enter 1–12 children');
    if (children.some(x=>x.length>55)) throw Error('Name too long');
    if (attendance!=='No' && (phone.replace(/\D/g,'').length<7 || phone.replace(/\D/g,'').length>16)) throw Error('Invalid phone');
    // Short cooldown limits accidental double sends and basic automated spam.
    const key='rsvp_'+Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,email)).slice(0,50);
    const cache=CacheService.getScriptCache();
    if (cache.get(key) === id) return json_({accepted:true});
    const lock=LockService.getScriptLock();
    lock.waitLock(20000);
    let targetRow, alreadyReceived=false, reminderSent='';
    try {
      const sh=getRsvpSheet_();
      const n=sh.getLastRow();
      if(n>1) {
        const emails=sh.getRange(2,3,n-1,1).getDisplayValues();
        const ids=sh.getRange(2,2,n-1,1).getDisplayValues();
        for(let i=0;i<emails.length;i++) {
          if(ids[i][0]===id) {alreadyReceived=true;targetRow=i+2;break;}
          if(emails[i][0].toLowerCase()===email) targetRow=i+2;
        }
      }
      if(!alreadyReceived) {
        const row=[Utilities.formatDate(new Date(),'Asia/Dubai','yyyy-MM-dd HH:mm:ss'),id,email,phone,children.join(', '),count,attendance,notes,reminder?'Yes':'No','No','No'];
        if(targetRow) {
          reminderSent=String(sh.getRange(targetRow,11).getDisplayValue() || 'No');
          row[10]=reminderSent;
          sh.getRange(targetRow,1,1,COLS.length).setValues([row]);
        } else {
          sh.appendRow(row);
          targetRow=sh.getLastRow();
        }
        SpreadsheetApp.flush();
      }
    } finally {lock.releaseLock();}
    cache.put(key,id,60);
    if(!alreadyReceived && MailApp.getRemainingDailyQuota()>0) {
      const heading=attendance==='Yes'?'We are excited to celebrate with you!':attendance==='Maybe'?'Thanks for keeping us posted!':'Thanks for letting us know!';
      const body='Hello!\n\n'+heading+'\n\n'+
        "Drei's 7th Birthday — RSVP confirmation\n"+
        'Reply: '+attendance+'\n'+
        (count?'Children: '+children.join(', ')+' ('+count+')\n':'')+
        'Party date: '+BIRTHDAY_DATE+'\n'+
        'Party time: '+BIRTHDAY_TIME+'\n'+
        'Venue: '+LOCATION_NAME+'\n'+
        'Party page: '+INVITE_URL+'\n\n'+
        'If your plans change, submit the same form using this email address to update your response.\n\n'+
        'With love,\nDrei’s Family';
      try {
        MailApp.sendEmail({to:email,subject:"RSVP Received — Drei's Party, Sat Jan 9 at 10 AM",body:body,name:"Drei's Birthday"});
        getRsvpSheet_().getRange(targetRow,10).setValue('Yes');
      } catch(mailErr) { console.error('Confirmation email error: '+mailErr); }
    }
    return json_({accepted:true});
  } catch(err) {
    console.error('RSVP submission error: '+err);
    return json_({accepted:false});
  }
}

/** Run ONCE from Apps Script editor to enable the Jan 7 reminder (requires permission). */
function installReminderTrigger() {
  const existing=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='sendRsvpReminders');
  if(existing.length===0) ScriptApp.newTrigger('sendRsvpReminders').timeBased().everyDays(1).atHour(10).create();
}
/** Runs daily, but sends messages ONLY on January 7, 2027 UAE time. */
function sendRsvpReminders() {
  const today=Utilities.formatDate(new Date(),'Asia/Dubai','yyyy-MM-dd');
  if(today!=='2027-01-07') return;
  const sh=getRsvpSheet_(),last=sh.getLastRow();
  if(last<2) return;
  const rows=sh.getRange(2,1,last-1,11).getValues();
  rows.forEach((r,i)=>{
    const [_,id,email,phone,names,count,attendance,notes,optIn,confirmationSent,reminderSent]=r;
    if(optIn!=='Yes' || reminderSent==='Yes' || !['Yes','Maybe'].includes(attendance))return;
    if(MailApp.getRemainingDailyQuota()<1)return;
    try {
      MailApp.sendEmail({
        to:String(email),subject:"Drei's Birthday Celebration at Leo & Loona — January 9! 🐛🎉",
        body:"Hello!\n\nDrei's 7th birthday is Friday, January 8, and the party is Saturday, January 9, 2027, 10:00 AM–12:30 PM. Children can enjoy the play area from 10:00 AM; the room celebration starts at 10:30 AM.\n\n"+
          "Venue: "+LOCATION_NAME+"\nTime: "+BIRTHDAY_TIME+"\nYour RSVP: "+attendance+"\nChildren: "+names+"\n\n"+
          "See the invitation for any updates: "+INVITE_URL+"\n\nWe look forward to celebrating with you!\nDrei’s Family"
      });
      sh.getRange(i+2,11).setValue('Yes');
    } catch(err) { console.error('Reminder error: '+err); }
  });
}

/** Run once in editor to initialize the RSVPs tab and test Sheet authorization. */
function setupRsvpSheet() { getRsvpSheet_(); }
