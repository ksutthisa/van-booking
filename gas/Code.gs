/**
 * ระบบจองรถตู้ งานสมโภชองค์พระประธาน 21–27 ธันวาคม พ.ศ. 2569
 * ณ อุโบสถธรรมสภา ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา
 *
 * วิธีติดตั้ง:
 * 1. เปิด Google Sheet "จัดรถตู้สาธุชน"
 * 2. เมนู Extensions (ส่วนขยาย) > Apps Script
 * 3. ลบโค้ดเดิมออกทั้งหมด แล้ววางโค้ดไฟล์นี้ลงไป
 * 4. กด Deploy (ทำให้ใช้งานได้) > New deployment > Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. คัดลอก Web app URL ไปใส่ในไฟล์ config.js ของหน้าเว็บ
 */

const CONFIG = {
  SPREADSHEET_ID: '1fqPmtsQmabfbgmc4EIJYc7fYp-dImw2KniL9CwpPNa4',
  ADMIN_PIN: '2569', // แนะนำให้เปลี่ยนรหัส PIN ก่อนใช้งานจริง (หรือตั้งค่าใน Script Properties ชื่อ ADMIN_PIN)
  SEATS_PER_VAN: 10,
  MAX_REIMBURSEMENT: 3000,
  PLANNED_BUDGET: 88200,
  SHEETS: {
    DB_CENTRAL: 'DB_รถส่วนกลาง',
    DB_LEADER: 'DB_ผู้นำรถ',
    DB_SETTINGS: 'DB_ตั้งค่า',
    SUMMARY: 'สรุปรายวัน',
    DISPLAY_LEADER: 'ผู้นำรถ',
    DISPLAY_CENTRAL_PREFIX: 'รถส่วนกลาง '
  },
  PHOTO_FOLDER_NAME: 'รูปเบิกจ่ายค่ารถ_สมโภชพระประธาน',
  DAYS: [21, 22, 23, 24, 25, 26, 27],
  DEPARTURE_TIMES: {
    21: '14.00 น.',
    22: '07.30 – 16.40 น.',
    23: '07.30 – 16.40 น.',
    24: '07.30 – 16.40 น.',
    25: '14.00 น.',
    26: '12.30 น.',
    27: '07.30 – 16.30 น.'
  }
};

// ============================================================
// Custom Menu in Google Sheets
// ============================================================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚐 ระบบจัดรถตู้')
    .addItem('ซิงก์ข้อมูล DB → แท็บแสดงผลทั้งหมด', 'syncAllDisplaySheetsFromMenu')
    .addItem('จัดลำดับคันรถส่วนกลางใหม่ทุกวัน', 'resequenceAllDaysFromMenu')
    .addToUi();
}

function syncAllDisplaySheetsFromMenu() {
  const ss = getSpreadsheet();
  syncAllDisplaySheets(ss);
  SpreadsheetApp.getUi().alert('ซิงก์ข้อมูลไปยังแท็บ ผู้นำรถ และ รถส่วนกลาง 21–27 เรียบร้อยแล้ว');
}

function resequenceAllDaysFromMenu() {
  const ss = getSpreadsheet();
  CONFIG.DAYS.forEach(function (day) {
    resequenceDay(ss, day);
  });
  syncAllDisplaySheets(ss);
  SpreadsheetApp.getUi().alert('จัดลำดับคันและซิงก์ข้อมูลทุกวันเรียบร้อยแล้ว');
}

