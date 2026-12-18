'use strict';

let maxChars = 10000;
const HISTORY_KEY = 'studyBuddyHistory';
const THEME_KEY = 'studyBuddyThemeV3';
let historyMax = 20;
const RATE_LIMIT_DEFAULT = 20;
const APP_VERSION = 'v2.0';
const RENDER_BACKEND_URL = 'https://study-buddy-ai-jpoc.onrender.com';
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1']);
const API_BASE =
  LOCAL_HOSTS.has(window.location.hostname) ||
  window.location.origin === RENDER_BACKEND_URL
    ? ''
    : RENDER_BACKEND_URL;

const $ = (id) => document.getElementById(id);

const els = {
  inputText: $('inputText'),
  charCount: $('charCount'),
  wordCount: $('wordCount'),
  readTime: $('readTime'),
  tokenCount: $('tokenCount'),
  fileStatus: $('fileStatus'),
  fileInput: $('fileInput'),
  fileBtn: $('fileBtn'),
  clearBtn: $('clearBtn'),
  dropHint: $('dropHint'),
  summarizeBtn: $('summarizeBtn'),
  flashcardBtn: $('flashcardBtn'),
  statusBar: $('statusBar'),
  statusText: $('statusText'),
  cancelBtn: $('cancelBtn'),
  errorBox: $('errorBox'),
  summarySection: $('summarySection'),
  outputText: $('outputText'),
  summaryStats: $('summaryStats'),
  copyBtn: $('copyBtn'),
  downloadBtn: $('downloadBtn'),
  downloadTxtBtn: $('downloadTxtBtn'),
  printSummaryBtn: $('printSummaryBtn'),
  cardSection: $('cardSection'),
  cardCount: $('cardCount'),
  noCards: $('noCards'),
  cardViewer: $('cardViewer'),
  cardGrid: $('cardGrid'),
  flashcard: $('flashcard'),
  cardFront: $('cardFront'),
  cardBack: $('cardBack'),
  prevBtn: $('prevBtn'),
  nextBtn: $('nextBtn'),
  shuffleBtn: $('shuffleBtn'),
  gridToggleBtn: $('gridToggleBtn'),
  cardPosition: $('cardPosition'),
  cardProgressWrap: $('cardProgressWrap'),
  cardProgressBar: $('cardProgressBar'),
  cardRawWrap: $('cardRawWrap'),
  cardRawBox: $('cardRawBox'),
  cardRawText: $('cardRawText'),
  copyCardsBtn: $('copyCardsBtn'),
  downloadCardsBtn: $('downloadCardsBtn'),
  downloadCardsTxtBtn: $('downloadCardsTxtBtn'),
  downloadCsvBtn: $('downloadCsvBtn'),
  historySection: $('historySection'),
  historyList: $('historyList'),
  historyCount: $('historyCount'),
  historyEmpty: $('historyEmpty'),
  historySearch: $('historySearch'),
  clearHistoryBtn: $('clearHistoryBtn'),
  navToggle: $('navToggle'),
  navLinks: $('navLinks'),
  navDownloadBtn: $('navDownloadBtn'),
  themeToggle: $('themeToggle'),
  healthDot: $('healthDot'),
  healthText: $('healthText'),
  modelBadge: $('modelBadge'),
  statChars: $('statChars'),
  statRate: $('statRate'),
  statHistory: $('statHistory'),
  trustModel: $('trustModel'),
  footVersion: $('footVersion'),
  footYear: $('footYear'),
};

const ICON_MOON = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const ICON_SUN = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
const ICON_GRID = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>';
const ICON_VIEWER = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 7V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2"/></svg>';
const ICON_CHECK = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const ICON_CLOSE = '<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

let cards = [];
let cardIndex = 0;
let gridMode = false;
let lastSummary = '';
let lastCards = [];
let lastRaw = '';
let lastResultType = null;
let historyFilter = 'all';
let aborter = null;

