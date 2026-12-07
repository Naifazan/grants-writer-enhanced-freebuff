'use strict';

// Auto-fill for the Org profile page. Everything here is rule-based extraction
// that runs on the device; the website reader only fetches public page text
// through this app's own Worker route. No AI model is connected.

const ORG_AUTOFILL_DEFAULT = 'DOCX and XLSX only — open legacy .doc/.xls files in Office and save them in the newer format. Auto-fill uses rule-based matching in this browser; no AI model is connected. PDFs must contain selectable text.';

const ORG_SECTOR_WORDS = ['WASH', 'water and sanitation', 'Health', 'Education', 'Protection', 'Livelihoods', 'Climate', 'Environment', 'Agriculture', 'Food security', 'Nutrition', 'Governance', 'Gender equality', 'Human rights', 'Shelter', 'Migration', 'Peacebuilding', 'Disability inclusion', 'Sanitation', 'Energy'];
const ORG_COUNTRY_NAMES = ['Afghanistan', 'Bangladesh', 'Brazil', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon', 'Chad', 'Colombia', 'Democratic Republic of the Congo', 'DR Congo', 'Egypt', 'Ethiopia', 'Ghana', 'Guatemala', 'Haiti', 'India', 'Indonesia', 'Iraq', 'Jordan', 'Kenya', 'Lebanon', 'Liberia', 'Libya', 'Malawi', 'Mali', 'Mozambique', 'Myanmar', 'Nepal', 'Niger', 'Nigeria', 'Pakistan', 'Palestine', 'Peru', 'Philippines', 'Rwanda', 'Senegal', 'Sierra Leone', 'Somalia', 'South Sudan', 'Sudan', 'Syria', 'Tanzania', 'Thailand', 'Uganda', 'Ukraine', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe', 'United Kingdom', 'United States', 'Germany', 'France', 'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Switzerland', 'Canada', 'Australia', 'Japan', 'Belgium', 'Spain', 'Italy'];

function orgAutofillStatus(message, tone) {
  const el = document.querySelector('[data-org-autofill-status]');
  if (!el) return;
  el.textContent = message;
  el.dataset.tone = tone || '';
}
function orgAutofillBusy(busy, label) {
  document.querySelectorAll('[data-org-import],[data-org-website]').forEach(button => { button.disabled = busy; });
  if (busy) orgAutofillStatus(label || 'Working…');
}
function orgWebsiteFieldValue() {
  return document.querySelector('[data-org-field="websiteOrSocialLink"]')?.value.trim() || '';
}
function orgAutofillReport(result, prefix) {
  const count = result.filled.length + result.kept.length;
  if (!count) return `${prefix}, but no organization details were recognized. Try another document, or fill the fields manually.`;
  const filled = `filled ${result.filled.length} empty ${result.filled.length === 1 ? 'field' : 'fields'}`;
  const kept = result.kept.length ? `; kept ${result.kept.length} existing ${result.kept.length === 1 ? 'value' : 'values'}` : '';
  return `${prefix}: ${filled}${kept}. Review every value, then save the profile.`;
}
function orgApplyValues(values) {
  const result = { filled: [], kept: [] };
  Object.entries(values).forEach(([key, raw]) => {
    const value = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!value) return;
    const input = document.querySelector(`[data-org-field="${key}"]`);
    if (!input) return;
    if (String(input.value || '').trim()) { result.kept.push(key); return; }
    input.value = value;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.classList.add('org-fresh');
    setTimeout(() => input.classList.remove('org-fresh'), 5000);
    result.filled.push(key);
  });
  const siteInput = document.querySelector('#orgWebsiteUrl');
  const link = values.websiteOrSocialLink;
  if (siteInput && link && !siteInput.value.trim()) siteInput.value = link;
  return result;
}

