/**
 * ระบบจองรถตู้ งานสมโภชองค์พระประธาน 21–27 ธันวาคม พ.ศ. 2569
 * รองรับการทำงานทั้งแบบเชื่อมต่อ Google Apps Script API จริง
 * และโหมดทดสอบ (Local Demo) ด้วยข้อมูลตั้งต้นจากชีตจริงเมื่อยังไม่ได้ใส่ APPS_SCRIPT_URL
 */

(function () {
  'use strict';

  const CFG = window.VAN_CONFIG;
  const IS_LIVE = Boolean(CFG.APPS_SCRIPT_URL && CFG.APPS_SCRIPT_URL.trim());
  const DEMO_STORAGE_KEY = 'van_prompt_demo_db_v1';
  const ADMIN_PIN_SESSION_KEY = 'van_prompt_admin_pin';

  const state = {
    view: 'home',
    selectedCentralDay: 21,
    publicSummary: null,
    settings: getDefaultEventSettings(),
    adminPin: sessionStorage.getItem(ADMIN_PIN_SESSION_KEY) || '',
    adminData: null,
    adminTab: 'daily'
  };

  function getDefaultEventSettings() {
    const ev = CFG.EVENT || {};
    return {
      title: ev.title || 'งานบุญประจำปี',
      shortTitle: ev.shortTitle || 'จองรถตู้ร่วมงานบุญ',
      subtitle: ev.subtitle || 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
      badgeText: ev.badgeText || '✨ ระบบลงชื่อเดินทางร่วมงานบุญ',
      dateRange: ev.dateRange || '',
      venue: ev.venue || '',
      vanInfoTitle: ev.vanInfoTitle || 'การจัดรถตู้มาร่วมงานบุญ',
      vanPhone: ev.vanPhone || '098-658-8284',
      eventPhones: Array.isArray(ev.eventPhones) ? ev.eventPhones.join(', ') : String(ev.eventPhones || ''),
      heroImage: ev.heroImage || 'Picture/card1.jpg',
      vanInfoImage: ev.vanInfoImage || 'Picture/1.png',
      seatsPerVan: CFG.SEATS_PER_VAN || 10,
      maxReimbursement: CFG.MAX_REIMBURSEMENT || 3000,
      plannedBudget: CFG.PLANNED_BUDGET || 88200
    };
  }

  // ============================================================
  // Initial Demo Seed (ข้อมูลจริงปัจจุบันจาก Google Sheets)
  // ============================================================
  function getInitialDemoDb() {
    return {
      centralBookings: [
        { id: 'CV-21-001', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 1, fullName: 'สุวรรณา', phone: '095-56-20595', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-002', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 2, fullName: 'สุวดี', phone: '081-037-0382', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-003', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 3, fullName: 'ปรียธรณ์', phone: '086-431-8679', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-004', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 4, fullName: 'แม่ชีมณีรัตน์', phone: '082-231-6554', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-005', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 5, fullName: 'เพ็ญศรี จวนกระจ่าง', phone: '065-669-0951', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-006', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 6, fullName: 'อภิญญา กิติมหาคุณ', phone: '096-92-37234', coordinator: 'โยมแม่สุวรรณา', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-007', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 7, fullName: 'มาลัย คำภูทูล', phone: '094-665-7492', coordinator: 'อ้อม', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-008', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 8, fullName: 'สมศิริ ทนสุนันท์', phone: '064-4303952', coordinator: 'อ้อม', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-21-009', timestamp: '2026-12-12 00:00:00', departDate: 21, returnDate: 27, stayRange: '21-27', vanNo: 1, seatNo: 9, fullName: 'สายใจ', phone: '', coordinator: '', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'CV-27-001', timestamp: '2026-12-12 00:00:00', departDate: 27, returnDate: 27, stayRange: 'ไป-กลับ', vanNo: 1, seatNo: 1, fullName: 'อัญชลี มนุญศิลป์', phone: '093-0156815', coordinator: '', note: 'นำเข้าจากชีตเดิม', status: 'active' }
      ],
      leaderBookings: [
        { id: 'LD-001', timestamp: '2026-12-12 00:00:00', vanType: 'รถตู้ 15 ที่นั่ง', departDate: 27, returnDate: 27, fullName: 'ฐิตาภรณ์ พิลาคง', phone: '098-5164963', coordinator: 'พระมหาอภิชาติ', pickupPoint: 'ศูนย์ปฏิบัติธรรมบางซื่อ', reimburse: 'เบิก', amount: 3000, plaqueLevel: 'แผ่นจารึกระดับ 1,000', docStatus: 'รอรับเอกสาร', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'LD-002', timestamp: '2026-12-12 00:00:00', vanType: 'รถตู้ 10 ที่นั่ง', departDate: 27, returnDate: 27, fullName: 'นันทิยา จอมนงค์', phone: '089-7006753', coordinator: 'กมลวรรณ', pickupPoint: 'คลองเตย กทม.', reimburse: 'เบิก', amount: 2500, plaqueLevel: 'แผ่นจารึกระดับ 1,000', docStatus: 'รอรับเอกสาร', note: 'นำเข้าจากชีตเดิม', status: 'active' },
        { id: 'LD-003', timestamp: '2026-12-12 00:00:00', vanType: 'รถตู้ 10 ที่นั่ง', departDate: 27, returnDate: 27, fullName: 'พระมหาอภิชาติ ฌานสุโภ', phone: '089-4410990', coordinator: 'พระมหาอภิชาติ', pickupPoint: 'บ้านท่าเสา จ.นครปฐม', reimburse: 'ไม่เบิก', amount: 0, plaqueLevel: 'แผ่นจารึกระดับ 3,000', docStatus: 'ไม่ต้องเบิก', note: 'นำเข้าจากชีตเดิม', status: 'active' }
      ]
    };
  }

  function loadDemoDb() {
    try {
      const raw = localStorage.getItem(DEMO_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      // ignore storage errors
    }
    const seed = getInitialDemoDb();
    saveDemoDb(seed);
    return seed;
  }

  function saveDemoDb(db) {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      // ignore storage errors
    }
  }

  function resequenceDemoDay(db, day) {
    const active = db.centralBookings.filter((r) => r.status === 'active' && Number(r.departDate) === Number(day));
    active.forEach((r, idx) => {
      r.vanNo = Math.floor(idx / CFG.SEATS_PER_VAN) + 1;
      r.seatNo = (idx % CFG.SEATS_PER_VAN) + 1;
    });
  }

  function buildDemoPublicSummary(db) {
    const activeCentral = db.centralBookings.filter((r) => r.status === 'active');
    const activeLeaders = db.leaderBookings.filter((r) => r.status === 'active');

    const days = CFG.DAYS.map((d) => {
      const count = activeCentral.filter((r) => Number(r.departDate) === d.day).length;
      const vansCount = count === 0 ? 0 : Math.ceil(count / CFG.SEATS_PER_VAN);
      const nextVanNo = Math.floor(count / CFG.SEATS_PER_VAN) + 1;
      const usedInCurrent = count % CFG.SEATS_PER_VAN;
      const leaderCount = activeLeaders.filter((r) => Number(r.departDate) === d.day).length;
      return {
        day: d.day,
        departureTime: d.departureTime,
        centralCount: count,
        vansCount,
        nextVanNo,
        nextSeatNo: usedInCurrent + 1,
        seatsLeftInCurrentVan: CFG.SEATS_PER_VAN - usedInCurrent,
        leaderCount
      };
    });

    return {
      updatedAt: new Date().toLocaleString('th-TH'),
      seatsPerVan: CFG.SEATS_PER_VAN,
      totalCentralPassengers: activeCentral.length,
      totalCentralVans: days.reduce((sum, d) => sum + d.vansCount, 0),
      totalLeaderVans: activeLeaders.length,
      days,
      settings: db.settings ? { ...getDefaultEventSettings(), ...db.settings } : getDefaultEventSettings()
    };
  }

  function buildDemoAdminData(db) {
    const summary = buildDemoPublicSummary(db);
    const central = db.centralBookings.filter((r) => r.status === 'active');
    const leaders = db.leaderBookings.filter((r) => r.status === 'active');
    const totalLeaderReimburse = leaders.reduce((s, r) => s + (r.reimburse === 'เบิก' ? Number(r.amount || 0) : 0), 0);
    return {
      summary,
      budget: {
        plannedBudget: CFG.PLANNED_BUDGET,
        totalLeaderReimburse,
        reimburseCount: leaders.filter((r) => r.reimburse === 'เบิก').length,
        nonReimburseCount: leaders.filter((r) => r.reimburse !== 'เบิก').length
      },
      centralBookings: central,
      leaderBookings: leaders
    };
  }

  // ============================================================
  // Unified API Client (Live Google Apps Script OR Demo Local)
  // ============================================================
  async function apiGet(action) {
    if (!IS_LIVE) {
      const db = loadDemoDb();
      if (action === 'publicSummary') return buildDemoPublicSummary(db);
      throw new Error('Unknown action');
    }

    const url = CFG.APPS_SCRIPT_URL + (CFG.APPS_SCRIPT_URL.includes('?') ? '&' : '?') + 'action=' + encodeURIComponent(action);
    const res = await fetch(url, { method: 'GET', redirect: 'follow' });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'เกิดข้อผิดพลาดในการโหลดข้อมูล');
    return json.data;
  }

  async function apiPost(payload) {
    if (!IS_LIVE) {
      return handleDemoPost(payload);
    }

    // ใช้ text/plain เพื่อหลีกเลี่ยง CORS Preflight กับ Google Apps Script Web App
    const res = await fetch(CFG.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    return json.data;
  }

  function handleDemoPost(payload) {
    const db = loadDemoDb();
    const action = payload.action;
    const nowStr = new Date().toLocaleString('sv-SE');

    if (action === 'bookCentral') {
      const departDate = Number(payload.departDate);
      const returnDate = Number(payload.returnDate);
      if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

      const activeDay = db.centralBookings.filter((r) => r.status === 'active' && Number(r.departDate) === departDate);
      const vanNo = Math.floor(activeDay.length / CFG.SEATS_PER_VAN) + 1;
      const seatNo = (activeDay.length % CFG.SEATS_PER_VAN) + 1;
      const seq = db.centralBookings.filter((r) => Number(r.departDate) === departDate).length + 1;
      const id = 'CV-' + departDate + '-' + String(seq).padStart(3, '0');
      const stayRange = departDate === returnDate ? 'ไป-กลับ' : `${departDate}-${returnDate}`;
      const dayMeta = getDayMeta(departDate);

      const record = {
        id,
        timestamp: nowStr,
        departDate,
        returnDate,
        stayRange,
        vanNo,
        seatNo,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        coordinator: payload.coordinator.trim(),
        note: (payload.note || '').trim(),
        status: 'active'
      };
      db.centralBookings.push(record);
      saveDemoDb(db);
      return { ...record, departureTime: dayMeta.departureTime, summary: buildDemoPublicSummary(db) };
    }

    if (action === 'bookLeader') {
      const departDate = Number(payload.departDate);
      const returnDate = Number(payload.returnDate);
      if (returnDate < departDate) throw new Error('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป');

      const reimburse = payload.reimburse === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
      const amount = reimburse === 'เบิก' ? Number(payload.amount || 0) : 0;
      if (reimburse === 'เบิก' && (amount <= 0 || amount > CFG.MAX_REIMBURSEMENT)) {
        throw new Error(`จำนวนเงินเบิกต้องอยู่ระหว่าง 1 – ${CFG.MAX_REIMBURSEMENT.toLocaleString()} บาท`);
      }

      const id = 'LD-' + String(db.leaderBookings.length + 1).padStart(3, '0');
      const record = {
        id,
        timestamp: nowStr,
        vanType: payload.vanType || 'รถตู้ 10 ที่นั่ง',
        departDate,
        returnDate,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        coordinator: payload.coordinator.trim(),
        pickupPoint: payload.pickupPoint.trim(),
        reimburse,
        amount,
        plaqueLevel: reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000',
        docStatus: reimburse === 'เบิก' ? 'รอรับเอกสาร' : 'ไม่ต้องเบิก',
        note: (payload.note || '').trim(),
        status: 'active'
      };
      db.leaderBookings.push(record);
      saveDemoDb(db);
      return { ...record, summary: buildDemoPublicSummary(db) };
    }

    if (action.startsWith('admin')) {
      if (String(payload.pin || '').trim() !== String(CFG.DEMO_ADMIN_PIN)) {
        throw new Error('รหัส PIN ผู้ดูแลระบบไม่ถูกต้อง (โหมดทดสอบใช้ 2569)');
      }

      if (action === 'adminData') {
        return buildDemoAdminData(db);
      }

      if (action === 'adminUpdateCentral') {
        const row = db.centralBookings.find((r) => r.id === payload.id);
        if (!row) throw new Error('ไม่พบรายการที่ต้องการแก้ไข');
        const oldDay = row.departDate;
        row.departDate = Number(payload.departDate);
        row.returnDate = Number(payload.returnDate);
        row.stayRange = row.departDate === row.returnDate ? 'ไป-กลับ' : `${row.departDate}-${row.returnDate}`;
        row.fullName = payload.fullName.trim();
        row.phone = payload.phone.trim();
        row.coordinator = payload.coordinator.trim();
        row.note = (payload.note || '').trim();
        resequenceDemoDay(db, oldDay);
        if (oldDay !== row.departDate) resequenceDemoDay(db, row.departDate);
        saveDemoDb(db);
        return buildDemoAdminData(db);
      }

      if (action === 'adminDeleteCentral') {
        const row = db.centralBookings.find((r) => r.id === payload.id);
        if (!row) throw new Error('ไม่พบรายการที่ต้องการยกเลิก');
        row.status = 'cancelled';
        resequenceDemoDay(db, row.departDate);
        saveDemoDb(db);
        return true;
      }

      if (action === 'adminUpdateLeader') {
        const row = db.leaderBookings.find((r) => r.id === payload.id);
        if (!row) throw new Error('ไม่พบข้อมูลผู้นำรถ');
        if (payload.vanType !== undefined) row.vanType = payload.vanType;
        if (payload.departDate !== undefined) row.departDate = Number(payload.departDate);
        if (payload.returnDate !== undefined) row.returnDate = Number(payload.returnDate);
        if (payload.fullName !== undefined) row.fullName = payload.fullName.trim();
        if (payload.phone !== undefined) row.phone = payload.phone.trim();
        if (payload.coordinator !== undefined) row.coordinator = payload.coordinator.trim();
        if (payload.pickupPoint !== undefined) row.pickupPoint = payload.pickupPoint.trim();
        if (payload.reimburse !== undefined) {
          row.reimburse = payload.reimburse === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
          row.plaqueLevel = row.reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000';
        }
        if (payload.amount !== undefined) {
          row.amount = row.reimburse === 'เบิก' ? Number(payload.amount || 0) : 0;
        }
        if (payload.docStatus !== undefined) row.docStatus = payload.docStatus;
        if (payload.note !== undefined) row.note = payload.note.trim();
        saveDemoDb(db);
        return buildDemoAdminData(db);
      }

      if (action === 'adminSaveLeaderReimbursement') {
        const incomingId = (payload.id || '').trim();
        let row = incomingId ? db.leaderBookings.find((r) => r.id === incomingId) : null;
        const reimburse = payload.reimburse === 'เบิก' ? 'เบิก' : 'ไม่เบิก';
        const amount = reimburse === 'เบิก' ? Number(payload.amount || 0) : 0;
        const plaqueLevel = reimburse === 'เบิก' ? 'แผ่นจารึกระดับ 1,000' : 'แผ่นจารึกระดับ 3,000';
        const resolveDemoPhoto = (oldUrl, newData, cleared) => {
          if (newData) return newData;
          if (cleared) return '';
          return oldUrl || '';
        };

        if (!row) {
          const newId = 'LD-' + String(db.leaderBookings.length + 1).padStart(3, '0');
          row = {
            id: newId,
            timestamp: nowStr,
            status: 'active',
            photoFaceUrl: '',
            photoDocUrl: '',
            photoIdCardUrl: '',
            photoPassengerListUrl: ''
          };
          db.leaderBookings.push(row);
        }

        row.vanType = payload.vanType || 'รถตู้ 10 ที่นั่ง';
        row.departDate = Number(payload.departDate || 27);
        row.returnDate = Number(payload.returnDate || row.departDate);
        row.fullName = (payload.fullName || '').trim();
        row.phone = (payload.phone || '').trim();
        row.coordinator = (payload.coordinator || '').trim();
        row.pickupPoint = (payload.pickupPoint || '').trim();
        row.vehiclePlate = (payload.vehiclePlate || '').trim();
        row.driverName = (payload.driverName || '').trim();
        row.driverPhone = (payload.driverPhone || '').trim();
        row.passengerCount = Number(payload.passengerCount || 0) || 0;
        row.reimburse = reimburse;
        row.amount = amount;
        row.plaqueLevel = plaqueLevel;
        row.docStatus = payload.docStatus || (reimburse === 'เบิก' ? 'ตรวจรับแล้ว' : 'ไม่ต้องเบิก');
        row.note = (payload.note || '').trim();
        row.photoFaceUrl = resolveDemoPhoto(row.photoFaceUrl, payload.photoFaceData, payload.photoFaceClear);
        row.photoDocUrl = resolveDemoPhoto(row.photoDocUrl, payload.photoDocData, payload.photoDocClear);
        row.photoIdCardUrl = resolveDemoPhoto(row.photoIdCardUrl, payload.photoIdCardData, payload.photoIdCardClear);
        row.photoPassengerListUrl = resolveDemoPhoto(row.photoPassengerListUrl, payload.photoPassengerListData, payload.photoPassengerListClear);

        saveDemoDb(db);
        return buildDemoAdminData(db);
      }

      if (action === 'adminDeleteLeader') {
        const row = db.leaderBookings.find((r) => r.id === payload.id);
        if (!row) throw new Error('ไม่พบข้อมูลผู้นำรถ');
        row.status = 'cancelled';
        saveDemoDb(db);
        return true;
      }

      if (action === 'adminSyncAll') {
        return { syncedAt: nowStr };
      }

      if (action === 'adminSaveSettings') {
        db.settings = { ...getDefaultEventSettings(), ...(db.settings || {}), ...(payload.settings || {}) };
        saveDemoDb(db);
        return { settings: db.settings, summary: buildDemoPublicSummary(db) };
      }
    }

    throw new Error('Unknown action: ' + action);
  }

  // ============================================================
  // Helpers
  // ============================================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDayMeta(day) {
    return CFG.DAYS.find((d) => d.day === Number(day)) || CFG.DAYS[0];
  }

  function formatVanBreakdown(count) {
    const n = Number(count || 0);
    const cap = CFG.SEATS_PER_VAN;
    if (n <= 0) return 'ยังไม่มีผู้ลงชื่อ';
    if (n < cap) return `คันที่ 1 มีแล้ว ${n} คน (ว่าง ${cap - n})`;
    const fullVans = Math.floor(n / cap);
    const rem = n % cap;
    if (rem === 0) return `${fullVans} คันเต็ม (${n} คน)`;
    return `${fullVans} คันเต็ม + คันที่ ${fullVans + 1} มีแล้ว ${rem} คน`;
  }

  function calcVansCount(count) {
    const n = Number(count || 0);
    return n <= 0 ? 0 : Math.ceil(n / CFG.SEATS_PER_VAN);
  }

  function parseLeaderDocs(row) {
    const rawStatus = String(row.docStatus || '');
    const rawNote = String(row.note || '');
    const hasBracketInStatus = rawStatus.includes('[');
    const source = hasBracketInStatus ? rawStatus : `${rawStatus} ${rawNote}`;
    const vanCopy = source.includes('สำเนารถตู้ ✓');
    const idCopy = source.includes('บัตร ปชช./ใบขับขี่ ✓') || source.includes('บัตร/ใบขับขี่ ✓');
    const baseStatus = rawStatus.replace(/\s*\[.*\]\s*$/, '').trim() || (row.reimburse === 'เบิก' ? 'รอรับเอกสาร' : 'ไม่ต้องเบิก');
    return { baseStatus, vanCopy, idCopy };
  }

  function formatLeaderDocStatus(baseStatus, vanCopy, idCopy) {
    const parts = [];
    if (vanCopy) parts.push('สำเนารถตู้ ✓');
    if (idCopy) parts.push('บัตร ปชช./ใบขับขี่ ✓');
    return parts.length > 0 ? `${baseStatus} [${parts.join(', ')}]` : baseStatus;
  }

  function getDaySummary(day) {
    if (!state.publicSummary) {
      return {
        day: Number(day),
        departureTime: getDayMeta(day).departureTime,
        centralCount: 0,
        vansCount: 0,
        nextVanNo: 1,
        nextSeatNo: 1,
        seatsLeftInCurrentVan: CFG.SEATS_PER_VAN,
        leaderCount: 0
      };
    }
    return state.publicSummary.days.find((d) => Number(d.day) === Number(day));
  }

  let toastTimer = null;
  function showToast(msg, type = 'info') {
    const el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show' + (type === 'error' ? ' error' : type === 'success' ? ' success' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 3400);
  }

  function populateDaySelect(selectEl, selectedDay, minDay = 21) {
    const currentVal = Number(selectedDay || selectEl.value || minDay);
    selectEl.innerHTML = CFG.DAYS
      .filter((d) => d.day >= Number(minDay))
      .map((d) => `<option value="${d.day}">${d.dateLabel} (${d.weekday}) — ${d.ceremony}</option>`)
      .join('');
    const valid = currentVal >= minDay ? currentVal : minDay;
    selectEl.value = String(valid);
  }

  // ============================================================
  // Navigation & Views
  // ============================================================
  function switchView(viewName, options = {}) {
    state.view = viewName;

    $$('.view').forEach((v) => v.classList.remove('active'));
    const target = $(`#view-${viewName}`);
    if (target) target.classList.add('active');

    $$('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    if (viewName === 'central') {
      if (options.day) state.selectedCentralDay = Number(options.day);
      syncCentralFormWithDay(state.selectedCentralDay);
    }

    if (viewName === 'admin') {
      if (state.adminPin) {
        loadAdminData(state.adminPin);
      } else {
        $('#adminLoginPanel').classList.remove('hidden');
        $('#adminDashboard').classList.add('hidden');
      }
    }

    if (window.location.hash !== '#' + viewName) {
      history.replaceState(null, '', '#' + viewName);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyEventSettings(incoming) {
    const s = { ...state.settings, ...(incoming || {}) };
    state.settings = s;

    if (Number(s.maxReimbursement) > 0) CFG.MAX_REIMBURSEMENT = Number(s.maxReimbursement);
    if (Number(s.plannedBudget) > 0) CFG.PLANNED_BUDGET = Number(s.plannedBudget);

    document.title = `จองรถตู้ ${s.title}`;
    const setText = (sel, txt) => {
      const el = $(sel);
      if (el && txt != null) el.textContent = txt;
    };

    setText('#navShortTitle', s.shortTitle);
    setText('#navSubtitle', s.subtitle);
    setText('#heroBadge', s.badgeText);
    setText('#heroTitle', s.title);
    setText('#heroDateRange', s.dateRange);
    setText('#heroVenue', s.venue);
    setText('#vanInfoHeading', s.vanInfoTitle);
    setText('#vanRuleMaxReimburse', Number(s.maxReimbursement || 3000).toLocaleString());
    setText('#footerEventTitle', s.title);
    setText('#footerDateRange', s.dateRange);
    setText('#footerEventVenue', `${s.venue} • สอบถามเรื่องรถตู้ โทร. ${s.vanPhone}`);

    if (s.heroImage) {
      if ($('#heroPosterImg')) $('#heroPosterImg').src = s.heroImage;
      if ($('#heroPosterWrap')) {
        $('#heroPosterWrap').dataset.lightbox = s.heroImage;
        $('#heroPosterWrap').dataset.caption = `${s.title} (${s.dateRange})`;
      }
    }

    if (s.vanInfoImage) {
      if ($('#vanInfoImg')) $('#vanInfoImg').src = s.vanInfoImage;
      if ($('#vanInfoImgWrap')) {
        $('#vanInfoImgWrap').dataset.lightbox = s.vanInfoImage;
        $('#vanInfoImgWrap').dataset.caption = s.vanInfoTitle;
      }
    }

    const contactRow = $('#contactRow');
    if (contactRow) {
      const chips = [];
      if (s.vanPhone) {
        const cleanTel = String(s.vanPhone).replace(/[^0-9+]/g, '');
        chips.push(`<a href="tel:${escapeHtml(cleanTel)}" class="phone-chip">📞 สอบถามเรื่องรถตู้: ${escapeHtml(s.vanPhone)}</a>`);
      }
      const eventPhonesList = String(s.eventPhones || '').split(',').map((p) => p.trim()).filter(Boolean);
      eventPhonesList.forEach((ph, idx) => {
        const cleanTel = ph.replace(/[^0-9+]/g, '');
        const prefix = idx === 0 ? 'สอบถามงานบุญ: ' : '';
        chips.push(`<a href="tel:${escapeHtml(cleanTel)}" class="phone-chip">📞 ${prefix}${escapeHtml(ph)}</a>`);
      });
      contactRow.innerHTML = chips.join('');
    }
  }

  function renderSettingsTab() {
    const presetWrap = $('#presetButtons');
    if (presetWrap && Array.isArray(CFG.EVENT_PRESETS)) {
      presetWrap.innerHTML = CFG.EVENT_PRESETS.map((p) => `
        <button type="button" class="btn btn-outline btn-sm" data-apply-preset="${escapeHtml(p.id)}">${escapeHtml(p.label)}</button>
      `).join('');
    }

    const s = state.settings;
    const setVal = (sel, val) => {
      const el = $(sel);
      if (el) el.value = val == null ? '' : String(val);
    };
    setVal('#setTitle', s.title);
    setVal('#setShortTitle', s.shortTitle);
    setVal('#setBadgeText', s.badgeText);
    setVal('#setSubtitle', s.subtitle);
    setVal('#setDateRange', s.dateRange);
    setVal('#setVanInfoTitle', s.vanInfoTitle);
    setVal('#setVenue', s.venue);
    setVal('#setVanPhone', s.vanPhone);
    setVal('#setEventPhones', s.eventPhones);
    setVal('#setHeroImage', s.heroImage);
    setVal('#setVanInfoImage', s.vanInfoImage);
    setVal('#setMaxReimburse', s.maxReimbursement);
    setVal('#setPlannedBudget', s.plannedBudget);
  }

  function readSettingsFromForm() {
    return {
      title: $('#setTitle').value.trim(),
      shortTitle: $('#setShortTitle').value.trim(),
      badgeText: $('#setBadgeText').value.trim(),
      subtitle: $('#setSubtitle').value.trim(),
      dateRange: $('#setDateRange').value.trim(),
      vanInfoTitle: $('#setVanInfoTitle').value.trim(),
      venue: $('#setVenue').value.trim(),
      vanPhone: $('#setVanPhone').value.trim(),
      eventPhones: $('#setEventPhones').value.trim(),
      heroImage: $('#setHeroImage').value.trim() || 'Picture/card1.jpg',
      vanInfoImage: $('#setVanInfoImage').value.trim() || 'Picture/1.png',
      maxReimbursement: Number($('#setMaxReimburse').value || 3000),
      plannedBudget: Number($('#setPlannedBudget').value || 88200)
    };
  }

  // ============================================================
  // Render Home View
  // ============================================================
  function renderHome() {
    const sum = state.publicSummary;
    if (sum) {
      $('#heroCentralCount').textContent = `${sum.totalCentralPassengers} คน`;
      $('#heroCentralVans').textContent = `${sum.totalCentralVans} คัน`;
      $('#heroLeaderCount').textContent = `${sum.totalLeaderVans} คัน`;
    }

    // Update Home Date Select options with live counts
    const homeSelect = $('#homeDateSelect');
    const prev = homeSelect.value || String(state.selectedCentralDay);
    homeSelect.innerHTML = CFG.DAYS.map((d) => {
      const ds = getDaySummary(d.day);
      return `<option value="${d.day}">วันที่ ${d.day} ธ.ค. (${d.weekday}) • ลงชื่อแล้ว ${ds.centralCount} คน (คันที่ ${ds.nextVanNo})</option>`;
    }).join('');
    homeSelect.value = prev;
    renderHomeDateHint();

    // Render 7 Daily Schedule Cards
    const grid = $('#scheduleGrid');
    grid.innerHTML = CFG.DAYS.map((d) => {
      const ds = getDaySummary(d.day);
      const usedInVan = ds.centralCount % CFG.SEATS_PER_VAN;
      const displayUsed = ds.centralCount > 0 && usedInVan === 0 ? CFG.SEATS_PER_VAN : usedInVan;
      const pct = Math.min(100, Math.round((displayUsed / CFG.SEATS_PER_VAN) * 100));
      const statusText = formatVanBreakdown(ds.centralCount);

      return `
        <article class="day-card">
          <div class="day-card-media" data-lightbox="${d.image}" data-caption="${escapeHtml(d.fullDate + ' — ' + d.ceremony)}">
            <img src="${d.image}" alt="${escapeHtml(d.fullDate)}" loading="lazy" />
            <span class="day-pill">${escapeHtml(d.pillLabel || d.dateLabel)}</span>
            <span class="zoom-hint">🔍 ขยาย</span>
          </div>
          <div class="day-card-body">
            <h3 class="day-card-title">${escapeHtml(d.ceremony)}</h3>
            <div class="day-card-meta">
              <div>🕒 ${escapeHtml(d.period)}</div>
              <div>🚐 รถส่วนกลางออก: <strong>${escapeHtml(d.departureTime)}</strong></div>
            </div>
            <div class="day-van-status">
              <div class="day-van-status-top">
                <span>รวม ${ds.centralCount} คน</span>
                <span style="color: var(--maroon);">${escapeHtml(statusText)}</span>
              </div>
              <div class="seat-bar">
                <div class="seat-bar-fill" style="width: ${pct}%"></div>
              </div>
            </div>
            <div class="day-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-book-day="${d.day}">ลงชื่อวันที่ ${d.day} ธ.ค.</button>
              <button type="button" class="btn btn-outline btn-sm" data-lightbox="${d.image}" data-caption="${escapeHtml(d.fullDate + ' — ' + d.ceremony)}">ดูการ์ด</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderHomeDateHint() {
    const day = Number($('#homeDateSelect').value || 21);
    const meta = getDayMeta(day);
    const ds = getDaySummary(day);
    const used = ds.centralCount % CFG.SEATS_PER_VAN;
    const vanMsg = used === 0 && ds.centralCount > 0
      ? `คันที่ ${ds.vansCount} เต็มแล้ว • ท่านจะได้ <strong>คันที่ ${ds.nextVanNo} ที่นั่งที่ 1</strong>`
      : `กำลังเปิดรับ <strong>คันที่ ${ds.nextVanNo}</strong> (ที่นั่งถัดไป: ${ds.nextSeatNo}/10 • ว่างอีก ${ds.seatsLeftInCurrentVan} ที่นั่ง)`;

    $('#homeDateLiveHint').innerHTML = `
      <span>🕒 รถออกจากหอฉัน: <strong>${escapeHtml(meta.departureTime)}</strong></span>
      <span>${vanMsg}</span>
    `;
  }

  // ============================================================
  // Render Central Van Form View
  // ============================================================
  function syncCentralFormWithDay(day) {
    state.selectedCentralDay = Number(day);
    const meta = getDayMeta(day);
    const ds = getDaySummary(day);

    populateDaySelect($('#cDepartDate'), day, 21);
    const currentReturn = Number($('#cReturnDate').value || day);
    populateDaySelect($('#cReturnDate'), Math.max(day, currentReturn), day);
    updateCentralStayPreview();

    // Update side schedule preview
    $('#centralSideTitle').textContent = `กำหนดการ ${meta.fullDate}`;
    $('#centralSideMeta').textContent = `${meta.ceremony} • ${meta.period} • รถออก ${meta.departureTime}`;
    $('#centralSideImg').src = meta.image;
    $('#centralSideImgWrap').dataset.lightbox = meta.image;
    $('#centralSideImgWrap').dataset.caption = `${meta.fullDate} — ${meta.ceremony}`;

    // Render Live Van Banner with 10 seat visual dots
    const usedInCurrentVan = ds.centralCount % CFG.SEATS_PER_VAN;
    const isOpeningNewVan = ds.centralCount > 0 && usedInCurrentVan === 0;
    const dotsHtml = Array.from({ length: CFG.SEATS_PER_VAN }, (_, idx) => {
      const seat = idx + 1;
      if (seat <= usedInCurrentVan) return `<div class="seat-dot taken" title="จองแล้ว">${seat}</div>`;
      if (seat === usedInCurrentVan + 1) return `<div class="seat-dot next" title="ที่นั่งของท่าน">${seat}</div>`;
      return `<div class="seat-dot">${seat}</div>`;
    }).join('');

    const rolloverNote = isOpeningNewVan
      ? `<span class="badge badge-maroon">คันที่ ${ds.vansCount} ครบ 10 คนแล้ว • เปิดคันที่ ${ds.nextVanNo} อัตโนมัติ</span>`
      : `<span class="badge badge-gold">ที่นั่งถัดไป: คันที่ ${ds.nextVanNo} • ที่นั่งที่ ${ds.nextSeatNo}/10</span>`;

    $('#centralLiveBanner').innerHTML = `
      <div class="van-live-banner-head">
        <h3>🚐 วันที่ ${meta.dateLabel} — รถออกจากหอฉัน เวลา ${escapeHtml(meta.departureTime)}</h3>
        ${rolloverNote}
      </div>
      <div style="font-size: 0.88rem; color: var(--ink-muted);">
        ลงชื่อแล้วทั้งหมด <strong>${ds.centralCount} คน</strong> •
        สถานะ <strong>คันที่ ${ds.nextVanNo}</strong> (สีแดง = ลงชื่อแล้ว, สีเขียว = ที่นั่งของท่าน)
      </div>
      <div class="seat-dots">${dotsHtml}</div>
    `;
  }

  function updateCentralStayPreview() {
    const d1 = Number($('#cDepartDate').value || 21);
    const d2 = Number($('#cReturnDate').value || d1);
    const el = $('#cStayPreview');
    if (d1 === d2) {
      el.innerHTML = `🗓️ รูปแบบการเดินทาง: <strong>ไป-กลับ วันที่ ${d1} ธ.ค. 2569</strong>`;
    } else {
      const nights = d2 - d1;
      el.innerHTML = `🗓️ รูปแบบการเดินทาง: <strong>พักค้าง ${d1}–${d2} ธ.ค. 2569 (${nights} คืน)</strong>`;
    }
  }

  // ============================================================
  // Render Leader Form Helpers
  // ============================================================
  function initLeaderForm() {
    populateDaySelect($('#lDepartDate'), 27, 21);
    populateDaySelect($('#lReturnDate'), 27, 27);
    toggleReimburseUI();
  }

  function toggleReimburseUI() {
    const val = document.querySelector('input[name="reimburse"]:checked')?.value || 'เบิก';
    const isYes = val === 'เบิก';
    $('#cardReimburseYes').classList.toggle('selected', isYes);
    $('#cardReimburseNo').classList.toggle('selected', !isYes);
    $('#reimburseAmountWrap').classList.toggle('hidden', !isYes);
    $('#lAmount').required = isYes;
    if (!isYes) {
      $('#lAmount').value = '';
      if ($('#lDocVanCopy')) $('#lDocVanCopy').checked = false;
      if ($('#lDocIdCopy')) $('#lDocIdCopy').checked = false;
    }
  }

  // ============================================================
  // Form Submissions
  // ============================================================
  async function handleCentralSubmit(e) {
    e.preventDefault();
    const fullName = $('#cFullName').value.trim();
    const phone = $('#cPhone').value.trim();
    const coordinator = $('#cCoordinator').value.trim();
    const departDate = Number($('#cDepartDate').value);
    const returnDate = Number($('#cReturnDate').value);
    const note = $('#cNote').value.trim();

    if (!fullName || !phone || !coordinator) {
      showToast('กรุณากรอก ชื่อ-นามสกุล, เบอร์โทร และผู้ประสานงาน ให้ครบถ้วน', 'error');
      return;
    }
    if (returnDate < departDate) {
      showToast('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป', 'error');
      return;
    }

    const btn = $('#btnSubmitCentral');
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึกข้อมูล...';

    try {
      const res = await apiPost({
        action: 'bookCentral',
        fullName,
        phone,
        coordinator,
        departDate,
        returnDate,
        note
      });

      if (res.summary) state.publicSummary = res.summary;
      renderHome();
      syncCentralFormWithDay(departDate);

      $('#cFullName').value = '';
      $('#cPhone').value = '';
      $('#cNote').value = '';

      openReceiptModal({
        title: 'ลงชื่อขึ้นรถส่วนกลางสำเร็จ',
        subtitle: `รหัสการจอง ${res.id} • บันทึกข้อมูลเรียบร้อยแล้ว`,
        rows: [
          ['ชื่อ-นามสกุล', res.fullName],
          ['เบอร์โทรศัพท์', res.phone],
          ['ผู้ประสานงาน', res.coordinator],
          ['วันที่เดินทางไป', `${res.departDate} ธันวาคม 2569`],
          ['วันที่เดินทางกลับ', `${res.returnDate} ธันวาคม 2569 (${res.stayRange})`],
          ['รถที่ได้รับจัดสรร', `🚐 คันที่ ${res.vanNo} • ที่นั่งที่ ${res.seatNo} / ${CFG.SEATS_PER_VAN}`],
          ['เวลารถออกจากหอฉัน', res.departureTime]
        ],
        anotherView: 'central',
        anotherDay: departDate
      });
    } catch (err) {
      showToast(err.message || 'บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '✅ ยืนยันลงชื่อขึ้นรถส่วนกลาง';
    }
  }

  async function handleLeaderSubmit(e) {
    e.preventDefault();
    const vanType = $('#lVanType').value;
    const fullName = $('#lFullName').value.trim();
    const phone = $('#lPhone').value.trim();
    const coordinator = $('#lCoordinator').value.trim();
    const departDate = Number($('#lDepartDate').value);
    const returnDate = Number($('#lReturnDate').value);
    const pickupPoint = $('#lPickupPoint').value.trim();
    const reimburse = document.querySelector('input[name="reimburse"]:checked')?.value || 'เบิก';
    const amount = reimburse === 'เบิก' ? Number($('#lAmount').value || 0) : 0;
    const hasVanCopy = reimburse === 'เบิก' && Boolean($('#lDocVanCopy')?.checked);
    const hasIdCopy = reimburse === 'เบิก' && Boolean($('#lDocIdCopy')?.checked);
    const rawNote = $('#lNote').value.trim();

    if (!fullName || !phone || !coordinator || !pickupPoint) {
      showToast('กรุณากรอกข้อมูลผู้นำรถและจุดออกรถให้ครบถ้วน', 'error');
      return;
    }
    if (returnDate < departDate) {
      showToast('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป', 'error');
      return;
    }
    if (reimburse === 'เบิก') {
      if (!amount || amount <= 0) {
        showToast('กรุณาระบุจำนวนเงินที่ต้องการเบิก', 'error');
        return;
      }
      if (amount > CFG.MAX_REIMBURSEMENT) {
        showToast(`เบิกค่ารถได้สูงสุดไม่เกิน ${CFG.MAX_REIMBURSEMENT.toLocaleString()} บาท`, 'error');
        return;
      }
    }

    const baseDocStatus = reimburse === 'เบิก' ? 'รอรับเอกสาร' : 'ไม่ต้องเบิก';
    const docStatus = formatLeaderDocStatus(baseDocStatus, hasVanCopy, hasIdCopy);
    const docParts = [];
    if (hasVanCopy) docParts.push('สำเนารถตู้ ✓');
    if (hasIdCopy) docParts.push('บัตร ปชช./ใบขับขี่ ✓');
    const docTag = docParts.length > 0 ? `[เอกสาร: ${docParts.join(', ')}]` : '';
    const note = [rawNote, docTag].filter(Boolean).join(' ');

    const btn = $('#btnSubmitLeader');
    btn.disabled = true;
    btn.textContent = 'กำลังบันทึกข้อมูล...';

    try {
      const res = await apiPost({
        action: 'bookLeader',
        vanType,
        fullName,
        phone,
        coordinator,
        departDate,
        returnDate,
        pickupPoint,
        reimburse,
        amount,
        docStatus,
        note
      });

      if (res.summary) state.publicSummary = res.summary;
      renderHome();

      $('#leaderForm').reset();
      initLeaderForm();

      const rows = [
        ['รหัสลงทะเบียน', res.id],
        ['ประเภทรถ', res.vanType],
        ['ชื่อ-นามสกุล ผู้นำรถ', res.fullName],
        ['เบอร์โทรศัพท์', res.phone],
        ['ผู้ประสานงาน', res.coordinator],
        ['เดินทางไป – กลับ', `${res.departDate} – ${res.returnDate} ธันวาคม 2569`],
        ['จุดออกรถ', res.pickupPoint],
        ['การเบิกค่ารถ', res.reimburse === 'เบิก' ? `เบิก ${Number(res.amount).toLocaleString()} บาท` : 'ไม่เบิกค่ารถ'],
        ['สิทธิ์แผ่นจารึก', res.plaqueLevel]
      ];
      if (res.reimburse === 'เบิก') {
        rows.push(['สำเนารถตู้', hasVanCopy ? '✅ ยืนยันเตรียมเอกสารแล้ว' : '⏳ อย่าลืมนำมายื่นวันงาน']);
        rows.push(['สำเนาบัตรประชาชน / ใบขับขี่', hasIdCopy ? '✅ ยืนยันเตรียมเอกสารแล้ว' : '⏳ อย่าลืมนำมายื่นวันงาน']);
      }

      openReceiptModal({
        title: 'ลงทะเบียนผู้นำรถสำเร็จ',
        subtitle: 'อนุโมทนาบุญกับการนำพาสาธุชนมาร่วมงานสมโภชพระประธานครับ',
        rows,
        anotherView: 'leader'
      });
    } catch (err) {
      showToast(err.message || 'บันทึกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '✅ ยืนยันลงทะเบียนผู้นำรถ';
    }
  }

  // ============================================================
  // Admin View & Reporting
  // ============================================================
  const LOCAL_IDCARD_CACHE_KEY = 'van_prompt_local_idcard_v1';

  function loadLocalIdCardCache() {
    try {
      const raw = localStorage.getItem(LOCAL_IDCARD_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveLocalIdCardCache(id, dataUrl) {
    if (!id) return;
    try {
      const map = loadLocalIdCardCache();
      if (dataUrl) {
        map[id] = dataUrl;
      } else {
        delete map[id];
      }
      localStorage.setItem(LOCAL_IDCARD_CACHE_KEY, JSON.stringify(map));
    } catch (e) {
      // ignore quota errors
    }
  }

  function applyLocalIdCardFallback(adminData) {
    if (!adminData || !Array.isArray(adminData.leaderBookings)) return;
    const cache = loadLocalIdCardCache();
    adminData.leaderBookings.forEach((r) => {
      if (!r.photoIdCardUrl && cache[r.id]) {
        r.photoIdCardUrl = cache[r.id];
      } else if (r.photoIdCardUrl && cache[r.id]) {
        // Server now has the real Drive URL, remove local cache copy
        saveLocalIdCardCache(r.id, '');
      }
    });
  }

  async function loadAdminData(pin) {
    const btn = $('#btnAdminLogin');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'กำลังตรวจสอบสิทธิ์...';
    }

    try {
      const data = await apiPost({ action: 'adminData', pin });
      applyLocalIdCardFallback(data);
      state.adminPin = pin;
      state.adminData = data;
      state.publicSummary = data.summary;
      if (data.settings) applyEventSettings(data.settings);
      sessionStorage.setItem(ADMIN_PIN_SESSION_KEY, pin);

      $('#adminLoginPanel').classList.add('hidden');
      $('#adminDashboard').classList.remove('hidden');
      $('#btnOpenSheet').href = CFG.SPREADSHEET_URL;

      renderHome();
      renderAdminDashboard();
      renderSettingsTab();
    } catch (err) {
      state.adminPin = '';
      sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
      $('#adminLoginPanel').classList.remove('hidden');
      $('#adminDashboard').classList.add('hidden');
      showToast(err.message || 'รหัส PIN ไม่ถูกต้อง', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'เข้าสู่หน้ารายงาน Admin';
      }
    }
  }

  function renderAdminDashboard() {
    const data = state.adminData;
    if (!data) return;

    const { summary, budget, centralBookings } = data;
    const totalDepartVans = CFG.DAYS.reduce((sum, meta) => {
      const cnt = centralBookings.filter((r) => Number(r.departDate) === meta.day).length;
      return sum + calcVansCount(cnt);
    }, 0);
    const totalReturnVans = CFG.DAYS.reduce((sum, meta) => {
      const cnt = centralBookings.filter((r) => Number(r.returnDate) === meta.day).length;
      return sum + calcVansCount(cnt);
    }, 0);

    $('#kpiCentralPassengers').textContent = `${centralBookings.length} คน`;
    $('#kpiCentralVans').textContent = `ไป ${totalDepartVans} / กลับ ${totalReturnVans} คัน`;
    const subEl = $('#kpiCentralVansSub');
    if (subEl) subEl.textContent = `ขาไป ${totalDepartVans} คัน • ขากลับ ${totalReturnVans} คัน (คันละ ${CFG.SEATS_PER_VAN} คน)`;
    $('#kpiLeaderVans').textContent = `${summary.totalLeaderVans} คัน`;
    $('#kpiLeaderBreakdown').textContent = `เบิก ${budget.reimburseCount} คัน • ไม่เบิก ${budget.nonReimburseCount} คัน`;
    $('#kpiReimburseTotal').textContent = `${Number(budget.totalLeaderReimburse).toLocaleString()} บ.`;
    const remain = budget.plannedBudget - budget.totalLeaderReimburse;
    $('#kpiBudgetRemain').textContent = `งบตั้งไว้ ${budget.plannedBudget.toLocaleString()} บ. (คงเหลือ ${remain.toLocaleString()} บ.)`;

    renderAdminDailyTable();
    renderDailyManifest();
    renderAdminCentralTable();
    renderAdminLeaderTable();
    renderAdminFinanceTab();
  }

  function buildAdminDailyRows() {
    const data = state.adminData;
    return CFG.DAYS.map((meta) => {
      const departCount = data.centralBookings.filter((r) => Number(r.departDate) === meta.day).length;
      const departVans = calcVansCount(departCount);
      const departBreakdown = formatVanBreakdown(departCount);

      const returnCount = data.centralBookings.filter((r) => Number(r.returnDate) === meta.day).length;
      const returnVans = calcVansCount(returnCount);
      const returnBreakdown = formatVanBreakdown(returnCount);

      const leadersDepart = data.leaderBookings.filter((l) => Number(l.departDate) === meta.day);
      const leadersReturn = data.leaderBookings.filter((l) => Number(l.returnDate) === meta.day);
      const dayReimburse = leadersDepart.reduce((s, l) => s + (l.reimburse === 'เบิก' ? Number(l.amount || 0) : 0), 0);

      return {
        meta,
        departCount,
        departVans,
        departBreakdown,
        returnCount,
        returnVans,
        returnBreakdown,
        leadersDepartCount: leadersDepart.length,
        leadersReturnCount: leadersReturn.length,
        dayReimburse
      };
    });
  }

  function renderAdminDailyTable() {
    const rows = buildAdminDailyRows();
    const tbody = $('#adminDailyBody');
    const tfoot = $('#adminDailyFoot');

    let sumDepart = 0;
    let sumDepartVans = 0;
    let sumReturn = 0;
    let sumReturnVans = 0;
    let sumLeadersDepart = 0;
    let sumLeadersReturn = 0;
    let sumReimburse = 0;

    tbody.innerHTML = rows.map((r) => {
      sumDepart += r.departCount;
      sumDepartVans += r.departVans;
      sumReturn += r.returnCount;
      sumReturnVans += r.returnVans;
      sumLeadersDepart += r.leadersDepartCount;
      sumLeadersReturn += r.leadersReturnCount;
      sumReimburse += r.dayReimburse;

      const departBadge = r.departVans > 0
        ? `<span class="badge badge-maroon" style="margin-bottom: 4px;">จัดรถ ${r.departVans} คัน</span><br />`
        : '';
      const returnBadge = r.returnVans > 0
        ? `<span class="badge badge-blue" style="margin-bottom: 4px;">จัดรถ ${r.returnVans} คัน</span><br />`
        : '';

      return `
        <tr>
          <td>
            <strong>${r.meta.dateLabel}</strong> <span class="field-hint">(${r.meta.weekday})</span><br />
            <span class="field-hint">🕒 ออก ${escapeHtml(r.meta.departureTime)}</span>
          </td>
          <td><span class="dispatch-count depart">${r.departCount} คน</span></td>
          <td class="dispatch-detail">${departBadge}${escapeHtml(r.departBreakdown)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-jump-central-day="${r.meta.day}" data-jump-direction="depart">ขาไป</button>
          </td>
          <td><span class="dispatch-count return">${r.returnCount} คน</span></td>
          <td class="dispatch-detail">${returnBadge}${escapeHtml(r.returnBreakdown)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" data-jump-central-day="${r.meta.day}" data-jump-direction="return">ขากลับ</button>
          </td>
          <td style="white-space: nowrap;">ไป <strong>${r.leadersDepartCount}</strong> / กลับ <strong>${r.leadersReturnCount}</strong></td>
          <td style="white-space: nowrap;">${r.dayReimburse > 0 ? r.dayReimburse.toLocaleString() + ' บ.' : '–'}</td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td>รวมตลอด 7 วัน</td>
        <td>${sumDepart} คน</td>
        <td>รวมจัดรถขาไป ${sumDepartVans} คัน</td>
        <td></td>
        <td>${sumReturn} คน</td>
        <td>รวมจัดรถขากลับ ${sumReturnVans} คัน</td>
        <td></td>
        <td>ไป ${sumLeadersDepart} / กลับ ${sumLeadersReturn}</td>
        <td>${sumReimburse.toLocaleString()} บ.</td>
      </tr>
    `;
  }

  function buildDirectionDayList(direction, dayNum) {
    const data = state.adminData;
    if (!data) return [];
    const isReturn = direction === 'return';
    const list = data.centralBookings.filter((r) => {
      const d = isReturn ? Number(r.returnDate) : Number(r.departDate);
      return d === Number(dayNum);
    });

    // Preserve natural chronological / sheet order (rowNumber or original array order)
    return list.map((r, idx) => {
      const orderNo = idx + 1;
      const assignedVan = Math.floor(idx / CFG.SEATS_PER_VAN) + 1;
      const assignedSeat = (idx % CFG.SEATS_PER_VAN) + 1;
      return {
        ...r,
        targetDay: Number(dayNum),
        orderNo,
        assignedVan,
        assignedSeat,
        totalInDay: list.length
      };
    });
  }

  function renderDailyManifest() {
    const container = $('#dailyManifestContainer');
    if (!container || !state.adminData) return;

    const direction = $('#manifestDirection')?.value || 'depart';
    const dayNum = Number($('#manifestDay')?.value || 21);
    const isReturn = direction === 'return';
    const meta = getDayMeta(dayNum);
    const list = buildDirectionDayList(direction, dayNum);

    if (list.length === 0) {
      container.innerHTML = `
        <div class="card-panel" style="grid-column: 1 / -1; text-align: center; color: var(--ink-muted); padding: 24px;">
          ${isReturn ? '🔵 ขากลับ' : '🚐 ขาไป'} วันที่ <strong>${meta.dateLabel}</strong> — ยังไม่มีผู้ลงชื่อขึ้นรถส่วนกลาง
        </div>
      `;
      return;
    }

    const totalVans = calcVansCount(list.length);
    const cards = [];

    for (let v = 1; v <= totalVans; v++) {
      const startNo = (v - 1) * CFG.SEATS_PER_VAN + 1;
      const endNo = v * CFG.SEATS_PER_VAN;
      const vanRows = list.slice(startNo - 1, endNo);
      const isFull = vanRows.length >= CFG.SEATS_PER_VAN;
      const statusBadge = isFull
        ? `<span class="badge ${isReturn ? 'badge-blue' : 'badge-maroon'}">${vanRows.length}/${CFG.SEATS_PER_VAN} คน (เต็ม)</span>`
        : `<span class="badge badge-gold">${vanRows.length}/${CFG.SEATS_PER_VAN} คน (ว่าง ${CFG.SEATS_PER_VAN - vanRows.length})</span>`;

      const itemsHtml = vanRows.map((r) => `
        <li class="manifest-item ${isReturn ? 'return-item' : ''}">
          <div class="manifest-order">${r.orderNo}</div>
          <div class="manifest-name">
            <strong>${escapeHtml(r.fullName)}</strong>
            <span>📞 ${escapeHtml(r.phone || '–')} • ผู้ประสานงาน: ${escapeHtml(r.coordinator || '–')}</span>
          </div>
          <span class="badge badge-gray">${escapeHtml(r.stayRange || `${r.departDate}-${r.returnDate}`)}</span>
        </li>
      `).join('');

      cards.push(`
        <div class="manifest-van-card">
          <div class="manifest-van-head ${isReturn ? 'return-head' : ''}">
            <h4>${isReturn ? '🔵 ขากลับ' : '🚐 ขาไป'} วันที่ ${meta.dateLabel} • คันที่ ${v} (ลำดับที่ ${startNo}–${endNo})</h4>
            ${statusBadge}
          </div>
          <ul class="manifest-list">${itemsHtml}</ul>
        </div>
      `);
    }

    container.innerHTML = cards.join('');
  }

  function getAdminCentralRoster() {
    const direction = $('#filterCentralDirection')?.value || 'depart';
    const dayFilter = $('#filterCentralDay').value;
    const q = ($('#filterCentralSearch').value || '').trim().toLowerCase();

    const enriched = [];
    CFG.DAYS.forEach((d) => {
      const dayList = buildDirectionDayList(direction, d.day);
      dayList.forEach((item) => enriched.push(item));
    });

    const filtered = enriched.filter((r) => {
      if (dayFilter !== 'all' && r.targetDay !== Number(dayFilter)) return false;
      if (q) {
        const hay = `${r.fullName} ${r.phone} ${r.coordinator} ${r.note} ${r.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return { direction, dayFilter, enriched, filtered };
  }

  function renderAdminCentralTable() {
    const { direction, dayFilter, enriched, filtered } = getAdminCentralRoster();
    const isReturn = direction === 'return';
    const dirLabel = isReturn ? '🔵 ขากลับ (วันเดินทางกลับ)' : '🟢 ขาไป (วันเดินทางไป)';

    const summaryBar = $('#centralRosterSummary');
    if (summaryBar) {
      if (dayFilter !== 'all') {
        const meta = getDayMeta(dayFilter);
        const dayTotal = enriched.filter((r) => r.targetDay === Number(dayFilter)).length;
        const vans = calcVansCount(dayTotal);
        summaryBar.innerHTML = `
          <span>${dirLabel} • วันที่ <strong>${meta.dateLabel}</strong>: รวม <strong>${dayTotal} คน</strong> → <strong>${escapeHtml(formatVanBreakdown(dayTotal))}</strong></span>
          <span class="badge ${isReturn ? 'badge-blue' : 'badge-maroon'}">ต้องจัดรถ ${vans} คัน</span>
        `;
      } else {
        const totalVans = CFG.DAYS.reduce((sum, d) => {
          const cnt = enriched.filter((r) => r.targetDay === d.day).length;
          return sum + calcVansCount(cnt);
        }, 0);
        summaryBar.innerHTML = `
          <span>${dirLabel} • รวมทุกวัน (21–27 ธ.ค.): <strong>${enriched.length} คน</strong> (กำลังแสดง ${filtered.length} รายการ)</span>
          <span class="badge ${isReturn ? 'badge-blue' : 'badge-maroon'}">รวมจัดรถ ${totalVans} คัน</span>
        `;
      }
    }

    const tbody = $('#adminCentralBody');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 28px; color: var(--ink-muted);">ไม่พบรายชื่อผู้ลงทะเบียนรถส่วนกลางตามเงื่อนไขที่เลือก</td></tr>`;
      return;
    }

    let html = '';
    let lastGroupKey = '';
    filtered.forEach((r) => {
      const groupKey = `${r.targetDay}-${r.assignedVan}`;
      if (groupKey !== lastGroupKey) {
        lastGroupKey = groupKey;
        const meta = getDayMeta(r.targetDay);
        const startNo = (r.assignedVan - 1) * CFG.SEATS_PER_VAN + 1;
        const endNo = r.assignedVan * CFG.SEATS_PER_VAN;
        const countInVan = enriched.filter((x) => x.targetDay === r.targetDay && x.assignedVan === r.assignedVan).length;
        const fullTag = countInVan >= CFG.SEATS_PER_VAN ? 'เต็ม' : `ว่าง ${CFG.SEATS_PER_VAN - countInVan}`;
        html += `
          <tr class="van-group-header ${isReturn ? 'return-group' : ''}">
            <td colspan="7">
              ${isReturn ? '🔵 ขากลับ' : '🚐 ขาไป'} วันที่ ${meta.dateLabel} •
              คันที่ ${r.assignedVan} (ลำดับที่ ${startNo}–${endNo} • ${countInVan}/${CFG.SEATS_PER_VAN} คน • ${fullTag}) •
              สรุปวันนี้: ${r.totalInDay} คน (${escapeHtml(formatVanBreakdown(r.totalInDay))})
            </td>
          </tr>
        `;
      }

      html += `
        <tr>
          <td><span class="badge ${isReturn ? 'badge-blue' : 'badge-gold'}">ลำดับที่ ${r.orderNo} • คัน ${r.assignedVan}</span></td>
          <td>${r.departDate}–${r.returnDate} ธ.ค.<br /><span class="field-hint">${escapeHtml(r.stayRange)}</span></td>
          <td><strong>${escapeHtml(r.fullName)}</strong><br /><span class="field-hint">${escapeHtml(r.id)}</span></td>
          <td>${escapeHtml(r.phone || '–')}</td>
          <td>${escapeHtml(r.coordinator || '–')}</td>
          <td>${escapeHtml(r.note || '–')}</td>
          <td style="white-space: nowrap;">
            <button type="button" class="btn btn-outline btn-sm" data-edit-central="${escapeHtml(r.id)}">แก้ไข</button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-del-central="${escapeHtml(r.id)}">ยกเลิก</button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  }

  function renderAdminLeaderTable() {
    const data = state.adminData;
    const dayFilter = $('#filterLeaderDay').value;
    const reimburseFilter = $('#filterLeaderReimburse').value;
    const q = ($('#filterLeaderSearch').value || '').trim().toLowerCase();

    const filtered = data.leaderBookings.filter((r) => {
      if (dayFilter !== 'all' && Number(r.departDate) !== Number(dayFilter)) return false;
      if (reimburseFilter !== 'all' && r.reimburse !== reimburseFilter) return false;
      if (q) {
        const hay = `${r.fullName} ${r.phone} ${r.coordinator} ${r.pickupPoint} ${r.vanType} ${r.vehiclePlate || ''} ${r.driverName || ''} ${r.driverPhone || ''} ${r.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => a.departDate - b.departDate);

    const tbody = $('#adminLeaderBody');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding: 28px; color: var(--ink-muted);">ไม่พบข้อมูลผู้นำรถตามเงื่อนไขที่เลือก</td></tr>`;
      return;
    }

    const docOptions = ['รอรับเอกสาร', 'ตรวจรับแล้ว', 'เบิกจ่ายแล้ว', 'ไม่ต้องเบิก'];

    const renderThumb = (url, label, caption) => {
      if (url) {
        return `
          <div class="leader-thumb-wrap">
            <img src="${escapeHtml(url)}" alt="${escapeHtml(label)}" class="leader-thumb" data-lightbox="${escapeHtml(url)}" data-caption="${escapeHtml(caption)}" loading="lazy" />
            <span class="leader-thumb-label">${escapeHtml(label)}</span>
          </div>
        `;
      }
      return `
        <div class="leader-thumb-wrap">
          <div class="leader-thumb-empty">–</div>
          <span class="leader-thumb-label">${escapeHtml(label)}</span>
        </div>
      `;
    };

    tbody.innerHTML = filtered.map((r) => {
      const docs = parseLeaderDocs(r);
      const plateHtml = r.vehiclePlate
        ? `<div style="margin-top: 3px;"><span class="badge badge-gold">🚘 ${escapeHtml(r.vehiclePlate)}</span></div>`
        : '';
      const paxHtml = Number(r.passengerCount) > 0
        ? `<div class="field-hint" style="margin-top: 2px;">👥 ผู้โดยสาร ${Number(r.passengerCount)} คน</div>`
        : '';
      const driverHtml = r.driverName || r.driverPhone
        ? `<strong>${escapeHtml(r.driverName || '–')}</strong><br /><span class="field-hint">${escapeHtml(r.driverPhone || '–')}</span>`
        : `<span class="field-hint">ยังไม่ระบุ</span>`;
      const coordHint = r.coordinator ? `<div class="field-hint">ประสาน: ${escapeHtml(r.coordinator)}</div>` : '';
      const capPrefix = `${r.id}${r.vehiclePlate ? ' (' + r.vehiclePlate + ')' : ''} — ${r.fullName}`;

      const pvCode = r.reimburse === 'เบิก' ? getVoucherNo(r) : '';
      return `
      <tr>
        <td style="white-space: nowrap;">
          <strong>${r.departDate}–${r.returnDate} ธ.ค.</strong><br />
          ${pvCode ? `<span class="pv-code">${escapeHtml(pvCode)}</span>` : `<span class="field-hint">${escapeHtml(r.id)}</span>`}
        </td>
        <td>
          <strong>${escapeHtml(r.vanType)}</strong>
          ${plateHtml}
          ${paxHtml}
        </td>
        <td>
          <strong>${escapeHtml(r.fullName)}</strong><br />
          <span class="field-hint">${escapeHtml(r.phone || '–')}</span>
          ${coordHint}
        </td>
        <td>${driverHtml}</td>
        <td>${escapeHtml(r.pickupPoint || '–')}</td>
        <td>
          ${r.reimburse === 'เบิก'
            ? `<span class="badge badge-maroon">เบิก ${Number(r.amount || 0).toLocaleString()} บ.</span>`
            : `<span class="badge badge-green">ไม่เบิก</span>`}
          <div style="margin-top: 4px;"><span class="badge badge-gold">${escapeHtml(r.plaqueLevel)}</span></div>
        </td>
        <td>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <label class="admin-doc-check" title="ติ๊กเมื่อได้รับสำเนารถตู้" style="justify-content: flex-start;">
              <input type="checkbox" data-leader-check-van="${escapeHtml(r.id)}" ${docs.vanCopy ? 'checked' : ''} />
              <span>สำเนารถ</span>
            </label>
            <label class="admin-doc-check" title="ติ๊กเมื่อได้รับสำเนาบัตรประชาชน / ใบขับขี่" style="justify-content: flex-start;">
              <input type="checkbox" data-leader-check-id="${escapeHtml(r.id)}" ${docs.idCopy ? 'checked' : ''} />
              <span>บัตร ปชช.</span>
            </label>
          </div>
        </td>
        <td>
          <div class="leader-thumbs">
            ${renderThumb(r.photoFaceUrl, 'หน้า', `รูปหน้าผู้มาเบิก • ${capPrefix}`)}
            ${renderThumb(r.photoDocUrl, 'รถ', `สำเนาทะเบียนรถ • ${capPrefix}`)}
            ${renderThumb(r.photoIdCardUrl, 'บัตร', `สำเนาบัตรประชาชน • ${capPrefix}`)}
            ${renderThumb(r.photoPassengerListUrl, 'รายชื่อ', `ใบรายชื่อสาธุชน • ${capPrefix}`)}
          </div>
        </td>
        <td>
          <select class="input" style="padding: 5px 8px; font-size: 0.84rem; min-width: 122px;" data-leader-doc="${escapeHtml(r.id)}">
            ${docOptions.map((opt) => `<option value="${opt}" ${docs.baseStatus === opt ? 'selected' : ''}>${opt}</option>`).join('')}
          </select>
        </td>
        <td style="white-space: nowrap;">
          <div style="display: flex; gap: 5px; flex-wrap: nowrap;">
            <button type="button" class="btn btn-gold btn-sm" data-claim-leader="${escapeHtml(r.id)}" title="บันทึกเบิกจ่ายและถ่ายรูป">📸 เบิกจ่าย</button>
            <button type="button" class="btn btn-outline btn-sm" data-edit-leader="${escapeHtml(r.id)}" title="แก้ไขข้อมูล">✏️ แก้ไข</button>
            <button type="button" class="btn btn-outline btn-sm" data-voucher-leader="${escapeHtml(r.id)}" title="พิมพ์ใบสำคัญรับเงิน (ครึ่ง A4)">🖨️ ใบเสร็จ</button>
            <button type="button" class="btn btn-outline btn-sm" data-docprint-leader="${escapeHtml(r.id)}" title="พิมพ์เอกสารแนบ 4 ช่อง (ขนาด A4)">📑 A4</button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-del-leader="${escapeHtml(r.id)}">ยกเลิก</button>
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }

  function switchAdminTab(tabName) {
    state.adminTab = tabName;
    $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.adminTab === tabName));
    $$('.admin-tab-panel').forEach((p) => p.classList.add('hidden'));
    const target = $(`#admin-tab-${tabName}`);
    if (target) target.classList.remove('hidden');
  }

  // ============================================================
  // Admin Edit & Delete Actions
  // ============================================================
  function openEditCentralModal(id) {
    const row = state.adminData.centralBookings.find((r) => r.id === id);
    if (!row) return;

    $('#editModalTitle').textContent = `แก้ไขผู้โดยสารรถส่วนกลาง (${row.id})`;
    $('#editModalForm').innerHTML = `
      <div class="form-grid">
        <div class="field full">
          <label>ชื่อ-นามสกุล</label>
          <input name="fullName" class="input" value="${escapeHtml(row.fullName)}" required />
        </div>
        <div class="field">
          <label>เบอร์โทร</label>
          <input name="phone" class="input" value="${escapeHtml(row.phone)}" />
        </div>
        <div class="field">
          <label>ผู้ประสานงาน</label>
          <input name="coordinator" class="input" value="${escapeHtml(row.coordinator)}" />
        </div>
        <div class="field">
          <label>วันที่เดินทางไป</label>
          <select name="departDate" class="input">
            ${CFG.DAYS.map((d) => `<option value="${d.day}" ${d.day === row.departDate ? 'selected' : ''}>${d.dateLabel}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>วันที่เดินทางกลับ</label>
          <select name="returnDate" class="input">
            ${CFG.DAYS.map((d) => `<option value="${d.day}" ${d.day === row.returnDate ? 'selected' : ''}>${d.dateLabel}</option>`).join('')}
          </select>
        </div>
        <div class="field full">
          <label>หมายเหตุ</label>
          <input name="note" class="input" value="${escapeHtml(row.note)}" />
        </div>
        <div class="field full" style="margin-top: 8px;">
          <button type="submit" class="btn btn-primary btn-full">บันทึกการแก้ไข</button>
        </div>
      </div>
    `;

    $('#editModalForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const updated = await apiPost({
          action: 'adminUpdateCentral',
          pin: state.adminPin,
          id: row.id,
          fullName: fd.get('fullName'),
          phone: fd.get('phone'),
          coordinator: fd.get('coordinator'),
          departDate: Number(fd.get('departDate')),
          returnDate: Number(fd.get('returnDate')),
          note: fd.get('note')
        });
        state.adminData = updated;
        state.publicSummary = updated.summary;
        closeModal('#editModal');
        renderHome();
        renderAdminDashboard();
        showToast('บันทึกการแก้ไขและจัดลำดับคันใหม่เรียบร้อยแล้ว', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    $('#editModal').classList.add('open');
  }

  function openEditLeaderModal(id) {
    const row = state.adminData.leaderBookings.find((r) => r.id === id);
    if (!row) return;

    const vanTypes = ['รถตู้ 10 ที่นั่ง', 'รถตู้ 15 ที่นั่ง', 'รถตู้ VIP', 'รถบัส', 'รถส่วนตัว', 'อื่นๆ'];
    const docs = parseLeaderDocs(row);
    $('#editModalTitle').textContent = `แก้ไขข้อมูลผู้นำรถ (${row.id})`;
    $('#editModalForm').innerHTML = `
      <div class="form-grid">
        <div class="field">
          <label>ทะเบียนรถ</label>
          <input name="vehiclePlate" class="input" value="${escapeHtml(row.vehiclePlate || '')}" placeholder="เช่น ฮข 1234 กทม." />
        </div>
        <div class="field">
          <label>ประเภทรถ</label>
          <select name="vanType" class="input">
            ${vanTypes.map((v) => `<option value="${v}" ${v === row.vanType ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>ชื่อผู้นำรถ</label>
          <input name="fullName" class="input" value="${escapeHtml(row.fullName)}" required />
        </div>
        <div class="field">
          <label>เบอร์โทรผู้นำรถ</label>
          <input name="phone" class="input" value="${escapeHtml(row.phone)}" />
        </div>
        <div class="field">
          <label>ชื่อคนขับขี่</label>
          <input name="driverName" class="input" value="${escapeHtml(row.driverName || '')}" placeholder="ชื่อ-นามสกุล คนขับรถ" />
        </div>
        <div class="field">
          <label>เบอร์โทรคนขับขี่</label>
          <input name="driverPhone" class="input" value="${escapeHtml(row.driverPhone || '')}" placeholder="เบอร์โทรคนขับรถ" />
        </div>
        <div class="field">
          <label>จำนวนผู้โดยสาร (คน)</label>
          <input name="passengerCount" type="number" min="0" max="100" class="input" value="${row.passengerCount ? Number(row.passengerCount) : ''}" />
        </div>
        <div class="field">
          <label>ผู้ประสานงาน</label>
          <input name="coordinator" class="input" value="${escapeHtml(row.coordinator)}" />
        </div>
        <div class="field">
          <label>วันที่เดินทางไป</label>
          <select name="departDate" class="input">
            ${CFG.DAYS.map((d) => `<option value="${d.day}" ${d.day === row.departDate ? 'selected' : ''}>${d.dateLabel}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>วันที่เดินทางกลับ</label>
          <select name="returnDate" class="input">
            ${CFG.DAYS.map((d) => `<option value="${d.day}" ${d.day === row.returnDate ? 'selected' : ''}>${d.dateLabel}</option>`).join('')}
          </select>
        </div>
        <div class="field full">
          <label>จุดออกรถ</label>
          <input name="pickupPoint" class="input" value="${escapeHtml(row.pickupPoint)}" required />
        </div>
        <div class="field">
          <label>การเบิกค่ารถ</label>
          <select name="reimburse" class="input">
            <option value="เบิก" ${row.reimburse === 'เบิก' ? 'selected' : ''}>เบิก</option>
            <option value="ไม่เบิก" ${row.reimburse !== 'เบิก' ? 'selected' : ''}>ไม่เบิก</option>
          </select>
        </div>
        <div class="field">
          <label>จำนวนเงินเบิก (สูงสุด 3,000)</label>
          <input name="amount" type="number" min="0" max="3000" class="input" value="${Number(row.amount || 0)}" />
        </div>
        <div class="field full">
          <label>เอกสารประกอบการเบิก</label>
          <div class="doc-check-grid">
            <label class="doc-check-card">
              <input type="checkbox" name="docVanCopy" ${docs.vanCopy ? 'checked' : ''} />
              <div><strong>สำเนารถตู้</strong></div>
            </label>
            <label class="doc-check-card">
              <input type="checkbox" name="docIdCopy" ${docs.idCopy ? 'checked' : ''} />
              <div><strong>สำเนาบัตรประชาชน / ใบขับขี่</strong></div>
            </label>
          </div>
        </div>
        <div class="field full">
          <label>หมายเหตุ</label>
          <input name="note" class="input" value="${escapeHtml(row.note)}" />
        </div>
        <div class="field full" style="margin-top: 8px;">
          <button type="submit" class="btn btn-gold btn-full">บันทึกการแก้ไข</button>
        </div>
      </div>
    `;

    $('#editModalForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const vanCopy = fd.get('docVanCopy') === 'on';
      const idCopy = fd.get('docIdCopy') === 'on';
      let baseStatus = docs.baseStatus;
      if (vanCopy && idCopy && baseStatus === 'รอรับเอกสาร') {
        baseStatus = 'ตรวจรับแล้ว';
      }
      const docStatus = formatLeaderDocStatus(baseStatus, vanCopy, idCopy);
      try {
        const updated = await apiPost({
          action: 'adminSaveLeaderReimbursement',
          pin: state.adminPin,
          id: row.id,
          vanType: fd.get('vanType'),
          fullName: fd.get('fullName'),
          phone: fd.get('phone'),
          coordinator: fd.get('coordinator'),
          departDate: Number(fd.get('departDate')),
          returnDate: Number(fd.get('returnDate')),
          pickupPoint: fd.get('pickupPoint'),
          vehiclePlate: fd.get('vehiclePlate'),
          driverName: fd.get('driverName'),
          driverPhone: fd.get('driverPhone'),
          passengerCount: Number(fd.get('passengerCount') || 0),
          reimburse: fd.get('reimburse'),
          amount: Number(fd.get('amount') || 0),
          docStatus,
          note: fd.get('note')
        });
        applyLocalIdCardFallback(updated);
        state.adminData = updated;
        state.publicSummary = updated.summary;
        closeModal('#editModal');
        renderHome();
        renderAdminDashboard();
        showToast('บันทึกข้อมูลผู้นำรถเรียบร้อยแล้ว', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    };

    $('#editModal').classList.add('open');
  }

  async function deleteCentralBooking(id) {
    if (!confirm(`ยืนยันยกเลิกรายการจอง ${id} ? (ระบบจะจัดลำดับคันในวันนั้นให้อัตโนมัติ)`)) return;
    try {
      await apiPost({ action: 'adminDeleteCentral', pin: state.adminPin, id });
      await loadAdminData(state.adminPin);
      showToast('ยกเลิกรายการและจัดลำดับคันใหม่เรียบร้อยแล้ว', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function deleteLeaderBooking(id) {
    if (!confirm(`ยืนยันยกเลิกข้อมูลผู้นำรถ ${id} ?`)) return;
    try {
      await apiPost({ action: 'adminDeleteLeader', pin: state.adminPin, id });
      await loadAdminData(state.adminPin);
      showToast('ยกเลิกข้อมูลผู้นำรถเรียบร้อยแล้ว', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function updateLeaderDocStatus(id, docStatus) {
    const row = state.adminData?.leaderBookings.find((r) => r.id === id);
    const docs = row ? parseLeaderDocs(row) : { vanCopy: false, idCopy: false };
    const fullStatus = formatLeaderDocStatus(docStatus, docs.vanCopy, docs.idCopy);
    try {
      const updated = await apiPost({
        action: 'adminUpdateLeader',
        pin: state.adminPin,
        id,
        docStatus: fullStatus
      });
      applyLocalIdCardFallback(updated);
      state.adminData = updated;
      renderAdminLeaderTable();
      renderAdminFinanceTab();
      showToast(`อัปเดตสถานะเอกสารเป็น "${docStatus}" แล้ว`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function toggleLeaderDocCheckbox(id, field, checked) {
    const row = state.adminData?.leaderBookings.find((r) => r.id === id);
    if (!row) return;
    const docs = parseLeaderDocs(row);
    const vanCopy = field === 'van' ? checked : docs.vanCopy;
    const idCopy = field === 'id' ? checked : docs.idCopy;
    let baseStatus = docs.baseStatus;
    if (vanCopy && idCopy && baseStatus === 'รอรับเอกสาร') {
      baseStatus = 'ตรวจรับแล้ว';
    }
    const fullStatus = formatLeaderDocStatus(baseStatus, vanCopy, idCopy);
    try {
      const updated = await apiPost({
        action: 'adminUpdateLeader',
        pin: state.adminPin,
        id,
        docStatus: fullStatus
      });
      applyLocalIdCardFallback(updated);
      state.adminData = updated;
      renderAdminLeaderTable();
      renderAdminFinanceTab();
      showToast('บันทึกการตรวจรับเอกสารลง Google Sheets แล้ว', 'success');
    } catch (err) {
      showToast(err.message, 'error');
      renderAdminLeaderTable();
    }
  }

  // ============================================================
  // CSV Export (UTF-8 with BOM for Excel Thai support)
  // ============================================================
  function downloadCsv(filename, headers, rows) {
    const csvCell = (val) => `"${String(val == null ? '' : val).replace(/"/g, '""')}"`;
    const lines = [
      headers.map(csvCell).join(','),
      ...rows.map((r) => r.map(csvCell).join(','))
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ============================================================
  // Modals (Lightbox & Receipt)
  // ============================================================
  function openLightbox(src, caption) {
    $('#lightboxImg').src = src;
    $('#lightboxCaption').textContent = caption || '';
    $('#lightboxModal').classList.add('open');
  }

  let receiptNextAction = null;
  function openReceiptModal({ title, subtitle, rows, anotherView, anotherDay }) {
    $('#receiptTitle').textContent = title;
    $('#receiptSubtitle').textContent = subtitle || '';
    $('#receiptBody').innerHTML = rows.map(([k, v]) => `
      <div class="receipt-row">
        <span>${escapeHtml(k)}</span>
        <strong>${escapeHtml(v)}</strong>
      </div>
    `).join('');
    receiptNextAction = { anotherView, anotherDay };
    $('#receiptModal').classList.add('open');
  }

  // ============================================================
  // Admin Reimbursement & Laptop Webcam Capture
  // ============================================================
  const PHOTO_SLOT_META = {
    face: { title: '1. รูปหน้าผู้มาเบิก', defaultMirror: true, maxDim: 960, quality: 0.82 },
    doc: { title: '2. สำเนาทะเบียนรถ', defaultMirror: false, maxDim: 1280, quality: 0.85 },
    idcard: { title: '3. สำเนาบัตรประชาชน', defaultMirror: false, maxDim: 1280, quality: 0.85 },
    passengers: { title: '4. รายชื่อสาธุชน (กระดาษ)', defaultMirror: false, maxDim: 1400, quality: 0.86 }
  };

  const claimPhotoState = {
    activeSlot: null,
    stream: null,
    mirrored: true,
    slots: {
      face: { existingUrl: '', newDataUrl: '', cleared: false },
      doc: { existingUrl: '', newDataUrl: '', cleared: false },
      idcard: { existingUrl: '', newDataUrl: '', cleared: false },
      passengers: { existingUrl: '', newDataUrl: '', cleared: false }
    }
  };

  function resetClaimPhotoSlots(row) {
    claimPhotoState.slots = {
      face: { existingUrl: (row && row.photoFaceUrl) || '', newDataUrl: '', cleared: false },
      doc: { existingUrl: (row && row.photoDocUrl) || '', newDataUrl: '', cleared: false },
      idcard: { existingUrl: (row && row.photoIdCardUrl) || '', newDataUrl: '', cleared: false },
      passengers: { existingUrl: (row && row.photoPassengerListUrl) || '', newDataUrl: '', cleared: false }
    };
    ['face', 'doc', 'idcard', 'passengers'].forEach(renderPhotoSlotPreview);
  }

  function renderPhotoSlotPreview(slot) {
    const info = claimPhotoState.slots[slot];
    const box = $(`#previewBox-${slot}`);
    const clearBtn = $(`#btnClear-${slot}`);
    if (!box) return;

    const previewSrc = info.newDataUrl || (!info.cleared ? info.existingUrl : '');
    if (previewSrc) {
      const cap = PHOTO_SLOT_META[slot]?.title || 'ภาพหลักฐาน';
      box.innerHTML = `<img src="${escapeHtml(previewSrc)}" alt="${escapeHtml(cap)}" data-lightbox="${escapeHtml(previewSrc)}" data-caption="${escapeHtml(cap)}" />`;
      if (clearBtn) clearBtn.classList.remove('hidden');
    } else {
      box.innerHTML = `<span class="photo-empty-text">ยังไม่มีรูปภาพ</span>`;
      if (clearBtn) clearBtn.classList.add('hidden');
    }
  }

  function stopWebcam() {
    if (claimPhotoState.stream) {
      claimPhotoState.stream.getTracks().forEach((t) => t.stop());
      claimPhotoState.stream = null;
    }
    const video = $('#webcamVideo');
    if (video) video.srcObject = null;
    const panel = $('#webcamPanel');
    if (panel) panel.classList.add('hidden');
    claimPhotoState.activeSlot = null;
    $$('.photo-slot-card').forEach((c) => c.classList.remove('active-target'));
  }

  async function refreshWebcamDeviceList(currentDeviceId) {
    const sel = $('#webcamDeviceSelect');
    if (!sel || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      if (cams.length <= 1) {
        sel.classList.add('hidden');
        return;
      }
      sel.classList.remove('hidden');
      sel.innerHTML = cams.map((c, idx) => `
        <option value="${escapeHtml(c.deviceId)}" ${c.deviceId === currentDeviceId ? 'selected' : ''}>
          ${escapeHtml(c.label || `กล้องที่ ${idx + 1}`)}
        </option>
      `).join('');
    } catch (e) {
      sel.classList.add('hidden');
    }
  }

  async function startWebcamForSlot(slot, deviceId = '') {
    const meta = PHOTO_SLOT_META[slot];
    if (!meta) return;

    stopWebcam();
    claimPhotoState.activeSlot = slot;
    claimPhotoState.mirrored = meta.defaultMirror;

    const panel = $('#webcamPanel');
    const video = $('#webcamVideo');
    const statusEl = $('#webcamStatusMsg');
    const labelEl = $('#webcamTargetLabel');
    if (!panel || !video) return;

    labelEl.textContent = `📷 กำลังถ่าย: ${meta.title}`;
    video.classList.toggle('mirrored', claimPhotoState.mirrored);
    panel.classList.remove('hidden');
    statusEl.classList.remove('hidden');
    statusEl.textContent = 'กำลังเปิดกล้องโน้ตบุ๊ก กรุณากดอนุญาต (Allow) หากเบราว์เซอร์สอบถาม...';

    $$('.photo-slot-card').forEach((c) => {
      c.classList.toggle('active-target', c.dataset.photoSlot === slot);
    });
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusEl.textContent = 'เบราว์เซอร์นี้ไม่รองรับการเปิดกล้องสด (หรือไม่ได้เปิดผ่าน HTTPS) — กรุณาใช้ปุ่ม "📁 ไฟล์รูป" แทนครับ';
      return;
    }

    try {
      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 960 } }
        : { width: { ideal: 1280 }, height: { ideal: 960 } };

      const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      claimPhotoState.stream = stream;
      video.srcObject = stream;
      await video.play();
      statusEl.classList.add('hidden');

      const activeTrack = stream.getVideoTracks()[0];
      const activeDeviceId = activeTrack?.getSettings?.().deviceId || deviceId;
      await refreshWebcamDeviceList(activeDeviceId);
    } catch (err) {
      statusEl.textContent = `ไม่สามารถเปิดกล้องได้ (${err.name || err.message}) — ตรวจสอบว่าอนุญาตสิทธิ์กล้องแล้ว หรือใช้ปุ่ม "📁 ไฟล์รูป" แทนครับ`;
    }
  }

  function compressCanvasToJpeg(sourceEl, srcW, srcH, maxDim, quality, mirrorX = false) {
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (mirrorX) {
      ctx.translate(dstW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(sourceEl, 0, 0, dstW, dstH);
    return canvas.toDataURL('image/jpeg', quality);
  }

  function captureCurrentWebcamFrame() {
    const slot = claimPhotoState.activeSlot;
    const video = $('#webcamVideo');
    if (!slot || !video || !video.videoWidth || !video.videoHeight) {
      showToast('กล้องยังไม่พร้อม กรุณารอภาพขึ้นสักครู่ครับ', 'error');
      return;
    }
    const meta = PHOTO_SLOT_META[slot];
    const dataUrl = compressCanvasToJpeg(
      video,
      video.videoWidth,
      video.videoHeight,
      meta.maxDim,
      meta.quality,
      claimPhotoState.mirrored
    );
    claimPhotoState.slots[slot].newDataUrl = dataUrl;
    claimPhotoState.slots[slot].cleared = false;
    if (slot === 'doc' && $('#clDocVanCopy')) $('#clDocVanCopy').checked = true;
    if (slot === 'idcard' && $('#clDocIdCopy')) $('#clDocIdCopy').checked = true;
    renderPhotoSlotPreview(slot);
    stopWebcam();
    showToast(`ถ่ายภาพ "${meta.title}" เรียบร้อยแล้ว`, 'success');
  }

  function handlePhotoFileSelect(slot, file) {
    if (!file) return;
    const meta = PHOTO_SLOT_META[slot];
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const dataUrl = compressCanvasToJpeg(img, img.width, img.height, meta.maxDim, meta.quality, false);
        claimPhotoState.slots[slot].newDataUrl = dataUrl;
        claimPhotoState.slots[slot].cleared = false;
        if (slot === 'doc' && $('#clDocVanCopy')) $('#clDocVanCopy').checked = true;
        if (slot === 'idcard' && $('#clDocIdCopy')) $('#clDocIdCopy').checked = true;
        renderPhotoSlotPreview(slot);
        showToast(`แนบภาพ "${meta.title}" เรียบร้อยแล้ว`, 'success');
      };
      img.onerror = () => showToast('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้', 'error');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function openLeaderClaimModal(id = '') {
    const row = id ? state.adminData?.leaderBookings.find((r) => r.id === id) : null;
    stopWebcam();

    $('#claimModalTitle').textContent = row
      ? `📸 บันทึกเบิกจ่ายค่ารถ & ถ่ายภาพ (${row.id} • ${row.fullName})`
      : '📸 บันทึกเบิกจ่ายค่ารถ (คันใหม่หน้างาน)';

    const docs = row ? parseLeaderDocs(row) : { baseStatus: 'ตรวจรับแล้ว', vanCopy: false, idCopy: false };

    $('#clId').value = row ? row.id : '';
    $('#clVehiclePlate').value = row?.vehiclePlate || '';
    $('#clVanType').value = row?.vanType || 'รถตู้ 10 ที่นั่ง';
    $('#clDriverName').value = row?.driverName || '';
    $('#clDriverPhone').value = row?.driverPhone || '';
    $('#clPickupPoint').value = row?.pickupPoint || '';
    $('#clPassengerCount').value = row?.passengerCount ? String(row.passengerCount) : '';
    $('#clFullName').value = row?.fullName || '';
    $('#clPhone').value = row?.phone || '';
    $('#clCoordinator').value = row?.coordinator || '';

    const dayOpts = CFG.DAYS.map((d) => `<option value="${d.day}">${d.dateLabel}</option>`).join('');
    $('#clDepartDate').innerHTML = dayOpts;
    $('#clReturnDate').innerHTML = dayOpts;
    $('#clDepartDate').value = String(row?.departDate || 27);
    $('#clReturnDate').value = String(row?.returnDate || row?.departDate || 27);

    const reimburseVal = row ? row.reimburse : 'เบิก';
    $('#clReimburse').value = reimburseVal;
    $('#clAmount').value = row ? String(Number(row.amount || 0)) : '';
    $('#clAmount').disabled = reimburseVal !== 'เบิก';
    $('#clDocStatus').value = docs.baseStatus || (reimburseVal === 'เบิก' ? 'ตรวจรับแล้ว' : 'ไม่ต้องเบิก');
    $('#clDocVanCopy').checked = Boolean(docs.vanCopy);
    $('#clDocIdCopy').checked = Boolean(docs.idCopy);
    $('#clNote').value = row?.note || '';

    resetClaimPhotoSlots(row);
    $('#claimModal').classList.add('open');
  }

  async function handleClaimFormSubmit(e) {
    e.preventDefault();
    const id = $('#clId').value.trim();
    const vehiclePlate = $('#clVehiclePlate').value.trim();
    const vanType = $('#clVanType').value;
    const driverName = $('#clDriverName').value.trim();
    const driverPhone = $('#clDriverPhone').value.trim();
    const pickupPoint = $('#clPickupPoint').value.trim();
    const passengerCount = Number($('#clPassengerCount').value || 0);
    const fullName = $('#clFullName').value.trim();
    const phone = $('#clPhone').value.trim();
    const coordinator = $('#clCoordinator').value.trim();
    const departDate = Number($('#clDepartDate').value || 27);
    const returnDate = Number($('#clReturnDate').value || departDate);
    const reimburse = $('#clReimburse').value;
    const amount = reimburse === 'เบิก' ? Number($('#clAmount').value || 0) : 0;
    const baseStatus = $('#clDocStatus').value;
    const vanCopy = $('#clDocVanCopy').checked;
    const idCopy = $('#clDocIdCopy').checked;
    const note = $('#clNote').value.trim();

    if (!vehiclePlate || !driverName || !driverPhone || !pickupPoint || !fullName || !phone) {
      showToast('กรุณากรอก ทะเบียนรถ, ชื่อ-เบอร์คนขับ, จุดออกรถ, และชื่อ-เบอร์ผู้นำรถ ให้ครบถ้วน', 'error');
      return;
    }
    if (!passengerCount || passengerCount <= 0) {
      showToast('กรุณาระบุจำนวนผู้โดยสาร (คน)', 'error');
      return;
    }
    if (returnDate < departDate) {
      showToast('วันที่เดินทางกลับต้องไม่ก่อนวันที่เดินทางไป', 'error');
      return;
    }
    if (reimburse === 'เบิก' && amount > CFG.MAX_REIMBURSEMENT) {
      showToast(`เบิกค่ารถได้สูงสุดไม่เกิน ${CFG.MAX_REIMBURSEMENT.toLocaleString()} บาท`, 'error');
      return;
    }

    const docStatus = formatLeaderDocStatus(baseStatus, vanCopy, idCopy);
    const btn = $('#btnSaveClaim');
    btn.disabled = true;
    btn.textContent = 'กำลังอัปโหลดรูปและบันทึกข้อมูล...';

    try {
      const sentIdCardData = claimPhotoState.slots.idcard.newDataUrl || '';
      const clearedIdCard = Boolean(claimPhotoState.slots.idcard.cleared);
      const updated = await apiPost({
        action: 'adminSaveLeaderReimbursement',
        pin: state.adminPin,
        id,
        vanType,
        departDate,
        returnDate,
        fullName,
        phone,
        coordinator,
        pickupPoint,
        vehiclePlate,
        driverName,
        driverPhone,
        passengerCount,
        reimburse,
        amount,
        docStatus,
        note,
        photoFaceData: claimPhotoState.slots.face.newDataUrl || '',
        photoDocData: claimPhotoState.slots.doc.newDataUrl || '',
        photoIdCardData: sentIdCardData,
        photoPassengerListData: claimPhotoState.slots.passengers.newDataUrl || '',
        photoFaceClear: claimPhotoState.slots.face.cleared,
        photoDocClear: claimPhotoState.slots.doc.cleared,
        photoIdCardClear: clearedIdCard,
        photoPassengerListClear: claimPhotoState.slots.passengers.cleared
      });

      const savedRow = id
        ? updated.leaderBookings?.find((r) => r.id === id)
        : [...(updated.leaderBookings || [])].reverse().find((r) => r.vehiclePlate === vehiclePlate && r.fullName === fullName);

      let needsGasRedeploy = false;
      if (savedRow) {
        if (clearedIdCard) {
          saveLocalIdCardCache(savedRow.id, '');
        } else if (sentIdCardData && !savedRow.photoIdCardUrl) {
          // Server Apps Script is still on older version without column 23; keep locally so printing works immediately
          saveLocalIdCardCache(savedRow.id, sentIdCardData);
          needsGasRedeploy = true;
        }
      }

      applyLocalIdCardFallback(updated);
      state.adminData = updated;
      state.publicSummary = updated.summary;
      closeModal('#claimModal');
      renderHome();
      renderAdminDashboard();
      if (needsGasRedeploy) {
        showToast('บันทึกแล้วและพิมพ์ A4 ได้ทันที — แนะนำอัปเดต gas/Code.gs (Manage deployments → New version) เพื่อให้รูปบัตรประชาชนขึ้น Google Drive ถาวรด้วยครับ', 'error');
      } else {
        showToast('บันทึกข้อมูลเบิกจ่ายและรูปภาพหลักฐานเรียบร้อยแล้ว', 'success');
      }
    } catch (err) {
      if (String(err.message || '').includes('Unknown POST action')) {
        showToast('กรุณานำโค้ดล่าสุดในไฟล์ gas/Code.gs ไปวางใน Apps Script แล้วกด Deploy → New version (อนุญาตสิทธิ์ Google Drive) ก่อนครับ', 'error');
      } else {
        showToast(err.message || 'บันทึกข้อมูลไม่สำเร็จ', 'error');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 บันทึกข้อมูลเบิกจ่ายและรูปภาพ';
    }
  }

  // ============================================================
  // Admin Cash Voucher / Receipt (ใบสำคัญรับเงิน ขนาดครึ่ง A4)
  // ============================================================
  const THAI_DIGITS_WORD = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
  const THAI_POS_WORD = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

  function thaiNumberGroupToText(numStr) {
    let out = '';
    const len = numStr.length;
    for (let i = 0; i < len; i++) {
      const digit = Number(numStr[i]);
      const pos = len - i - 1;
      if (digit === 0) continue;
      if (pos === 0 && digit === 1 && len > 1) {
        out += 'เอ็ด';
      } else if (pos === 1 && digit === 2) {
        out += 'ยี่สิบ';
      } else if (pos === 1 && digit === 1) {
        out += 'สิบ';
      } else {
        out += THAI_DIGITS_WORD[digit] + THAI_POS_WORD[pos];
      }
    }
    return out;
  }

  function toThaiBahtText(amount) {
    const num = Number(amount);
    if (!isFinite(num) || num <= 0) return '';
    const fixed = num.toFixed(2);
    const [intPartRaw, decPart] = fixed.split('.');
    const intPart = intPartRaw.replace(/^0+/, '') || '0';

    let bahtText = '';
    if (intPart === '0') {
      bahtText = 'ศูนย์';
    } else {
      const groups = [];
      for (let i = intPart.length; i > 0; i -= 6) {
        groups.unshift(intPart.slice(Math.max(0, i - 6), i));
      }
      bahtText = groups
        .map((g, idx) => {
          const t = thaiNumberGroupToText(g);
          if (!t) return '';
          return idx < groups.length - 1 ? t + 'ล้าน' : t;
        })
        .join('');
    }

    const satangNum = Number(decPart);
    if (satangNum === 0) {
      return bahtText + 'บาทถ้วน';
    }
    return bahtText + 'บาท' + thaiNumberGroupToText(String(satangNum)) + 'สตางค์';
  }

  let voucherItems = [];
  let voucherAmountTextManual = false;
  let voucherSelectedLeaderId = '__new__';
  let voucherItemManualEdited = false;
  const VOUCHER_PROFILE_STORAGE_KEY = 'van_prompt_voucher_profiles_v1';

  function loadVoucherProfiles() {
    try {
      const raw = localStorage.getItem(VOUCHER_PROFILE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveVoucherProfile(key, v) {
    if (!key || key === '__new__') return;
    try {
      const map = loadVoucherProfiles();
      map[key] = {
        taxId: v.taxId,
        houseNo: v.houseNo,
        moo: v.moo,
        road: v.road,
        subdistrict: v.subdistrict,
        district: v.district,
        province: v.province,
        payerSign: v.payerSign
      };
      localStorage.setItem(VOUCHER_PROFILE_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      // ignore storage errors
    }
  }

  function formatVehicleOptionLabel(r) {
    const platePart = r.vehiclePlate
      ? `🚘 ${r.vehiclePlate}`
      : `📋 ${r.id} (ยังไม่ระบุทะเบียน)`;
    const personPart = r.driverName
      ? `${r.driverName} (ผู้นำรถ: ${r.fullName})`
      : r.fullName;
    const amtPart = r.reimburse === 'เบิก' && Number(r.amount) > 0
      ? `${Number(r.amount).toLocaleString()} บ.`
      : 'ไม่เบิก';
    return `${platePart} — ${personPart} • ${r.vanType || ''} • ${amtPart}`;
  }

  function populateVoucherVehicleSelect(selectedId = '__new__', searchQuery = '') {
    const sel = $('#vcVehicleSelect');
    if (!sel) return;
    const allLeaders = (state.adminData?.leaderBookings || []).slice();
    // Sort: vehicles with plate first, then by departDate & id
    allLeaders.sort((a, b) => {
      const hasA = a.vehiclePlate ? 0 : 1;
      const hasB = b.vehiclePlate ? 0 : 1;
      if (hasA !== hasB) return hasA - hasB;
      return String(a.vehiclePlate || a.id).localeCompare(String(b.vehiclePlate || b.id), 'th');
    });

    const q = (searchQuery || '').trim().toLowerCase();
    const matched = q
      ? allLeaders.filter((r) => {
          const hay = `${r.vehiclePlate || ''} ${r.driverName || ''} ${r.driverPhone || ''} ${r.fullName || ''} ${r.phone || ''} ${r.pickupPoint || ''} ${r.vanType || ''} ${r.id || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : allLeaders;

    const optionsHtml = [
      `<option value="__new__">➕ กรอกข้อมูลใหม่ / คันที่ยังไม่ได้ลงทะเบียน</option>`,
      ...matched.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(formatVehicleOptionLabel(r))}</option>`)
    ];
    sel.innerHTML = optionsHtml.join('');

    if (q && matched.length === 1) {
      sel.value = matched[0].id;
      if (voucherSelectedLeaderId !== matched[0].id) {
        applyVehicleRowToVoucher(matched[0]);
      }
      return;
    }

    const exists = selectedId && selectedId !== '__new__' && matched.some((r) => r.id === selectedId);
    sel.value = exists ? selectedId : '__new__';
  }

  function toggleNewVehicleBox(show) {
    const box = $('#vcNewVehicleBox');
    if (box) box.classList.toggle('hidden', !show);
  }

  function syncNewVehicleToVoucherLines() {
    if (voucherSelectedLeaderId !== '__new__' || voucherItemManualEdited) return;
    const plate = $('#vcNewPlate')?.value.trim() || '';
    const vanType = $('#vcNewVanType')?.value || '';
    const pickup = $('#vcNewPickup')?.value.trim() || '';
    const pax = Number($('#vcNewPax')?.value || 0);
    const leaderName = $('#vcNewLeaderName')?.value.trim() || '';

    const parts = ['ค่าเช่ารถตู้รับ-ส่งสาธุชน'];
    if (vanType) parts.push(`(${vanType})`);
    if (plate) parts.push(`ทะเบียน ${plate}`);

    const currentAmt = voucherItems[0]?.amount ?? '';
    voucherItems = [{ desc: parts.join(' '), amount: currentAmt }];

    const detailParts = [];
    if (pickup) detailParts.push(`จุดออกรถ: ${pickup}`);
    if (pax > 0) detailParts.push(`ผู้โดยสาร ${pax} คน`);
    if (leaderName) detailParts.push(`ผู้นำรถ: ${leaderName}`);
    if (detailParts.length > 0) {
      voucherItems.push({ desc: detailParts.join(' • '), amount: '' });
    }

    renderVoucherItemInputs();
    updateVoucherPreview();
  }

  function applyVehicleRowToVoucher(sourceRow) {
    voucherAmountTextManual = false;
    voucherItemManualEdited = false;
    const s = state.settings || getDefaultEventSettings();

    if (sourceRow && sourceRow.id) {
      voucherSelectedLeaderId = sourceRow.id;
      toggleNewVehicleBox(false);
    } else {
      voucherSelectedLeaderId = '__new__';
      toggleNewVehicleBox(true);
    }

    $('#voucherModalTitle').textContent = sourceRow && sourceRow.id
      ? `🖨️ ออกใบสำคัญรับเงิน (${getVoucherNo(sourceRow)} • ${sourceRow.vehiclePlate || sourceRow.id})`
      : '🖨️ ออกใบสำคัญรับเงิน (ขนาดครึ่ง A4)';

    if ($('#vcVoucherNo')) $('#vcVoucherNo').value = sourceRow && sourceRow.id ? getVoucherNo(sourceRow) : '';
    $('#vcLocation').value = 'ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา';
    $('#vcDay').value = sourceRow && sourceRow.departDate ? String(sourceRow.departDate) : String(new Date().getDate());
    $('#vcMonth').value = 'ธันวาคม';
    $('#vcYear').value = '2569';

    const payeeDefault = sourceRow
      ? (sourceRow.driverName || sourceRow.fullName || '')
      : '';
    $('#vcPayeeName').value = payeeDefault;

    const savedProfiles = loadVoucherProfiles();
    const prof = (sourceRow && (savedProfiles[sourceRow.id] || (sourceRow.vehiclePlate && savedProfiles[sourceRow.vehiclePlate]))) || {};
    $('#vcTaxId').value = prof.taxId || '';
    $('#vcHouseNo').value = prof.houseNo || '';
    $('#vcMoo').value = prof.moo || '';
    $('#vcRoad').value = prof.road || '';
    $('#vcSubdistrict').value = prof.subdistrict || '';
    $('#vcDistrict').value = prof.district || '';
    $('#vcProvince').value = prof.province || '';
    $('#vcReceivedFrom').value = s.title
      ? `คณะทำงานจัดรถตู้ ${s.title}`
      : 'ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา';

    if (sourceRow) {
      const parts = ['ค่าเช่ารถตู้รับ-ส่งสาธุชน'];
      if (sourceRow.vanType) parts.push(`(${sourceRow.vanType})`);
      if (sourceRow.vehiclePlate) parts.push(`ทะเบียน ${sourceRow.vehiclePlate}`);
      const rawNote = String(sourceRow.note || '').replace(/\[เอกสาร:[^\]]*\]/g, '').trim();
      const cleanNote = rawNote === 'นำเข้าจากชีตเดิม' ? '' : rawNote;
      if (cleanNote) {
        parts.push(/^\(.*\)$/.test(cleanNote) ? cleanNote : `(${cleanNote})`);
      }
      const line1Desc = parts.join(' ');

      const detailParts = [];
      if (sourceRow.pickupPoint) detailParts.push(`จุดออกรถ: ${sourceRow.pickupPoint}`);
      if (Number(sourceRow.passengerCount) > 0) detailParts.push(`ผู้โดยสาร ${sourceRow.passengerCount} คน`);
      if (sourceRow.fullName && sourceRow.driverName && sourceRow.fullName !== sourceRow.driverName) {
        detailParts.push(`ผู้นำรถ: ${sourceRow.fullName}`);
      }

      voucherItems = [
        { desc: line1Desc, amount: sourceRow.reimburse === 'เบิก' && Number(sourceRow.amount) > 0 ? String(sourceRow.amount) : '' }
      ];
      if (detailParts.length > 0) {
        voucherItems.push({ desc: detailParts.join(' • '), amount: '' });
      }
    } else {
      if ($('#vcNewPlate')) $('#vcNewPlate').value = '';
      if ($('#vcNewVanType')) $('#vcNewVanType').value = 'รถตู้ 10 ที่นั่ง';
      if ($('#vcNewPickup')) $('#vcNewPickup').value = '';
      if ($('#vcNewPax')) $('#vcNewPax').value = '';
      if ($('#vcNewDriverPhone')) $('#vcNewDriverPhone').value = '';
      if ($('#vcNewLeaderName')) $('#vcNewLeaderName').value = '';
      voucherItems = [
        { desc: 'ค่าเช่ารถตู้รับ-ส่งสาธุชน', amount: '' }
      ];
    }

    $('#vcReceiverSign').value = payeeDefault;
    $('#vcPayerSign').value = prof.payerSign || '';

    renderVoucherItemInputs();
    updateVoucherPreview();
  }

  async function saveNewVehicleFromVoucher() {
    const vehiclePlate = $('#vcNewPlate')?.value.trim() || '';
    const vanType = $('#vcNewVanType')?.value || 'รถตู้ 10 ที่นั่ง';
    const pickupPoint = $('#vcNewPickup')?.value.trim() || '';
    const passengerCount = Number($('#vcNewPax')?.value || 0);
    const driverPhone = $('#vcNewDriverPhone')?.value.trim() || '';
    const payeeName = $('#vcPayeeName')?.value.trim() || '';
    const leaderName = $('#vcNewLeaderName')?.value.trim() || payeeName;

    if (!vehiclePlate) {
      showToast('กรุณากรอกทะเบียนรถก่อนบันทึกครับ', 'error');
      $('#vcNewPlate')?.focus();
      return;
    }
    if (!leaderName) {
      showToast('กรุณากรอกชื่อผู้รับเงิน หรือชื่อผู้นำรถก่อนบันทึกครับ', 'error');
      $('#vcPayeeName')?.focus();
      return;
    }
    if (!pickupPoint) {
      showToast('กรุณากรอกจุดออกรถก่อนบันทึกครับ', 'error');
      $('#vcNewPickup')?.focus();
      return;
    }

    const vData = readVoucherData();
    const totalAmount = vData.total > 0 ? vData.total : 0;
    const reimburse = totalAmount > 0 ? 'เบิก' : 'ไม่เบิก';
    if (reimburse === 'เบิก' && totalAmount > CFG.MAX_REIMBURSEMENT) {
      showToast(`เบิกค่ารถได้สูงสุดไม่เกิน ${CFG.MAX_REIMBURSEMENT.toLocaleString()} บาท`, 'error');
      return;
    }

    const parsedDay = Number($('#vcDay')?.value.trim());
    const validDay = CFG.DAYS.some((d) => d.day === parsedDay) ? parsedDay : 27;

    const btn = $('#btnSaveNewVehicleFromVoucher');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'กำลังบันทึกลงระบบ...';
    }

    try {
      const updated = await apiPost({
        action: 'adminSaveLeaderReimbursement',
        pin: state.adminPin,
        id: '',
        vanType,
        departDate: validDay,
        returnDate: validDay,
        fullName: leaderName,
        phone: driverPhone,
        coordinator: '',
        pickupPoint,
        vehiclePlate,
        driverName: payeeName || leaderName,
        driverPhone,
        passengerCount,
        reimburse,
        amount: totalAmount,
        docStatus: reimburse === 'เบิก' ? 'ตรวจรับแล้ว' : 'ไม่ต้องเบิก',
        note: 'ลงทะเบียนเพิ่มจากหน้าพิมพ์ใบสำคัญรับเงิน'
      });

      state.adminData = updated;
      state.publicSummary = updated.summary;
      renderHome();
      renderAdminDashboard();

      // Select the newly created vehicle in dropdown & remember its Tax ID / address
      const created = [...(updated.leaderBookings || [])].reverse().find(
        (r) => r.vehiclePlate === vehiclePlate && r.fullName === leaderName
      ) || updated.leaderBookings?.[updated.leaderBookings.length - 1];

      if (created) {
        voucherSelectedLeaderId = created.id;
        saveVoucherProfile(created.id, vData);
        if (created.vehiclePlate) saveVoucherProfile(created.vehiclePlate, vData);
        if ($('#vcVehicleSearch')) $('#vcVehicleSearch').value = '';
        populateVoucherVehicleSelect(created.id, '');
        toggleNewVehicleBox(false);
        $('#voucherModalTitle').textContent = `🖨️ ออกใบสำคัญรับเงิน (${created.vehiclePlate || created.id} • ${created.fullName})`;
      }

      showToast(`บันทึกทะเบียนรถ "${vehiclePlate}" เข้าระบบเรียบร้อยแล้ว กดสั่งพิมพ์ใบสำคัญรับเงินได้เลยครับ`, 'success');
    } catch (err) {
      showToast(err.message || 'บันทึกข้อมูลรถคันใหม่ไม่สำเร็จ', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกคันนี้ลงทะเบียนรถ (Google Sheets)';
      }
    }
  }

  function renderVoucherItemInputs() {
    const listEl = $('#vcItemsList');
    if (!listEl) return;
    listEl.innerHTML = voucherItems.map((item, idx) => `
      <div class="vc-item-row" data-vc-row="${idx}">
        <input type="text" class="input" data-vc-desc="${idx}" value="${escapeHtml(item.desc)}" placeholder="รายการที่ ${idx + 1}" />
        <input type="number" step="0.01" min="0" class="input" data-vc-amt="${idx}" value="${item.amount === '' ? '' : escapeHtml(item.amount)}" placeholder="จำนวนเงิน" />
        <button type="button" class="btn btn-danger-soft btn-sm" style="padding: 6px;" data-vc-del="${idx}" title="ลบแถว" ${voucherItems.length <= 1 ? 'disabled' : ''}>✕</button>
      </div>
    `).join('');

    const addBtn = $('#btnAddVoucherItem');
    if (addBtn) addBtn.disabled = voucherItems.length >= 8;
  }

  function readVoucherData() {
    const total = voucherItems.reduce((sum, it) => sum + (Number(it.amount) > 0 ? Number(it.amount) : 0), 0);
    if (!voucherAmountTextManual) {
      const autoText = total > 0 ? toThaiBahtText(total) : '';
      const amtEl = $('#vcAmountText');
      if (amtEl) amtEl.value = autoText;
    }

    return {
      voucherNo: $('#vcVoucherNo')?.value.trim() || '',
      location: $('#vcLocation')?.value.trim() || '',
      day: $('#vcDay')?.value.trim() || '',
      month: $('#vcMonth')?.value.trim() || '',
      year: $('#vcYear')?.value.trim() || '',
      payeeName: $('#vcPayeeName')?.value.trim() || '',
      taxId: $('#vcTaxId')?.value.trim() || '',
      houseNo: $('#vcHouseNo')?.value.trim() || '',
      moo: $('#vcMoo')?.value.trim() || '',
      road: $('#vcRoad')?.value.trim() || '',
      subdistrict: $('#vcSubdistrict')?.value.trim() || '',
      district: $('#vcDistrict')?.value.trim() || '',
      province: $('#vcProvince')?.value.trim() || '',
      receivedFrom: $('#vcReceivedFrom')?.value.trim() || '',
      items: voucherItems.slice(0, 8),
      total,
      amountText: $('#vcAmountText')?.value.trim() || '',
      receiverSign: $('#vcReceiverSign')?.value.trim() || '',
      payerSign: $('#vcPayerSign')?.value.trim() || '',
      printLayout: $('#vcPrintLayout')?.value || 'a5-portrait'
    };
  }

  function splitBahtSatang(val) {
    const n = Number(val);
    if (!isFinite(n) || n <= 0) return { baht: '', satang: '' };
    const [b, s] = n.toFixed(2).split('.');
    return {
      baht: Number(b).toLocaleString('en-US'),
      satang: s === '00' ? '-' : s
    };
  }

  function buildVoucherPaperHtml(v, copyTag = '') {
    const rowsHtml = [];
    const totalRows = 8;
    for (let i = 0; i < totalRows; i++) {
      const it = v.items[i];
      if (it && (it.desc || Number(it.amount) > 0)) {
        const bs = splitBahtSatang(it.amount);
        rowsHtml.push(`
          <tr>
            <td>${escapeHtml(it.desc || '')}</td>
            <td class="num">${escapeHtml(bs.baht)}</td>
            <td class="satang">${escapeHtml(bs.satang)}</td>
          </tr>
        `);
      } else {
        rowsHtml.push(`
          <tr>
            <td>&nbsp;</td>
            <td class="num"></td>
            <td class="satang"></td>
          </tr>
        `);
      }
    }

    const totalBs = splitBahtSatang(v.total);
    const voucherNoBadge = v.voucherNo
      ? `<div style="position: absolute; top: 8px; left: 10px; font-size: 11px; font-weight: 700; color: #111;">เลขที่ ${escapeHtml(v.voucherNo)}</div>`
      : '';
    const copyBadge = copyTag
      ? `<div style="position: absolute; top: 8px; right: 10px; font-size: 10.5px; border: 1px solid #444; padding: 1px 6px; border-radius: 3px;">${escapeHtml(copyTag)}</div>`
      : '';

    return `
      <div style="position: relative;">
        ${voucherNoBadge}
        ${copyBadge}
        <div class="vp-title">ใบสำคัญรับเงิน</div>

        <div class="vp-right-block">
          <div class="vp-right-line" style="width: 66%;">
            <span class="vp-label">ที่</span>
            <span class="vp-fill">${escapeHtml(v.location)}</span>
          </div>
          <div class="vp-right-line" style="width: 72%;">
            <span class="vp-label">วันที่</span>
            <span class="vp-fill center" style="flex: 0.45;">${escapeHtml(v.day)}</span>
            <span class="vp-label">เดือน</span>
            <span class="vp-fill center" style="flex: 1;">${escapeHtml(v.month)}</span>
            <span class="vp-label">พ.ศ.</span>
            <span class="vp-fill center" style="flex: 0.55;">${escapeHtml(v.year)}</span>
          </div>
        </div>

        <div class="vp-line">
          <span class="vp-label" style="padding-left: 16px;">ข้าพเจ้า</span>
          <span class="vp-fill">${escapeHtml(v.payeeName)}</span>
          <span class="vp-label">(ผู้ขายสินค้า/ให้บริการ)</span>
        </div>

        <div class="vp-line">
          <span class="vp-label">เลขประจำตัวผู้เสียภาษี</span>
          <span class="vp-fill" style="flex: 1.5;">${escapeHtml(v.taxId)}</span>
          <span class="vp-label">อยู่บ้านเลขที่</span>
          <span class="vp-fill center" style="flex: 0.65;">${escapeHtml(v.houseNo)}</span>
          <span class="vp-label">หมู่</span>
          <span class="vp-fill center" style="flex: 0.4;">${escapeHtml(v.moo)}</span>
        </div>

        <div class="vp-line">
          <span class="vp-label">ถนน</span>
          <span class="vp-fill">${escapeHtml(v.road)}</span>
          <span class="vp-label">แขวง/ตำบล</span>
          <span class="vp-fill">${escapeHtml(v.subdistrict)}</span>
          <span class="vp-label">เขต/อำเภอ</span>
          <span class="vp-fill">${escapeHtml(v.district)}</span>
        </div>

        <div class="vp-line">
          <span class="vp-label">จังหวัด</span>
          <span class="vp-fill" style="flex: 0.65;">${escapeHtml(v.province)}</span>
          <span style="flex: 0.35;"></span>
        </div>

        <div class="vp-line">
          <span class="vp-label" style="padding-left: 16px;">ได้รับเงินจาก</span>
          <span class="vp-fill">${escapeHtml(v.receivedFrom)}</span>
          <span class="vp-label">(ผู้ซื้อ/ผู้รับบริการ) ดังรายการต่อไปนี้</span>
        </div>

        <table class="vp-table">
          <thead>
            <tr>
              <th rowspan="2" style="width: 66%;">รายการ</th>
              <th colspan="2" style="width: 34%;">จำนวนเงิน</th>
            </tr>
            <tr>
              <th style="width: 24%;">บาท</th>
              <th style="width: 10%;">ส.ต.</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml.join('')}
            <tr class="total-row">
              <td class="total-label">รวมเป็นเงิน</td>
              <td class="num">${escapeHtml(totalBs.baht)}</td>
              <td class="satang">${escapeHtml(totalBs.satang)}</td>
            </tr>
          </tbody>
        </table>

        <div class="vp-line" style="margin-top: 6px;">
          <span class="vp-label">จำนวนเงิน(อักษร)</span>
          <span class="vp-fill">${escapeHtml(v.amountText)}</span>
        </div>

        <div class="vp-sign-block">
          <div class="vp-sign-row">
            <span class="vp-label">ลงชื่อ</span>
            <span class="vp-fill center"></span>
            <span class="vp-label" style="min-width: 52px;">ผู้รับเงิน</span>
          </div>
          ${v.receiverSign ? `<div style="font-size: 11px; margin-top: -4px;">(${escapeHtml(v.receiverSign)})</div>` : ''}
          <div class="vp-sign-row">
            <span class="vp-label">ลงชื่อ</span>
            <span class="vp-fill center"></span>
            <span class="vp-label" style="min-width: 52px;">ผู้จ่ายเงิน</span>
          </div>
          ${v.payerSign ? `<div style="font-size: 11px; margin-top: -4px;">(${escapeHtml(v.payerSign)})</div>` : ''}
        </div>

        <div class="vp-note">
          <u>หมายเหตุ</u> แนบสำเนาบัตรประจำตัวประชาชนผู้รับเงิน (ซึ่งเป็นผู้ประกอบอาชีพขายสินค้า/ให้บริการอย่างแท้จริง)
        </div>
      </div>
    `;
  }

  function updateVoucherPreview() {
    const previewEl = $('#voucherPreviewSheet');
    if (!previewEl) return;
    const data = readVoucherData();
    previewEl.innerHTML = buildVoucherPaperHtml(data);
  }

  function openVoucherModal(sourceRow = null) {
    if ($('#vcVehicleSearch')) $('#vcVehicleSearch').value = '';
    const initialId = sourceRow && sourceRow.id ? sourceRow.id : '__new__';
    populateVoucherVehicleSelect(initialId, '');
    applyVehicleRowToVoucher(sourceRow);
    $('#voucherModal').classList.add('open');
  }

  function printVoucherSheet() {
    const v = readVoucherData();
    if (voucherSelectedLeaderId && voucherSelectedLeaderId !== '__new__') {
      saveVoucherProfile(voucherSelectedLeaderId, v);
      const matched = state.adminData?.leaderBookings.find((r) => r.id === voucherSelectedLeaderId);
      if (matched?.vehiclePlate) saveVoucherProfile(matched.vehiclePlate, v);
    }
    const layout = v.printLayout || 'a5-portrait';

    let pageCss = '@page { size: A5 portrait; margin: 6mm; }';
    let bodyHtml = `<div class="sheet-single">${buildVoucherPaperHtml(v)}</div>`;

    if (layout === 'a4-half-left') {
      pageCss = '@page { size: A4 landscape; margin: 6mm; }';
      bodyHtml = `
        <div class="sheet-two-up">
          <div class="half-box">${buildVoucherPaperHtml(v)}</div>
          <div class="half-box empty-half"></div>
        </div>
      `;
    } else if (layout === 'a4-two-up') {
      pageCss = '@page { size: A4 landscape; margin: 6mm; }';
      bodyHtml = `
        <div class="sheet-two-up">
          <div class="half-box">${buildVoucherPaperHtml(v, 'ต้นฉบับ')}</div>
          <div class="cut-divider"></div>
          <div class="half-box">${buildVoucherPaperHtml(v, 'สำเนา')}</div>
        </div>
      `;
    }

    const printDocHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ใบสำคัญรับเงิน</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    ${pageCss}
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: 'Sarabun', 'TH Sarabun New', 'Tahoma', sans-serif;
      font-size: 13px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet-single {
      width: 100%;
      min-height: 192mm;
      border: 1px solid #333;
      padding: 10mm 9mm 8mm;
    }
    .sheet-two-up {
      display: flex;
      width: 100%;
      height: 196mm;
      align-items: stretch;
      justify-content: space-between;
      gap: 4mm;
    }
    .half-box {
      width: 138mm;
      border: 1px solid #333;
      padding: 9mm 8mm 7mm;
    }
    .half-box.empty-half {
      border: none;
    }
    .cut-divider {
      border-left: 1px dashed #999;
      height: 100%;
    }
    .vp-title {
      text-align: center;
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .vp-right-block {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 3px;
      margin-bottom: 10px;
    }
    .vp-line {
      display: flex;
      align-items: baseline;
      gap: 4px;
      width: 100%;
      margin-bottom: 4px;
    }
    .vp-right-line {
      display: flex;
      align-items: baseline;
      gap: 4px;
      justify-content: flex-end;
    }
    .vp-label {
      white-space: nowrap;
      flex-shrink: 0;
    }
    .vp-fill {
      flex: 1;
      min-width: 18px;
      border-bottom: 1px dotted #222;
      padding: 0 4px;
      min-height: 18px;
      line-height: 1.35;
      font-weight: 500;
    }
    .vp-fill.center {
      text-align: center;
    }
    .vp-table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 10px;
      font-size: 12.5px;
    }
    .vp-table th, .vp-table td {
      border: 1px solid #111;
      padding: 3px 6px;
      height: 24px;
      vertical-align: middle;
    }
    .vp-table thead th {
      text-align: center;
      font-weight: 700;
    }
    .vp-table td.num {
      text-align: right;
      white-space: nowrap;
    }
    .vp-table td.satang {
      text-align: center;
      width: 38px;
      white-space: nowrap;
    }
    .vp-table tr.total-row td {
      font-weight: 700;
    }
    .vp-table tr.total-row td.total-label {
      border-left: none;
      border-bottom: none;
      text-align: right;
      padding-right: 10px;
    }
    .vp-sign-block {
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
    }
    .vp-sign-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      width: 78%;
    }
    .vp-note {
      margin-top: 14px;
      font-size: 11.5px;
    }
    .vp-note u {
      font-weight: 600;
    }
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;

    let iframe = $('#voucherPrintFrame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'voucherPrintFrame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printDocHtml);
    doc.close();

    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }, 250);
    };
  }

  // ============================================================
  // Admin A4 4-Slot Document Sheet Print (พิมพ์เอกสารแนบ A4 4 ช่อง)
  // ============================================================
  const docPrintState = {
    selectedId: '',
    meta: null,
    photos: {
      face: '',
      doc: '',
      idcard: '',
      passengers: ''
    }
  };

  function populateDocPrintVehicleSelect(selectedId = '', searchQuery = '') {
    const sel = $('#dpVehicleSelect');
    if (!sel) return;
    const allLeaders = (state.adminData?.leaderBookings || []).slice();
    allLeaders.sort((a, b) => {
      const hasA = a.vehiclePlate ? 0 : 1;
      const hasB = b.vehiclePlate ? 0 : 1;
      if (hasA !== hasB) return hasA - hasB;
      return String(a.vehiclePlate || a.id).localeCompare(String(b.vehiclePlate || b.id), 'th');
    });

    const q = (searchQuery || '').trim().toLowerCase();
    const matched = q
      ? allLeaders.filter((r) => {
          const hay = `${r.vehiclePlate || ''} ${r.driverName || ''} ${r.driverPhone || ''} ${r.fullName || ''} ${r.phone || ''} ${r.pickupPoint || ''} ${r.vanType || ''} ${r.id || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : allLeaders;

    if (matched.length === 0) {
      sel.innerHTML = `<option value="">— ไม่พบทะเบียนรถที่ตรงกัน —</option>`;
      return;
    }

    sel.innerHTML = matched
      .map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(formatVehicleOptionLabel(r))}</option>`)
      .join('');

    if (q && matched.length === 1) {
      sel.value = matched[0].id;
      if (docPrintState.selectedId !== matched[0].id) {
        applyRowToDocPrint(matched[0]);
      }
      return;
    }

    const exists = selectedId && matched.some((r) => r.id === selectedId);
    sel.value = exists ? selectedId : matched[0].id;
  }

  function applyRowToDocPrint(row) {
    docPrintState.selectedId = row?.id || '';
    docPrintState.meta = row || {};
    docPrintState.photos = {
      face: row?.photoFaceUrl || '',
      doc: row?.photoDocUrl || '',
      idcard: row?.photoIdCardUrl || '',
      passengers: row?.photoPassengerListUrl || ''
    };

    $('#docPrintModalTitle').textContent = row && (row.vehiclePlate || row.id)
      ? `📑 พิมพ์เอกสารแนบ A4 (4 ช่อง) — ${row.vehiclePlate || row.id} • ${row.fullName || ''}`
      : '📑 พิมพ์เอกสารแนบ (ขนาด A4 • 4 ช่อง)';

    renderDocPrintPreview();
  }

  function buildDocPrintSheetInnerHtml() {
    const r = docPrintState.meta || {};
    const p = docPrintState.photos;
    const s = state.settings || getDefaultEventSettings();

    const dateText = r.departDate
      ? (r.returnDate && r.returnDate !== r.departDate
          ? `${r.departDate}–${r.returnDate} ธ.ค. 2569`
          : `${r.departDate} ธ.ค. 2569`)
      : '–';

    const reimburseText = r.reimburse === 'เบิก'
      ? `เบิก ${Number(r.amount || 0).toLocaleString()} บาท`
      : (r.reimburse || '–');

    const slots = [
      { key: 'face', title: '1. รูปหน้าผู้มาเบิก', url: p.face },
      { key: 'doc', title: '2. สำเนาทะเบียนรถ', url: p.doc },
      { key: 'idcard', title: '3. สำเนาบัตรประชาชน', url: p.idcard },
      { key: 'passengers', title: '4. ใบรายชื่อสาธุชนที่เดินทางมา', url: p.passengers }
    ];

    const boxesHtml = slots.map((slot) => `
      <div class="a4-doc-box">
        <div class="a4-doc-box-head">${escapeHtml(slot.title)}</div>
        <div class="a4-doc-box-body">
          ${slot.url
            ? `<img src="${escapeHtml(slot.url)}" alt="${escapeHtml(slot.title)}" />`
            : `<div class="a4-doc-empty">(ยังไม่ได้แนบภาพ)</div>`}
        </div>
      </div>
    `).join('');

    return `
      <div class="a4-doc-header">
        <div class="a4-doc-title">เอกสารหลักฐานประกอบการเบิกจ่ายค่ารถ • ${escapeHtml(s.shortTitle || s.title || '')}</div>
        <div class="a4-doc-meta">
          <div><strong>ทะเบียนรถ:</strong> ${escapeHtml(r.vehiclePlate || '–')} (${escapeHtml(r.vanType || '–')})</div>
          <div><strong>วันที่เดินทาง:</strong> ${escapeHtml(dateText)} &nbsp;|&nbsp; <strong>ยอดเบิก:</strong> ${escapeHtml(reimburseText)}</div>
          <div><strong>ชื่อคนขับขี่:</strong> ${escapeHtml(r.driverName || '–')} &nbsp;<strong>โทร:</strong> ${escapeHtml(r.driverPhone || '–')}</div>
          <div><strong>ชื่อผู้นำรถ:</strong> ${escapeHtml(r.fullName || '–')} &nbsp;<strong>โทร:</strong> ${escapeHtml(r.phone || '–')}</div>
          <div><strong>จุดออกรถ:</strong> ${escapeHtml(r.pickupPoint || '–')}</div>
          <div><strong>จำนวนผู้โดยสาร:</strong> ${Number(r.passengerCount) > 0 ? `${Number(r.passengerCount)} คน` : '–'} &nbsp;|&nbsp; <strong>เลขที่ใบเบิก:</strong> ${escapeHtml(getVoucherNo(r) || r.id || '–')}</div>
        </div>
      </div>

      <div class="a4-doc-grid">
        ${boxesHtml}
      </div>

      <div class="a4-doc-footer">
        <span>ผู้ตรวจรับเอกสาร: ............................................................</span>
        <span>วันที่พิมพ์: ${escapeHtml(new Date().toLocaleDateString('th-TH'))}</span>
      </div>
    `;
  }

  function renderDocPrintPreview() {
    const sheetEl = $('#docPrintPreviewSheet');
    if (!sheetEl) return;
    const isLandscape = ($('#dpOrientation')?.value || 'portrait') === 'landscape';
    sheetEl.classList.toggle('landscape', isLandscape);
    sheetEl.innerHTML = buildDocPrintSheetInnerHtml();
  }

  function openDocPrintModal(sourceRow = null) {
    if ($('#dpVehicleSearch')) $('#dpVehicleSearch').value = '';
    const allLeaders = state.adminData?.leaderBookings || [];
    const targetRow = sourceRow || allLeaders[0] || null;
    populateDocPrintVehicleSelect(targetRow?.id || '', '');
    applyRowToDocPrint(targetRow);
    $('#docPrintModal').classList.add('open');
  }

  function printDocSheetA4() {
    const orientation = $('#dpOrientation')?.value || 'portrait';
    const isLandscape = orientation === 'landscape';
    const innerHtml = buildDocPrintSheetInnerHtml();

    const pageCss = isLandscape
      ? '@page { size: A4 landscape; margin: 7mm; }'
      : '@page { size: A4 portrait; margin: 7mm; }';

    const sheetHeightCss = isLandscape ? '194mm' : '281mm';
    const imgMaxH = isLandscape ? '66mm' : '106mm';

    const printDocHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>เอกสารประกอบการเบิกจ่ายค่ารถ (A4)</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    ${pageCss}
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: 'Sarabun', 'TH Sarabun New', 'Tahoma', sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .a4-sheet {
      width: 100%;
      height: ${sheetHeightCss};
      display: flex;
      flex-direction: column;
      gap: 3mm;
    }
    .a4-doc-header {
      border-bottom: 1.5px solid #111;
      padding-bottom: 2.5mm;
    }
    .a4-doc-title {
      font-size: 16px;
      font-weight: 700;
      text-align: center;
      margin-bottom: 2mm;
    }
    .a4-doc-meta {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1mm 6mm;
      font-size: 12.5px;
      line-height: 1.4;
    }
    .a4-doc-grid {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: 3mm;
    }
    .a4-doc-box {
      border: 1.2px solid #111;
      border-radius: 3px;
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      overflow: hidden;
    }
    .a4-doc-box-head {
      background: #f0f0f0;
      border-bottom: 1px solid #222;
      padding: 1.5mm 2.5mm;
      font-size: 12.5px;
      font-weight: 700;
      text-align: center;
      flex-shrink: 0;
    }
    .a4-doc-box-body {
      flex: 1;
      min-height: 0;
      min-width: 0;
      padding: 2mm;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .a4-doc-box-body img {
      max-width: 100%;
      max-height: ${imgMaxH};
      width: auto;
      height: auto;
      object-fit: contain;
      display: block;
    }
    .a4-doc-empty {
      color: #777;
      font-size: 12px;
      text-align: center;
      padding: 10px;
      border: 1px dashed #bbb;
      border-radius: 4px;
      width: 85%;
    }
    .a4-doc-footer {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      padding-top: 2mm;
      border-top: 1px dashed #888;
      flex-shrink: 0;
    }
  </style>
</head>
<body>
  <div class="a4-sheet">${innerHtml}</div>
</body>
</html>`;

    const btn = $('#btnDoPrintDocsA4');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'กำลังเตรียมรูปภาพสำหรับพิมพ์...';
    }

    let iframe = $('#docPrintFrame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'docPrintFrame';
    iframe.style.position = 'fixed';
    iframe.style.left = '-10000px';
    iframe.style.top = '0';
    iframe.style.width = isLandscape ? '297mm' : '210mm';
    iframe.style.height = isLandscape ? '210mm' : '297mm';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    let printed = false;
    let waitStarted = false;
    const triggerPrintOnce = () => {
      if (printed) return;
      printed = true;
      if (btn) {
        btn.disabled = false;
        btn.textContent = '🖨️ สั่งพิมพ์เอกสาร A4 (4 ช่อง)';
      }
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };

    const waitAndPrint = async () => {
      if (waitStarted) return;
      waitStarted = true;
      try {
        const imgs = Array.from(iframe.contentWindow.document.querySelectorAll('img'));
        await Promise.all(
          imgs.map((img) => {
            const loadPromise = img.complete && img.naturalWidth > 0
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                });
            return loadPromise.then(() => (img.decode ? img.decode().catch(() => {}) : undefined));
          })
        );
      } catch (e) {
        // fallback to print anyway
      }
      setTimeout(triggerPrintOnce, 200);
    };

    iframe.onload = waitAndPrint;

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printDocHtml);
    doc.close();

    // Fallback in case load event fired synchronously during doc.close()
    setTimeout(waitAndPrint, 500);
    setTimeout(triggerPrintOnce, 6000);
  }

  // ============================================================
  // Finance Reimbursement Summary, Voucher No (PV) & Cover Sheet A4
  // ============================================================
  const FINANCE_COVER_PREFS_KEY = 'van_prompt_finance_cover_prefs_v1';

  function getVoucherNo(row) {
    if (!row || !row.id) return '';
    const match = String(row.id).match(/(\d+)/);
    if (!match) return `PV-69-${row.id}`;
    return `PV-69-${String(Number(match[1])).padStart(3, '0')}`;
  }

  function evaluateLeaderReadiness(row) {
    const missingPhotos = [];
    if (!row.photoFaceUrl) missingPhotos.push('รูปหน้าผู้เบิก');
    if (!row.photoDocUrl) missingPhotos.push('สำเนารถ');
    if (!row.photoIdCardUrl) missingPhotos.push('สำเนาบัตร ปชช.');
    if (!row.photoPassengerListUrl) missingPhotos.push('ใบรายชื่อ');

    const missingInfo = [];
    if (!row.vehiclePlate) missingInfo.push('ทะเบียนรถ');
    if (!row.driverName) missingInfo.push('ชื่อคนขับ');
    if (!Number(row.passengerCount) || Number(row.passengerCount) <= 0) missingInfo.push('จำนวนผู้โดยสาร');
    if (!Number(row.amount) || Number(row.amount) <= 0) missingInfo.push('ยอดเงินเบิก');

    const photoCount = 4 - missingPhotos.length;
    const missingAll = [...missingPhotos, ...missingInfo];
    return {
      photoCount,
      missingPhotos,
      missingInfo,
      missingAll,
      isReady: missingAll.length === 0
    };
  }

  function getFilteredFinanceRows() {
    const data = state.adminData;
    if (!data) return [];
    const dayFilter = $('#filterFinanceDay')?.value || 'all';
    const readyFilter = $('#filterFinanceReady')?.value || 'all';
    const docStatusFilter = $('#filterFinanceDocStatus')?.value || 'all';
    const q = ($('#filterFinanceSearch')?.value || '').trim().toLowerCase();

    const rows = data.leaderBookings
      .filter((r) => r.reimburse === 'เบิก')
      .map((r) => ({
        row: r,
        pvNo: getVoucherNo(r),
        docs: parseLeaderDocs(r),
        check: evaluateLeaderReadiness(r)
      }))
      .filter(({ row, pvNo, docs, check }) => {
        if (dayFilter !== 'all' && Number(row.departDate) !== Number(dayFilter)) return false;
        if (readyFilter === 'ready' && !check.isReady) return false;
        if (readyFilter === 'missing' && check.isReady) return false;
        if (docStatusFilter !== 'all' && docs.baseStatus !== docStatusFilter) return false;
        if (q) {
          const hay = `${pvNo} ${row.id} ${row.vehiclePlate || ''} ${row.driverName || ''} ${row.driverPhone || ''} ${row.fullName || ''} ${row.phone || ''} ${row.pickupPoint || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

    rows.sort((a, b) => a.pvNo.localeCompare(b.pvNo));
    return rows;
  }

  function renderAdminFinanceTab() {
    const tbody = $('#adminFinanceBody');
    const tfoot = $('#adminFinanceFoot');
    if (!tbody || !tfoot || !state.adminData) return;

    const rows = getFilteredFinanceRows();
    const budget = state.adminData.budget || { plannedBudget: CFG.PLANNED_BUDGET, totalLeaderReimburse: 0 };

    const totalAmt = rows.reduce((s, x) => s + Number(x.row.amount || 0), 0);
    const totalPax = rows.reduce((s, x) => s + Number(x.row.passengerCount || 0), 0);
    const readyRows = rows.filter((x) => x.check.isReady);
    const readyAmt = readyRows.reduce((s, x) => s + Number(x.row.amount || 0), 0);
    const missingCount = rows.length - readyRows.length;
    const remainBudget = Number(budget.plannedBudget || CFG.PLANNED_BUDGET) - Number(budget.totalLeaderReimburse || 0);

    if ($('#finKpiCount')) $('#finKpiCount').textContent = `${rows.length} คัน`;
    if ($('#finKpiPaxSub')) $('#finKpiPaxSub').textContent = `ผู้โดยสารรวม ${totalPax.toLocaleString()} คน`;
    if ($('#finKpiAmount')) $('#finKpiAmount').textContent = `${totalAmt.toLocaleString()} บ.`;
    if ($('#finKpiBudgetSub')) $('#finKpiBudgetSub').textContent = `งบตั้งไว้ ${Number(budget.plannedBudget || CFG.PLANNED_BUDGET).toLocaleString()} บ. (คงเหลือ ${remainBudget.toLocaleString()} บ.)`;
    if ($('#finKpiReady')) $('#finKpiReady').textContent = `${readyRows.length} คัน`;
    if ($('#finKpiReadyAmt')) $('#finKpiReadyAmt').textContent = `รวม ${readyAmt.toLocaleString()} บ. (ครบ 4/4 ภาพ + ข้อมูลรถ)`;
    if ($('#finKpiMissing')) $('#finKpiMissing').textContent = `${missingCount} คัน`;

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding: 28px; color: var(--ink-muted);">ไม่พบรายการขอเบิกค่ารถตามเงื่อนไขที่เลือก</td></tr>`;
      tfoot.innerHTML = '';
      return;
    }

    const docOptions = ['รอรับเอกสาร', 'ตรวจรับแล้ว', 'เบิกจ่ายแล้ว', 'ไม่ต้องเบิก'];

    tbody.innerHTML = rows.map(({ row, pvNo, docs, check }) => {
      const readinessHtml = check.isReady
        ? `<span class="badge badge-green">✅ พร้อมส่งเบิก (4/4 ภาพ)</span>`
        : `
          <span class="badge badge-maroon">⚠️ ภาพ ${check.photoCount}/4 • ยังไม่ครบ</span>
          <div class="missing-tags">
            ${check.missingAll.map((m) => `<span class="missing-tag">ขาด: ${escapeHtml(m)}</span>`).join('')}
          </div>
        `;

      const payeeName = row.driverName || row.fullName;
      const leaderSub = row.driverName && row.driverName !== row.fullName
        ? `<div class="field-hint">ผู้นำรถ: ${escapeHtml(row.fullName)}</div>`
        : '';

      return `
        <tr>
          <td><span class="pv-code">${escapeHtml(pvNo)}</span></td>
          <td style="white-space: nowrap;"><strong>${row.departDate}${row.returnDate !== row.departDate ? '–' + row.returnDate : ''} ธ.ค.</strong></td>
          <td>
            <strong>${escapeHtml(row.vehiclePlate || 'ยังไม่ระบุทะเบียน')}</strong><br />
            <span class="field-hint">${escapeHtml(row.vanType)}</span>
          </td>
          <td>
            <strong>${escapeHtml(payeeName)}</strong><br />
            <span class="field-hint">${escapeHtml(row.driverPhone || row.phone || '–')}</span>
            ${leaderSub}
          </td>
          <td>
            ${escapeHtml(row.pickupPoint || '–')}<br />
            <span class="field-hint">👥 ${Number(row.passengerCount) > 0 ? `${Number(row.passengerCount)} คน` : 'ยังไม่ระบุคน'}</span>
          </td>
          <td style="text-align: right; white-space: nowrap;"><strong>${Number(row.amount || 0).toLocaleString()}</strong></td>
          <td>${readinessHtml}</td>
          <td>
            <select class="input" style="padding: 5px 8px; font-size: 0.82rem; min-width: 118px;" data-leader-doc="${escapeHtml(row.id)}">
              ${docOptions.map((opt) => `<option value="${opt}" ${docs.baseStatus === opt ? 'selected' : ''}>${opt}</option>`).join('')}
            </select>
          </td>
          <td style="white-space: nowrap;">
            <div style="display: flex; gap: 5px;">
              <button type="button" class="btn btn-gold btn-sm" data-claim-leader="${escapeHtml(row.id)}">📸 เติมข้อมูล</button>
              <button type="button" class="btn btn-outline btn-sm" data-voucher-leader="${escapeHtml(row.id)}" title="พิมพ์ใบสำคัญรับเงิน (ครึ่ง A4)">🖨️ ใบเสร็จ</button>
              <button type="button" class="btn btn-outline btn-sm" data-docprint-leader="${escapeHtml(row.id)}" title="พิมพ์หลักฐาน A4 4 ช่อง">📑 A4</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tfoot.innerHTML = `
      <tr>
        <td colspan="4">รวมรายการขอเบิกทั้งหมด ${rows.length} คัน (พร้อมส่งเบิก ${readyRows.length} คัน)</td>
        <td>ผู้โดยสารรวม ${totalPax.toLocaleString()} คน</td>
        <td style="text-align: right; white-space: nowrap; color: var(--maroon);">${totalAmt.toLocaleString()} บ.</td>
        <td colspan="3">${totalAmt > 0 ? `(${escapeHtml(toThaiBahtText(totalAmt))})` : ''}</td>
      </tr>
    `;
  }

  function loadFinanceCoverPrefs() {
    try {
      const raw = localStorage.getItem(FINANCE_COVER_PREFS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveFinanceCoverPrefs() {
    try {
      localStorage.setItem(FINANCE_COVER_PREFS_KEY, JSON.stringify({
        department: $('#fcDepartment')?.value.trim() || '',
        preparer: $('#fcPreparer')?.value.trim() || '',
        checker: $('#fcChecker')?.value.trim() || '',
        approver: $('#fcApprover')?.value.trim() || ''
      }));
    } catch (e) {
      // ignore storage errors
    }
  }

  function getFinanceCoverRows() {
    const scope = $('#fcScope')?.value || 'filtered';
    if (scope === 'filtered') return getFilteredFinanceRows();
    const allReimburse = (state.adminData?.leaderBookings || [])
      .filter((r) => r.reimburse === 'เบิก')
      .map((r) => ({
        row: r,
        pvNo: getVoucherNo(r),
        docs: parseLeaderDocs(r),
        check: evaluateLeaderReadiness(r)
      }))
      .sort((a, b) => a.pvNo.localeCompare(b.pvNo));

    if (scope === 'ready-only') {
      return allReimburse.filter((x) => x.check.isReady);
    }
    return allReimburse;
  }

  function buildFinanceCoverInnerHtml() {
    const rows = getFinanceCoverRows();
    const s = state.settings || getDefaultEventSettings();
    const budget = state.adminData?.budget || { plannedBudget: CFG.PLANNED_BUDGET, totalLeaderReimburse: 0 };
    const title = $('#fcTitle')?.value.trim() || 'ใบปะหน้าสรุปส่งเบิกค่ารถตู้';
    const batchRef = $('#fcBatchRef')?.value.trim() || '';
    const department = $('#fcDepartment')?.value.trim() || 'ฝ่ายจัดรถตู้ ศูนย์พุทธศาสตร์ศึกษา DCI';
    const preparer = $('#fcPreparer')?.value.trim() || '';
    const checker = $('#fcChecker')?.value.trim() || '';
    const approver = $('#fcApprover')?.value.trim() || '';

    const totalAmt = rows.reduce((sum, x) => sum + Number(x.row.amount || 0), 0);
    const totalPax = rows.reduce((sum, x) => sum + Number(x.row.passengerCount || 0), 0);
    const plannedBudget = Number(budget.plannedBudget || CFG.PLANNED_BUDGET);
    const allClaimed = Number(budget.totalLeaderReimburse || 0);
    const remainBudget = plannedBudget - allClaimed;

    const tableRowsHtml = rows.length > 0
      ? rows.map(({ row, pvNo, check }, idx) => {
          const payee = row.driverName || row.fullName;
          const dateTxt = `${row.departDate}${row.returnDate !== row.departDate ? '–' + row.returnDate : ''} ธ.ค.`;
          return `
            <tr>
              <td class="center">${idx + 1}</td>
              <td class="center" style="white-space: nowrap; font-weight: 600;">${escapeHtml(pvNo)}</td>
              <td class="center" style="white-space: nowrap;">${escapeHtml(dateTxt)}</td>
              <td>${escapeHtml(row.vehiclePlate || '–')}<div style="font-size: 10.5px; color: #444;">${escapeHtml(row.vanType)}</div></td>
              <td>${escapeHtml(payee)}${row.driverName && row.driverName !== row.fullName ? `<div style="font-size: 10.5px; color: #444;">ผู้นำรถ: ${escapeHtml(row.fullName)}</div>` : ''}</td>
              <td>${escapeHtml(row.pickupPoint || '–')}</td>
              <td class="center">${Number(row.passengerCount) > 0 ? Number(row.passengerCount) : '–'}</td>
              <td class="center" style="white-space: nowrap;">${check.photoCount}/4 ภาพ</td>
              <td class="num">${Number(row.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="9" class="center" style="padding: 18px; color: #666;">ไม่มีรายการขอเบิกในเงื่อนไขที่เลือก</td></tr>`;

    return `
      <div class="fc-head">
        <h2>${escapeHtml(title)}</h2>
        <div class="fc-sub">${escapeHtml(s.title || '')} (${escapeHtml(s.dateRange || '')})</div>
      </div>

      <div class="fc-meta-bar">
        <div><strong>หน่วยงานที่ส่งเบิก:</strong> ${escapeHtml(department)}</div>
        <div><strong>อ้างอิง/ชุดส่งเบิก:</strong> ${escapeHtml(batchRef || '–')} &nbsp;|&nbsp; <strong>วันที่พิมพ์:</strong> ${escapeHtml(new Date().toLocaleDateString('th-TH'))}</div>
      </div>

      <table class="fc-table">
        <thead>
          <tr>
            <th style="width: 34px;">ลำดับ</th>
            <th style="width: 78px;">เลขที่ใบเบิก</th>
            <th style="width: 56px;">วันที่</th>
            <th style="width: 100px;">ทะเบียน / รถ</th>
            <th>ผู้รับเงิน / ผู้นำรถ</th>
            <th>จุดออกรถ</th>
            <th style="width: 46px;">คน</th>
            <th style="width: 58px;">หลักฐาน</th>
            <th style="width: 82px;">จำนวนเงิน (บ.)</th>
          </tr>
        </thead>
        <tbody>${tableRowsHtml}</tbody>
        <tfoot>
          <tr>
            <td colspan="6" style="text-align: right;">รวมทั้งสิ้น (${rows.length} คัน)</td>
            <td class="center">${totalPax > 0 ? totalPax : '–'}</td>
            <td class="center">ชุดแนบ</td>
            <td class="num">${totalAmt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        </tfoot>
      </table>

      <div class="fc-baht-text">
        จำนวนเงินขอเบิกรวมทั้งสิ้น (ตัวอักษร): &nbsp; ${escapeHtml(totalAmt > 0 ? `(${toThaiBahtText(totalAmt)})` : '–')}
      </div>

      <div class="fc-budget-box">
        <div><strong>งบประมาณที่ตั้งไว้:</strong><br />${plannedBudget.toLocaleString()} บาท</div>
        <div><strong>ยอดส่งเบิกชุดนี้ (${rows.length} คัน):</strong><br />${totalAmt.toLocaleString()} บาท</div>
        <div><strong>งบคงเหลือรวมทุกชุด:</strong><br />${remainBudget.toLocaleString()} บาท</div>
      </div>

      <div class="fc-sign-grid">
        <div class="fc-sign-col">
          <div>ผู้จัดทำ / ผู้ส่งเบิก</div>
          <div class="fc-sign-line"></div>
          <div>(${escapeHtml(preparer || '..................................................')})</div>
          <div style="font-size: 11px;">วันที่ ........./........./.............</div>
        </div>
        <div class="fc-sign-col">
          <div>ผู้ตรวจสอบ</div>
          <div class="fc-sign-line"></div>
          <div>(${escapeHtml(checker || '..................................................')})</div>
          <div style="font-size: 11px;">วันที่ ........./........./.............</div>
        </div>
        <div class="fc-sign-col">
          <div>ผู้อนุมัติ / ฝ่ายการเงิน</div>
          <div class="fc-sign-line"></div>
          <div>(${escapeHtml(approver || '..................................................')})</div>
          <div style="font-size: 11px;">วันที่ ........./........./.............</div>
        </div>
      </div>
    `;
  }

  function renderFinanceCoverPreview() {
    const el = $('#financeCoverPreviewSheet');
    if (!el) return;
    el.innerHTML = buildFinanceCoverInnerHtml();
  }

  function openFinanceCoverModal() {
    const prefs = loadFinanceCoverPrefs();
    const s = state.settings || getDefaultEventSettings();
    if ($('#fcTitle')) $('#fcTitle').value = `ใบปะหน้าสรุปส่งเบิกค่ารถตู้ — ${s.shortTitle || 'งานบุญ'}`;
    if ($('#fcBatchRef')) $('#fcBatchRef').value = `ชุดที่ 1 • วันที่ ${new Date().toLocaleDateString('th-TH')}`;
    if ($('#fcDepartment')) $('#fcDepartment').value = prefs.department || 'ฝ่ายจัดรถตู้ ศูนย์พุทธศาสตร์ศึกษา DCI';
    if ($('#fcPreparer')) $('#fcPreparer').value = prefs.preparer || '';
    if ($('#fcChecker')) $('#fcChecker').value = prefs.checker || '';
    if ($('#fcApprover')) $('#fcApprover').value = prefs.approver || '';
    if ($('#fcScope')) $('#fcScope').value = 'filtered';

    renderFinanceCoverPreview();
    $('#financeCoverModal').classList.add('open');
  }

  function printFinanceCoverSheetA4() {
    saveFinanceCoverPrefs();
    const innerHtml = buildFinanceCoverInnerHtml();

    const printDocHtml = `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>ใบปะหน้าสรุปส่งเบิกค่ารถตู้ (A4)</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: 'Sarabun', 'TH Sarabun New', 'Tahoma', sans-serif;
      font-size: 13px;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .fc-sheet {
      width: 100%;
      min-height: 274mm;
      display: flex;
      flex-direction: column;
    }
    .fc-head {
      text-align: center;
      border-bottom: 2px solid #111;
      padding-bottom: 8px;
      margin-bottom: 10px;
    }
    .fc-head h2 {
      font-size: 19px;
      font-weight: 700;
      margin: 0 0 3px;
    }
    .fc-head .fc-sub {
      font-size: 13.5px;
    }
    .fc-meta-bar {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12.5px;
      margin-bottom: 10px;
    }
    .fc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
      margin-bottom: 10px;
    }
    .fc-table th, .fc-table td {
      border: 1px solid #111;
      padding: 5px 6px;
      vertical-align: middle;
    }
    .fc-table thead th {
      background: #efefef;
      font-weight: 700;
      text-align: center;
    }
    .fc-table td.num {
      text-align: right;
      white-space: nowrap;
    }
    .fc-table td.center {
      text-align: center;
    }
    .fc-table tfoot td {
      background: #f8f8f8;
      font-weight: 700;
    }
    .fc-baht-text {
      border: 1px solid #111;
      padding: 7px 12px;
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .fc-budget-box {
      border: 1px solid #111;
      background: #f9f9f9;
      padding: 8px 12px;
      margin-bottom: 14px;
      font-size: 12.5px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .fc-sign-grid {
      margin-top: auto;
      padding-top: 18px;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      text-align: center;
      font-size: 12.5px;
      page-break-inside: avoid;
    }
    .fc-sign-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .fc-sign-line {
      width: 90%;
      border-bottom: 1px dotted #111;
      height: 24px;
    }
  </style>
</head>
<body>
  <div class="fc-sheet">${innerHtml}</div>
</body>
</html>`;

    let iframe = $('#financeCoverPrintFrame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'financeCoverPrintFrame';
    iframe.style.position = 'fixed';
    iframe.style.left = '-10000px';
    iframe.style.top = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    let printed = false;
    const doPrint = () => {
      if (printed) return;
      printed = true;
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    };
    iframe.onload = () => setTimeout(doPrint, 250);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printDocHtml);
    doc.close();
    setTimeout(doPrint, 600);
  }

  function closeModal(selector) {
    if (selector === '#claimModal') {
      stopWebcam();
    }
    $(selector).classList.remove('open');
  }

  // ============================================================
  // Boot & Event Bindings
  // ============================================================
  async function refreshPublicSummary() {
    try {
      state.publicSummary = await apiGet('publicSummary');
      if (state.publicSummary && state.publicSummary.settings) {
        applyEventSettings(state.publicSummary.settings);
      }
      renderHome();
      if (state.view === 'central') {
        syncCentralFormWithDay(state.selectedCentralDay);
      }
    } catch (err) {
      showToast('โหลดข้อมูลสรุปล่าสุดไม่สำเร็จ: ' + err.message, 'error');
    }
  }

  function initEventListeners() {
    // Navigation buttons
    document.addEventListener('click', (e) => {
      const navEl = e.target.closest('[data-nav]');
      if (navEl) {
        e.preventDefault();
        switchView(navEl.dataset.nav);
        return;
      }

      const bookDayBtn = e.target.closest('[data-book-day]');
      if (bookDayBtn) {
        switchView('central', { day: Number(bookDayBtn.dataset.bookDay) });
        return;
      }

      const lightboxEl = e.target.closest('[data-lightbox]');
      if (lightboxEl) {
        openLightbox(lightboxEl.dataset.lightbox, lightboxEl.dataset.caption);
        return;
      }

      const jumpDayBtn = e.target.closest('[data-jump-central-day]');
      if (jumpDayBtn) {
        const dirSel = $('#filterCentralDirection');
        if (dirSel && jumpDayBtn.dataset.jumpDirection) {
          dirSel.value = jumpDayBtn.dataset.jumpDirection;
        }
        $('#filterCentralDay').value = jumpDayBtn.dataset.jumpCentralDay;
        switchAdminTab('central');
        renderAdminCentralTable();
        return;
      }

      const editCentralBtn = e.target.closest('[data-edit-central]');
      if (editCentralBtn) {
        openEditCentralModal(editCentralBtn.dataset.editCentral);
        return;
      }

      const delCentralBtn = e.target.closest('[data-del-central]');
      if (delCentralBtn) {
        deleteCentralBooking(delCentralBtn.dataset.delCentral);
        return;
      }

      const claimLeaderBtn = e.target.closest('[data-claim-leader]');
      if (claimLeaderBtn) {
        openLeaderClaimModal(claimLeaderBtn.dataset.claimLeader);
        return;
      }

      const openCamBtn = e.target.closest('[data-open-cam]');
      if (openCamBtn) {
        startWebcamForSlot(openCamBtn.dataset.openCam);
        return;
      }

      const clearSlotBtn = e.target.closest('[data-clear-slot]');
      if (clearSlotBtn) {
        const slot = clearSlotBtn.dataset.clearSlot;
        if (claimPhotoState.slots[slot]) {
          claimPhotoState.slots[slot].newDataUrl = '';
          claimPhotoState.slots[slot].cleared = true;
          renderPhotoSlotPreview(slot);
        }
        return;
      }

      const voucherLeaderBtn = e.target.closest('[data-voucher-leader]');
      if (voucherLeaderBtn) {
        const row = state.adminData?.leaderBookings.find((r) => r.id === voucherLeaderBtn.dataset.voucherLeader);
        openVoucherModal(row || null);
        return;
      }

      const docPrintLeaderBtn = e.target.closest('[data-docprint-leader]');
      if (docPrintLeaderBtn) {
        const row = state.adminData?.leaderBookings.find((r) => r.id === docPrintLeaderBtn.dataset.docprintLeader);
        openDocPrintModal(row || null);
        return;
      }

      const editLeaderBtn = e.target.closest('[data-edit-leader]');
      if (editLeaderBtn) {
        openEditLeaderModal(editLeaderBtn.dataset.editLeader);
        return;
      }

      const delLeaderBtn = e.target.closest('[data-del-leader]');
      if (delLeaderBtn) {
        deleteLeaderBooking(delLeaderBtn.dataset.delLeader);
        return;
      }

      const tabBtn = e.target.closest('[data-admin-tab]');
      if (tabBtn) {
        switchAdminTab(tabBtn.dataset.adminTab);
        return;
      }

      const presetBtn = e.target.closest('[data-apply-preset]');
      if (presetBtn) {
        const preset = (CFG.EVENT_PRESETS || []).find((p) => p.id === presetBtn.dataset.applyPreset);
        if (preset) {
          applyEventSettings(preset.settings);
          renderSettingsTab();
          showToast(`โหลดแม่แบบ "${preset.label}" แล้ว — ปรับแก้ข้อความและกดบันทึกได้เลย`, 'success');
        }
      }
    });

    // Home quick travel buttons
    $('#homeDateSelect').addEventListener('change', renderHomeDateHint);
    $('#btnGoCentral').addEventListener('click', () => {
      const chosenDay = Number($('#homeDateSelect').value || 21);
      switchView('central', { day: chosenDay });
    });
    $('#btnGoLeader').addEventListener('click', () => switchView('leader'));

    // Central form interactions
    $('#cDepartDate').addEventListener('change', (e) => {
      syncCentralFormWithDay(Number(e.target.value));
    });
    $('#cReturnDate').addEventListener('change', updateCentralStayPreview);
    $('#centralForm').addEventListener('submit', handleCentralSubmit);

    // Leader form interactions
    $('#lDepartDate').addEventListener('change', (e) => {
      const d = Number(e.target.value);
      const curRet = Number($('#lReturnDate').value || d);
      populateDaySelect($('#lReturnDate'), Math.max(d, curRet), d);
    });
    $$('input[name="reimburse"]').forEach((r) => r.addEventListener('change', toggleReimburseUI));
    $('#leaderForm').addEventListener('submit', handleLeaderSubmit);

    // Admin login & toolbar
    $('#adminPinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = $('#adminPinInput').value.trim();
      if (!pin) return;
      loadAdminData(pin);
    });

    $('#btnAdminRefresh').addEventListener('click', () => {
      loadAdminData(state.adminPin).then(() => showToast('อัปเดตข้อมูลล่าสุดแล้ว', 'success'));
    });

    $('#btnAdminSync').addEventListener('click', async () => {
      try {
        await apiPost({ action: 'adminSyncAll', pin: state.adminPin });
        showToast(IS_LIVE
          ? 'ซิงก์ข้อมูล DB เข้าแท็บเดิม (รถส่วนกลาง 21–27 และ ผู้นำรถ) เรียบร้อยแล้ว'
          : 'โหมดทดสอบ: เมื่อเชื่อมต่อ Apps Script จริง ปุ่มนี้จะอัปเดตแท็บเดิมใน Google Sheets ทันที', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    $('#btnAdminPrint').addEventListener('click', () => window.print());

    $('#btnAdminLogout').addEventListener('click', () => {
      state.adminPin = '';
      state.adminData = null;
      sessionStorage.removeItem(ADMIN_PIN_SESSION_KEY);
      $('#adminPinInput').value = '';
      $('#adminDashboard').classList.add('hidden');
      $('#adminLoginPanel').classList.remove('hidden');
      showToast('ออกจากระบบผู้ดูแลแล้ว');
    });

    // Admin filters & inline doc status change
    $('#manifestDirection').addEventListener('change', renderDailyManifest);
    $('#manifestDay').addEventListener('change', renderDailyManifest);
    $('#filterCentralDirection').addEventListener('change', renderAdminCentralTable);
    $('#filterCentralDay').addEventListener('change', renderAdminCentralTable);
    $('#filterCentralSearch').addEventListener('input', renderAdminCentralTable);
    $('#filterLeaderDay').addEventListener('change', renderAdminLeaderTable);
    $('#filterLeaderReimburse').addEventListener('change', renderAdminLeaderTable);
    $('#filterLeaderSearch').addEventListener('input', renderAdminLeaderTable);
    $('#filterFinanceDay')?.addEventListener('change', renderAdminFinanceTab);
    $('#filterFinanceReady')?.addEventListener('change', renderAdminFinanceTab);
    $('#filterFinanceDocStatus')?.addEventListener('change', renderAdminFinanceTab);
    $('#filterFinanceSearch')?.addEventListener('input', renderAdminFinanceTab);

    document.addEventListener('change', (e) => {
      const docSel = e.target.closest('[data-leader-doc]');
      if (docSel) {
        updateLeaderDocStatus(docSel.dataset.leaderDoc, docSel.value);
        return;
      }
      const vanChk = e.target.closest('[data-leader-check-van]');
      if (vanChk) {
        toggleLeaderDocCheckbox(vanChk.dataset.leaderCheckVan, 'van', vanChk.checked);
        return;
      }
      const idChk = e.target.closest('[data-leader-check-id]');
      if (idChk) {
        toggleLeaderDocCheckbox(idChk.dataset.leaderCheckId, 'id', idChk.checked);
        return;
      }
      const fileInput = e.target.closest('[data-file-slot]');
      if (fileInput && fileInput.files && fileInput.files[0]) {
        handlePhotoFileSelect(fileInput.dataset.fileSlot, fileInput.files[0]);
        fileInput.value = '';
        return;
      }
      const dpFile = e.target.closest('[data-dp-file]');
      if (dpFile && dpFile.files && dpFile.files[0]) {
        const slot = dpFile.dataset.dpFile;
        const meta = PHOTO_SLOT_META[slot] || { maxDim: 1280, quality: 0.85 };
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const compressed = compressCanvasToJpeg(img, img.width, img.height, meta.maxDim, meta.quality, false);
            docPrintState.photos[slot] = compressed;
            renderDocPrintPreview();
            showToast('อัปเดตรูปภาพในหน้าพรีวิว A4 แล้ว', 'success');
          };
          img.onerror = () => {
            docPrintState.photos[slot] = reader.result;
            renderDocPrintPreview();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(dpFile.files[0]);
        dpFile.value = '';
      }
    });

    // Admin Leader Reimbursement & Webcam controls
    $('#btnNewLeaderClaim')?.addEventListener('click', () => openLeaderClaimModal(''));
    $('#btnOpenBlankVoucher')?.addEventListener('click', () => openVoucherModal(null));
    $('#btnOpenDocPrint')?.addEventListener('click', () => openDocPrintModal(null));
    $('#btnPrintDocsFromClaim')?.addEventListener('click', () => {
      const slotUrl = (k) => {
        const info = claimPhotoState.slots[k];
        if (!info) return '';
        return info.newDataUrl || (!info.cleared ? info.existingUrl : '');
      };
      openDocPrintModal({
        id: $('#clId')?.value.trim() || '',
        vanType: $('#clVanType')?.value || '',
        vehiclePlate: $('#clVehiclePlate')?.value.trim() || '',
        driverName: $('#clDriverName')?.value.trim() || '',
        driverPhone: $('#clDriverPhone')?.value.trim() || '',
        pickupPoint: $('#clPickupPoint')?.value.trim() || '',
        passengerCount: Number($('#clPassengerCount')?.value || 0),
        fullName: $('#clFullName')?.value.trim() || '',
        phone: $('#clPhone')?.value.trim() || '',
        departDate: Number($('#clDepartDate')?.value || 27),
        returnDate: Number($('#clReturnDate')?.value || 27),
        reimburse: $('#clReimburse')?.value || 'เบิก',
        amount: Number($('#clAmount')?.value || 0),
        photoFaceUrl: slotUrl('face'),
        photoDocUrl: slotUrl('doc'),
        photoIdCardUrl: slotUrl('idcard'),
        photoPassengerListUrl: slotUrl('passengers')
      });
    });

    // Doc Print A4 Modal controls
    $('#btnCloseDocPrint')?.addEventListener('click', () => closeModal('#docPrintModal'));
    $('#btnCloseDocPrintBottom')?.addEventListener('click', () => closeModal('#docPrintModal'));
    $('#docPrintModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'docPrintModal') closeModal('#docPrintModal');
    });
    $('#dpVehicleSearch')?.addEventListener('input', (e) => {
      populateDocPrintVehicleSelect(docPrintState.selectedId, e.target.value);
    });
    $('#dpVehicleSelect')?.addEventListener('change', (e) => {
      const found = state.adminData?.leaderBookings.find((r) => r.id === e.target.value);
      if (found) applyRowToDocPrint(found);
    });
    $('#dpOrientation')?.addEventListener('change', renderDocPrintPreview);
    $('#btnDoPrintDocsA4')?.addEventListener('click', printDocSheetA4);

    // Finance Cover Sheet Modal & CSV controls
    $('#btnOpenFinanceCover')?.addEventListener('click', openFinanceCoverModal);
    $('#btnCloseFinanceCover')?.addEventListener('click', () => closeModal('#financeCoverModal'));
    $('#btnCloseFinanceCoverBottom')?.addEventListener('click', () => closeModal('#financeCoverModal'));
    $('#financeCoverModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'financeCoverModal') closeModal('#financeCoverModal');
    });
    ['#fcTitle', '#fcBatchRef', '#fcScope', '#fcDepartment', '#fcPreparer', '#fcChecker', '#fcApprover'].forEach((sel) => {
      $(sel)?.addEventListener('input', renderFinanceCoverPreview);
      $(sel)?.addEventListener('change', renderFinanceCoverPreview);
    });
    $('#btnDoPrintFinanceCover')?.addEventListener('click', printFinanceCoverSheetA4);

    $('#btnExportFinanceCsv')?.addEventListener('click', () => {
      const rows = getFilteredFinanceRows();
      downloadCsv(
        'สรุปส่งเบิกการเงิน_ค่ารถตู้_21-27ธค69.csv',
        [
          'ลำดับ', 'เลขที่ใบเบิก (PV)', 'รหัส (ID)', 'วันที่เดินทางไป', 'วันที่เดินทางกลับ',
          'ทะเบียนรถ', 'ประเภทรถ', 'ชื่อคนขับ/ผู้รับเงิน', 'เบอร์โทรคนขับ',
          'ชื่อผู้นำรถ', 'เบอร์โทรผู้นำรถ', 'จุดออกรถ', 'จำนวนผู้โดยสาร',
          'จำนวนเงินเบิก (บาท)', 'ความครบถ้วนก่อนส่งเบิก', 'จำนวนภาพหลักฐาน', 'รายการที่ยังขาด',
          'สถานะเอกสาร', 'รูปหน้าผู้มาเบิก', 'รูปสำเนาทะเบียนรถ', 'รูปสำเนาบัตรประชาชน', 'รูปใบรายชื่อสาธุชน'
        ],
        rows.map(({ row, pvNo, docs, check }, idx) => [
          idx + 1, pvNo, row.id, row.departDate, row.returnDate,
          row.vehiclePlate || '', row.vanType, row.driverName || row.fullName, row.driverPhone || '',
          row.fullName, row.phone, row.pickupPoint, row.passengerCount || '',
          row.amount || 0,
          check.isReady ? 'พร้อมส่งเบิก' : 'ยังไม่ครบ',
          `${check.photoCount}/4`,
          check.missingAll.join(', '),
          docs.baseStatus,
          row.photoFaceUrl || '', row.photoDocUrl || '', row.photoIdCardUrl || '', row.photoPassengerListUrl || ''
        ])
      );
    });
    $('#btnPrintVoucherFromClaim')?.addEventListener('click', () => {
      openVoucherModal({
        id: $('#clId')?.value.trim() || '',
        vanType: $('#clVanType')?.value || '',
        vehiclePlate: $('#clVehiclePlate')?.value.trim() || '',
        driverName: $('#clDriverName')?.value.trim() || '',
        driverPhone: $('#clDriverPhone')?.value.trim() || '',
        pickupPoint: $('#clPickupPoint')?.value.trim() || '',
        passengerCount: Number($('#clPassengerCount')?.value || 0),
        fullName: $('#clFullName')?.value.trim() || '',
        phone: $('#clPhone')?.value.trim() || '',
        departDate: Number($('#clDepartDate')?.value || 27),
        reimburse: $('#clReimburse')?.value || 'เบิก',
        amount: Number($('#clAmount')?.value || 0),
        note: $('#clNote')?.value.trim() || ''
      });
    });

    // Voucher Modal controls
    $('#btnCloseVoucher')?.addEventListener('click', () => closeModal('#voucherModal'));
    $('#btnCloseVoucherBottom')?.addEventListener('click', () => closeModal('#voucherModal'));
    $('#voucherModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'voucherModal') closeModal('#voucherModal');
    });
    $('#vcVehicleSearch')?.addEventListener('input', (e) => {
      populateVoucherVehicleSelect(voucherSelectedLeaderId, e.target.value);
    });
    $('#vcVehicleSelect')?.addEventListener('change', (e) => {
      const val = e.target.value;
      if (val === '__new__') {
        applyVehicleRowToVoucher(null);
      } else {
        const found = state.adminData?.leaderBookings.find((r) => r.id === val);
        if (found) applyVehicleRowToVoucher(found);
      }
    });
    ['#vcNewPlate', '#vcNewVanType', '#vcNewPickup', '#vcNewPax', '#vcNewLeaderName'].forEach((sel) => {
      $(sel)?.addEventListener('input', syncNewVehicleToVoucherLines);
      $(sel)?.addEventListener('change', syncNewVehicleToVoucherLines);
    });
    $('#btnSaveNewVehicleFromVoucher')?.addEventListener('click', saveNewVehicleFromVoucher);
    $('#btnAddVoucherItem')?.addEventListener('click', () => {
      if (voucherItems.length < 8) {
        voucherItemManualEdited = true;
        voucherItems.push({ desc: '', amount: '' });
        renderVoucherItemInputs();
        updateVoucherPreview();
      }
    });
    $('#vcItemsList')?.addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-vc-del]');
      if (delBtn && voucherItems.length > 1) {
        voucherItemManualEdited = true;
        voucherItems.splice(Number(delBtn.dataset.vcDel), 1);
        renderVoucherItemInputs();
        updateVoucherPreview();
      }
    });
    $('#vcItemsList')?.addEventListener('input', (e) => {
      const descEl = e.target.closest('[data-vc-desc]');
      if (descEl) {
        voucherItemManualEdited = true;
        voucherItems[Number(descEl.dataset.vcDesc)].desc = descEl.value;
        updateVoucherPreview();
        return;
      }
      const amtEl = e.target.closest('[data-vc-amt]');
      if (amtEl) {
        voucherItems[Number(amtEl.dataset.vcAmt)].amount = amtEl.value;
        voucherAmountTextManual = false;
        updateVoucherPreview();
      }
    });
    $('#vcAmountText')?.addEventListener('input', () => {
      voucherAmountTextManual = true;
      updateVoucherPreview();
    });
    $('#voucherForm')?.addEventListener('input', (e) => {
      if (e.target.id !== 'vcAmountText' && !e.target.closest('#vcItemsList')) {
        updateVoucherPreview();
      }
    });
    $('#voucherForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      printVoucherSheet();
    });
    $('#claimForm')?.addEventListener('submit', handleClaimFormSubmit);
    $('#btnCancelClaim')?.addEventListener('click', () => closeModal('#claimModal'));
    $('#btnCloseClaim')?.addEventListener('click', () => closeModal('#claimModal'));
    $('#claimModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'claimModal') closeModal('#claimModal');
    });
    $('#btnCapturePhoto')?.addEventListener('click', captureCurrentWebcamFrame);
    $('#btnStopWebcam')?.addEventListener('click', stopWebcam);
    $('#btnToggleMirror')?.addEventListener('click', () => {
      claimPhotoState.mirrored = !claimPhotoState.mirrored;
      $('#webcamVideo')?.classList.toggle('mirrored', claimPhotoState.mirrored);
    });
    $('#webcamDeviceSelect')?.addEventListener('change', (e) => {
      if (claimPhotoState.activeSlot) {
        startWebcamForSlot(claimPhotoState.activeSlot, e.target.value);
      }
    });
    $('#clReimburse')?.addEventListener('change', (e) => {
      const isYes = e.target.value === 'เบิก';
      const amtEl = $('#clAmount');
      if (amtEl) {
        amtEl.disabled = !isYes;
        if (!isYes) amtEl.value = '0';
      }
      const statusEl = $('#clDocStatus');
      if (statusEl && !isYes) statusEl.value = 'ไม่ต้องเบิก';
      if (statusEl && isYes && statusEl.value === 'ไม่ต้องเบิก') statusEl.value = 'รอรับเอกสาร';
    });
    $('#clDepartDate')?.addEventListener('change', (e) => {
      const d = Number(e.target.value);
      const retEl = $('#clReturnDate');
      if (retEl && Number(retEl.value) < d) retEl.value = String(d);
    });

    // Admin settings form (เปลี่ยนหัวเว็บและแม่แบบงานบุญ)
    $('#eventSettingsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newSettings = readSettingsFromForm();
      if (!newSettings.title || !newSettings.shortTitle) {
        showToast('กรุณากรอกชื่องานเต็มและชื่อย่อของงาน', 'error');
        return;
      }
      const btn = $('#btnSaveSettings');
      btn.disabled = true;
      btn.textContent = 'กำลังบันทึกการตั้งค่า...';
      try {
        const res = await apiPost({
          action: 'adminSaveSettings',
          pin: state.adminPin,
          settings: newSettings
        });
        applyEventSettings(res?.settings || newSettings);
        renderSettingsTab();
        showToast('บันทึกการตั้งค่างานลง Google Sheets เรียบร้อยแล้ว! ทุกคนจะเห็นหัวเว็บใหม่ทันที', 'success');
      } catch (err) {
        if (String(err.message || '').includes('Unknown POST action')) {
          applyEventSettings(newSettings);
          showToast('ดูตัวอย่างบนหน้าจอแล้ว — หากต้องการบันทึกถาวรเข้า Google Sheets กรุณาอัปเดตโค้ด gas/Code.gs ใน Apps Script (New version) ก่อนครับ', 'error');
        } else {
          showToast(err.message || 'บันทึกการตั้งค่าไม่สำเร็จ', 'error');
        }
      } finally {
        btn.disabled = false;
        btn.textContent = '💾 บันทึกการตั้งค่าลง Google Sheets';
      }
    });

    $('#btnPreviewSettings')?.addEventListener('click', () => {
      const s = readSettingsFromForm();
      applyEventSettings(s);
      showToast('อัปเดตตัวอย่างหัวเว็บแล้ว ลองกดดูที่ "หน้าแรก" ได้เลยครับ', 'success');
    });

    $('#btnCopyConfigSnippet')?.addEventListener('click', async () => {
      const s = readSettingsFromForm();
      const snippet = JSON.stringify({
        title: s.title,
        shortTitle: s.shortTitle,
        subtitle: s.subtitle,
        badgeText: s.badgeText,
        dateRange: s.dateRange,
        venue: s.venue,
        vanInfoTitle: s.vanInfoTitle,
        heroImage: s.heroImage,
        vanInfoImage: s.vanInfoImage,
        vanPhone: s.vanPhone,
        eventPhones: s.eventPhones.split(',').map((x) => x.trim()).filter(Boolean)
      }, null, 2);
      try {
        await navigator.clipboard.writeText(snippet);
        showToast('คัดลอกค่า EVENT สำหรับ config.js แล้ว', 'success');
      } catch (e) {
        prompt('คัดลอกโค้ดด้านล่างนี้ไปวางใน config.js:', snippet);
      }
    });

    // Export CSV buttons
    $('#btnExportDailyCsv').addEventListener('click', () => {
      if (!state.adminData) return;
      const rows = buildAdminDailyRows();
      downloadCsv(
        'สรุปยอดรถรายวัน_แยกไปกลับ_21-27ธค69.csv',
        ['วันที่', 'วัน', 'เวลารถออก', 'ขาไป (คน)', 'จำนวนคันไป', 'สรุปจัดรถขาไป', 'ขากลับ (คน)', 'จำนวนคันกลับ', 'สรุปจัดรถขากลับ', 'ผู้นำรถไป (คัน)', 'ผู้นำรถกลับ (คัน)', 'ยอดเบิกผู้นำรถ (บาท)'],
        rows.map((r) => [
          r.meta.dateLabel, r.meta.weekday, r.meta.departureTime,
          r.departCount, r.departVans, r.departBreakdown,
          r.returnCount, r.returnVans, r.returnBreakdown,
          r.leadersDepartCount, r.leadersReturnCount, r.dayReimburse
        ])
      );
    });

    $('#btnExportCentralCsv').addEventListener('click', () => {
      if (!state.adminData) return;
      const { direction, filtered } = getAdminCentralRoster();
      const dirText = direction === 'return' ? 'ขากลับ' : 'ขาไป';
      downloadCsv(
        `รายชื่อรถส่วนกลาง_${dirText}_21-27ธค69.csv`,
        ['ทิศทาง', 'วันที่ขึ้นรถ', 'ลำดับที่', 'คันที่', 'ID', 'วันที่ไป', 'วันที่กลับ', 'พักค้าง', 'ชื่อ-นามสกุล', 'เบอร์โทร', 'ผู้ประสานงาน', 'หมายเหตุ'],
        filtered.map((r) => [
          dirText, `${r.targetDay} ธ.ค. 69`, r.orderNo, r.assignedVan,
          r.id, r.departDate, r.returnDate, r.stayRange, r.fullName, r.phone, r.coordinator, r.note
        ])
      );
    });

    $('#btnExportLeaderCsv').addEventListener('click', () => {
      if (!state.adminData) return;
      downloadCsv(
        'รายงานผู้นำรถ_เบิกจ่าย_21-27ธค69.csv',
        [
          'ID', 'ประเภทรถ', 'ทะเบียนรถ', 'จำนวนผู้โดยสาร', 'วันที่ไป', 'วันที่กลับ',
          'ชื่อผู้นำรถ', 'เบอร์โทรผู้นำรถ', 'ชื่อคนขับขี่', 'เบอร์โทรคนขับขี่',
          'ผู้ประสานงาน', 'จุดออกรถ', 'การเบิก', 'จำนวนเงิน', 'สิทธิ์แผ่นจารึก',
          'สำเนารถตู้', 'สำเนาบัตรประชาชน/ใบขับขี่', 'สถานะเอกสาร',
          'รูปหน้าผู้มาเบิก', 'รูปสำเนาทะเบียนรถ', 'รูปสำเนาบัตรประชาชน', 'รูปใบรายชื่อสาธุชน', 'หมายเหตุ'
        ],
        state.adminData.leaderBookings.map((r) => {
          const docs = parseLeaderDocs(r);
          return [
            r.id, r.vanType, r.vehiclePlate || '', r.passengerCount || '',
            r.departDate, r.returnDate, r.fullName, r.phone,
            r.driverName || '', r.driverPhone || '',
            r.coordinator, r.pickupPoint, r.reimburse, r.amount, r.plaqueLevel,
            docs.vanCopy ? 'มีแล้ว' : 'ยังไม่มี',
            docs.idCopy ? 'มีแล้ว' : 'ยังไม่มี',
            docs.baseStatus,
            r.photoFaceUrl || '', r.photoDocUrl || '', r.photoIdCardUrl || '', r.photoPassengerListUrl || '',
            r.note
          ];
        })
      );
    });

    // Modal closing
    $('#btnCloseLightbox').addEventListener('click', () => closeModal('#lightboxModal'));
    $('#lightboxModal').addEventListener('click', (e) => {
      if (e.target.id === 'lightboxModal') closeModal('#lightboxModal');
    });

    $('#btnCloseReceipt').addEventListener('click', () => closeModal('#receiptModal'));
    $('#btnReceiptDone').addEventListener('click', () => {
      closeModal('#receiptModal');
      switchView('home');
    });
    $('#btnReceiptAnother').addEventListener('click', () => {
      closeModal('#receiptModal');
      if (receiptNextAction?.anotherView === 'central') {
        switchView('central', { day: receiptNextAction.anotherDay });
      } else {
        switchView('leader');
      }
    });

    $('#btnCloseEdit').addEventListener('click', () => closeModal('#editModal'));
    $('#editModal').addEventListener('click', (e) => {
      if (e.target.id === 'editModal') closeModal('#editModal');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('#lightboxModal');
        closeModal('#receiptModal');
        closeModal('#editModal');
        closeModal('#claimModal');
        closeModal('#voucherModal');
        closeModal('#docPrintModal');
        closeModal('#financeCoverModal');
      }
    });
  }

  function populateAdminDayFilters() {
    const dayOpts = CFG.DAYS.map((d) => `<option value="${d.day}">วันที่ ${d.day} ธ.ค. (${d.weekday})</option>`).join('');
    const opts = '<option value="all">ทุกวัน (21–27 ธ.ค.)</option>' + dayOpts;
    $('#filterCentralDay').innerHTML = opts;
    $('#filterLeaderDay').innerHTML = opts;
    if ($('#filterFinanceDay')) $('#filterFinanceDay').innerHTML = opts;
    const manifestDayEl = $('#manifestDay');
    if (manifestDayEl) {
      manifestDayEl.innerHTML = dayOpts;
      manifestDayEl.value = '21';
    }
  }

  async function init() {
    if (!IS_LIVE) {
      $('#modeBanner').classList.remove('hidden');
    }
    applyEventSettings(state.settings);
    initLeaderForm();
    populateAdminDayFilters();
    initEventListeners();
    await refreshPublicSummary();

    const hash = (window.location.hash || '').replace('#', '');
    if (['home', 'central', 'leader', 'admin'].includes(hash)) {
      switchView(hash);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
