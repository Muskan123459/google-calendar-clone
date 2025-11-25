// Dynamic holiday and festival calculation functions

// Fixed date holidays (same date every year)
const FIXED_HOLIDAYS = {
  '01-01': { name: 'New Year\'s Day', type: 'holiday', color: '#ea4335', icon: '🎉' },
  '01-26': { name: 'Republic Day', type: 'holiday', color: '#4285f4', icon: '🇮🇳' },
  '02-14': { name: 'Valentine\'s Day', type: 'festival', color: '#e91e63', icon: '💝' },
  '03-17': { name: 'St. Patrick\'s Day', type: 'festival', color: '#34a853', icon: '☘️' },
  '04-22': { name: 'Earth Day', type: 'festival', color: '#009688', icon: '🌍' },
  '05-05': { name: 'Cinco de Mayo', type: 'festival', color: '#ff9800', icon: '🇲🇽' },
  '07-04': { name: 'Independence Day', type: 'holiday', color: '#ea4335', icon: '🇺🇸' },
  '08-15': { name: 'Independence Day (India)', type: 'holiday', color: '#4285f4', icon: '🇮🇳' },
  '10-02': { name: 'Gandhi Jayanti', type: 'holiday', color: '#34a853', icon: '🕊️' },
  '10-31': { name: 'Halloween', type: 'festival', color: '#ff9800', icon: '🎃' },
  '11-11': { name: 'Veterans Day', type: 'holiday', color: '#ea4335', icon: '🎖️' },
  '12-25': { name: 'Christmas', type: 'holiday', color: '#ea4335', icon: '🎄' },
  '12-31': { name: 'New Year\'s Eve', type: 'festival', color: '#4285f4', icon: '🎊' },
};

// Pre-calculated festival dates by year (more accurate)
const FESTIVAL_DATES = {
  2024: {
    '01-14': 'Makar Sankranti', '01-15': 'Pongal',
    '02-14': 'Basant Panchami', '02-24': 'Maha Shivaratri',
    '03-07': 'Holika Dahan', '03-08': 'Holi', '03-25': 'Chaitra Navratri Begins',
    '04-04': 'Gudi Padwa', '04-17': 'Ram Navami', '04-23': 'Hanuman Jayanti',
    '05-10': 'Akshaya Tritiya',
    '06-21': 'Yoga Day',
    '07-07': 'Guru Purnima',
    '08-09': 'Raksha Bandhan', '08-19': 'Krishna Janmashtami', '08-26': 'Ganesh Chaturthi',
    '09-07': 'Onam', '09-22': 'Navratri Begins',
    '10-12': 'Dussehra', '10-20': 'Karwa Chauth', '10-31': 'Diwali',
    '11-01': 'Govardhan Puja', '11-02': 'Bhai Dooj', '11-15': 'Guru Nanak Jayanti',
  },
  2025: {
    '01-14': 'Makar Sankranti', '01-15': 'Pongal',
    '02-02': 'Basant Panchami', '02-26': 'Maha Shivaratri',
    '03-13': 'Holika Dahan', '03-14': 'Holi', '03-30': 'Chaitra Navratri Begins',
    '04-06': 'Ram Navami', '04-12': 'Hanuman Jayanti',
    '04-30': 'Akshaya Tritiya',
    '06-21': 'Yoga Day',
    '07-05': 'Guru Purnima',
    '08-09': 'Raksha Bandhan', '08-16': 'Krishna Janmashtami', '08-26': 'Ganesh Chaturthi',
    '09-22': 'Navratri Begins',
    '10-01': 'Dussehra', '10-30': 'Karwa Chauth', '10-20': 'Diwali',
    '11-01': 'Bhai Dooj', '11-24': 'Guru Nanak Jayanti',
  },
  2026: {
    '01-14': 'Makar Sankranti', '01-15': 'Pongal',
    '02-23': 'Basant Panchami', '02-15': 'Maha Shivaratri',
    '03-03': 'Holika Dahan', '03-04': 'Holi', '03-19': 'Chaitra Navratri Begins',
    '04-26': 'Ram Navami', '04-02': 'Hanuman Jayanti',
    '05-19': 'Akshaya Tritiya',
    '06-21': 'Yoga Day',
    '07-24': 'Guru Purnima',
    '08-28': 'Raksha Bandhan', '08-05': 'Krishna Janmashtami', '08-15': 'Ganesh Chaturthi',
    '09-11': 'Navratri Begins',
    '10-20': 'Dussehra', '10-19': 'Karwa Chauth', '10-08': 'Diwali',
    '11-09': 'Bhai Dooj', '11-13': 'Guru Nanak Jayanti',
  },
};

