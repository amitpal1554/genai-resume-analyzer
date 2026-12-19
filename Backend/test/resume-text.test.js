const test = require('node:test');
const assert = require('node:assert/strict');
const { extractResumeText } = require('../src/services/resume-text');

function resumePdf(text) {
  const stream = 'BT /F1 14 Tf 50 700 Td (' + text + ') Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
  ];
  let pdf = '%PDF-1.4\n';
  let offsets = '0000000000 65535 f \n';
  objects.forEach((body, i) => {
    offsets += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
    pdf += (i + 1) + ' 0 obj\n' + body + '\nendobj\n';
  });
  return { buffer: Buffer.from(pdf + 'xref\n0 6\n' + offsets +
    'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + pdf.length + '\n%%EOF\n') };
}

test('extracts uploaded resume text and handles empty and malformed PDFs', async () => {
  const text = 'UI Engineer - CSS HTML TypeScript JavaScript';
  assert.equal(await extractResumeText(resumePdf(text)), text);
  assert.equal(await extractResumeText(resumePdf('')), '');
  await assert.rejects(extractResumeText({ buffer: Buffer.from('invalid') }));
});
