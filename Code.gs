// Code.gs
const SPREADSHEET_ID = '1B7RGl9X6gTaxdVikNkVvGOGtlbnExPXFhRw_szgRpz4'; // <-- แก้เป็น ID ของคุณ
const SHEETS = {
  ENTRIES: 'Entries',
  TAGS: 'Tags',
  TRADING_SYSTEMS: 'TradingSystems',
  EMOTIONS: 'Emotions',
  FILTER_OPTIONS: 'FilterOptions'
};

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Mind Record System');
    
}

/**
 * Create template sheets and headers if not exist.
 * Run this once from Apps Script Editor (Run -> initTemplate)
 */
function initTemplate() {
  Logger.log('initTemplate start');
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log('Spreadsheet opened: ' + ss.getName());
  // ...


  // helper to create sheet with header if not exist
  function create(name, headers) {
    let sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.getRange(1,1,1,headers.length).setValues([headers]);
    } else {
      const row1 = sh.getRange(1,1,1,headers.length).getValues()[0];
      if (row1.join('') === '') {
        sh.getRange(1,1,1,headers.length).setValues([headers]);
      }
    }
  }

  create(SHEETS.ENTRIES, ['EntryID','DateTime','EmotionTheme','Emotion','Tag','TradingSystem','Situation','Reflection','ColorCode','CreatedBy']);
  create(SHEETS.TAGS, ['TagID','TagName','Description','Category']);
  create(SHEETS.TRADING_SYSTEMS, ['ID','SystemName','Description']);
  create(SHEETS.EMOTIONS, ['ID','EmotionName','Color','Theme']);
  create(SHEETS.FILTER_OPTIONS, ['FilterType','OptionName','Description']);

  // optional: seed some default values if empty
  const tagSheet = ss.getSheetByName(SHEETS.TAGS);
  if (tagSheet.getLastRow() === 1) {
    tagSheet.getRange(2,1,6,4).setValues([
      ['T001','FOMO','กลัวพลาดโอกาส','Emotion'],
      ['T002','โลภ','อยากได้มากขึ้น','Emotion'],
      ['T003','ไม่มีวินัย','ไม่ทำตามแผน','Behavior'],
      ['T004','Breakout','กลยุทธ์ Breakout','System'],
      ['T005','Pullback','กลยุทธ์ Pullback','System'],
      ['T006','Pyramiding','เพิ่มไม้ตามกำไร','System']
    ]);
  }

  const sys = ss.getSheetByName(SHEETS.TRADING_SYSTEMS);
  if (sys.getLastRow() === 1) {
    sys.getRange(2,1,6,3).setValues([
      ['S001','เทรดวันเดียว','เปิด-ปิดภายในวัน'],
      ['S002','ข้ามวัน','ถือข้ามวัน'],
      ['S003','Breakout','ซื้อเมื่อทะลุแนวต้าน'],
      ['S004','Pullback','ซื้อเมื่อราคาย่อตัว'],
      ['S005','FVG','Fair Value Gap'],
      ['S006','TrendLine','ตามแนวโน้ม']
    ]);
  }

  const emo = ss.getSheetByName(SHEETS.EMOTIONS);
  if (emo.getLastRow() === 1) {
    emo.getRange(2,1,5,4).setValues([
      ['E001','FOMO','#FECACA','ก่อนเทรด'],
      ['E002','กลัว','#A7D8F0','ขณะเทรด'],
      ['E003','โลภ','#FDE68A','ขณะเทรด'],
      ['E004','ผิดหวัง','#A5B4FC','หลังเทรด'],
      ['E005','สงบ','#A7E8BD','หลังเทรด']
    ]);
  }

  const filters = ss.getSheetByName(SHEETS.FILTER_OPTIONS);
  if (filters.getLastRow() === 1) {
    filters.getRange(2,1,3,3).setValues([
      ['ธีมอารมณ์','ก่อนเทรด','ก่อนเริ่มเทรด'],
      ['ธีมอารมณ์','ขณะเทรด','ระหว่างเทรด'],
      ['ธีมอารมณ์','หลังเทรด','หลังปิดออเดอร์']
    ]);
  }
  Logger.log('Sheets initialized');

  return 'Template initialized';
}