// Festival metadata
const FESTIVAL_INFO = {
  'Makar Sankranti': { color: '#fbbc04', icon: '🌾' },
  'Pongal': { color: '#fbbc04', icon: '🍚' },
  'Basant Panchami': { color: '#fbbc04', icon: '🌸' },
  'Maha Shivaratri': { color: '#9c27b0', icon: '🔱' },
  'Holika Dahan': { color: '#ff9800', icon: '🔥' },
  'Holi': { color: '#ff5722', icon: '🎨' },
  'Chaitra Navratri Begins': { color: '#e91e63', icon: '🕉️' },
  'Gudi Padwa': { color: '#fbbc04', icon: '🚩' },
  'Ram Navami': { color: '#34a853', icon: '🕉️' },
  'Hanuman Jayanti': { color: '#ea4335', icon: '🐒' },
  'Akshaya Tritiya': { color: '#4285f4', icon: '💰' },
  'Yoga Day': { color: '#009688', icon: '🧘' },
  'Guru Purnima': { color: '#4285f4', icon: '👨‍🏫' },
  'Raksha Bandhan': { color: '#e91e63', icon: '📿' },
  'Krishna Janmashtami': { color: '#9c27b0', icon: '🕉️' },
  'Ganesh Chaturthi': { color: '#ff9800', icon: '🐘' },
  'Onam': { color: '#34a853', icon: '🌸' },
  'Navratri Begins': { color: '#e91e63', icon: '🕉️' },
  'Dussehra': { color: '#ea4335', icon: '⚔️' },
  'Karwa Chauth': { color: '#e91e63', icon: '💍' },
  'Diwali': { color: '#fbbc04', icon: '🪔' },
  'Govardhan Puja': { color: '#34a853', icon: '🏔️' },
  'Bhai Dooj': { color: '#4285f4', icon: '👫' },
  'Guru Nanak Jayanti': { color: '#4285f4', icon: '🕊️' },
};