// ============================================================
// Web App HTTP Entrypoints
// ============================================================
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'publicSummary';
    const ss = getSpreadsheet();

    if (action === 'publicSummary') {
      return jsonResponse({
        ok: true,
        data: buildPublicSummary(ss)
      });
    }

    if (action === 'health') {
      return jsonResponse({ ok: true, status: 'ready', timestamp: new Date().toISOString() });
    }

    return jsonResponse({ ok: false, error: 'Unknown GET action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'ไม่พบข้อมูลคำขอ (Empty body)' });
    }

    const payload = JSON.parse(e.postData.contents);
    const action = String(payload.action || '');
    const ss = getSpreadsheet();

    // Public booking endpoints
    if (action === 'bookCentral') {
      return withLock(function () {
        const result = handleBookCentral(ss, payload);
        return jsonResponse({ ok: true, data: result });
      });
    }

    if (action === 'bookLeader') {
      return withLock(function () {
        const result = handleBookLeader(ss, payload);
        return jsonResponse({ ok: true, data: result });
      });
    }

    // Admin endpoints (require PIN)
    if (action.indexOf('admin') === 0) {
      verifyAdminPin(payload.pin);

      if (action === 'adminData') {
        return jsonResponse({ ok: true, data: buildAdminData(ss) });
      }

      if (action === 'adminUpdateCentral') {
        return withLock(function () {
          const updated = handleAdminUpdateCentral(ss, payload);
          return jsonResponse({ ok: true, data: updated });
        });
      }

      if (action === 'adminDeleteCentral') {
        return withLock(function () {
          handleAdminDeleteCentral(ss, payload.id);
          return jsonResponse({ ok: true });
        });
      }

      if (action === 'adminUpdateLeader') {
        return withLock(function () {
          const updated = handleAdminUpdateLeader(ss, payload);
          return jsonResponse({ ok: true, data: updated });
        });
      }

      if (action === 'adminSaveLeaderReimbursement') {
        return withLock(function () {
          const updated = handleAdminSaveLeaderReimbursement(ss, payload);
          return jsonResponse({ ok: true, data: updated });
        });
      }

      if (action === 'adminDeleteLeader') {
        return withLock(function () {
          handleAdminDeleteLeader(ss, payload.id);
          return jsonResponse({ ok: true });
        });
      }

      if (action === 'adminSyncAll') {
        return withLock(function () {
          syncAllDisplaySheets(ss);
          return jsonResponse({ ok: true, syncedAt: formatThaiTimestamp(new Date()) });
        });
      }

      if (action === 'adminSaveSettings') {
        return withLock(function () {
          const saved = handleAdminSaveSettings(ss, payload.settings || {});
          return jsonResponse({ ok: true, data: saved });
        });
      }
    }

    return jsonResponse({ ok: false, error: 'Unknown POST action: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || String(err) });
  }
}

// ============================================================
// Core Helpers
// ============================================================
function getSpreadsheet() {
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (e) {
    // Fallback to openById when running standalone
  }
  return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
}

function getAdminPin() {
  const props = PropertiesService.getScriptProperties();
  return props.getProperty('ADMIN_PIN') || CONFIG.ADMIN_PIN;
}

function verifyAdminPin(pin) {
  if (String(pin || '').trim() !== String(getAdminPin()).trim()) {
    throw new Error('รหัส PIN ผู้ดูแลระบบไม่ถูกต้อง');
  }
}

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatThaiTimestamp(date) {
  return Utilities.formatDate(date, 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
}

function cleanStr(val) {
  return String(val == null ? '' : val).trim();
}

function formatStayRange(departDate, returnDate) {
  const d1 = Number(departDate);
  const d2 = Number(returnDate);
  return d1 === d2 ? 'ไป-กลับ' : (d1 + '-' + d2);
}

function ensureDbSheets(ss) {
  let central = ss.getSheetByName(CONFIG.SHEETS.DB_CENTRAL);
  if (!central) {
    central = ss.insertSheet(CONFIG.SHEETS.DB_CENTRAL);
    central.appendRow([
      'ID', 'วันที่บันทึก', 'วันที่เดินทางไป', 'วันที่เดินทางกลับ', 'พักค้าง',
      'คันที่', 'ที่นั่งที่', 'ชื่อ-นามสกุล', 'เบอร์โทร', 'ผู้ประสานงาน', 'หมายเหตุ', 'สถานะ'
    ]);
  }

  const leaderHeaders = [
    'ID', 'วันที่บันทึก', 'ประเภทรถ', 'วันที่เดินทางไป', 'วันที่เดินทางกลับ',
    'ชื่อ-นามสกุล', 'เบอร์โทร', 'ผู้ประสานงาน', 'จุดออกรถ', 'การเบิกค่ารถ',
    'จำนวนเงินเบิก', 'สิทธิ์แผ่นจารึก', 'สถานะเอกสาร', 'หมายเหตุ', 'สถานะ',
    'ทะเบียนรถ', 'ชื่อคนขับขี่', 'เบอร์โทรคนขับขี่', 'จำนวนผู้โดยสาร',
    'รูปหน้าผู้มาเบิก', 'รูปสำเนาทะเบียนรถ', 'รูปใบรายชื่อสาธุชน', 'รูปสำเนาบัตรประชาชน'
  ];

  let leader = ss.getSheetByName(CONFIG.SHEETS.DB_LEADER);
  if (!leader) {
    leader = ss.insertSheet(CONFIG.SHEETS.DB_LEADER);
    leader.appendRow(leaderHeaders);
  } else if (leader.getLastColumn() < leaderHeaders.length || !cleanStr(leader.getRange(1, 23).getValue())) {
    leader.getRange(1, 1, 1, leaderHeaders.length).setValues([leaderHeaders]);
  }
  return { central: central, leader: leader };
}

function ensureSettingsSheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.DB_SETTINGS);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.DB_SETTINGS);
    sheet.appendRow(['คีย์ (Key)', 'ค่าที่ใช้งาน (Value)', 'คำอธิบาย']);
  }
  return sheet;
}

function readSettings(ss) {
  const defaults = {
    title: 'พิธีสมโภชองค์พระประธาน หน้าตัก 3 เมตร',
    shortTitle: 'สมโภชองค์พระประธาน 21–27 ธ.ค. 69',
    subtitle: 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
    badgeText: '✨ ระบบลงชื่อเดินทางร่วมงานบุญ',
    dateRange: 'ระหว่างวันที่ 21–27 ธันวาคม พ.ศ. 2569',
    venue: 'ประดิษฐาน ณ อุโบสถธรรมสภา ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา',
    vanInfoTitle: 'การจัดรถตู้มางานสมโภชพระประธาน',
    vanPhone: '098-658-8284',
    eventPhones: '066-145-5399, 090-551-9265',
    heroImage: 'Picture/card1.jpg',
    vanInfoImage: 'Picture/1.png',
    seatsPerVan: CONFIG.SEATS_PER_VAN,
    maxReimbursement: CONFIG.MAX_REIMBURSEMENT,
    plannedBudget: CONFIG.PLANNED_BUDGET
  };

  const sheet = ss.getSheetByName(CONFIG.SHEETS.DB_SETTINGS);
  if (!sheet || sheet.getLastRow() < 2) return defaults;

  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  const out = Object.assign({}, defaults);
  values.forEach(function (row) {
    const k = cleanStr(row[0]);
    if (!k) return;
    const raw = row[1];
    if (k === 'seatsPerVan' || k === 'maxReimbursement' || k === 'plannedBudget') {
      const num = Number(raw);
      if (!isNaN(num) && num > 0) out[k] = num;
    } else if (cleanStr(raw)) {
      out[k] = cleanStr(raw);
    }
  });
  return out;
}

