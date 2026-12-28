const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, VerticalAlign, PageNumber, PageBreak, LevelFormat,
  ExternalHyperlink,
} = require('docx');
const fs = require('fs');

/* ── helpers ── */
const teal   = '2CA6A4';
const dark   = '1A2E2E';
const muted  = '5A7A79';
const border = { style: BorderStyle.SINGLE, size: 1, color: 'D4EDEB' };
const borders = { top: border, bottom: border, left: border, right: border };

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text, font: 'Arial', size: 32, bold: true, color: dark })],
  spacing: { before: 360, after: 120 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: teal, space: 4 } },
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text, font: 'Arial', size: 26, bold: true, color: teal })],
  spacing: { before: 280, after: 80 },
});

const h3 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_3,
  children: [new TextRun({ text, font: 'Arial', size: 22, bold: true, color: dark })],
  spacing: { before: 200, after: 60 },
});

const body = (text) => new Paragraph({
  children: [new TextRun({ text, font: 'Arial', size: 22, color: dark })],
  spacing: { after: 120 },
});

const bullet = (text, doc) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  children: [new TextRun({ text, font: 'Arial', size: 22, color: dark })],
  spacing: { after: 60 },
});

const keyval = (key, val) => new Paragraph({
  children: [
    new TextRun({ text: key + ': ', font: 'Arial', size: 22, bold: true, color: dark }),
    new TextRun({ text: val, font: 'Arial', size: 22, color: dark }),
  ],
  spacing: { after: 80 },
});

const code = (text) => new Paragraph({
  children: [new TextRun({ text, font: 'Courier New', size: 18, color: '1A5C5B' })],
  spacing: { after: 60 },
  indent: { left: 720 },
  shading: { fill: 'E8F8F7', type: ShadingType.CLEAR },
});

const spacer = () => new Paragraph({ children: [new TextRun('')], spacing: { after: 80 } });

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

/* ── header table helper ── */
function headerRow(cols, widths) {
  return new TableRow({
    tableHeader: true,
    children: cols.map((c, i) => new TableCell({
      borders,
      width: { size: widths[i], type: WidthType.DXA },
      shading: { fill: '2CA6A4', type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 160, right: 160 },
      children: [new Paragraph({
        children: [new TextRun({ text: c, font: 'Arial', size: 20, bold: true, color: 'FFFFFF' })],
      })],
    })),
  });
}

function dataRow(cols, widths, shade) {
  return new TableRow({
    children: cols.map((c, i) => new TableCell({
      borders,
      width: { size: widths[i], type: WidthType.DXA },
      shading: { fill: shade || 'FFFFFF', type: ShadingType.CLEAR },
      margins: { top: 80, bottom: 80, left: 160, right: 160 },
      verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({
        children: [new TextRun({ text: c, font: 'Arial', size: 20, color: dark })],
      })],
    })),
  });
}

/* ── flow step table ── */
function flowTable(rows) {
  const W = [600, 2000, 3200, 3160]; // step / actor / action / data
  return new Table({
    width: { size: 8960, type: WidthType.DXA },
    columnWidths: W,
    rows: [
      headerRow(['#', 'Actor', 'Action', 'Data / Notes'], W),
      ...rows.map((r, i) => dataRow(r, W, i % 2 === 0 ? 'F4FAFA' : 'FFFFFF')),
    ],
  });
}

/* ────────────────────────────────────────────────
   DOCUMENT
   ──────────────────────────────────────────────── */
