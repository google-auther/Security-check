/**
 * CS Secure Login backend — Google Apps Script + Google Sheets.
 * No Firebase. The first request creates a private Google Sheet in the
 * Google account that owns/deploys this script.
 */
const CS_SHEET_NAME = 'Login Logs';
const CS_SPREADSHEET_ID_KEY = 'CS_SPREADSHEET_ID';

function doGet() {
  return HtmlService.createHtmlOutput(
    '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>' +
    '<body style="font:16px Arial,sans-serif;padding:24px"><h2>CS Secure Login backend is running</h2>' +
    '<p>Backend is ready. Use the GitHub Pages website to submit login records.</p></body></html>'
  ).setTitle('CS Secure Login Backend');
}

function doPost(e) {
  const p = (e && e.parameter) ? e.parameter : {};
  const nonce = String(p.nonce || '');
  try {
    const action = String(p.action || '');
    let result;

    if (action === 'record_user') {
      const username = clean_(p.username, 60);
      const fullname = clean_(p.fullname, 100);
      if (!username || !fullname) throw new Error('Username සහ Full Name දෙකම ඇතුළත් කරන්න.');
      appendLog_(username, fullname, 'USER', 'RECORDED');
      result = { ok: true, message: 'Login attempt recorded.' };

    } else if (action === 'admin_login') {
      const username = clean_(p.username, 60);
      const fullname = clean_(p.fullname, 100);
      const valid = secureEquals_(String(p.admin_code || ''), getAdminCode_());
      appendLog_(username, fullname, 'ADMIN', valid ? 'ADMIN LOGIN SUCCESS' : 'ADMIN LOGIN FAILED');
      if (!valid) throw new Error('Admin code එක වැරදියි. නැවත උත්සාහ කරන්න.');
      result = { ok: true };

    } else if (action === 'get_logs') {
      if (!secureEquals_(String(p.admin_code || ''), getAdminCode_())) {
        throw new Error('Admin verification failed.');
      }
      result = { ok: true, logs: getLogs_() };

    } else {
      throw new Error('Unknown action.');
    }
    return response_({ source: 'CS_SECURE_LOGIN', nonce: nonce, ok: true, ...result });
  } catch (err) {
    return response_({ source: 'CS_SECURE_LOGIN', nonce: nonce, ok: false, error: String(err.message || err) });
  }
}

// Important: the source property is required by app.js/admin.js to accept
// the message. Its absence caused the previous version to time out.
function response_(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><body><script>' +
    'parent.postMessage(' + json + ', "*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html);
}

function getSpreadsheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(CS_SPREADSHEET_ID_KEY);
  if (id) {
    try { return SpreadsheetApp.openById(id); }
    catch (err) { props.deleteProperty(CS_SPREADSHEET_ID_KEY); }
  }
  const ss = SpreadsheetApp.create('CS Secure Login - Shared Login Records');
  props.setProperty(CS_SPREADSHEET_ID_KEY, ss.getId());
  return ss;
}

function getSheet_() {
  const ss = getSpreadsheet_();
  let sheet = ss.getSheetByName(CS_SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(CS_SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Date & Time', 'Username', 'Full Name', 'Type', 'Status']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function appendLog_(username, fullname, type, status) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_().appendRow([new Date(), clean_(username, 60), clean_(fullname, 100), type, status]);
  } finally {
    lock.releaseLock();
  }
}

function getLogs_() {
  const sheet = getSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return [];
  // Limit response size so the admin page stays responsive.
  const first = Math.max(2, last - 999);
  return sheet.getRange(first, 1, last - first + 1, 5).getDisplayValues();
}

function getAdminCode_() {
  const code = PropertiesService.getScriptProperties().getProperty('ADMIN_CODE');
  if (!code) throw new Error('Apps Script Settings > Script properties තුළ ADMIN_CODE සකස් කරන්න.');
  return String(code);
}

function clean_(value, maxLength) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength);
}

function secureEquals_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
