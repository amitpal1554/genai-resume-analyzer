let parserClass;

function getParser() {
  if (!parserClass) {
    const { PDFParse } = require('pdf-parse');
    // Serverless builds may omit the worker loaded via a relative file URL.
    PDFParse.setWorker(require('pdf-parse/worker').getData());
    parserClass = PDFParse;
  }
  return parserClass;
}

async function extractResumeText(file) {
  const PDFParse = getParser();
  const parser = new PDFParse({ data: new Uint8Array(file.buffer), isEvalSupported: false });
  try {
    const { text } = await parser.getText();
    return text.replace(/--\s*\d+\s+of\s+\d+\s*--/g, '').trim();
  } finally {
    await parser.destroy();
  }
}

module.exports = { extractResumeText };
