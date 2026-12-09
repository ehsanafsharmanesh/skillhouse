const SHEET_ID = '1-yU4oYtmXDuPg8Hdjoou6WpEmAiYRICy1RdLYKi_cgA';
const ADMIN_TOKEN = PropertiesService.getScriptProperties().getProperty('ADMIN_TOKEN');
const SHEET_NAME = 'users';

function getSheet_() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['id', 'name', 'age', 'city', 'score', 'coins', 'progress', 'createdAt', 'lastSeen']);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function findRow_(sheet, id) {
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) return i + 1;
  }
  return -1;
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'register') {
      const sheet = getSheet_();
      if (findRow_(sheet, body.id) > 0) return json_({ ok: true, data: null });
      sheet.appendRow([
        body.id || '', body.name || '', body.age || '', body.city || '',
        Number(body.score) || 0, Number(body.coins) || 0,
        body.progress || '{}', new Date(), new Date()
      ]);
      return json_({ ok: true, data: null });
    }

    if (action === 'saveProgress') {
      const sheet = getSheet_();
      const row = findRow_(sheet, body.id);
      if (row < 0) {
        sheet.appendRow([
          body.id || '', body.name || '', body.age || '', body.city || '',
          Number(body.score) || 0, Number(body.coins) || 0,
          body.progress || '{}', new Date(), new Date()
        ]);
      } else {
        sheet.getRange(row, 5).setValue(Number(body.score) || 0);
        sheet.getRange(row, 6).setValue(Number(body.coins) || 0);
        sheet.getRange(row, 7).setValue(body.progress || '{}');
        sheet.getRange(row, 9).setValue(new Date());
      }
      return json_({ ok: true, data: null });
    }

    if (action === 'getLeaderboard') {
      const sheet = getSheet_();
      const data = sheet.getDataRange().getValues();
      const list = [];
      for (let i = 1; i < data.length; i++) {
        list.push({ id: data[i][0], name: data[i][1], score: data[i][4] });
      }
      list.sort((a, b) => b.score - a.score);
      return json_({ ok: true, data: list.slice(0, 20) });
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
        list.push({
          id: data[i][0], name: data[i][1], age: data[i][2], city: data[i][3],
          score: data[i][4], coins: data[i][5], progress: data[i][6],
          lastSeen: data[i][8]
        });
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

    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: err.message });
  }
}

function doGet() {
  return json_({ ok: true, service: 'خانه مهارت' });
}