// Calculate approximate festival dates for years not in FESTIVAL_DATES
function calculateApproximateFestivalDates(year) {
  const festivals = {};
  const baseYear = 2024;
  const yearOffset = year - baseYear;
  
  // These festivals shift by approximately 11 days per year (lunar calendar offset)
  const lunarOffset = Math.floor(yearOffset * 11) % 30;
  
  // Makar Sankranti - usually around Jan 14-15
  festivals['01-14'] = 'Makar Sankranti';
  festivals['01-15'] = 'Pongal';
  
  // Basant Panchami - late Jan to early Feb
  const basantDay = 14 + (yearOffset * 11) % 20;
  festivals[`${basantDay <= 31 ? '01' : '02'}-${String(basantDay <= 31 ? basantDay : basantDay - 31).padStart(2, '0')}`] = 'Basant Panchami';
  
  // Maha Shivaratri - mid to late Feb
  const shivaratriDay = 24 + (yearOffset * 11) % 20;
  festivals[`02-${String(Math.min(shivaratriDay, 28)).padStart(2, '0')}`] = 'Maha Shivaratri';
  
  // Holi - early to mid March
  const holiDay = 8 + (yearOffset * 11) % 20;
  const holiDayMinus1 = holiDay > 1 ? holiDay - 1 : 28;
  festivals[`03-${String(holiDayMinus1).padStart(2, '0')}`] = 'Holika Dahan';
  festivals[`03-${String(holiDay).padStart(2, '0')}`] = 'Holi';
  
  // Ram Navami - late March to mid April
  const ramNavamiDay = 17 + (yearOffset * 11) % 25;
  festivals[`${ramNavamiDay <= 31 ? '03' : '04'}-${String(ramNavamiDay <= 31 ? ramNavamiDay : ramNavamiDay - 31).padStart(2, '0')}`] = 'Ram Navami';
  
  // Hanuman Jayanti - mid April
  const hanumanDay = 23 + (yearOffset * 11) % 15;
  festivals[`04-${String(Math.min(hanumanDay, 30)).padStart(2, '0')}`] = 'Hanuman Jayanti';
  
  // Akshaya Tritiya - late April to early May
  const akshayaDay = 10 + (yearOffset * 11) % 20;
  festivals[`${akshayaDay <= 30 ? '04' : '05'}-${String(akshayaDay <= 30 ? akshayaDay : akshayaDay - 30).padStart(2, '0')}`] = 'Akshaya Tritiya';
  
  // Yoga Day - always June 21
  festivals['06-21'] = 'Yoga Day';
  
  // Guru Purnima - mid July
  const guruDay = 7 + (yearOffset * 11) % 20;
  festivals[`07-${String(Math.min(guruDay, 28)).padStart(2, '0')}`] = 'Guru Purnima';
  
  // Raksha Bandhan - mid August
  const rakhiDay = 9 + (yearOffset * 11) % 20;
  festivals[`08-${String(Math.min(rakhiDay, 31)).padStart(2, '0')}`] = 'Raksha Bandhan';
  
  // Janmashtami - mid to late August
  const janmashtamiDay = 19 + (yearOffset * 11) % 15;
  festivals[`08-${String(Math.min(janmashtamiDay, 31)).padStart(2, '0')}`] = 'Krishna Janmashtami';
  
  // Ganesh Chaturthi - late August to early September
  const ganeshDay = 26 + (yearOffset * 11) % 10;
  festivals[`${ganeshDay <= 31 ? '08' : '09'}-${String(ganeshDay <= 31 ? ganeshDay : ganeshDay - 31).padStart(2, '0')}`] = 'Ganesh Chaturthi';
  
  // Navratri - late September to early October
  const navratriDay = 22 + (yearOffset * 11) % 15;
  festivals[`${navratriDay <= 30 ? '09' : '10'}-${String(navratriDay <= 30 ? navratriDay : navratriDay - 30).padStart(2, '0')}`] = 'Navratri Begins';
  
  // Dussehra - early to mid October
  const dussehraDay = 12 + (yearOffset * 11) % 15;
  festivals[`10-${String(Math.min(dussehraDay, 25)).padStart(2, '0')}`] = 'Dussehra';
  
  // Karwa Chauth - mid to late October
  const karwaDay = 20 + (yearOffset * 11) % 12;
  festivals[`10-${String(Math.min(karwaDay, 31)).padStart(2, '0')}`] = 'Karwa Chauth';
  
  // Diwali - late October to early November
  const diwaliDay = 31 + (yearOffset * 11) % 25;
  if (diwaliDay <= 31) {
    festivals[`10-${String(diwaliDay).padStart(2, '0')}`] = 'Diwali';
    festivals[`11-${String(Math.min((diwaliDay % 31) + 2, 30)).padStart(2, '0')}`] = 'Bhai Dooj';
  } else {
    festivals[`11-${String(diwaliDay - 31).padStart(2, '0')}`] = 'Diwali';
    festivals[`11-${String(Math.min(diwaliDay - 31 + 2, 30)).padStart(2, '0')}`] = 'Bhai Dooj';
  }
  
  // Guru Nanak Jayanti - mid to late November
  const guruNanakDay = 15 + (yearOffset * 11) % 15;
  festivals[`11-${String(Math.min(guruNanakDay, 28)).padStart(2, '0')}`] = 'Guru Nanak Jayanti';
  
  return festivals;
}

