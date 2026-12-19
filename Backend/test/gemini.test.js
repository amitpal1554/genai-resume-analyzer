const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { askGemini } = require('../src/controllers/interview-workspace.controller');
const ai = require('../src/services/workspace-ai');
const Report = require('../src/models/interviewReport.model');

test('Gemini endpoint restricts tasks, checks ownership and handles quota', async t => {
  process.env.GOOGLE_GENAI_API_KEY = 'test';
  async function request(body) {
    const res = Object.assign(new EventEmitter(), {
      status(code) { this.code = code; return this; },
      json(data) { return { code: this.code || 200, data }; },
      sendStatus(code) { return { code }; },
    });
    return askGemini({ body, user: { id: 'owner' } }, res);
  }
  assert.equal((await request({task:'arbitrary', prompt:'hello'})).code, 400);
  const reportId = 'abcdef000000000000000000';
  t.mock.method(Report, 'findOne', filter => {
    assert.deepEqual(filter, { _id: reportId, user: 'owner' });
    return { lean: async () => null };
  });
  assert.equal((await request({task:'plan', reportId})).code, 404);
  t.mock.method(ai, 'nextInterviewQuestion', async () => {
    throw Object.assign(new Error('quota'), { status: 429 });
  });
  const response = await request({
    task: 'question', turns: [], candidate: {role: 'Designer', resume: 'Sample resume'},
  });
  assert.equal(response.code, 429);
  assert.match(response.data.message, /guided practice/);
});