/* ---------------- Utilities ---------------- */

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function inline(text) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderMarkdown(md) {
  const lines = escapeHtml(md).split('\n');
  let html = '';
  let listTag = null;
  let inCode = false;
  let code = [];
  const closeList = () => {
    if (listTag) {
      html += `</${listTag}>`;
      listTag = null;
    }
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (line.startsWith('```')) {
      if (inCode) {
        html += '<pre><code>' + code.join('\n') + '</code></pre>';
        code = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      code.push(line);
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      closeList();
      html += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`;
      continue;
    }
    const trimmed = line.trimStart();
    if (/^[-*+]\s+/.test(trimmed)) {
      if (listTag !== 'ul') {
        closeList();
        listTag = 'ul';
        html += '<ul>';
      }
      html += '<li>' + inline(trimmed.replace(/^[-*+]\s+/, '')) + '</li>';
      continue;
    }
    if (/^\d+[.)]\s+/.test(trimmed)) {
      if (listTag !== 'ol') {
        closeList();
        listTag = 'ol';
        html += '<ol>';
      }
      html += '<li>' + inline(trimmed.replace(/^\d+[.)]\s+/, '')) + '</li>';
      continue;
    }
    closeList();
    if (line.trim() === '') continue;
    html += '<p>' + inline(line) + '</p>';
  }
  if (inCode) html += '<pre><code>' + code.join('\n') + '</code></pre>';
  closeList();
  return html;
}

function countWords(s) {
  const m = s.trim().match(/\S+/g);
  return m ? m.length : 0;
}
function readingMins(words) {
  if (!words) return 0;
  return Math.max(1, Math.round(words / 200));
}
function estTokens(chars) {
  return Math.ceil(chars / 4);
}
function todayStamp() {
  return new Date().toISOString().slice(0, 10);
}

function setStatus(text, show) {
  els.statusBar.hidden = !show;
  els.statusBar.style.display = show ? 'flex' : 'none';
  els.statusText.textContent = text || 'Thinking...';
  els.summarizeBtn.disabled = show;
  els.flashcardBtn.disabled = show;
}

function showError(msg) {
  els.errorBox.textContent = msg;
  els.errorBox.hidden = false;
}
function hideError() {
  els.errorBox.hidden = true;
  els.errorBox.textContent = '';
}

function updateCounts() {
  const v = els.inputText.value;
  const n = v.length;
  const w = countWords(v);
  els.charCount.textContent = `${n.toLocaleString()} / ${maxChars.toLocaleString()}`;
  els.charCount.classList.toggle('over-limit', n > maxChars);
  if (els.wordCount) els.wordCount.textContent = `${w.toLocaleString()} words`;
  if (els.readTime) els.readTime.textContent = `~${readingMins(w)} min read`;
  if (els.tokenCount) els.tokenCount.textContent = `~${estTokens(n).toLocaleString()} tokens`;
}

/* ---------------- File upload (All formats) ---------------- */

const BINARY_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico', '.svgz',
  '.mp3', '.wav', '.ogg', '.flac', '.mp4', '.mkv', '.avi', '.mov', '.webm',
  '.zip', '.rar', '.7z', '.tar', '.gz', '.exe', '.dll', '.so', '.bin',
  '.woff', '.woff2', '.ttf', '.otf', '.eot', '.pyc', '.class', '.o', '.db', '.sqlite',
]);
const OFFICE_XML_EXTS = new Set(['.docx', '.pptx', '.odt', '.xlsx']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function getExt(name) {
  const lower = (name || '').toLowerCase();
  const idx = lower.lastIndexOf('.');
  return idx > 0 ? lower.slice(idx) : '';
}

function isBinaryExt(file) {
  return BINARY_EXTS.has(getExt(file && file.name));
}

function looksBinaryText(text) {
  const sample = text.slice(0, 2000);
  if (!sample) return false;
  let bad = 0;
  for (let i = 0; i < sample.length; i += 1) {
    const code = sample.charCodeAt(i);
    if (code === 0 || (code < 32 && code !== 9 && code !== 10 && code !== 13)) {
      bad += 1;
    }
  }
  return bad / sample.length > 0.05;
}

function decodeTextBuffer(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  }
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes.subarray(3));
  }
  // Heuristic for UTF-16 LE without BOM (common on Windows)
  if (bytes.length >= 4 && bytes[1] === 0 && bytes[3] === 0) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
}

function stripRtf(rtf) {
  return rtf
    .replace(/\\par[d]?/g, '\n')
    .replace(/\\tab/g, '\t')
    .replace(/\\'[0-9a-fA-F]{2}/g, ' ')
    .replace(/\\[a-zA-Z]+-?\d*\s?/g, '')
    .replace(/[{}]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function readTextFile(file) {
  const buf = await file.arrayBuffer();
  let text = decodeTextBuffer(buf);
  if (getExt(file.name) === '.rtf') {
    text = stripRtf(text);
  }
  if (looksBinaryText(text)) return '';
  return text;
}

async function inflateRawBytes(bytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser cannot unpack Office documents directly.');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const ab = await new Response(stream).arrayBuffer();
  return new Uint8Array(ab);
}

function parseZipEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const minStart = Math.max(0, bytes.length - 65557);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= minStart; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd === -1) throw new Error('Invalid Office archive.');
  const total = view.getUint16(eocd + 10, true);
  let pos = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder();
  const entries = [];

  for (let n = 0; n < total && pos + 46 <= bytes.length; n += 1) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen));
    entries.push({ name, method, compSize, localOffset });
    pos += 46 + nameLen + extraLen + commentLen;
  }
  return { bytes, view, entries };
}

async function readZipEntryText(zip, entry) {
  const { bytes, view } = zip;
  const off = entry.localOffset;
  if (off + 30 > bytes.length || view.getUint32(off, true) !== 0x04034b50) return '';
  const nameLen = view.getUint16(off + 26, true);
  const extraLen = view.getUint16(off + 28, true);
  const start = off + 30 + nameLen + extraLen;
  const slice = bytes.subarray(start, start + entry.compSize);
  const raw = entry.method === 0 ? slice : entry.method === 8 ? await inflateRawBytes(slice) : new Uint8Array();
  return new TextDecoder().decode(raw);
}

function xmlToParagraphText(xmlStr) {
  const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
  const lines = [];
  const paragraphs = doc.getElementsByTagNameNS('*', 'p');
  if (paragraphs.length) {
    for (const p of paragraphs) {
      const t = (p.textContent || '').replace(/\s+/g, ' ').trim();
      if (t) lines.push(t);
    }
  } else {
    const t = (doc.documentElement ? doc.documentElement.textContent : '') || '';
    if (t.trim()) lines.push(t.replace(/\s+/g, ' ').trim());
  }
  return lines.join('\n');
}

function extractXlsxRows(sheetXml, sharedStrings) {
  const doc = new DOMParser().parseFromString(sheetXml, 'application/xml');
  const rows = doc.getElementsByTagNameNS('*', 'row');
  const out = [];
  for (const row of rows) {
    const cells = row.getElementsByTagNameNS('*', 'c');
    const vals = [];
    for (const c of cells) {
      const type = c.getAttribute('t');
      const vNode = c.getElementsByTagNameNS('*', 'v')[0];
      const isNode = c.getElementsByTagNameNS('*', 't')[0];
      let val = '';
      if (type === 's' && vNode) {
        val = sharedStrings[Number(vNode.textContent)] || '';
      } else if (type === 'inlineStr' && isNode) {
        val = isNode.textContent || '';
      } else if (vNode) {
        val = vNode.textContent || '';
      }
      if (val.trim()) vals.push(val.trim());
    }
    if (vals.length) out.push(vals.join(' | '));
  }
  return out.join('\n');
}

async function extractOfficeText(file) {
  const ext = getExt(file.name);
  const zip = parseZipEntries(await file.arrayBuffer());
  if (ext === '.xlsx') {
    const ssEntry = zip.entries.find((e) => e.name === 'xl/sharedStrings.xml');
    let sharedStrings = [];
    if (ssEntry) {
      const ssXml = await readZipEntryText(zip, ssEntry);
      const ssDoc = new DOMParser().parseFromString(ssXml, 'application/xml');
      sharedStrings = [...ssDoc.getElementsByTagNameNS('*', 'si')].map((si) => si.textContent || '');
    }
    const sheets = zip.entries
      .filter((e) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(e.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const parts = [];
    for (const s of sheets) {
      const txt = extractXlsxRows(await readZipEntryText(zip, s), sharedStrings);
      if (txt) parts.push(txt);
    }
    return parts.join('\n\n');
  }
  let targets = [];
  if (ext === '.docx') {
    targets = zip.entries.filter((e) => e.name === 'word/document.xml');
  } else if (ext === '.pptx') {
    targets = zip.entries
      .filter((e) => /^ppt\/slides\/slide\d+\.xml$/i.test(e.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  } else if (ext === '.odt') {
    targets = zip.entries.filter((e) => e.name === 'content.xml');
  }
  const parts = [];
  for (const entry of targets) {
    const xml = await readZipEntryText(zip, entry);
    const txt = xmlToParagraphText(xml);
    if (txt) parts.push(txt);
  }
  return parts.join('\n\n');
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function ensurePdfJs() {
  if (typeof pdfjsLib !== 'undefined') return;
  const cdns = [
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
  ];
  for (const url of cdns) {
    try {
      await loadScript(url);
      if (typeof pdfjsLib !== 'undefined') return;
    } catch {
      /* try next CDN */
    }
  }
  throw new Error('PDF reader could not load.');
}

async function extractPdfText(arrayBuffer) {
  await ensurePdfJs();
  try {
    if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  } catch {
    /* ignore */
  }
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let out = '';
  const maxPages = Math.min(pdf.numPages, 30);
  for (let i = 1; i <= maxPages; i += 1) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    out += content.items.map((it) => it.str || '').join(' ') + '\n';
    if (out.length > maxChars + 2000) break;
  }
  return out;
}

async function readFileContent(file) {
  const ext = getExt(file.name);
  if (ext === '.pdf') {
    return extractPdfText(await file.arrayBuffer());
  }
  if (OFFICE_XML_EXTS.has(ext)) {
    return extractOfficeText(file);
  }
  return readTextFile(file);
}

async function handleFiles(fileList) {
  const all = [...(fileList || [])];
  if (!all.length) return;

  const candidates = [];
  let skippedBinary = 0;
  let skippedTooLarge = 0;

  for (const f of all) {
    if (isBinaryExt(f)) {
      skippedBinary += 1;
      continue;
    }
    if (f.size > MAX_FILE_BYTES) {
      skippedTooLarge += 1;
      continue;
    }
    candidates.push(f);
  }

  if (!candidates.length) {
    if (skippedTooLarge > 0 && skippedBinary === 0) {
      showError('Selected file(s) are larger than 10 MB. Please use smaller files.');
    } else {
      showError('No readable text, PDF, or document files found.');
    }
    return;
  }

  candidates.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  els.fileStatus.textContent = `Reading ${candidates.length} file${candidates.length > 1 ? 's' : ''}…`;
  hideError();

  const sections = [];
  for (const file of candidates) {
    try {
      const raw = await readFileContent(file);
      const trimmed = raw.trim();
      if (trimmed) {
        sections.push({ label: file.name || 'file', text: trimmed });
      } else {
        skippedBinary += 1;
      }
    } catch (err) {
      showError(err && err.message ? err.message : `Could not read ${file.name}.`);
      els.fileStatus.textContent = '';
      return;
    }
  }

  if (!sections.length) {
    showError('Could not extract readable text from the selected file(s).');
    els.fileStatus.textContent = '';
    return;
  }

  const combined =
    sections.length === 1
      ? sections[0].text
      : sections.map((s) => `=== ${s.label} ===\n${s.text}`).join('\n\n');

  const wasTrimmed = combined.length > maxChars;
  const finalText = wasTrimmed ? combined.slice(0, maxChars) : combined;

  els.inputText.value = finalText;
  updateCounts();

  const skippedTotal = skippedBinary + skippedTooLarge;
  const baseLabel =
    sections.length === 1
      ? `Loaded: ${sections[0].label}`
      : `Loaded: ${sections.length} files`;
  const trimNote = wasTrimmed
    ? ` · trimmed from ${combined.length.toLocaleString()} to ${maxChars.toLocaleString()} chars`
    : '';
  const skipNote = skippedTotal > 0 ? ` · skipped ${skippedTotal}` : '';
  els.fileStatus.textContent = `${baseLabel} (${finalText.length.toLocaleString()} chars)${trimNote}${skipNote}`;
  hideError();
}

/* ---------------- API ---------------- */

async function askAI(mode) {
  const text = els.inputText.value.trim();
  hideError();
  if (!text) {
    showError('Please enter some text or upload a study file first.');
    els.inputText.focus();
    return;
  }
  if (text.length > maxChars) {
    showError(
      `Text is too long (${text.length.toLocaleString()} characters). Maximum is ${maxChars.toLocaleString()}.`
    );
    return;
  }
  if (aborter) aborter.abort();
  aborter = new AbortController();
  setStatus(mode === 'summarize' ? 'Summarizing…' : 'Building flashcards…', true);
  try {
    const response = await fetch(`${API_BASE}/api/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: aborter.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showError(data.error || `Server error (${response.status}). Please try again later.`);
      return;
    }
    if (data.error) {
      showError(data.error);
      return;
    }
    if (mode === 'summarize') {
      lastSummary = data.result || '';
      lastResultType = 'summary';
      renderSummary();
      saveHistory('summary', text, lastSummary, null);
    } else {
      lastCards = Array.isArray(data.cards) ? data.cards : [];
      lastRaw = data.result || '';
      lastResultType = 'flashcards';
      renderCards(lastCards, lastRaw);
      saveHistory('flashcards', text, lastRaw, lastCards);
    }
    hideError();
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    console.error(err);
    showError('Could not reach the server. Check your connection and try again.');
  } finally {
    setStatus('', false);
    aborter = null;
  }
}

/* ---------------- Summary rendering ---------------- */

function renderSummary() {
  els.summarySection.hidden = false;
  els.outputText.innerHTML = lastSummary
    ? renderMarkdown(lastSummary)
    : '<p><em>Nothing to show.</em></p>';
  const w = countWords(lastSummary);
  els.summaryStats.textContent = lastSummary ? `${w.toLocaleString()} words · ~${readingMins(w)} min` : '';
  els.summarySection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------------- Flashcard rendering ---------------- */

function renderCards(cardsArr, raw) {
  els.cardSection.hidden = false;
  els.cardCount.textContent = String(cardsArr.length);
  const hasCards = cardsArr.length > 0;
  els.cardViewer.hidden = !hasCards || gridMode;
  els.noCards.hidden = hasCards;
  els.cardRawWrap.hidden = !raw;
  els.cardRawWrap.open = !hasCards && !!raw;
  if (raw) els.cardRawText.innerHTML = renderMarkdown(raw);
  els.cardProgressWrap.hidden = !hasCards;
  cards = cardsArr;
  cardIndex = 0;
  if (hasCards) {
    showCard();
    renderGrid();
  } else {
    updateCardNav();
  }
  els.cardSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showCard() {
  const card = cards[cardIndex];
  if (!card) return;
  els.cardFront.textContent = card.question || 'No question';
  els.cardBack.textContent = card.answer || 'No answer';
  els.flashcard.classList.remove('flipped');
  updateCardNav();
}

function updateCardNav() {
  els.cardPosition.textContent = `${cards.length ? cardIndex + 1 : 0} / ${cards.length}`;
  els.prevBtn.disabled = cards.length === 0;
  els.nextBtn.disabled = cards.length === 0;
  const pct = cards.length ? Math.round(((cardIndex + 1) / cards.length) * 100) : 0;
  els.cardProgressBar.style.width = pct + '%';
  els.cardProgressWrap.setAttribute('aria-label', `Progress ${pct}%`);
  if (cards.length === 0) els.flashcard.classList.remove('flipped');
}

function nextCard() {
  if (!cards.length) return;
  cardIndex = (cardIndex + 1) % cards.length;
  showCard();
}
function prevCard() {
  if (!cards.length) return;
  cardIndex = (cardIndex - 1 + cards.length) % cards.length;
  showCard();
}
function toggleFlip() {
  if (!cards.length) return;
  els.flashcard.classList.toggle('flipped');
}
function shuffleCards() {
  if (cards.length < 2) return;
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  lastCards = cards.slice();
  cardIndex = 0;
  showCard();
  renderGrid();
}
function renderGrid() {
  els.cardGrid.innerHTML = '';
  if (!gridMode) {
    els.cardGrid.hidden = true;
    els.cardViewer.hidden = cards.length === 0;
    return;
  }
  els.cardGrid.hidden = false;
  els.cardViewer.hidden = true;
  cards.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'mini-card';
    const q = document.createElement('div');
    q.className = 'q';
    q.textContent = `Q${i + 1}: ${c.question}`;
    const a = document.createElement('div');
    a.className = 'a';
    a.textContent = c.answer;
    d.append(q, a);
    d.addEventListener('click', () => {
      gridMode = false;
      syncGridBtn();
      cardIndex = i;
      els.cardViewer.hidden = false;
      els.cardGrid.hidden = true;
      showCard();
    });
    els.cardGrid.appendChild(d);
  });
}
function syncGridBtn() {
  els.gridToggleBtn.setAttribute('aria-pressed', String(gridMode));
  els.gridToggleBtn.innerHTML = gridMode
    ? `${ICON_VIEWER}<span>Viewer</span>`
    : `${ICON_GRID}<span>Grid</span>`;
}

/* ---------------- Copy / Download ---------------- */

function flashBtnFeedback(btn, label) {
  if (!btn) return;
  const original = btn.innerHTML;
  const hasNavText = Boolean(btn.querySelector('.nav-dl-text'));
  const spanCls = hasNavText ? ' class="nav-dl-text"' : '';
  btn.innerHTML = `${ICON_CHECK}<span${spanCls}>${label}</span>`;
  setTimeout(() => (btn.innerHTML = original), 1600);
}

async function copyText(text, btn) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    flashBtnFeedback(btn, 'Copied');
  } catch {
    showError('Could not copy to clipboard.');
  }
}