function handleAdminSaveSettings(ss, incoming) {
  const sheet = ensureSettingsSheet(ss);
  const allowedKeys = [
    ['title', 'ชื่องานเต็ม (แสดงหัวหน้าแรกและชื่อแท็บเบราว์เซอร์)'],
    ['shortTitle', 'ชื่อย่อของงาน (แสดงบนแถบเมนูด้านบน)'],
    ['subtitle', 'ข้อความรองใต้ชื่อย่อบนแถบเมนู'],
    ['badgeText', 'ป้ายข้อความเหนือชื่องาน'],
    ['dateRange', 'ช่วงวันที่จัดงานและปี พ.ศ.'],
    ['venue', 'สถานที่จัดงาน'],
    ['vanInfoTitle', 'หัวข้อการ์ดรายละเอียดและเงื่อนไขรถตู้'],
    ['vanPhone', 'เบอร์โทรศัพท์สอบถามเรื่องรถตู้'],
    ['eventPhones', 'เบอร์โทรศัพท์สอบถามรายละเอียดงาน (คั่นด้วยเครื่องหมายจุลภาค)'],
    ['heroImage', 'ไฟล์รูปหรือ URL โปสเตอร์หลักของงาน'],
    ['vanInfoImage', 'ไฟล์รูปหรือ URL การ์ดเงื่อนไขการจัดรถตู้'],
    ['seatsPerVan', 'จำนวนที่นั่งต่อรถตู้ 1 คัน (ตัดรอบอัตโนมัติ)'],
    ['maxReimbursement', 'วงเงินเบิกค่ารถผู้นำรถสูงสุด (บาท/คัน)'],
    ['plannedBudget', 'งบประมาณค่ารถรวมที่ตั้งไว้ (บาท)']
  ];

  const current = readSettings(ss);
  const merged = Object.assign({}, current);
  allowedKeys.forEach(function (pair) {
    const k = pair[0];
    if (incoming[k] !== undefined && incoming[k] !== null && String(incoming[k]).trim() !== '') {
      if (k === 'seatsPerVan' || k === 'maxReimbursement' || k === 'plannedBudget') {
        const n = Number(incoming[k]);
        if (!isNaN(n) && n > 0) merged[k] = n;
      } else {
        merged[k] = cleanStr(incoming[k]);
      }
    }
  });

  const rows = [['คีย์ (Key)', 'ค่าที่ใช้งาน (Value)', 'คำอธิบาย']];
  allowedKeys.forEach(function (pair) {
    rows.push([pair[0], merged[pair[0]], pair[1]]);
  });

  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  return {
    settings: readSettings(ss),
    summary: buildPublicSummary(ss)
  };
}

function readCentralRows(ss) {
  const sheet = ensureDbSheets(ss).central;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, 12).getValues();
  const rows = [];
  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    if (!cleanStr(r[0]) && !cleanStr(r[7])) continue;
    rows.push({
      rowNumber: i + 2,
      id: cleanStr(r[0]),
      timestamp: cleanStr(r[1]),
      departDate: Number(r[2]),
      returnDate: Number(r[3]),
      stayRange: cleanStr(r[4]),
      vanNo: Number(r[5]) || 1,
      seatNo: Number(r[6]) || 1,
      fullName: cleanStr(r[7]),
      phone: cleanStr(r[8]),
      coordinator: cleanStr(r[9]),
      note: cleanStr(r[10]),
      status: cleanStr(r[11]) || 'active'
    });
  }
  return rows;
}

function readLeaderRows(ss) {
  const sheet = ensureDbSheets(ss).leader;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, 23).getValues();
  const rows = [];
  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    if (!cleanStr(r[0]) && !cleanStr(r[5])) continue;
    rows.push({
      rowNumber: i + 2,
      id: cleanStr(r[0]),
      timestamp: cleanStr(r[1]),
      vanType: cleanStr(r[2]),
      departDate: Number(r[3]),
      returnDate: Number(r[4]),
      fullName: cleanStr(r[5]),
      phone: cleanStr(r[6]),
      coordinator: cleanStr(r[7]),
      pickupPoint: cleanStr(r[8]),
      reimburse: cleanStr(r[9]) || 'ไม่เบิก',
      amount: Number(r[10]) || 0,
      plaqueLevel: cleanStr(r[11]),
      docStatus: cleanStr(r[12]) || 'รอรับเอกสาร',
      note: cleanStr(r[13]),
      status: cleanStr(r[14]) || 'active',
      vehiclePlate: cleanStr(r[15]),
      driverName: cleanStr(r[16]),
      driverPhone: cleanStr(r[17]),
      passengerCount: Number(r[18]) || 0,
      photoFaceUrl: cleanStr(r[19]),
      photoDocUrl: cleanStr(r[20]),
      photoPassengerListUrl: cleanStr(r[21]),
      photoIdCardUrl: cleanStr(r[22])
    });
  }
  return rows;
}

