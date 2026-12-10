const SHEET_ID = '1-yU4oYtmXDuPg8Hdjoou6WpEmAiYRICy1RdLYKi_cgA';
const ADMIN_TOKEN = PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
const SHEET_NAME = 'users';
const SCHEMA_VERSION = 2;
const HEADERS = ['id', 'username', 'firstName', 'lastName', 'phone', 'age', 'city', 'school', 'score', 'coins', 'pinHash', 'progress', 'avatar', 'ownedAvatars', 'createdAt', 'lastSeen'];

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    return sh;
  }
  const headers = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0];
  const match = headers.length === HEADERS.length && headers[0] === HEADERS[0] && headers[1] === HEADERS[1];
  if (!match) {
    const backupName = SHEET_NAME + '_old_' + new Date().getTime();
    sh.setName(backupName);
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
  }
  return sh;
}
function testSheet() {
  const sh = getSheet_();
  const data = sh.getDataRange().getValues();
  Logger.log('Sheet name: ' + sh.getName());
  Logger.log('Total rows (with header): ' + data.length);
  if (data.length > 1) Logger.log('Sample row: ' + JSON.stringify(data[1]));
}

function hashPin_(pin) {
  let h = 0;
  for (let i = 0; i < pin.length; i++) {
    h = (h << 5) - h + pin.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(36);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function findRow_(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) if (data[i][0] === id) return i + 1;
  return -1;
}

function findRowByUsername_(sheet, username) {
  const un = String(username || '').toLowerCase();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][1] || '').toLowerCase() === un) return { row: i + 1, data: data[i] };
  }
  return null;
}

function nextUsername_(sheet) {
  const data = sheet.getDataRange().getValues();
  let max = 0;
  const re = /^sf(\d+)$/i;
  for (let i = 1; i < data.length; i++) {
    const m = re.exec(String(data[i][1] || ''));
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return 'sf' + (max + 1);
}

function rowToUser_(row) {
  return {
    id: row[0], username: row[1], firstName: row[2], lastName: row[3],
    phone: row[4], age: row[5], city: row[6], school: row[7],
    score: Number(row[8]) || 0, coins: Number(row[9]) || 0,
    pinHash: row[10], progress: row[11], avatar: row[12] || 'fox',
    ownedAvatars: row[13] || '["fox"]',
    lastSeen: row[15]
  };
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'register') {
      const lock = LockService.getScriptLock();
      lock.waitLock(10000);
      try {
        const sheet = getSheet_();
        const username = nextUsername_(sheet);
        const id = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const pinHash = hashPin_(body.pin || '');
        sheet.appendRow([
          id, username, body.firstName || '', body.lastName || '',
          body.phone || '', body.age || '', body.city || '', body.school || '',
          0, 0, pinHash, '{}', 'fox', '["fox"]', new Date(), new Date()
        ]);
        return json_({ ok: true, data: {
          id, username, firstName: body.firstName, lastName: body.lastName,
          phone: body.phone, age: body.age, city: body.city, school: body.school,
          score: 0, coins: 0, avatar: 'fox', ownedAvatars: ['fox'], progress: '{}'
        }});
      } finally { lock.releaseLock(); }
    }

    if (action === 'login') {
      const sheet = getSheet_();
      const found = findRowByUsername_(sheet, body.username);
      if (!found) return json_({ ok: false, error: 'not_found' });
      if (found.data[10] !== hashPin_(body.pin || '')) return json_({ ok: false, error: 'wrong_pin' });
      sheet.getRange(found.row, 16).setValue(new Date());
      const user = rowToUser_(found.data);
      let ownedAvatars = ['fox'];
      try { ownedAvatars = JSON.parse(user.ownedAvatars); } catch {}
      let progress = {};
      try { progress = JSON.parse(user.progress || '{}'); } catch {}
      return json_({ ok: true, data: {
        id: user.id, username: user.username, firstName: user.firstName, lastName: user.lastName,
        phone: user.phone, age: user.age, city: user.city, school: user.school,
        score: user.score, coins: user.coins, avatar: user.avatar, ownedAvatars,
        progress: JSON.stringify(progress)
      }});
    }

    if (action === 'saveProgress') {
      const sheet = getSheet_();
      const row = findRow_(sheet, body.id);
      if (row < 0) return json_({ ok: false, error: 'not_found' });
      sheet.getRange(row, 9).setValue(Number(body.score) || 0);
      sheet.getRange(row, 10).setValue(Number(body.coins) || 0);
      sheet.getRange(row, 12).setValue(body.progress || '{}');
      sheet.getRange(row, 13).setValue(body.avatar || 'fox');
      sheet.getRange(row, 14).setValue(body.ownedAvatars || '["fox"]');
      sheet.getRange(row, 16).setValue(new Date());
      return json_({ ok: true, data: null });
    }

    if (action === 'updateProfile') {
      const sheet = getSheet_();
      const row = findRow_(sheet, body.id);
      if (row < 0) return json_({ ok: false, error: 'not_found' });
      if (body.firstName !== undefined) sheet.getRange(row, 3).setValue(body.firstName);
      if (body.lastName !== undefined) sheet.getRange(row, 4).setValue(body.lastName);
      if (body.phone !== undefined) sheet.getRange(row, 5).setValue(body.phone);
      if (body.age !== undefined) sheet.getRange(row, 6).setValue(body.age || '');
      if (body.city !== undefined) sheet.getRange(row, 7).setValue(body.city);
      if (body.school !== undefined) sheet.getRange(row, 8).setValue(body.school);
      return json_({ ok: true, data: null });
    }

    if (action === 'checkAdmin') {
      if (!ADMIN_TOKEN || body.token !== ADMIN_TOKEN) return json_({ ok: false, error: 'forbidden' });
      return json_({ ok: true, data: null });
    }

    if (action === 'getUsers') {
      if (!ADMIN_TOKEN || body.token !== ADMIN_TOKEN) return json_({ ok: false, error: 'forbidden' });
      const sheet = getSheet_();
      const data = sheet.getDataRange().getValues();
      const list = [];
      for (let i = 1; i < data.length; i++) {
        const u = rowToUser_(data[i]);
        delete u.pinHash;
        list.push(u);
      }
      return json_({ ok: true, data: list });
    }

    if (action === 'deleteUser') {
      if (!ADMIN_TOKEN || body.token !== ADMIN_TOKEN) return json_({ ok: false, error: 'forbidden' });
      const sheet = getSheet_();
      const row = findRow_(sheet, body.id);
      if (row > 0) sheet.deleteRow(row);
      return json_({ ok: true, data: null });
    }

    if (action === 'getLeaderboard') {
      const sheet = getSheet_();
      const data = sheet.getDataRange().getValues();
      const list = [];
      for (let i = 1; i < data.length; i++) list.push({ username: data[i][1], firstName: data[i][2], score: data[i][8] });
      list.sort((a, b) => b.score - a.score);
      return json_({ ok: true, data: list.slice(0, 20) });
    }

    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: err.message });
  }
}

function doGet() {
  return json_({ ok: true, service: 'خانه مهارت' });
}