async function downloadText(text, filename, mime, btn) {
  if (!text) return;
  const isCsv = filename.toLowerCase().endsWith('.csv');
  const payload = isCsv && !text.startsWith('\uFEFF') ? '\uFEFF' + text : text;
  const shareMime = mime || (isCsv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8');
  const ua = navigator.userAgent || '';
  const isInAppWebView = /\bwv\b|FBAN|FBAV|Instagram|WhatsApp|Telegram|Line|MicroMessenger/i.test(ua);
  const isIOS = /iP(ad|hone|od)/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isInAppWebView && navigator.share && typeof File === 'function') {
    try {
      const file = new File([payload], filename, { type: shareMime.split(';')[0] });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        flashBtnFeedback(btn, 'Saved');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  // application/octet-stream ensures Android Chrome & iOS Safari download the file instead of opening it inline
  const downloadBlob = new Blob([payload], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(downloadBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();

  if (!('download' in a) || isInAppWebView) {
    setTimeout(() => {
      try {
        if (isIOS || isInAppWebView) {
          const dataUrl = `data:${shareMime},${encodeURIComponent(payload)}`;
          window.open(dataUrl, '_blank', 'noopener');
        }
      } catch {}
    }, 150);
  }

  // Keep Blob URL alive long enough for mobile download managers to finish reading
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 60000);

  flashBtnFeedback(btn, 'Saved');
}

function cardsToText() {
  return lastCards.map((c, i) => `Q${i + 1}: ${c.question}\nA: ${c.answer}\n`).join('\n') || '';
}
function cardsToCsv() {
  const esc = (s) => `"${String(s || '').replace(/"/g, '""')}"`;
  return ['Question,Answer', ...lastCards.map((c) => `${esc(c.question)},${esc(c.answer)}`)].join('\n');
}

/* ---------------- History ---------------- */

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(type, input, output, cardsArr) {
  const history = loadHistory();
  history.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type,
    input: input.length > 120 ? input.slice(0, 120) + '…' : input,
    output,
    cards: cardsArr,
    ts: new Date().toLocaleString(),
  });
  const trimmed = history.slice(0, historyMax);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    showError('History is full — oldest entries were dropped.');
  }
  renderHistory();
}

