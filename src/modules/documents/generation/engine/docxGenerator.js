import JSZip from 'jszip';
import { formatDocumentDate } from '../formatting/documentDateFormatter.js';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

function clean(value) {
  return String(value ?? '').replace(/\u0000/g, '');
}

function parseDocxXml(xmlText) {
  const dom = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (dom.querySelector('parsererror')) throw new Error('Unsupported or corrupted DOCX XML.');
  return dom;
}

function serializeDocxXml(dom) {
  return new XMLSerializer().serializeToString(dom);
}

function cloneRunProps(sourceRun) {
  const props = sourceRun?.getElementsByTagName('w:rPr')?.[0];
  return props ? props.cloneNode(true) : null;
}

function createRun(dom, text, sourceRun, superscript = false) {
  const run = dom.createElementNS(W_NS, 'w:r');
  const props = cloneRunProps(sourceRun);
  if (props) run.appendChild(props);
  if (superscript) {
    let rPr = run.querySelector('w\\:rPr');
    if (!rPr) {
      rPr = dom.createElementNS(W_NS, 'w:rPr');
      run.insertBefore(rPr, run.firstChild);
    }
    const vertAlign = dom.createElementNS(W_NS, 'w:vertAlign');
    vertAlign.setAttributeNS(W_NS, 'w:val', 'superscript');
    rPr.appendChild(vertAlign);
  }
  const t = dom.createElementNS(W_NS, 'w:t');
  if (/^\s|\s$/.test(text)) t.setAttribute('xml:space', 'preserve');
  t.textContent = text;
  run.appendChild(t);
  return run;
}

function createDateRuns(dom, value, sourceRun) {
  const formatted = formatDocumentDate(value);
  if (!formatted.text) return [createRun(dom, '', sourceRun)];
  return [
    createRun(dom, formatted.day, sourceRun, false),
    createRun(dom, formatted.suffix, sourceRun, true),
    createRun(dom, ` of ${formatted.month}, ${formatted.year}`, sourceRun, false),
  ];
}

function getAllRuns(container) {
  return Array.from(container.getElementsByTagName('w:r'));
}

function runText(run) {
  return Array.from(run.getElementsByTagName('w:t')).map((node) => clean(node.textContent)).join('');
}

function replaceContainerText(dom, container, replacements, dateKeys) {
  const runs = [...new Set(getAllRuns(container).filter((run) => run.parentNode))];
  if (!runs.length) return;
  const sourceRun = runs.find((run) => runText(run).length) || runs[0];
  const fullText = runs.map((run) => runText(run)).join('');
  const tokenRegex = /\{\{\s*([^{}]+?)\s*\}\}/g;
  const matches = [...fullText.matchAll(tokenRegex)];
  if (!matches.length) return;

  const pieces = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.index > cursor) pieces.push({ type: 'text', value: fullText.slice(cursor, match.index) });
    const key = match[1].trim();
    const value = replacements[key];
    if (dateKeys.has(key)) {
      pieces.push(...createDateRuns(dom, value, sourceRun));
    } else {
      pieces.push({ type: 'text', value: String(value ?? '') });
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < fullText.length) pieces.push({ type: 'text', value: fullText.slice(cursor) });

  const parent = runs[0].parentNode;
  for (const run of runs) {
    if (run.parentNode === parent) {
      parent.removeChild(run);
    }
  }
  for (const piece of pieces) {
    if (piece.nodeType) {
      parent.appendChild(piece);
    } else {
      parent.appendChild(createRun(dom, piece.value, sourceRun));
    }
  }
}

function replaceCellText(dom, cell, replacements, dateKeys) {
  for (const paragraph of Array.from(cell.getElementsByTagName('w:p'))) {
    replaceContainerText(dom, paragraph, replacements, dateKeys);
  }
}

function collectPlaceholders(text) {
  return [...clean(text).matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map((match) => match[1].trim());
}

function rowNeedsRepeat(row) {
  return collectPlaceholders(row.textContent).some((placeholder) => /^ITEM_/.test(placeholder));
}

function buildItemReplacements(itemRows, itemPlaceholderMap, dateKeys, dom, sourceRun) {
  return itemRows.map((item) => {
    const mapped = {};
    for (const [placeholderName, fieldKey] of Object.entries(itemPlaceholderMap)) {
      const value = item[fieldKey] ?? '';
      mapped[placeholderName] = dateKeys.has(placeholderName) ? value : String(value ?? '');
    }
    return mapped;
  });
}

function replaceRepeatedRows(dom, values, itemRows, itemPlaceholderMap, dateKeys) {
  const rows = Array.from(dom.getElementsByTagName('w:tr')).filter((row) => row.parentNode);
  for (const row of rows) {
    if (!rowNeedsRepeat(row)) continue;
    const parent = row.parentNode;
    const templateRow = row.cloneNode(true);
    const itemMaps = buildItemReplacements(itemRows, itemPlaceholderMap, dateKeys, dom);
    const clones = [];
    for (const itemMap of itemMaps) {
      const clone = templateRow.cloneNode(true);
      for (const cell of Array.from(clone.getElementsByTagName('w:tc'))) {
        if (cell.parentNode === clone || cell.parentNode?.parentNode === clone) {
          replaceCellText(dom, cell, itemMap, dateKeys);
        }
      }
      clones.push(clone);
    }
    for (const clone of clones) parent.insertBefore(clone, row);
    if (row.parentNode === parent) {
      parent.removeChild(row);
    }
  }
}

export async function generateDocxFromTemplate({ templateBlob, scalarValues = {}, itemRows = [], itemPlaceholderMap = {}, dateKeys = new Set() }) {
  const zip = await JSZip.loadAsync(await templateBlob.arrayBuffer());
  const parts = Object.keys(zip.files).filter((path) => /^(word\/(document|header\d+|footer\d+)\.xml)$/.test(path));
  const normalized = Object.fromEntries(Object.entries(scalarValues).map(([key, value]) => [key, String(value ?? '')]));

  for (const path of parts) {
    const xml = await zip.file(path).async('text');
    const dom = parseDocxXml(xml);
    replaceRepeatedRows(dom, normalized, itemRows, itemPlaceholderMap, dateKeys);
    for (const paragraph of Array.from(dom.getElementsByTagName('w:p'))) {
      replaceContainerText(dom, paragraph, normalized, dateKeys);
    }
    for (const cell of Array.from(dom.getElementsByTagName('w:tc'))) {
      replaceContainerText(dom, cell, normalized, dateKeys);
    }
    zip.file(path, serializeDocxXml(dom));
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}
