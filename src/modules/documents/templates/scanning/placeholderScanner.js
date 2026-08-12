import JSZip from 'jszip';

function clean(value) {
  return String(value ?? '').replace(/\u0000/g, '');
}

function normalizePlaceholder(raw) {
  const key = clean(raw)
    .replace(/^\{\{\s*/, '')
    .replace(/\s*\}\}$/, '')
    .trim()
    .replace(/\s+/g, '_')
    .toUpperCase();
  return key;
}

function extractTokens(text) {
  const tokens = [];
  const regex = /\{\{\s*([^{}]+?)\s*\}\}/g;
  let match;
  while ((match = regex.exec(text))) {
    tokens.push({
      rawToken: match[0],
      placeholderName: normalizePlaceholder(match[1]),
    });
  }
  return tokens;
}

function collectXmlText(xmlText) {
  const dom = new DOMParser().parseFromString(xmlText, 'application/xml');
  const parserError = dom.querySelector('parsererror');
  if (parserError) throw new Error('Unsupported or corrupted DOCX XML.');
  return Array.from(dom.getElementsByTagName('*'))
    .flatMap((node) => Array.from(node.childNodes ?? []))
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => clean(node.textContent))
    .join('');
}

// ------------------------------------------------------------
// EXTRACT DOCX PLACEHOLDERS
// Reads DOCX XML content and extracts normalized {{...}} tokens.
//
// Manual edits:
// - Placeholder regex/convention: placeholderScanner.js
// - Scan persistence: templateScanRepository.js
// ------------------------------------------------------------
export async function scanDocxPlaceholders(arrayBuffer) {
  const zip = await JSZip.loadAsync(arrayBuffer);
  const parts = Object.keys(zip.files).filter((path) =>
    /^(word\/(document|header\d+|footer\d+)\.xml)$/.test(path),
  );
  if (!parts.length) throw new Error('Unsupported DOCX structure: no scanable XML parts found.');

  const seen = new Map();
  for (const path of parts) {
    const xml = await zip.file(path).async('text');
    const text = collectXmlText(xml);
    for (const token of extractTokens(text)) {
      const key = `${token.placeholderName}::${token.rawToken}`;
      if (!seen.has(key)) seen.set(key, token);
    }
  }

  return Array.from(seen.values());
}