function deleteHistoryItem(id) {
  const next = loadHistory().filter((h) => h.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  renderHistory();
}

function renderHistory() {
  const all = loadHistory();
  const q = (els.historySearch.value || '').toLowerCase();
  const items = all.filter(
    (h) =>
      (historyFilter === 'all' || h.type === historyFilter) &&
      (!q || (h.input || '').toLowerCase().includes(q) || (h.output || '').toLowerCase().includes(q))
  );
  els.historySection.hidden = all.length === 0;
  els.historyCount.textContent = String(all.length);
  els.historyEmpty.hidden = items.length !== 0;
  els.historyList.innerHTML = '';
  for (const item of items) {
    const li = document.createElement('li');
    li.className = 'history-item';
    const badge = document.createElement('span');
    badge.className = `badge ${item.type === 'summary' ? 'badge-summary' : 'badge-cards'}`;
    badge.textContent = item.type === 'summary' ? 'Summary' : 'Flashcards';
    const text = document.createElement('span');
    text.className = 'history-text';
    text.textContent = item.input;
    text.title = item.input;
    const time = document.createElement('span');
    time.className = 'history-time';
    time.textContent = item.ts;
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'history-del btn-icon';
    del.innerHTML = ICON_CLOSE;
    del.setAttribute('aria-label', 'Delete this history item');
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteHistoryItem(item.id);
    });
    li.append(badge, text, time, del);
    li.addEventListener('click', () => loadFromHistory(item));
    li.setAttribute('role', 'button');
    li.tabIndex = 0;
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadFromHistory(item);
      }
    });
    els.historyList.appendChild(li);
  }
}