/** Utility: read entire sheet as array of objects */
function readSheetAsObjects(sheetName) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return [];
  const values = sh.getDataRange().getValues();
  if (values.length <= 1) return [];
  const headers = values[0];
  const rows = values.slice(1);
  return rows.map(r => {
    const obj = {};
    headers.forEach((h,i) => {
      obj[h] = r[i];
    });
    return obj;
  });
}

/** Public: get entries with optional filter/search */
function getEntries(params) {
  // params: {searchText, tag, emotionTheme, tradingSystem}
  const all = readSheetAsObjects(SHEETS.ENTRIES);
  let filtered = all;

  if (params) {
    if (params.searchText) {
      const q = params.searchText.toString().toLowerCase();
      filtered = filtered.filter(r =>
        (r.Situation && r.Situation.toString().toLowerCase().includes(q)) ||
        (r.Reflection && r.Reflection.toString().toLowerCase().includes(q)) ||
        (r.Tag && r.Tag.toString().toLowerCase().includes(q))
      );
    }
    if (params.tag) {
      const t = params.tag.toString().toLowerCase();
      filtered = filtered.filter(r => (r.Tag || '').toString().toLowerCase().includes(t));
    }
    if (params.emotionTheme) {
      filtered = filtered.filter(r => (r.EmotionTheme || '') === params.emotionTheme);
    }
    if (params.tradingSystem) {
      filtered = filtered.filter(r => (r.TradingSystem || '') === params.tradingSystem);
    }
  }

  // sort by DateTime desc if exists
  filtered.sort((a,b) => {
    const da = new Date(a.DateTime || a._ts || '1970-01-01');
    const db = new Date(b.DateTime || b._ts || '1970-01-01');
    return db - da;
  });

  return filtered;
}

/** get tags/trading systems/emotions/filter options */
function getTags() { return readSheetAsObjects(SHEETS.TAGS); }
function getTradingSystems() { return readSheetAsObjects(SHEETS.TRADING_SYSTEMS); }
function getEmotions() { return readSheetAsObjects(SHEETS.EMOTIONS); }
function getFilterOptions() { return readSheetAsObjects(SHEETS.FILTER_OPTIONS); }

/** generate EntryID */
// ---------- แก้ generateEntryID (เอา Logger ผิดๆ ออก) ----------
function generateEntryID() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEETS.ENTRIES);
  const today = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyyMMdd');
  const base = 'E' + today + '-';
  // get last row and find last id starting with base
  const values = sh.getRange(1,1,sh.getLastRow(),1).getValues().flat();
  let max = 0;
  for (let i=1;i<values.length;i++){
    const v = values[i] ? values[i].toString() : '';
    if (v.indexOf(base) === 0) {
      const n = parseInt(v.split('-').pop()) || 0;
      if (n > max) max = n;
    }
  }
  // don't reference undefined variable 'data' here
  Logger.log("generateEntryID base=%s max=%s", base, max);
  return base + (max + 1).toString().padStart(3,'0');
}

/** add new entry */
function addEntry(entry) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sh = ss.getSheetByName(SHEETS.ENTRIES);

  const entryId = generateEntryID();
  const now = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm:ss');

  // Ensure columns order matches header in initTemplate
  const row = [
    entryId,
    entry.DateTime || now,
    entry.EmotionTheme || '',
    entry.Emotion || '',
    entry.Tag || '',
    entry.TradingSystem || '',
    entry.Situation || '',
    entry.Reflection || '',
    entry.ColorCode || '',
    entry.CreatedBy || ''
  ];
  sh.appendRow(row);
  return { success: true, EntryID: entryId };
}

function getAllData() {
  try {
    return {
      entries: getEntries(null),
      tags: getTags(),
      tradingSystems: getTradingSystems(),
      emotions: getEmotions(),
      filters: getFilterOptions()
    };
  } catch (e) {
    // log error so we can inspect in Executions/Logs
    Logger.log('getAllData error: %s', e && e.toString ? e.toString() : JSON.stringify(e));
    // return safe default so client side won't break
    return {
      entries: [],
      tags: [],
      tradingSystems: [],
      emotions: [],
      filters: []
    };
  }
}

function testGetAllData() {
  const data = getAllData();
  Logger.log('testGetAllData result: %s', JSON.stringify(data.tradingSystems.map(s => s.SystemName)));
  return data;
}