const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '•',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
      {
        reference: 'numbers',
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: '%1.',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: 'Arial', color: dark },
        paragraph: { spacing: { before: 360, after: 120 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: teal },
        paragraph: { spacing: { before: 280, after: 80 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 22, bold: true, font: 'Arial', color: dark },
        paragraph: { spacing: { before: 200, after: 60 }, outlineLevel: 2 } },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          children: [
            new TextRun({ text: 'GiftyLog PWA', font: 'Arial', size: 18, bold: true, color: teal }),
            new TextRun({ text: '\t\tData Flow Document', font: 'Arial', size: 18, color: muted }),
          ],
          tabStops: [
            { type: 'right', position: 9360 },
          ],
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D4EDEB', space: 4 } },
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          children: [
            new TextRun({ text: 'Confidential — Internal Use Only\t\tPage ', font: 'Arial', size: 16, color: muted }),
            new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 16, color: muted }),
            new TextRun({ text: ' of ', font: 'Arial', size: 16, color: muted }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Arial', size: 16, color: muted }),
          ],
          tabStops: [{ type: 'right', position: 9360 }],
          border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'D4EDEB', space: 4 } },
        })],
      }),
    },
    children: [

      /* ═══════════════════════ TITLE PAGE ═══════════════════════ */
      new Paragraph({ spacing: { after: 480 }, children: [new TextRun('')] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'GiftyLog', font: 'Arial', size: 72, bold: true, color: teal })],
        spacing: { after: 120 },
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Progressive Web App', font: 'Arial', size: 32, color: muted })],
        spacing: { after: 80 },
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: 'Data Flow Document', font: 'Arial', size: 40, bold: true, color: dark })],
        spacing: { after: 480 },
      }),
      new Table({
        width: { size: 5040, type: WidthType.DXA },
        columnWidths: [2520, 2520],
        alignment: AlignmentType.CENTER,
        rows: [
          dataRow(['Version', 'v1.0'], [2520, 2520], 'E0F5F4'),
          dataRow(['Date', new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' })], [2520, 2520]),
          dataRow(['Platform', 'Multi-page PWA (Vanilla JS)'], [2520, 2520], 'E0F5F4'),
          dataRow(['Backend', 'Google Apps Script + Sheets'], [2520, 2520]),
          dataRow(['Storage', 'AES-GCM 256-bit Encrypted localStorage'], [2520, 2520], 'E0F5F4'),
        ],
      }),
      pageBreak(),

      /* ═══════════════════════ 1. OVERVIEW ═══════════════════════ */
      h1('1. System Overview'),
      body('GiftyLog is a Progressive Web App that allows users to track gifts received across events (weddings, housewarmings, birthdays, etc.). Data is persisted in two locations: encrypted localStorage on the client and a Google Sheet via a Google Apps Script Web App.'),
      spacer(),

      h2('1.1 High-Level Architecture'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2000, 240, 2000, 240, 2000, 240, 2480],
        rows: [new TableRow({
          children: [
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: 'E0F5F4', type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '🌐 Browser', font: 'Arial', size: 22, bold: true, color: dark })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'HTML + CSS + JS', font: 'Arial', size: 18, color: muted })] }),
            ]}),
            new TableCell({ borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }, width: { size: 240, type: WidthType.DXA }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '↔', font: 'Arial', size: 28, bold: true, color: teal })] }),
            ]}),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: 'E0F5F4', type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '🔐 localStorage', font: 'Arial', size: 22, bold: true, color: dark })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'AES-GCM 256-bit', font: 'Arial', size: 18, color: muted })] }),
            ]}),
            new TableCell({ borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }, width: { size: 240, type: WidthType.DXA }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '→', font: 'Arial', size: 28, bold: true, color: teal })] }),
            ]}),
            new TableCell({ borders, width: { size: 2000, type: WidthType.DXA }, shading: { fill: 'E0F5F4', type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '☁️ Apps Script', font: 'Arial', size: 22, bold: true, color: dark })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'HTTP POST (JSON)', font: 'Arial', size: 18, color: muted })] }),
            ]}),
            new TableCell({ borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }, width: { size: 240, type: WidthType.DXA }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '→', font: 'Arial', size: 28, bold: true, color: teal })] }),
            ]}),
            new TableCell({ borders, width: { size: 2480, type: WidthType.DXA }, shading: { fill: 'E0F5F4', type: ShadingType.CLEAR }, margins: { top: 120, bottom: 120, left: 160, right: 160 }, children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '📊 Google Sheets', font: 'Arial', size: 22, bold: true, color: dark })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Events + Gifts tabs', font: 'Arial', size: 18, color: muted })] }),
            ]}),
          ],
        })],
      }),
      spacer(),

      h2('1.2 Pages'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2200, 2200, 4560],
        rows: [
          headerRow(['Page', 'File', 'Purpose'], [2200, 2200, 4560]),
          dataRow(['Overview', 'index.html', 'Summary cards, total cash, recent activity feed'], [2200, 2200, 4560], 'F4FAFA'),
          dataRow(['Events', 'events.html', 'Event grid — add, edit, delete events'], [2200, 2200, 4560]),
          dataRow(['Event Detail', 'event-detail.html', 'Per-event gift list — search, filter, add/edit/delete gifts'], [2200, 2200, 4560], 'F4FAFA'),
          dataRow(['All Gifts', 'gifts.html', 'Global gift list with cross-event search and filters'], [2200, 2200, 4560]),
          dataRow(['Settings', 'settings.html', 'Backend URL, App Lock PIN, data export/clear'], [2200, 2200, 4560], 'F4FAFA'),
        ],
      }),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 2. DATA MODELS ═══════════════════════ */
      h1('2. Data Models'),

      h2('2.1 Event Object'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2000, 1800, 1600, 3560],
        rows: [
          headerRow(['Field', 'Type', 'Required', 'Description'], [2000, 1800, 1600, 3560]),
          dataRow(['id', 'UUID string', 'Yes', 'Client-generated via crypto.randomUUID()'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['eventName', 'string', 'Yes', 'Display name of the event'], [2000, 1800, 1600, 3560]),
          dataRow(['venue', 'string', 'No', 'Venue / hall name'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['place', 'string', 'No', 'City / location'], [2000, 1800, 1600, 3560]),
          dataRow(['date', 'YYYY-MM-DD', 'No', 'Event date — normalized by toInputDate()'], [2000, 1800, 1600, 3560], 'F4FAFA'),
        ],
      }),
      spacer(),

      h2('2.2 Gift Object'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2000, 1800, 1600, 3560],
        rows: [
          headerRow(['Field', 'Type', 'Required', 'Description'], [2000, 1800, 1600, 3560]),
          dataRow(['id', 'UUID string', 'Yes', 'Client-generated'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['eventId', 'UUID string', 'Yes', 'Foreign key → Event.id'], [2000, 1800, 1600, 3560]),
          dataRow(['gifterName', 'string', 'Yes', 'Full name of the person giving the gift'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['address', 'string', 'No', 'Multi-line address of gifter'], [2000, 1800, 1600, 3560]),
          dataRow(['giftType', 'enum', 'Yes', 'Cash | Kind | Gold | Silver | Electronics | Other'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['quantity', 'decimal', 'No', 'Amount (cash) or count (kind/gold). Default 0'], [2000, 1800, 1600, 3560]),
          dataRow(['photo', 'Base64 string', 'No', 'JPEG compressed to max 400px, quality 0.7 via canvas'], [2000, 1800, 1600, 3560], 'F4FAFA'),
          dataRow(['updatedDateTime', 'ISO 8601', 'Yes', 'Auto-set on every save via new Date().toISOString()'], [2000, 1800, 1600, 3560]),
        ],
      }),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 3. STATE MANAGEMENT ═══════════════════════ */
      h1('3. Client-Side State Management'),

      h2('3.1 Global State Object'),
      body('A single shared.js-scoped state object is the in-memory source of truth for every page. All render functions read from state; mutations write to state then sync to the encrypted cache.'),
      spacer(),
      code('const state = {'),
      code('  events:      [],   // Event[]'),
      code('  gifts:       [],   // Gift[]'),
      code('  webAppUrl:   "",   // Google Apps Script URL'),
      code('  lockEnabled: false // PIN lock toggle'),
      code('};'),
      spacer(),

      h2('3.2 State Initialization Flow'),
      flowTable([
        ['1', 'Browser', 'Page load fires initApp(page)', 'activePage string passed in'],
        ['2', 'shared.js', 'Apply saved theme (dark/light)', 'Read gl_theme from localStorage'],
        ['3', 'shared.js', 'initCrypto()', 'Derive AES-GCM key via PBKDF2 (100k iterations)'],
        ['4', 'shared.js', 'loadCachedState()', 'Decrypt gl_cache; populate state.events + state.gifts'],
        ['5', 'shared.js', 'Read webAppUrl', 'localStorage override → GIFTYLOG_WEB_APP_URL → placeholder'],
        ['6', 'shared.js', 'renderSidebar(page)', 'Inject sidebar HTML with active nav item'],
        ['7', 'shared.js', 'injectMoreSheet()', 'Inject mobile bottom-sheet DOM for Settings/Install'],
        ['8', 'shared.js', 'injectDarkToggle()', 'Inject FAB moon/sun button'],
        ['9', 'shared.js', 'Check PIN lock', 'If lockEnabled + PIN set + not unlocked → showPinOverlay()'],
        ['10', 'shared.js', '_startInactivityTimer()', 'Start 2-min idle timer if app is unlocked'],
        ['11', 'Page script', 'Page-specific render()', 'Display events/gifts from state'],
      ]),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 4. ENCRYPTION ═══════════════════════ */
      h1('4. Local Storage Encryption'),

      h2('4.1 Encryption Model'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2800, 6160],
        rows: [
          headerRow(['Property', 'Value'], [2800, 6160]),
          dataRow(['Algorithm', 'AES-GCM 256-bit'], [2800, 6160], 'F4FAFA'),
          dataRow(['Key Derivation', 'PBKDF2 — SHA-256, 100,000 iterations'], [2800, 6160]),
          dataRow(['Salt', 'Random 16 bytes, stored as Base64 in gl_salt'], [2800, 6160], 'F4FAFA'),
          dataRow(['IV', 'Random 12 bytes per encryption operation'], [2800, 6160]),
          dataRow(['Passphrase', 'Static: "giftylog-aes-2024" (device-local)'], [2800, 6160], 'F4FAFA'),
          dataRow(['Fallback', 'Plain JSON when crypto.subtle unavailable (HTTP non-localhost)'], [2800, 6160]),
          dataRow(['Stored Key', 'gl_cache — JSON { events, gifts } encrypted as Base64 blob'], [2800, 6160], 'F4FAFA'),
        ],
      }),
      spacer(),

      h2('4.2 Encryption Flow (write)'),
      flowTable([
        ['1', 'Page script', 'Calls lsSet("gl_cache", data)', 'data = { events: [...], gifts: [...] }'],
        ['2', 'shared.js', 'JSON.stringify(data)', 'Convert to plain string'],
        ['3', 'shared.js', 'Generate random IV (12 bytes)', 'crypto.getRandomValues()'],
        ['4', 'AES-GCM', 'Encrypt with _key + IV', 'Returns ArrayBuffer (ciphertext)'],
        ['5', 'shared.js', 'Base64-encode IV + ciphertext', 'JSON.stringify({ iv: b64, d: b64 }) then btoa()'],
        ['6', 'localStorage', 'localStorage.setItem("gl_cache", blob)', 'Encrypted Base64 string persisted'],
      ]),
      spacer(),

      h2('4.3 Decryption Flow (read)'),
      flowTable([
        ['1', 'Page script', 'Calls lsGet("gl_cache")', 'On app boot'],
        ['2', 'shared.js', 'localStorage.getItem("gl_cache")', 'Retrieve raw Base64 blob'],
        ['3', 'shared.js', 'atob + JSON.parse → { iv, d }', 'Extract IV and ciphertext'],
        ['4', 'AES-GCM', 'Decrypt with _key + IV', 'Returns plaintext ArrayBuffer'],
        ['5', 'shared.js', 'TextDecoder → JSON.parse', 'Reconstruct { events, gifts }'],
        ['6', 'shared.js', 'Fallback: JSON.parse(raw)', 'If decryption fails (migration from plain JSON)'],
      ]),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 5. API ═══════════════════════ */
      h1('5. Backend API Data Flow'),

      h2('5.1 Transport'),
      bullet('All API calls are HTTP POST to the Google Apps Script Web App URL.'),
      bullet('No Content-Type header is sent — avoids CORS preflight (Apps Script reads e.postData.contents).'),
      bullet('Request body: JSON.stringify({ action, ...payload }).'),
      bullet('Response body: JSON { success, data } or { error }.'),
      bullet('Apps Script deployment must be set to "Execute as: Me" and "Who has access: Anyone".'),
      spacer(),

      h2('5.2 Actions Reference'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2200, 2400, 4360],
        rows: [
          headerRow(['Action', 'Request Payload', 'Response / Side Effect'], [2200, 2400, 4360]),
          dataRow(['getAll', '{ action: "getAll" }', '{ events: Event[], gifts: Gift[] } — full snapshot'], [2200, 2400, 4360], 'F4FAFA'),
          dataRow(['saveEvent', '{ action: "saveEvent", event: Event }', 'Upserts row in Events sheet by id'], [2200, 2400, 4360]),
          dataRow(['deleteEvent', '{ action: "deleteEvent", id }', 'Removes row from Events; cascades to Gifts sheet'], [2200, 2400, 4360], 'F4FAFA'),
          dataRow(['saveGift', '{ action: "saveGift", gift: Gift }', 'Upserts row in Gifts sheet by id'], [2200, 2400, 4360]),
          dataRow(['deleteGift', '{ action: "deleteGift", id }', 'Removes single row from Gifts sheet'], [2200, 2400, 4360], 'F4FAFA'),
        ],
      }),
      spacer(),

      h2('5.3 Save Event Flow'),
      flowTable([
        ['1', 'User', 'Fills Add/Edit Event modal, clicks Save', 'eventName (required), venue, place, date'],
        ['2', 'Page script', 'Validate: eventName must not be empty', 'showToast error if blank'],
        ['3', 'Page script', 'Build Event object', 'id = existing id or uuid(); updatedDateTime not on events'],
        ['4', 'shared.js', 'apiCall({ action: "saveEvent", event })', 'HTTP POST, setSyncing(true) shown'],
        ['5', 'Apps Script', 'doPost(e): parse JSON body', 'route to saveEvent handler'],
        ['6', 'Apps Script', 'Find row by id in Events sheet', 'Update if found, else append'],
        ['7', 'Apps Script', 'Return { success: true }', '200 OK JSON response'],
        ['8', 'shared.js', 'Update state.events[] in memory', 'splice or push'],
        ['9', 'shared.js', 'saveCache() — encrypt + persist', 'lsSet("gl_cache", { events, gifts })'],
        ['10', 'Page script', 'render() — re-draw events grid', 'showToast "Event saved ✓"'],
      ]),
      spacer(),

      h2('5.4 Save Gift Flow'),
      flowTable([
        ['1', 'User', 'Fills Add/Edit Gift modal, clicks Save', 'gifterName, giftType required; optional photo'],
        ['2', 'Page script', 'Photo compression (if provided)', 'Canvas resize to 400px max, JPEG quality 0.7, Base64'],
        ['3', 'Page script', 'Build Gift object', 'updatedDateTime = nowISO(); quantity parsed as float'],
        ['4', 'shared.js', 'apiCall({ action: "saveGift", gift })', 'HTTP POST with full gift including photo Base64'],
        ['5', 'Apps Script', 'Upsert row in Gifts sheet', 'Finds by gift.id, updates or appends'],
        ['6', 'shared.js', 'Update state.gifts[] in memory', 'splice or push'],
        ['7', 'shared.js', 'saveCache()', 'Re-encrypt full cache'],
        ['8', 'Page script', 'renderGifts() — redraw grid', 'showToast "Gift saved ✓"'],
      ]),
      spacer(),

      h2('5.5 Delete Event Flow (Cascade)'),
      flowTable([
        ['1', 'User', 'Clicks Delete on event card', 'confirmDelete() modal shown'],
        ['2', 'User', 'Confirms deletion', 'Async callback fires'],
        ['3', 'shared.js', 'apiCall({ action: "deleteEvent", id })', 'HTTP POST'],
        ['4', 'Apps Script', 'Delete event row', 'Also delete all Gifts rows where eventId = id'],
        ['5', 'shared.js', 'state.events = filter(id)', 'Remove event from memory'],
        ['6', 'shared.js', 'state.gifts = filter(eventId)', 'Remove cascaded gifts from memory'],
        ['7', 'shared.js', 'saveCache()', 'Persist pruned state'],
        ['8', 'Page script', 'render() / redirect', 'events.html re-renders or navigates away'],
      ]),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 6. SECURITY ═══════════════════════ */
      h1('6. Security Model'),

      h2('6.1 PIN Lock'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [3000, 5960],
        rows: [
          headerRow(['Property', 'Detail'], [3000, 5960]),
          dataRow(['Hash algorithm', 'SHA-256 via crypto.subtle with salt prefix "giftylog:"'], [3000, 5960], 'F4FAFA'),
          dataRow(['Storage key', 'giftylog_pin — stores hashed PIN only, never plaintext'], [3000, 5960]),
          dataRow(['Session flag', 'gl_unlocked in sessionStorage — PIN not re-prompted on page nav'], [3000, 5960], 'F4FAFA'),
          dataRow(['Inactivity lock', '2-minute idle timer; cleared by mousemove / keydown / click / touchstart / scroll'], [3000, 5960]),
          dataRow(['Keyboard entry', 'Digit keys (0–9) + Backspace accepted via document keydown listener'], [3000, 5960], 'F4FAFA'),
          dataRow(['Wrong PIN', '800ms shake then reset; no lockout count implemented'], [3000, 5960]),
        ],
      }),
      spacer(),

      h2('6.2 localStorage Keys'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2400, 1600, 4960],
        rows: [
          headerRow(['Key', 'Type', 'Contents'], [2400, 1600, 4960]),
          dataRow(['gl_cache', 'Encrypted', 'Full { events, gifts } state — AES-GCM Base64 blob'], [2400, 1600, 4960], 'F4FAFA'),
          dataRow(['gl_salt', 'Plain', 'Base64 PBKDF2 salt (16 bytes) — device-specific'], [2400, 1600, 4960]),
          dataRow(['giftylog_url', 'Plain', 'Google Apps Script Web App URL override'], [2400, 1600, 4960], 'F4FAFA'),
          dataRow(['giftylog_lock', 'Plain', '"1" or "0" — lock enabled toggle'], [2400, 1600, 4960]),
          dataRow(['giftylog_pin', 'Plain', 'SHA-256 hash of PIN (Base64)'], [2400, 1600, 4960], 'F4FAFA'),
          dataRow(['gl_theme', 'Plain', '"dark" or "light"'], [2400, 1600, 4960]),
        ],
      }),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 7. CONFIG ═══════════════════════ */
      h1('7. Configuration & Deployment'),

      h2('7.1 Backend URL Resolution Order'),
      body('The app resolves the Google Apps Script URL in the following priority order:'),
      spacer(),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [800, 3200, 4960],
        rows: [
          headerRow(['Priority', 'Source', 'Mechanism'], [800, 3200, 4960]),
          dataRow(['1', 'localStorage override', 'Set via Settings page → giftylog_url key'], [800, 3200, 4960], 'F4FAFA'),
          dataRow(['2', 'config.js constant', 'GIFTYLOG_WEB_APP_URL global (gitignored file)'], [800, 3200, 4960]),
          dataRow(['3', 'Placeholder string', '"PASTE_YOUR_SCRIPT_URL_HERE" — triggers error toast'], [800, 3200, 4960], 'F4FAFA'),
        ],
      }),
      spacer(),

      h2('7.2 config.js'),
      body('config.js is loaded before shared.js on every page but is gitignored to prevent leaking the Apps Script URL to version control. Each device should have its own local copy.'),
      spacer(),
      code('// config.js'),
      code('const GIFTYLOG_WEB_APP_URL = "https://script.google.com/macros/s/.../exec";'),
      spacer(),

      h2('7.3 Google Sheets Structure'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [1600, 3120, 4240],
        rows: [
          headerRow(['Sheet Tab', 'Columns', 'Notes'], [1600, 3120, 4240]),
          dataRow(['Events', 'id, eventName, venue, place, date', 'Row 1 = header; id is unique key'], [1600, 3120, 4240], 'F4FAFA'),
          dataRow(['Gifts', 'id, eventId, gifterName, address, giftType, quantity, photo, updatedDateTime', 'photo = Base64 JPEG string; may be empty'], [1600, 3120, 4240]),
        ],
      }),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 8. MOBILE / PWA ═══════════════════════ */
      h1('8. PWA & Mobile Behaviour'),

      h2('8.1 Navigation'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [2400, 6560],
        rows: [
          headerRow(['Breakpoint', 'Behaviour'], [2400, 6560]),
          dataRow(['> 768px (desktop)', 'Left sidebar (200px) — Overview, Events, Gifts, Install App (when available), Settings'], [2400, 6560], 'F4FAFA'),
          dataRow(['<= 768px (mobile)', 'Bottom tab bar — Overview, Events, Gifts, More button'], [2400, 6560]),
          dataRow(['More (mobile only)', 'Slide-up bottom sheet with Settings link + Install App button'], [2400, 6560], 'F4FAFA'),
        ],
      }),
      spacer(),

      h2('8.2 PWA Install'),
      bullet('beforeinstallprompt event captured; deferred to Install App button click.'),
      bullet('Install button hidden until browser determines the app is installable.'),
      bullet('manifest.json: display=standalone, theme_color=#2CA6A4.'),
      bullet('No service worker — offline is handled entirely by encrypted localStorage cache.'),
      spacer(),

      h2('8.3 Dark Mode'),
      bullet('FAB (floating button) toggles data-theme="dark" on <html>.'),
      bullet('Preference persisted to gl_theme in localStorage.'),
      bullet('Applied before first render in initApp() to prevent flash of wrong theme.'),
      spacer(),
      pageBreak(),

      /* ═══════════════════════ 9. ERROR HANDLING ═══════════════════════ */
      h1('9. Error Handling & Edge Cases'),
      new Table({
        width: { size: 8960, type: WidthType.DXA },
        columnWidths: [3600, 5360],
        rows: [
          headerRow(['Scenario', 'Handling'], [3600, 5360]),
          dataRow(['No backend URL configured', 'apiCall() throws "No backend URL. Go to Settings" — shown as error toast'], [3600, 5360], 'F4FAFA'),
          dataRow(['Apps Script returns HTML (login page)', 'JSON parse fails; res.json() throws — toast shown with raw error'], [3600, 5360]),
          dataRow(['Network offline', 'fetch() rejects; error toast shown; stale cache still serves reads'], [3600, 5360], 'F4FAFA'),
          dataRow(['crypto.subtle unavailable (HTTP)', '_cryptoAvailable = false; plain JSON used for localStorage'], [3600, 5360]),
          dataRow(['Invalid/expired encrypted cache', '_decrypt returns null; falls back to JSON.parse(raw)'], [3600, 5360], 'F4FAFA'),
          dataRow(['Date format from Sheets (serial number)', 'toInputDate() normalizes: serial → Date, ISO → slice(0,10), plain string → new Date()'], [3600, 5360]),
          dataRow(['PIN entry — wrong PIN', '800ms error message, then reset dots; no lockout counter'], [3600, 5360], 'F4FAFA'),
          dataRow(['Event not found by URL param ?id=', 'Error toast + 1.5s redirect back to events.html'], [3600, 5360]),
        ],
      }),

      spacer(),
      spacer(),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: '— End of Document —', font: 'Arial', size: 20, color: muted, italics: true })],
        spacing: { before: 480 },
      }),
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('GiftyLog_DataFlow.docx', buf);
  console.log('Created GiftyLog_DataFlow.docx');
});