function loadFromHistory(item) {
  hideError();
  if (item.type === 'summary') {
    lastSummary = item.output || '';
    lastResultType = 'summary';
    renderSummary();
  } else {
    lastCards = Array.isArray(item.cards) ? item.cards : [];
    lastRaw = item.output || '';
    lastResultType = 'flashcards';
    gridMode = false;
    syncGridBtn();
    renderCards(lastCards, lastRaw);
  }
  els[item.type === 'summary' ? 'summarySection' : 'cardSection'].scrollIntoView({ behavior: 'smooth' });
}

/* ---------------- Navbar / theme / health / footer ---------------- */

function applyTheme(theme) {
  const isDark = theme === 'dark';
  if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
  else document.documentElement.removeAttribute('data-theme');
  if (els.themeToggle) {
    els.themeToggle.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    els.themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    els.themeToggle.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  }
}

function initTheme() {
  let saved = 'light';
  try {
    saved = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    /* ignore */
  }
  applyTheme(saved);
  if (els.themeToggle) {
    els.themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* ignore */
      }
    });
  }
}

function initNav() {
  els.navToggle.addEventListener('click', () => {
    const open = els.navLinks.classList.toggle('open');
    els.navToggle.setAttribute('aria-expanded', String(open));
  });
  els.navLinks.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      els.navLinks.classList.remove('open');
      els.navToggle.setAttribute('aria-expanded', 'false');
    });
  });
  const links = [...els.navLinks.querySelectorAll('.nav-link')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const onScroll = () => {
    let active = null;
    for (const s of secs) {
      if (s.getBoundingClientRect().top < 120) active = '#' + s.id;
    }
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === active));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}

