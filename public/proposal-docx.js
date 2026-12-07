'use strict';

// Builds a real .docx (Open Packaging Convention) without libraries, plus a
// print-ready HTML document for PDF export.

const PW_CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function pwCrc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) crc = PW_CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function pwZipStore(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  entries.forEach(entry => {
    const name = encoder.encode(entry.name);
    const data = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = pwCrc32(data);
    const local = new Uint8Array(30 + name.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, 0, true);
    localView.setUint16(12, 0, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, name.length, true);
    localView.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, data);

    const directory = new Uint8Array(46 + name.length);
    const directoryView = new DataView(directory.buffer);
    directoryView.setUint32(0, 0x02014b50, true);
    directoryView.setUint16(4, 20, true);
    directoryView.setUint16(6, 20, true);
    directoryView.setUint16(8, 0, true);
    directoryView.setUint16(10, 0, true);
    directoryView.setUint16(12, 0, true);
    directoryView.setUint16(14, 0, true);
    directoryView.setUint32(16, crc, true);
    directoryView.setUint32(20, data.length, true);
    directoryView.setUint32(24, data.length, true);
    directoryView.setUint16(28, name.length, true);
    directoryView.setUint32(42, offset, true);
    directory.set(name, 46);
    central.push(directory);
    offset += local.length + data.length;
  });
  const centralSize = central.reduce((total, item) => total + item.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
}
function pwXmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  }[character]));
}
function pwDocxDocumentXml(blocks) {
  const paragraphs = [];
  blocks.forEach(block => {
    const lines = String(block.text ?? '').split('\n');
    lines.forEach(line => {
      const bold = block.level === 1 || block.level === 2;
      const size = block.level === 1 ? 32 : block.level === 2 ? 26 : block.level === 3 ? 24 : 22;
      const spacing = block.level ? '<w:spacing w:before="260" w:after="120"/>' : '<w:spacing w:after="140"/>';
      const runProps = `<w:rPr>${bold ? '<w:b/>' : ''}<w:sz w:val="${size}"/></w:rPr>`;
      paragraphs.push(`<w:p><w:pPr>${spacing}</w:pPr><w:r>${runProps}<w:t xml:space="preserve">${pwXmlEscape(line) || ' '}</w:t></w:r></w:p>`);
    });
  });
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphs.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}
function pwBuildDocx(blocks) {
  return pwZipStore([
    {
      name: '[Content_Types].xml',
      data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
    },
    {
      name: '_rels/.rels',
      data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
    },
    { name: 'word/document.xml', data: pwDocxDocumentXml(blocks) }
  ]);
}
function pwDownloadDocx(filename, blocks) {
  const blob = pwBuildDocx(blocks);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
function pwPrintDocument(title, bodyHtml) {
  const styles = `
    body{font:11.5pt/1.65 Georgia,'Times New Roman',serif;color:#1c2b3f;margin:38px 46px;max-width:820px}
    h1{font:700 22pt/1.25 'Segoe UI',Arial,sans-serif;color:#12294a;margin:0 0 4px}
    h2{font:700 14pt/1.3 'Segoe UI',Arial,sans-serif;color:#173a63;margin:26px 0 8px;border-bottom:1px solid #d8e2ee;padding-bottom:4px}
    h3{font:600 11.5pt/1.4 'Segoe UI',Arial,sans-serif;color:#24476f;margin:16px 0 4px}
    .meta{font:10pt Arial,sans-serif;color:#5c6d82;margin:0 0 22px}
    .note{font:9pt Arial,sans-serif;color:#6a798c;border:1px solid #dde5ef;background:#f7fafd;padding:10px 12px;border-radius:6px;margin-top:26px}
    table{width:100%;border-collapse:collapse;font:9.5pt Arial,sans-serif;margin:8px 0 16px}
    th,td{border:1px solid #d8e2ee;padding:6px 8px;text-align:left;vertical-align:top}
    th{background:#f2f6fb}
    .badge{font:8.5pt Arial,sans-serif;padding:2px 7px;border-radius:4px;background:#eef3f9}
    @media print{body{margin:16mm} h2{page-break-after:avoid}}
  `;
  const win = window.open('', '_blank');
  if (!win) {
    toast('Allow pop-ups for this site to print or save as PDF.');
    return;
  }
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${pwXmlEscape(title)}</title><style>${styles}</style></head><body>${bodyHtml}<p class="note">Prepared with Global NGO Grants Writer. Verify every figure, date, eligibility claim and donor requirement against the official call before submission. No AI model is connected; drafts are assembled from the organization profile, imported donor text and your project inputs.</p></body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
}