// ============================================================
// Public Summary & Admin Data Builders
// ============================================================
function buildPublicSummary(ss) {
  const central = readCentralRows(ss).filter(function (r) { return r.status === 'active'; });
  const leaders = readLeaderRows(ss).filter(function (r) { return r.status === 'active'; });

  const days = CONFIG.DAYS.map(function (day) {
    const dayCentral = central.filter(function (r) { return r.departDate === day; });
    const count = dayCentral.length;
    const vansCount = count === 0 ? 0 : Math.ceil(count / CONFIG.SEATS_PER_VAN);
    const currentVan = Math.floor(count / CONFIG.SEATS_PER_VAN) + 1;
    const seatsUsedInCurrentVan = count % CONFIG.SEATS_PER_VAN;
    const seatsLeftInCurrentVan = CONFIG.SEATS_PER_VAN - seatsUsedInCurrentVan;

    const returnCentral = central.filter(function (r) { return r.returnDate === day; });
    const returnCount = returnCentral.length;
    const returnVansCount = returnCount === 0 ? 0 : Math.ceil(returnCount / CONFIG.SEATS_PER_VAN);

    const dayLeaders = leaders.filter(function (r) { return r.departDate === day; });
    const dayLeadersReturn = leaders.filter(function (r) { return r.returnDate === day; });

    return {
      day: day,
      departureTime: CONFIG.DEPARTURE_TIMES[day] || '07.30 – 16.30 น.',
      centralCount: count,
      vansCount: vansCount,
      nextVanNo: currentVan,
      nextSeatNo: seatsUsedInCurrentVan + 1,
      seatsLeftInCurrentVan: seatsLeftInCurrentVan,
      returnCount: returnCount,
      returnVansCount: returnVansCount,
      leaderCount: dayLeaders.length,
      leaderReturnCount: dayLeadersReturn.length
    };
  });

  return {
    updatedAt: formatThaiTimestamp(new Date()),
    seatsPerVan: CONFIG.SEATS_PER_VAN,
    totalCentralPassengers: central.length,
    totalCentralVans: days.reduce(function (acc, d) { return acc + d.vansCount; }, 0),
    totalLeaderVans: leaders.length,
    days: days,
    settings: readSettings(ss)
  };
}

function buildAdminData(ss) {
  const summary = buildPublicSummary(ss);
  const central = readCentralRows(ss).filter(function (r) { return r.status === 'active'; });
  const leaders = readLeaderRows(ss).filter(function (r) { return r.status === 'active'; });

  const totalReimburseAmount = leaders.reduce(function (sum, r) {
    return sum + (r.reimburse === 'เบิก' ? Number(r.amount || 0) : 0);
  }, 0);
  const reimburseCount = leaders.filter(function (r) { return r.reimburse === 'เบิก'; }).length;
  const nonReimburseCount = leaders.filter(function (r) { return r.reimburse !== 'เบิก'; }).length;

  return {
    summary: summary,
    settings: readSettings(ss),
    budget: {
      plannedBudget: readSettings(ss).plannedBudget || CONFIG.PLANNED_BUDGET,
      totalLeaderReimburse: totalReimburseAmount,
      reimburseCount: reimburseCount,
      nonReimburseCount: nonReimburseCount
    },
    centralBookings: central,
    leaderBookings: leaders
  };
}

// ============================================================
// Booking Handlers
// ============================================================
function handleBookCentral(ss, payload) {
  const fullName = cleanStr(payload.fullName);
  const phone = cleanStr(payload.phone);
  const coordinator = cleanStr(payload.coordinator);
  const departDate = Number(payload.departDate);
  const returnDate = Number(payload.returnDate);
  const note = cleanStr(payload.note);

  if (!fullName) throw new Error('กรุณากรอกชื่อ-นามสกุล');
  if (!phone) throw new Error('กรุณากรอกเบอร์โทรศัพท์');
  if (!coordinator) throw new Error('กรุณากรอกชื่อผู้ประสานงาน');
  if (CONFIG.DAYS.indexOf(departDate) === -1) throw new Error('กรุณาเลือกวันที่เดินทางไป (21–27 ธ.ค.)');
  if (CONFIG.DAYS.indexOf(returnDate) === -1) throw new Error('กรุณาเลือกวันที่เดินทางกลับ (21–27 ธ.ค.)');
  if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

  const sheet = ensureDbSheets(ss).central;
  const allRows = readCentralRows(ss);
  const activeDayRows = allRows.filter(function (r) {
    return r.status === 'active' && r.departDate === departDate;
  });

  const indexInDay = activeDayRows.length; // 0-based
  const vanNo = Math.floor(indexInDay / CONFIG.SEATS_PER_VAN) + 1;
  const seatNo = (indexInDay % CONFIG.SEATS_PER_VAN) + 1;

  // Generate unique ID
  const seq = allRows.filter(function (r) { return r.departDate === departDate; }).length + 1;
  const id = 'CV-' + departDate + '-' + ('000' + seq).slice(-3);
  const timestamp = formatThaiTimestamp(new Date());
  const stayRange = formatStayRange(departDate, returnDate);

  sheet.appendRow([
    id, timestamp, departDate, returnDate, stayRange,
    vanNo, seatNo, fullName, "'" + phone, coordinator, note, 'active'
  ]);

  syncCentralDisplaySheet(ss, departDate);

  return {
    id: id,
    timestamp: timestamp,
    departDate: departDate,
    returnDate: returnDate,
    stayRange: stayRange,
    vanNo: vanNo,
    seatNo: seatNo,
    fullName: fullName,
    phone: phone,
    coordinator: coordinator,
    note: note,
    departureTime: CONFIG.DEPARTURE_TIMES[departDate] || '07.30 – 16.30 น.',
    summary: buildPublicSummary(ss)
  };
}