async function checkHealth() {
  els.footVersion.textContent = APP_VERSION;
  els.footYear.textContent = String(new Date().getFullYear());
  try {
    const r = await fetch(`${API_BASE}/api/health`);
    if (!r.ok) throw new Error('Health check failed');
    const d = await r.json().catch(() => ({}));
    if (d.configured === false) {
      els.healthDot.classList.add('warn');
      els.healthText.textContent = 'API key needed';
      els.healthDot.title = 'Add GEMINI_API_KEY to .env and restart the server';
    } else {
      els.healthDot.classList.add('ok');
      els.healthText.textContent = 'API online';
      els.healthDot.title = 'API online · Ready';
    }
    if (els.modelBadge) {
      els.modelBadge.textContent = d.configured === false ? 'Engine: setup needed' : 'Smart AI Engine';
    }
    if (els.trustModel) {
      els.trustModel.textContent = 'Fast inference · rate-limited + cached.';
    }
    els.statRate.textContent = String(d.rateLimitMax || RATE_LIMIT_DEFAULT);
  } catch {
    els.statChars.textContent = maxChars.toLocaleString();
    els.statHistory.textContent = String(historyMax);
    els.healthDot.classList.add('down');
    els.healthText.textContent = 'API offline';
    els.healthDot.title = 'API unreachable — check connection / deployment';
    if (els.modelBadge) els.modelBadge.textContent = 'Engine: offline';
    els.statRate.textContent = String(RATE_LIMIT_DEFAULT);
  }
}

