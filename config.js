/**
 * ตั้งค่าการเชื่อมต่อระบบจองรถตู้ งานสมโภชองค์พระประธาน 21–27 ธันวาคม พ.ศ. 2569
 *
 * เมื่อ Deploy ไฟล์ gas/Code.gs เป็น Web App แล้ว
 * ให้นำลิงก์ URL ที่ได้มาวางใน APPS_SCRIPT_URL ด้านล่างนี้
 * (หากเว้นว่างไว้ เว็บจะทำงานในโหมดทดสอบ/Preview ด้วยข้อมูลตัวอย่างจากชีตจริง)
 */
window.VAN_CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxAa2nNHlx06quKL5m02oaE8J-vd5asIyhezkthc0PpGAAZb5U1kPd4JZRje1bG-dN7/exec',
  SPREADSHEET_URL: 'https://docs.google.com/spreadsheets/d/1fqPmtsQmabfbgmc4EIJYc7fYp-dImw2KniL9CwpPNa4/edit',
  DEMO_ADMIN_PIN: '2569',
  SEATS_PER_VAN: 10,
  MAX_REIMBURSEMENT: 3000,
  PLANNED_BUDGET: 88200,
  EVENT: {
    title: 'พิธีสมโภชองค์พระประธาน หน้าตัก 3 เมตร',
    shortTitle: 'สมโภชองค์พระประธาน 21–27 ธ.ค. 69',
    subtitle: 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
    badgeText: '✨ ระบบลงชื่อเดินทางร่วมงานบุญ',
    dateRange: 'ระหว่างวันที่ 21–27 ธันวาคม พ.ศ. 2569',
    venue: 'ประดิษฐาน ณ อุโบสถธรรมสภา ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา',
    vanInfoTitle: 'การจัดรถตู้มางานสมโภชพระประธาน',
    heroImage: 'Picture/card1.jpg',
    vanInfoImage: 'Picture/1.png',
    vanPhone: '098-658-8284',
    eventPhones: ['066-145-5399', '090-551-9265']
  },
  // แม่แบบงานบุญประจำปี (เลือกใช้และแก้ไขได้ทันทีจากหน้า Admin > ตั้งค่างาน)
  EVENT_PRESETS: [
    {
      id: 'somphot',
      label: '🪷 พิธีสมโภชองค์พระประธาน',
      settings: {
        title: 'พิธีสมโภชองค์พระประธาน หน้าตัก 3 เมตร',
        shortTitle: 'สมโภชองค์พระประธาน 21–27 ธ.ค. 69',
        subtitle: 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
        badgeText: '✨ ระบบลงชื่อเดินทางร่วมงานบุญ',
        dateRange: 'ระหว่างวันที่ 21–27 ธันวาคม พ.ศ. 2569',
        venue: 'ประดิษฐาน ณ อุโบสถธรรมสภา ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา',
        vanInfoTitle: 'การจัดรถตู้มางานสมโภชพระประธาน',
        vanPhone: '098-658-8284',
        eventPhones: '066-145-5399, 090-551-9265'
      }
    },
    {
      id: 'kathin',
      label: '💛 งานกฐินแสงสว่างแห่งดวงปัญญา (ประจำปี)',
      settings: {
        title: 'พิธีทอดกฐินแสงสว่างแห่งดวงปัญญา ประจำปี',
        shortTitle: 'กฐินแสงสว่างแห่งดวงปัญญา',
        subtitle: 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
        badgeText: '💛 งานบุญกฐินประจำปี',
        dateRange: 'กำหนดจัดงานประจำปี (แก้ไขวันที่และ พ.ศ. ได้ที่นี่)',
        venue: 'ณ ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา',
        vanInfoTitle: 'การจัดรถตู้มาร่วมงานกฐินแสงสว่างแห่งดวงปัญญา',
        vanPhone: '098-658-8284',
        eventPhones: '066-145-5399, 090-551-9265'
      }
    },
    {
      id: 'buddhist-day',
      label: '🕯️ งานบุญวันสำคัญ / งานประจำปีอื่นๆ',
      settings: {
        title: 'งานบุญใหญ่ประจำปี (ระบุชื่องาน)',
        shortTitle: 'งานบุญประจำปี',
        subtitle: 'ระบบจองรถตู้ • ศูนย์พุทธศาสตร์ศึกษา DCI อยุธยา',
        badgeText: '✨ ระบบลงชื่อเดินทางร่วมงานบุญ',
        dateRange: 'ระบุวันที่จัดงานและปี พ.ศ.',
        venue: 'ณ ศูนย์พุทธศาสตร์ศึกษา DCI จ.พระนครศรีอยุธยา',
        vanInfoTitle: 'การจัดรถตู้มาร่วมงานบุญ',
        vanPhone: '098-658-8284',
        eventPhones: '066-145-5399, 090-551-9265'
      }
    }
  ],
  DAYS: [
    {
      day: 21,
      weekday: 'วันจันทร์',
      dateLabel: '21 ธ.ค. 2569',
      pillLabel: '๒๑ ธ.ค ๖๙',
      fullDate: 'วันจันทร์ที่ 21 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีบวชอุบาสกแก้ว อุบาสิกาแก้ว รุ่นพิเศษ',
      period: 'ภาคค่ำ (19.00 – 21.00 น.)',
      departureTime: '14.00 น.',
      image: 'Picture/21.jpg'
    },
    {
      day: 22,
      weekday: 'วันอังคาร',
      dateLabel: '22 ธ.ค. 2569',
      pillLabel: '๒๒ ธ.ค ๖๙',
      fullDate: 'วันอังคารที่ 22 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีเปิดม่านมงคล สมโภชองค์พระประธาน',
      period: 'ภาคสาย (09.30 – 11.15 น.)',
      departureTime: '07.30 – 16.40 น.',
      image: 'Picture/22.jpg'
    },
    {
      day: 23,
      weekday: 'วันพุธ',
      dateLabel: '23 ธ.ค. 2569',
      pillLabel: '๒๓ ธ.ค ๖๙',
      fullDate: 'วันพุธที่ 23 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีเปิดไฟส่องสว่างรัศมี สมโภชองค์พระประธาน',
      period: 'ภาคสาย (09.30 – 11.15 น.)',
      departureTime: '07.30 – 16.40 น.',
      image: 'Picture/23.jpg'
    },
    {
      day: 24,
      weekday: 'วันพฤหัสบดี',
      dateLabel: '24 ธ.ค. 2569',
      pillLabel: '๒๔ ธ.ค ๖๙',
      fullDate: 'วันพฤหัสบดีที่ 24 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีทอดผ้าป่า สมโภชองค์พระประธาน',
      period: 'ภาคสาย (09.00 – 11.15 น.)',
      departureTime: '07.30 – 16.40 น.',
      image: 'Picture/24.jpg'
    },
    {
      day: 25,
      weekday: 'วันศุกร์',
      dateLabel: '25 ธ.ค. 2569',
      pillLabel: '๒๕ ธ.ค ๖๙',
      fullDate: 'วันศุกร์ที่ 25 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีอัญเชิญพระบรมสารีริกธาตุ',
      period: 'ภาคบ่าย–ค่ำ (15.40 – 19.00 น.)',
      departureTime: '14.00 น.',
      image: 'Picture/25.jpg'
    },
    {
      day: 26,
      weekday: 'วันเสาร์',
      dateLabel: '26 ธ.ค. 2569',
      pillLabel: '๒๖ ธ.ค ๖๙',
      fullDate: 'วันเสาร์ที่ 26 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีสักการะพระบรมสารีริกธาตุ',
      period: 'ภาคสาย (09.30 – 11.15 น.)',
      departureTime: '12.30 น.',
      image: 'Picture/26.jpg'
    },
    {
      day: 27,
      weekday: 'วันอาทิตย์',
      dateLabel: '27 ธ.ค. 2569',
      pillLabel: '๒๗ ธ.ค ๖๙',
      fullDate: 'วันอาทิตย์ที่ 27 ธันวาคม พ.ศ. 2569',
      ceremony: 'พิธีบรรจุพระบรมสารีริกธาตุในเกตุดอกบัวตูม',
      period: 'ภาคสาย (09.30 น.) และ ภาคบ่าย (12.30 – 15.30 น.)',
      departureTime: '07.30 – 16.30 น.',
      image: 'Picture/27.jpg'
    }
  ]
};