// Calculate variable date holidays (Mother's Day, Father's Day, Thanksgiving, etc.)
function getCalculatedHolidays(year) {
  const holidays = {};
  
  // Mother's Day - Second Sunday in May
  const mothersDay = getNthSundayInMonth(year, 5, 2);
  holidays[`${year}-05-${String(mothersDay).padStart(2, '0')}`] = { name: 'Mother\'s Day', type: 'festival', color: '#e91e63', icon: '💐' };
  
  // Father's Day - Third Sunday in June
  const fathersDay = getNthSundayInMonth(year, 6, 3);
  holidays[`${year}-06-${String(fathersDay).padStart(2, '0')}`] = { name: 'Father\'s Day', type: 'festival', color: '#4285f4', icon: '👔' };
  
  // Labor Day - First Monday in September
  const laborDay = getNthWeekdayInMonth(year, 9, 1, 1); // 1 = Monday
  holidays[`${year}-09-${String(laborDay).padStart(2, '0')}`] = { name: 'Labor Day', type: 'holiday', color: '#4285f4', icon: '👷' };
  
  // Thanksgiving - Fourth Thursday in November
  const thanksgiving = getNthWeekdayInMonth(year, 11, 4, 4); // 4 = Thursday
  holidays[`${year}-11-${String(thanksgiving).padStart(2, '0')}`] = { name: 'Thanksgiving', type: 'holiday', color: '#fbbc04', icon: '🦃' };
  
  // Easter - Complex calculation
  const easter = calculateEaster(year);
  const easterMonth = String(easter.getMonth() + 1).padStart(2, '0');
  const easterDay = String(easter.getDate()).padStart(2, '0');
  holidays[`${year}-${easterMonth}-${easterDay}`] = { name: 'Easter', type: 'holiday', color: '#fbbc04', icon: '🐰' };
  
  // Good Friday - 2 days before Easter
  const goodFriday = new Date(easter);
  goodFriday.setDate(goodFriday.getDate() - 2);
  const gfMonth = String(goodFriday.getMonth() + 1).padStart(2, '0');
  const gfDay = String(goodFriday.getDate()).padStart(2, '0');
  holidays[`${year}-${gfMonth}-${gfDay}`] = { name: 'Good Friday', type: 'holiday', color: '#9c27b0', icon: '✝️' };
  
  // Martin Luther King Jr. Day - Third Monday in January
  const mlkDay = getNthWeekdayInMonth(year, 1, 3, 1);
  holidays[`${year}-01-${String(mlkDay).padStart(2, '0')}`] = { name: 'Martin Luther King Jr. Day', type: 'holiday', color: '#4285f4', icon: '🇺🇸' };
  
  return holidays;
}

// Helper function to get nth Sunday in a month
function getNthSundayInMonth(year, month, n) {
  const firstDay = new Date(year, month - 1, 1);
  const firstSunday = (7 - firstDay.getDay()) % 7;
  if (firstSunday === 0) return 1 + (n - 1) * 7;
  return 1 + firstSunday + (n - 1) * 7;
}

// Helper function to get nth weekday in a month
function getNthWeekdayInMonth(year, month, n, weekday) {
  const firstDay = new Date(year, month - 1, 1);
  const firstWeekday = (weekday - firstDay.getDay() + 7) % 7;
  const day = 1 + firstWeekday + (n - 1) * 7;
  return Math.min(day, new Date(year, month, 0).getDate());
}

// Easter calculation
function calculateEaster(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

// Main function to get all holidays for any year
export function getAllHolidays(year) {
  const allHolidays = {};
  
  // Add fixed holidays
  Object.keys(FIXED_HOLIDAYS).forEach(dateKey => {
    allHolidays[`${year}-${dateKey}`] = FIXED_HOLIDAYS[dateKey];
  });
  
  // Add festivals - use pre-calculated dates if available, otherwise calculate
  let festivalDates = FESTIVAL_DATES[year];
  if (!festivalDates) {
    festivalDates = calculateApproximateFestivalDates(year);
  }
  
  Object.keys(festivalDates).forEach(dateKey => {
    const festivalName = festivalDates[dateKey];
    const info = FESTIVAL_INFO[festivalName] || { color: '#4285f4', icon: '🎉' };
    allHolidays[`${year}-${dateKey}`] = {
      name: festivalName,
      type: 'festival',
      color: info.color,
      icon: info.icon
    };
  });
  
  // Add calculated holidays
  const calculatedHolidays = getCalculatedHolidays(year);
  Object.assign(allHolidays, calculatedHolidays);
  
  return allHolidays;
}

// Function to get holiday for a specific date
export function getHoliday(dateString) {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return null;
  
  const year = date.getFullYear();
  const allHolidays = getAllHolidays(year);
  return allHolidays[dateString] || null;
}

export function getHolidaysForMonth(year, month) {
  const monthHolidays = {};
  const monthStr = String(month + 1).padStart(2, '0');
  const allHolidays = getAllHolidays(year);
  
  Object.keys(allHolidays).forEach(dateStr => {
    if (dateStr.startsWith(`${year}-${monthStr}`)) {
      monthHolidays[dateStr] = allHolidays[dateStr];
    }
  });
  
  return monthHolidays;
}

export function formatDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Legacy export for backward compatibility
export const holidays = {};
