/**
 * Google Apps Script backend — একটি Google Sheet এর সাথে যুক্ত (Extensions → Apps Script)।
 * ১) নিচের ADMIN_PASSWORD বদলান  ২) Deploy → New deployment → Web app
 *    Execute as: Me | Who has access: Anyone  ৩) যে URL পাবেন সেটি assets/js/config.js এর APP_URL এ বসান।
 */
const ADMIN_PASSWORD = 'CHANGE_ME_123';

function sh_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(name);
  if (!s) { s = ss.insertSheet(name); if (head) s.appendRow(head); }
  return s;
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// পাবলিক: সাইটের সেটিং পড়া
function doGet() {
  const v = sh_('Config').getRange('A1').getValue();
  return out_({ ok: true, config: v ? JSON.parse(v) : null });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  // পাবলিক অ্যাকশন (ভিজিটর)
  if (d.action === 'appointment') {
    sh_('Appointments', ['Time', 'Name', 'Phone', 'Services', 'Note', 'When']).appendRow([new Date(), d.name, d.phone, d.services, d.note, d.when]);
    return out_({ ok: true });
  }
  if (d.action === 'chat') {
    sh_('Chats', ['Time', 'Visitor', 'Phone', 'Message']).appendRow([new Date(), d.vid, d.phone, d.text]);
    return out_({ ok: true });
  }
  // অ্যাডমিন অ্যাকশন — সার্ভারে পাসওয়ার্ড যাচাই
  if (d.pass !== ADMIN_PASSWORD) return out_({ ok: false, error: 'wrong password' });
  if (d.action === 'login') return out_({ ok: true });
  if (d.action === 'save') {
    sh_('Config').getRange('A1').setValue(JSON.stringify(d.config));
    return out_({ ok: true });
  }
  if (d.action === 'list') {
    const rows = n => { const v = sh_(n).getDataRange().getValues(); v.shift(); return v; };
    return out_({
      ok: true,
      appts: rows('Appointments').map(r => ({ t: r[0], name: r[1], phone: r[2], services: r[3], note: r[4], when: r[5] })).reverse(),
      chats: rows('Chats').map(r => ({ t: r[0], vid: r[1], text: r[3] })).reverse()
    });
  }
  return out_({ ok: false });
}