function handleBookLeader(ss, payload) {
  const vanType = cleanStr(payload.vanType) || 'รถตู้ 10 ที่นั่ง';
  const fullName = cleanStr(payload.fullName);
  const phone = cleanStr(payload.phone);
  const coordinator = cleanStr(payload.coordinator);
  const departDate = Number(payload.departDate);
  const returnDate = Number(payload.returnDate);
  const pickupPoint = cleanStr(payload.pickupPoint);
  const reimburse = cleanStr(payload.reimburse) === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
  let amount = reimburse === 'เบิก' ? Number(payload.amount || 0) : 0;
  const note = cleanStr(payload.note);

  if (!fullName) throw new Error('กรุณากรอกชื่อ-นามสกุลผู้นำรถ');
  if (!phone) throw new Error('กรุณากรอกเบอร์โทรศัพท์');
  if (!coordinator) throw new Error('กรุณากรอกชื่อผู้ประสานงาน');
  if (!pickupPoint) throw new Error('กรุณากรอกจุดออกรถ');
  if (CONFIG.DAYS.indexOf(departDate) === -1) throw new Error('กรุณาเลือกวันที่เดินทางไป (21–27 ธ.ค.)');
  if (CONFIG.DAYS.indexOf(returnDate) === -1) throw new Error('กรุณาเลือกวันที่เดินทางกลับ (21–27 ธ.ค.)');
  if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

  if (reimburse === 'เบิก') {
    if (isNaN(amount) || amount <= 0) throw new Error('กรุณาระบุจำนวนเงินที่ต้องการเบิก');
    if (amount > CONFIG.MAX_REIMBURSEMENT) {
      throw new Error('สามารถเบิกค่ารถได้ไม่เกิน ' + CONFIG.MAX_REIMBURSEMENT.toLocaleString() + ' บาท');
    }
  } else {
    amount = 0;
  }

  const plaqueLevel = reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000';
  const docStatus = cleanStr(payload.docStatus) || (reimburse === 'เบิก' ? 'รอรับเอกสาร' : 'ไม่ต้องเบิก');

  const sheet = ensureDbSheets(ss).leader;
  const allRows = readLeaderRows(ss);
  const id = 'LD-' + ('000' + (allRows.length + 1)).slice(-3);
  const timestamp = formatThaiTimestamp(new Date());

  sheet.appendRow([
    id, timestamp, vanType, departDate, returnDate,
    fullName, "'" + phone, coordinator, pickupPoint, reimburse,
    amount, plaqueLevel, docStatus, note, 'active',
    '', '', '', '', '', '', '', ''
  ]);

  syncLeaderDisplaySheet(ss);

  return {
    id: id,
    timestamp: timestamp,
    vanType: vanType,
    departDate: departDate,
    returnDate: returnDate,
    fullName: fullName,
    phone: phone,
    coordinator: coordinator,
    pickupPoint: pickupPoint,
    reimburse: reimburse,
    amount: amount,
    plaqueLevel: plaqueLevel,
    docStatus: docStatus,
    note: note,
    summary: buildPublicSummary(ss)
  };
}

// ============================================================
// Admin Edit / Delete Handlers
// ============================================================
function handleAdminUpdateCentral(ss, payload) {
  const id = cleanStr(payload.id);
  const rows = readCentralRows(ss);
  const target = rows.find(function (r) { return r.id === id; });
  if (!target) throw new Error('ไม่พบรายการจองรหัส ' + id);

  const oldDay = target.departDate;
  const newDepart = Number(payload.departDate || target.departDate);
  const newReturn = Number(payload.returnDate || target.returnDate);
  if (newReturn < newDepart) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

  const fullName = cleanStr(payload.fullName != null ? payload.fullName : target.fullName);
  const phone = cleanStr(payload.phone != null ? payload.phone : target.phone);
  const coordinator = cleanStr(payload.coordinator != null ? payload.coordinator : target.coordinator);
  const note = cleanStr(payload.note != null ? payload.note : target.note);
  const stayRange = formatStayRange(newDepart, newReturn);

  const sheet = ensureDbSheets(ss).central;
  sheet.getRange(target.rowNumber, 3, 1, 3).setValues([[newDepart, newReturn, stayRange]]);
  sheet.getRange(target.rowNumber, 8, 1, 4).setValues([[fullName, phone, coordinator, note]]);

  resequenceDay(ss, oldDay);
  syncCentralDisplaySheet(ss, oldDay);
  if (newDepart !== oldDay) {
    resequenceDay(ss, newDepart);
    syncCentralDisplaySheet(ss, newDepart);
  }

  return buildAdminData(ss);
}

