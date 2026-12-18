const { PDFParse } = require('pdf-parse');

async function extractResumeText(file) {
  const parser = new PDFParse(new Uint8Array(file.buffer));
  try {
    const { text } = await parser.getText();
    return text.replace(/--\s*\d+\s+of\s+\d+\s*--/g, '').trim();
  } finally {
    await parser.destroy();
  }
}

module.exports = { extractResumeText };