/* ---------------- Events ---------------- */

els.summarizeBtn.addEventListener('click', () => askAI('summarize'));
els.flashcardBtn.addEventListener('click', () => askAI('flashcards'));
if (els.cancelBtn) {
  els.cancelBtn.addEventListener('click', () => {
    if (aborter) aborter.abort();
  });
}

els.inputText.addEventListener('input', updateCounts);
['dragover', 'dragenter'].forEach((ev) =>
  els.inputText.addEventListener(ev, (e) => {
    e.preventDefault();
    els.inputText.classList.add('dragover');
    els.dropHint.hidden = false;
  })
);
['dragleave', 'drop'].forEach((ev) =>
  els.inputText.addEventListener(ev, (e) => {
    e.preventDefault();
    els.inputText.classList.remove('dragover');
    els.dropHint.hidden = true;
  })
);
els.inputText.addEventListener('drop', (e) => {
  const files = e.dataTransfer && e.dataTransfer.files;
  if (files && files.length) handleFiles(files);
});

els.clearBtn.addEventListener('click', () => {
  els.inputText.value = '';
  els.fileStatus.textContent = '';
  updateCounts();
  els.inputText.focus();
});

els.fileBtn.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', () => {
  if (els.fileInput.files && els.fileInput.files.length) {
    handleFiles(els.fileInput.files);
  }
  els.fileInput.value = '';
});