function orgExtractProfile(text, meta = {}) {
  const values = {};
  const put = (key, value) => {
    const clean = String(value || '').replace(/\s+/g, ' ').trim();
    if (clean && !values[key]) values[key] = clean;
  };
  const clean = String(text || '').replace(/\r/g, '');
  const lines = clean.split('\n').map(line => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const fields = ORG_SECTIONS.flatMap(section => section.fields).filter(field => !['table', 'checkbox', 'readonly'].includes(field.type));
  const normalize = value => value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();

  put('organizationName', meta.siteName);
  if (!values.organizationName && meta.title) {
    put('organizationName', String(meta.title).split(/\s+[|–—]\s+|\s+\|\s+/)[0]);
  }
  put('mission', meta.description);
  put('websiteOrSocialLink', meta.url);

  const usableValue = (field, value) => {
    const clean = String(value || '').trim();
    if (clean.length < 2 || clean.length > 500) return false;
    if (field.type === 'email') return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(clean);
    if (field.type === 'url') return /^https?:\/\//i.test(clean) || /^www\./i.test(clean);
    if (field.type === 'tel') return (clean.match(/\d/g) || []).length >= 6;
    if (field.type === 'number') return /^[\d.,]+\s?(?:k|m|bn|million|billion)?$/i.test(clean);
    return true;
  };
  const escapeLabel = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // "Label: value" and "Label<tab>value" lines that match a profile field label.
  fields.forEach(field => {
    if (values[field.key]) return;
    const label = normalize(field.label);
    const variants = [
      label,
      label.replace(/^contact /, ''),
      label.replace(/ \/ .*/, ''),
      label.replace(/^countries and /, 'countries of '),
      label.replace(/^countries of /, 'country of ')
    ].filter(Boolean);
    // 1) Same-line "Label: value" (or "Label value").
    outer: for (const line of lines) {
      for (const variant of variants) {
        const pattern = variant.split(' ').map(escapeLabel).join('\\s+');
        const match = new RegExp(`^${pattern}\\b\\s*([:–—])?\\s*(.{2,500})$`, 'i').exec(line);
        if (!match) continue;
        if (!match[1] && !/^[A-Z0-9$€£(]/.test(match[2])) continue;
        if (usableValue(field, match[2])) {
          put(field.key, match[2]);
          break outer;
        }
      }
    }
    if (values[field.key]) return;
    // 2) Fallback: label on one line, value on the next non-empty line.
    for (let i = 0; i < lines.length - 1; i += 1) {
      const normLine = normalize(lines[i]);
      if (!variants.some(v => normLine === v || normLine.startsWith(v + ' ') || normLine.endsWith(' ' + v))) continue;
      const candidate = lines[i + 1];
      if (usableValue(field, candidate)) {
        put(field.key, candidate);
        break;
      }
    }
  });

  const emails = [...new Set((clean.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).map(email => email.toLowerCase()))];
  if (emails[0]) put('organizationEmail', emails[0]);
  if (emails[1]) put('contactEmail', emails[1]);

  const phones = [...new Set((clean.match(/\+?\d[\d\s().-]{6,}\d/g) || [])
    .map(candidate => candidate.trim().replace(/\s+/g, ' '))
    .filter(candidate => {
      const digits = candidate.replace(/\D/g, '').length;
      return digits >= 8 && digits <= 15;
    }))];
  if (phones[0]) put('organizationPhone', phones[0]);
  if (phones[1]) put('contactPhone', phones[1]);

  if (!values.websiteOrSocialLink) {
    const link = (clean.match(/https?:\/\/[^\s)"'<>]+/gi) || [])
      .find(candidate => !/facebook|twitter|x\.com|linkedin|instagram|youtube/i.test(candidate));
    if (link) put('websiteOrSocialLink', link);
  }

  const founded = clean.match(/(?:founded|established|incorporated|registered|since)\D{0,25}((?:18|19|20)\d{2})/i);
  if (founded) put('yearFounded', founded[1]);

  const registration = clean.match(/(?:registration|registered|charity|company|ngo)\s*(?:no\.?|number|#|id)?\s*[:#]?\s*([A-Z0-9/-]*\d[A-Z0-9/-]{2,})/i);
  if (registration) put('registrationNumber', registration[1]);

  if (/501\s*\(\s*c\s*\)\s*\(\s*3\s*\)/i.test(clean)) put('taxStatus', '501(c)(3)');
  else if (/registered charity/i.test(clean)) put('taxStatus', 'Registered charity');

  if (/(?:registered|incorporated)\s+(?:as\s+)?(?:a\s+)?(?:non-?profit|ngo|charity|company|foundation)/i.test(clean)) put('legallyRegistered', 'Yes');

  const type = clean.match(/\b(international ngo|national ngo|local ngo|community[- ]based (?:organisation|organization)|non-?governmental (?:organisation|organization)|non-?profit (?:organisation|organization)|social enterprise)\b/i);
  if (type) put('organizationType', type[1]);

  const budget = clean.match(/(?:annual\s+(?:operating\s+)?budget|operating\s+budget)[^\d$€£]{0,40}((?:USD|EUR|GBP|\$|€|£)\s?[\d.,]+\s?(?:million|billion|m|bn|k)?)/i);
  if (budget) put('annualBudget', budget[1]);

  const team = clean.match(/([\d,]+)\s+(?:full[- ]time\s+)?(?:staff|employees|team members)/i);
  if (team) put('teamSize', team[1]);

  const sectors = ORG_SECTOR_WORDS.filter(sector => new RegExp(`\\b${sector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(clean));
  if (sectors.length) put('sectors', [...new Set(sectors)].slice(0, 8).join(', '));

  const countries = ORG_COUNTRY_NAMES.filter(country => new RegExp(`\\b${country}\\b`, 'i').test(clean));
  const uniqueCountries = [...new Set(countries.map(country => country === 'DR Congo' ? 'Democratic Republic of the Congo' : country))];
  if (uniqueCountries.length) put('countriesAndRegionsOfOperation', uniqueCountries.slice(0, 10).join(', '));

  const headquarters = clean.match(/headquarter(?:ed|s)?\s+(?:in|at)\s+([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){0,2})/i);
  if (headquarters) put('headquartersCountry', headquarters[1]);

  const contact = clean.match(/(?:^|\n)\s*(?:contact|focal point)\s*[:\-–]\s*([A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+){1,3})/m);
  if (contact) put('contactPerson', contact[1]);

  if (!values.address) {
    const address = lines.find(line => line.length > 15 && line.length < 160 && /\b(street|st\.|road|rd\.|avenue|ave\.|boulevard|suite|floor|building|p\.?o\.? box)\b/i.test(line));
    if (address) put('address', address);
  }

  if (!values.mission) {
    const mission = lines.find(line => /^(our\s+)?mission\b/i.test(line));
    if (mission) put('mission', mission.replace(/^(our\s+)?mission(\s+statement)?\s*[:–—-]?\s*/i, ''));
    else {
      const paragraph = lines.find(line => line.length >= 120 && /\bwe\b|\bour\b/i.test(line));
      if (paragraph) put('mission', paragraph.slice(0, 600));
    }
  }

  // Avoid duplicating the main office contact as the focal-point contact.
  if (values.contactEmail && values.contactEmail.toLowerCase() === String(values.organizationEmail || '').toLowerCase()) delete values.contactEmail;
  if (values.contactPhone && values.contactPhone.replace(/\D/g, '') === String(values.organizationPhone || '').replace(/\D/g, '')) delete values.contactPhone;

  if (!values.organizationName) {
    const candidate = lines.find(line => line.length >= 3 && line.length <= 90 && /(ngo|foundation|association|organisation|organization|charity|trust|council|network|initiative|alliance|institute|society|coalition|federation)/i.test(line));
    if (candidate) put('organizationName', candidate);
  }

  return values;
}

function orgHtmlToText(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|section|article|header|footer|li|h[1-6]|tr|td|th|nav|main)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/gi, '&');
}
function orgPageMeta(html, url) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const meta = name => doc.querySelector(`meta[property="og:${name}"], meta[name="${name}"]`)?.content || '';
  return {
    url,
    title: doc.title || meta('title'),
    siteName: meta('site_name'),
    description: meta('description') || meta('og:description')
  };
}

async function orgInflate(data, format) {
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unpack Office files. Use a current browser.');
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function orgUnzip(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 66000); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('This file is not a valid Word or Excel document.');
  const count = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const entries = [];
  for (let i = 0; i < count; i += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const start = localOffset + 30 + localNameLength + localExtraLength;
    entries.push({ name, method, data: bytes.subarray(start, start + compressedSize) });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  const decoder = new TextDecoder();
  const files = {};
  for (const entry of entries) {
    if (entry.method === 0) files[entry.name] = decoder.decode(entry.data);
    else if (entry.method === 8) files[entry.name] = decoder.decode(await orgInflate(entry.data, 'deflate-raw'));
  }
  return files;
}
function orgXmlText(xml) {
  return String(xml || '')
    .replace(/<w:tab\s*\/>/g, '\t')
    .replace(/<w:br[^>]*\/>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<\/a:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}
function orgDocxText(files) {
  const body = files['word/document.xml'] || '';
  if (!body) throw new Error('This Word file has no readable document body.');
  return orgXmlText(body);
}
function orgXlsxText(files) {
  const shared = files['xl/sharedStrings.xml'] || '';
  const strings = [...shared.matchAll(/<si>([\s\S]*?)<\/si>/g)].map(match => orgXmlText(match[1]).replace(/\s+/g, ' ').trim());
  const sheetName = Object.keys(files).find(name => /^xl\/worksheets\/sheet1\.xml$/.test(name)) || Object.keys(files).find(name => /^xl\/worksheets\/[^/]+\.xml$/.test(name));
  if (!sheetName) throw new Error('This Excel file has no readable worksheet.');
  const rows = [...files[sheetName].matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(match => [...match[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)].map(cell => {
    const type = /t="([^"]*)"/.exec(cell[1])?.[1] || '';
    const inner = cell[2];
    const raw = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] || '';
    if (type === 's') return strings[Number(raw)] || '';
    if (type === 'inlineStr') return orgXmlText(inner).replace(/\s+/g, ' ').trim();
    return orgXmlText(raw).replace(/\s+/g, ' ').trim();
  }).map(cell => cell.trim())).filter(row => row.some(cell => cell));
  if (!rows.length) return '';
  // A header row plus value rows is the common profile sheet layout.
  const header = rows[0];
  if (rows.length > 1 && header.filter(cell => cell).length >= 2) {
    const pairs = [];
    rows.slice(1).forEach(row => row.forEach((value, index) => {
      const label = header[index];
      if (label && value) pairs.push(`${label}: ${value}`);
    }));
    if (pairs.length) return pairs.join('\n');
  }
  return rows.map(row => row.filter(Boolean).join(' — ')).join('\n');
}
function orgPdfStrings(content) {
  const lines = [];
  (content.match(/\((?:\\.|[^\\()])*\)/g) || []).forEach(token => {
    const value = token.slice(1, -1);
    if (!/[\x20-\x7e]{3,}/.test(value)) return;
    const decoded = value
      .replace(/\\([nrtbf()\\])/g, (_, code) => ({ n: '\n', r: '\n', t: '\t', b: '', f: '', '(': '(', ')': ')', '\\': '\\' }[code]))
      .replace(/\\([0-7]{1,3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8)));
    if (decoded.trim()) lines.push(decoded);
  });
  return lines.join('\n');
}
async function orgPdfText(buffer) {
  const bytes = new Uint8Array(buffer);
  const raw = new TextDecoder('latin1').decode(bytes);
  let text = '';
  const streamPattern = /stream\r?\n/g;
  let match;
  while ((match = streamPattern.exec(raw))) {
    const start = match.index + match[0].length;
    const end = raw.indexOf('endstream', start);
    if (end < 0) break;
    const header = raw.slice(Math.max(0, match.index - 400), match.index);
    let content;
    if (/\/FlateDecode/.test(header)) {
      try { content = new TextDecoder('latin1').decode(await orgInflate(bytes.subarray(start, end), 'deflate')); } catch { content = ''; }
    } else {
      content = new TextDecoder('latin1').decode(bytes.subarray(start, end));
    }
    // Extract parenthesised text from every stream; many PDFs omit the BT/ET
    // markers or split them across streams, which previously dropped all text.
    const strings = orgPdfStrings(content);
    if (strings.trim()) text += `${strings}\n`;
    streamPattern.lastIndex = end;
  }
  return text;
}
async function orgReadDocument(file) {
  const name = String(file.name || '').toLowerCase();
  const buffer = await file.arrayBuffer();
  if (name.endsWith('.pdf')) return orgPdfText(buffer);
  if (name.endsWith('.docx')) return orgDocxText(await orgUnzip(buffer));
  if (name.endsWith('.xlsx')) return orgXlsxText(await orgUnzip(buffer));
  if (name.endsWith('.doc') || name.endsWith('.xls')) throw new Error('Legacy .doc and .xls files are not supported. Open the file in Office and save it as .docx or .xlsx.');
  throw new Error('Unsupported file type. Use a PDF, Word (.docx) or Excel (.xlsx) file.');
}

async function orgImportProfile(file) {
  if (!file) return;
  orgAutofillBusy(true, `Reading ${file.name}…`);
  try {
    const text = await orgReadDocument(file);
    if (!text || text.replace(/\s+/g, ' ').trim().length < 20) {
      throw new Error('No readable text was found. Scanned or image-only files need OCR — copy the text into the profile manually.');
    }
    const values = orgExtractProfile(text, { url: orgWebsiteFieldValue() });
    const result = orgApplyValues(values);
    orgAutofillStatus(orgAutofillReport(result, `Read ${file.name}`), result.filled.length ? 'ok' : 'warn');
  } catch (error) {
    orgAutofillStatus(error?.message || 'The file could not be read.', 'warn');
  } finally {
    orgAutofillBusy(false);
  }
}

async function orgReadWebsite() {
  const input = document.querySelector('#orgWebsiteUrl');
  const url = (input?.value || orgWebsiteFieldValue()).trim();
  if (!url) {
    orgAutofillStatus('Add the organization website address first, for example https://your-organization.org.', 'warn');
    input?.focus();
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    orgAutofillStatus('Use the full address including https://.', 'warn');
    input?.focus();
    return;
  }
  orgAutofillBusy(true, 'Reading the public website…');
  try {
    const response = await fetch(`/api/read-website?url=${encodeURIComponent(url)}`, { headers: { accept: 'application/json' } });
    const page = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(page.error || 'The website could not be read.');
    const html = page.html || '';
    const meta = orgPageMeta(html, page.url || url);
    const values = orgExtractProfile(orgHtmlToText(html), meta);
    values.websiteOrSocialLink = values.websiteOrSocialLink || meta.url || url;
    const result = orgApplyValues(values);
    orgAutofillStatus(orgAutofillReport(result, `Read ${meta.url || url}`), result.filled.length ? 'ok' : 'warn');
  } catch (error) {
    orgAutofillStatus(error?.message || 'The website could not be read.', 'warn');
  } finally {
    orgAutofillBusy(false);
  }
}

document.addEventListener('click', event => {
  if (event.target.closest('[data-org-import]')) {
    document.querySelector('#orgProfileFile')?.click();
    return;
  }
  if (event.target.closest('[data-org-website]')) orgReadWebsite();
});
document.addEventListener('change', event => {
  if (event.target.id !== 'orgProfileFile') return;
  const file = event.target.files?.[0];
  event.target.value = '';
  orgImportProfile(file);
});