function handleAdminDeleteCentral(ss, id) {
  const rows = readCentralRows(ss);
  const target = rows.find(function (r) { return r.id === cleanStr(id); });
  if (!target) throw new Error('ไม่พบรายการจองรหัส ' + id);

  const sheet = ensureDbSheets(ss).central;
  sheet.getRange(target.rowNumber, 12).setValue('cancelled');

  resequenceDay(ss, target.departDate);
  syncCentralDisplaySheet(ss, target.departDate);
}

function getOrCreatePhotoFolder() {
  const folderName = CONFIG.PHOTO_FOLDER_NAME || 'รูปเบิกจ่ายค่ารถ_สมโภชพระประธาน';
  const it = DriveApp.getFoldersByName(folderName);
  if (it.hasNext()) {
    return it.next();
  }
  return DriveApp.createFolder(folderName);
}

function saveReimbursementPhoto(dataUrl, fileBaseName) {
  const raw = cleanStr(dataUrl);
  if (!raw || raw.indexOf('data:image/') !== 0) {
    return '';
  }
  const match = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('รูปแบบไฟล์รูปภาพไม่ถูกต้อง');
  }
  const mimeType = match[1];
  const base64Body = match[2];
  const ext = mimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
  const bytes = Utilities.base64Decode(base64Body);
  const safeName = cleanStr(fileBaseName).replace(/[\\/:*?"<>|]+/g, '_') + '.' + ext;
  const blob = Utilities.newBlob(bytes, mimeType, safeName);
  const folder = getOrCreatePhotoFolder();
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://drive.google.com/thumbnail?id=' + file.getId() + '&sz=w1600';
}

function resolvePhotoSlot(existingUrl, newDataUrl, clearFlag, fileBaseName) {
  if (newDataUrl && String(newDataUrl).indexOf('data:image/') === 0) {
    return saveReimbursementPhoto(newDataUrl, fileBaseName);
  }
  if (clearFlag) {
    return '';
  }
  return cleanStr(existingUrl);
}

function handleAdminSaveLeaderReimbursement(ss, payload) {
  const sheet = ensureDbSheets(ss).leader;
  const rows = readLeaderRows(ss);
  const incomingId = cleanStr(payload.id);
  const target = incomingId ? rows.find(function (r) { return r.id === incomingId; }) : null;

  const vanType = cleanStr(payload.vanType != null ? payload.vanType : (target ? target.vanType : 'รถตู้ 10 ที่นั่ง')) || 'รถตู้ 10 ที่นั่ง';
  const departDate = Number(payload.departDate || (target ? target.departDate : 27));
  const returnDate = Number(payload.returnDate || (target ? target.returnDate : departDate));
  if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

  const fullName = cleanStr(payload.fullName != null ? payload.fullName : (target ? target.fullName : ''));
  const phone = cleanStr(payload.phone != null ? payload.phone : (target ? target.phone : ''));
  const coordinator = cleanStr(payload.coordinator != null ? payload.coordinator : (target ? target.coordinator : ''));
  const pickupPoint = cleanStr(payload.pickupPoint != null ? payload.pickupPoint : (target ? target.pickupPoint : ''));
  const vehiclePlate = cleanStr(payload.vehiclePlate != null ? payload.vehiclePlate : (target ? target.vehiclePlate : ''));
  const driverName = cleanStr(payload.driverName != null ? payload.driverName : (target ? target.driverName : ''));
  const driverPhone = cleanStr(payload.driverPhone != null ? payload.driverPhone : (target ? target.driverPhone : ''));
  const passengerCount = Number(payload.passengerCount != null ? payload.passengerCount : (target ? target.passengerCount : 0)) || 0;

  if (!fullName) throw new Error('กรุณากรอกชื่อผู้นำรถ');
  if (!pickupPoint) throw new Error('กรุณากรอกจุดออกรถ');

  const reimburse = cleanStr(payload.reimburse != null ? payload.reimburse : (target ? target.reimburse : 'เบิก')) === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
  let amount = reimburse === 'เบิก' ? Number(payload.amount != null ? payload.amount : (target ? target.amount : 0)) : 0;
  const maxReimburse = readSettings(ss).maxReimbursement || CONFIG.MAX_REIMBURSEMENT;
  if (reimburse === 'เบิก' && amount > maxReimburse) {
    throw new Error('เบิกค่ารถได้ไม่เกิน ' + maxReimburse.toLocaleString() + ' บาท');
  }
  const plaqueLevel = reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000';
  const docStatus = cleanStr(payload.docStatus != null ? payload.docStatus : (target ? target.docStatus : (reimburse === 'เบิก' ? 'ตรวจรับแล้ว' : 'ไม่ต้องเบิก')));
  const note = cleanStr(payload.note != null ? payload.note : (target ? target.note : ''));

  const id = target ? target.id : ('LD-' + ('000' + (rows.length + 1)).slice(-3));
  const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd_HHmmss');
  const platePart = vehiclePlate ? ('_' + vehiclePlate) : '';

  const photoFaceUrl = resolvePhotoSlot(
    target ? target.photoFaceUrl : '',
    payload.photoFaceData,
    Boolean(payload.photoFaceClear),
    id + platePart + '_face_' + stamp
  );
  const photoDocUrl = resolvePhotoSlot(
    target ? target.photoDocUrl : '',
    payload.photoDocData,
    Boolean(payload.photoDocClear),
    id + platePart + '_vehiclereg_' + stamp
  );
  const photoPassengerListUrl = resolvePhotoSlot(
    target ? target.photoPassengerListUrl : '',
    payload.photoPassengerListData,
    Boolean(payload.photoPassengerListClear),
    id + platePart + '_passengers_' + stamp
  );
  const photoIdCardUrl = resolvePhotoSlot(
    target ? target.photoIdCardUrl : '',
    payload.photoIdCardData,
    Boolean(payload.photoIdCardClear),
    id + platePart + '_idcard_' + stamp
  );

  const safePhone = phone ? ("'" + phone.replace(/^'+/, '')) : '';
  const safeDriverPhone = driverPhone ? ("'" + driverPhone.replace(/^'+/, '')) : '';

  if (target) {
    sheet.getRange(target.rowNumber, 3, 1, 12).setValues([[
      vanType, departDate, returnDate, fullName, safePhone, coordinator,
      pickupPoint, reimburse, amount, plaqueLevel, docStatus, note
    ]]);
    sheet.getRange(target.rowNumber, 16, 1, 8).setValues([[
      vehiclePlate, driverName, safeDriverPhone, passengerCount || '',
      photoFaceUrl, photoDocUrl, photoPassengerListUrl, photoIdCardUrl
    ]]);
  } else {
    const timestamp = formatThaiTimestamp(new Date());
    sheet.appendRow([
      id, timestamp, vanType, departDate, returnDate,
      fullName, safePhone, coordinator, pickupPoint, reimburse,
      amount, plaqueLevel, docStatus, note, 'active',
      vehiclePlate, driverName, safeDriverPhone, passengerCount || '',
      photoFaceUrl, photoDocUrl, photoPassengerListUrl, photoIdCardUrl
    ]);
  }

  syncLeaderDisplaySheet(ss);
  return buildAdminData(ss);
}

function handleAdminUpdateLeader(ss, payload) {
  const id = cleanStr(payload.id);
  const rows = readLeaderRows(ss);
  const target = rows.find(function (r) { return r.id === id; });
  if (!target) throw new Error('ไม่พบข้อมูลผู้นำรถรหัส ' + id);

  const vanType = cleanStr(payload.vanType != null ? payload.vanType : target.vanType);
  const departDate = Number(payload.departDate || target.departDate);
  const returnDate = Number(payload.returnDate || target.returnDate);
  if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

  const fullName = cleanStr(payload.fullName != null ? payload.fullName : target.fullName);
  const phone = cleanStr(payload.phone != null ? payload.phone : target.phone);
  const coordinator = cleanStr(payload.coordinator != null ? payload.coordinator : target.coordinator);
  const pickupPoint = cleanStr(payload.pickupPoint != null ? payload.pickupPoint : target.pickupPoint);
  const reimburse = cleanStr(payload.reimburse != null ? payload.reimburse : target.reimburse) === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
  let amount = reimburse === 'เบิก' ? Number(payload.amount != null ? payload.amount : target.amount) : 0;
  if (reimburse === 'เบิก' && amount > CONFIG.MAX_REIMBURSEMENT) {
    throw new Error('เบิกค่ารถได้ไม่เกิน ' + CONFIG.MAX_REIMBURSEMENT.toLocaleString() + ' บาท');
  }
  const plaqueLevel = reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000';
  const docStatus = cleanStr(payload.docStatus != null ? payload.docStatus : target.docStatus);
  const note = cleanStr(payload.note != null ? payload.note : target.note);

  const safePhone = phone ? ("'" + phone.replace(/^'+/, '')) : '';
  const sheet = ensureDbSheets(ss).leader;
  sheet.getRange(target.rowNumber, 3, 1, 12).setValues([[
    vanType, departDate, returnDate, fullName, safePhone, coordinator,
    pickupPoint, reimburse, amount, plaqueLevel, docStatus, note
  ]]);

  syncLeaderDisplaySheet(ss);
  return buildAdminData(ss);
}

function handleAdminDeleteLeader(ss, id) {
  const rows = readLeaderRows(ss);
  const target = rows.find(function (r) { return r.id === cleanStr(id); });
  if (!target) throw new Error('ไม่พบข้อมูลผู้นำรถรหัส ' + id);

  const sheet = ensureDbSheets(ss).leader;
  sheet.getRange(target.rowNumber, 15).setValue('cancelled');

  syncLeaderDisplaySheet(ss);
}

// ============================================================
// Resequence & Sync Display Tabs (รถส่วนกลาง 21–27 และ ผู้นำรถ)
// ============================================================
function resequenceDay(ss, day) {
  const sheet = ensureDbSheets(ss).central;
  const rows = readCentralRows(ss).filter(function (r) {
    return r.status === 'active' && r.departDate === Number(day);
  });

  for (let i = 0; i < rows.length; i++) {
    const vanNo = Math.floor(i / CONFIG.SEATS_PER_VAN) + 1;
    const seatNo = (i % CONFIG.SEATS_PER_VAN) + 1;
    sheet.getRange(rows[i].rowNumber, 6, 1, 2).setValues([[vanNo, seatNo]]);
  }
}

function syncAllDisplaySheets(ss) {
  CONFIG.DAYS.forEach(function (day) {
    syncCentralDisplaySheet(ss, day);
  });
  syncLeaderDisplaySheet(ss);
}

function syncCentralDisplaySheet(ss, day) {
  const sheetName = CONFIG.SHEETS.DISPLAY_CENTRAL_PREFIX + day;
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  const activeRows = readCentralRows(ss).filter(function (r) {
    return r.status === 'active' && r.departDate === Number(day);
  });

  const totalVans = Math.max(1, Math.ceil(activeRows.length / CONFIG.SEATS_PER_VAN));
  const departureTime = CONFIG.DEPARTURE_TIMES[day] || '07.30 – 16.30 น.';

  // Build rows for columns A..E without touching columns outside A..E
  const output = [];
  output.push(['', 'สมโภชองค์พระประธาน วันที่ ' + day + ' ธันวาคม 2569', '', '', '']);
  output.push(['', 'รถตู้ส่วนกลาง ออกจาก หอฉัน เวลา ' + departureTime, '', '', '']);

  const vanTitleRows = [];
  const headerRows = [];

  for (let v = 1; v <= totalVans; v++) {
    const startNo = (v - 1) * CONFIG.SEATS_PER_VAN + 1;
    const endNo = v * CONFIG.SEATS_PER_VAN;
    const vanPassengers = activeRows.slice((v - 1) * CONFIG.SEATS_PER_VAN, v * CONFIG.SEATS_PER_VAN);
    vanTitleRows.push(output.length + 1);
    const statusLabel = vanPassengers.length >= CONFIG.SEATS_PER_VAN
      ? 'เต็ม'
      : ('ว่าง ' + (CONFIG.SEATS_PER_VAN - vanPassengers.length));
    output.push([
      '',
      'คันที่ ' + v + ' (ลำดับที่ ' + startNo + '–' + endNo + ' • ' + vanPassengers.length + '/' + CONFIG.SEATS_PER_VAN + ' คน ' + statusLabel + ')',
      '', '', ''
    ]);

    headerRows.push(output.length + 1);
    output.push(['ลำดับที่', 'ชื่อ-สกุล', 'เบอร์โทร', 'พักค้าง', 'ผู้ประสานงาน']);

    for (let s = 1; s <= CONFIG.SEATS_PER_VAN; s++) {
      const globalNo = startNo + s - 1;
      const p = vanPassengers[s - 1];
      if (p) {
        output.push([globalNo, p.fullName, p.phone ? ("'" + p.phone.replace(/^'+/, '')) : '', p.stayRange, p.coordinator]);
      } else {
        output.push([globalNo, '', '', '', '']);
      }
    }
    output.push(['', '', '', '', '']);
  }

  // Clear previous rows in A1:E200 (safe range for display columns only)
  const clearRows = Math.max(sheet.getLastRow(), output.length + 20, 60);
  sheet.getRange(1, 1, clearRows, 5).clearContent().setBackground(null).setBorder(false, false, false, false, false, false);

  sheet.getRange(1, 1, output.length, 5).setValues(output);

  // Clean ceremonial formatting
  sheet.getRange(1, 2).setFontWeight('bold').setFontSize(13).setFontColor('#7A4B00');
  sheet.getRange(2, 2).setFontWeight('bold').setFontSize(11).setFontColor('#8B1E1E');

  vanTitleRows.forEach(function (rowIdx) {
    sheet.getRange(rowIdx, 1, 1, 5).setBackground('#FFF3D6').setFontWeight('bold').setFontColor('#7A4B00');
  });

  headerRows.forEach(function (rowIdx) {
    sheet.getRange(rowIdx, 1, 1, 5)
      .setBackground('#8B1E1E')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');
    // Apply borders to the 10-seat block below header
    sheet.getRange(rowIdx, 1, CONFIG.SEATS_PER_VAN + 1, 5)
      .setBorder(true, true, true, true, true, true, '#D9C29C', SpreadsheetApp.BorderStyle.SOLID);
  });
}

function syncLeaderDisplaySheet(ss) {
  let sheet = ss.getSheetByName(CONFIG.SHEETS.DISPLAY_LEADER);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEETS.DISPLAY_LEADER);
  }

  const activeLeaders = readLeaderRows(ss).filter(function (r) {
    return r.status === 'active';
  });

  const headers = [
    'ลำดับที่', 'รถตู้', 'วันที่เดินทางไป', 'ชื่อ-สกุล', 'เบอร์โทร',
    'ผู้ประสานงาน', 'จุดออกรถ', 'การเบิก', 'เบิกจริง',
    'วันที่เดินทางกลับ', 'สิทธิ์แผ่นจารึก', 'สถานะเอกสาร'
  ];

  const output = [headers];
  activeLeaders.forEach(function (r, idx) {
    output.push([
      idx + 1,
      r.vanType,
      r.departDate,
      r.fullName,
      r.phone,
      r.coordinator,
      r.pickupPoint,
      r.reimburse,
      r.reimburse === 'เบิก' ? r.amount : '',
      r.returnDate,
      r.plaqueLevel,
      r.docStatus
    ]);
  });

  // Only clear columns A..L so reference columns on the right (Q..U) remain untouched!
  const clearRows = Math.max(sheet.getLastRow(), output.length + 20, 60);
  sheet.getRange(1, 1, clearRows, 12).clearContent();
  sheet.getRange(1, 1, output.length, 12).setValues(output);

  sheet.getRange(1, 1, 1, 12)
    .setBackground('#8B1E1E')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setHorizontalAlignment('center');

  if (output.length > 1) {
    sheet.getRange(2, 9, output.length - 1, 1).setNumberFormat('#,##0.00');
  }
}