if (els.navDownloadBtn) {
  els.navDownloadBtn.addEventListener('click', () => {
    if (lastResultType === 'flashcards' && lastCards.length) {
      downloadText(cardsToText(), `study-buddy-flashcards-${todayStamp()}.md`, null, els.navDownloadBtn);
      return;
    }
    if (lastSummary) {
      downloadText(lastSummary, `study-buddy-summary-${todayStamp()}.md`, null, els.navDownloadBtn);
      return;
    }
    if (lastCards.length) {
      downloadText(cardsToText(), `study-buddy-flashcards-${todayStamp()}.md`, null, els.navDownloadBtn);
      return;
    }
    const notes = els.inputText.value.trim();
    if (notes) {
      downloadText(notes, `study-buddy-notes-${todayStamp()}.txt`, 'text/plain;charset=utf-8', els.navDownloadBtn);
      return;
    }
    showError('Enter notes or generate a summary/flashcards first to download.');
    els.errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

els.copyBtn.addEventListener('click', () => copyText(lastSummary, els.copyBtn));
els.downloadBtn.addEventListener('click', () =>
  downloadText(lastSummary, `study-buddy-summary-${todayStamp()}.md`, null, els.downloadBtn)
);
if (els.downloadTxtBtn) {
  els.downloadTxtBtn.addEventListener('click', () =>
    downloadText(lastSummary, `study-buddy-summary-${todayStamp()}.txt`, 'text/plain;charset=utf-8', els.downloadTxtBtn)
  );
}
if (els.printSummaryBtn) {
  els.printSummaryBtn.addEventListener('click', () => window.print());
}
els.copyCardsBtn.addEventListener('click', () => copyText(cardsToText(), els.copyCardsBtn));
els.downloadCardsBtn.addEventListener('click', () =>
  downloadText(cardsToText(), `study-buddy-flashcards-${todayStamp()}.md`, null, els.downloadCardsBtn)
);
if (els.downloadCardsTxtBtn) {
  els.downloadCardsTxtBtn.addEventListener('click', () =>
    downloadText(cardsToText(), `study-buddy-flashcards-${todayStamp()}.txt`, 'text/plain;charset=utf-8', els.downloadCardsTxtBtn)
  );
}
els.downloadCsvBtn.addEventListener('click', () =>
  downloadText(cardsToCsv(), `study-buddy-flashcards-${todayStamp()}.csv`, 'text/csv;charset=utf-8', els.downloadCsvBtn)
);

els.nextBtn.addEventListener('click', nextCard);
els.prevBtn.addEventListener('click', prevCard);
els.shuffleBtn.addEventListener('click', shuffleCards);
els.gridToggleBtn.addEventListener('click', () => {
  gridMode = !gridMode;
  syncGridBtn();
  renderGrid();
});
els.flashcard.addEventListener('click', toggleFlip);
els.flashcard.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggleFlip();
  }
  if (e.key === 'ArrowRight') nextCard();
  if (e.key === 'ArrowLeft') prevCard();
});
document.addEventListener('keydown', (e) => {
  if (els.cardSection.hidden) return;
  if (e.key === 'ArrowRight' && document.activeElement === document.body) nextCard();
  if (e.key === 'ArrowLeft' && document.activeElement === document.body) prevCard();
});

document.querySelectorAll('.filter-btn').forEach((b) =>
  b.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    historyFilter = b.dataset.filter;
    renderHistory();
  })
);
els.historySearch.addEventListener('input', renderHistory);

els.clearHistoryBtn.addEventListener('click', () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

/* ---------------- Init ---------------- */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  });
}

setStatus('', false);
initTheme();
initNav();
updateCounts();
renderHistory();
syncGridBtn();
checkHealth();
