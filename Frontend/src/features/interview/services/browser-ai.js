const model = 'Qwen2.5-1.5B-Instruct-q4f32_1-MLC';
let worker;
let engine;
let activeRequest;

function stopWorker() {
  worker?.terminate();
  worker = undefined;
  engine = undefined;
}

export async function askBrowserModel(prompt, { maxTokens, json, signal, onStatus }) {
  if (!navigator.gpu) throw new Error('This browser does not support the WebGPU required for AI.');
  if (activeRequest) throw new Error('The browser model is busy. Try again in a moment.');
  const request = Symbol();
  activeRequest = request;
  const requestSignal = AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(engine ? 90000 : 240000)]);
  const abort = () => {
    if (activeRequest !== request) return;
    stopWorker();
    activeRequest = undefined;
  };

  try {
    requestSignal.throwIfAborted();
    requestSignal.addEventListener('abort', abort, { once: true });
    const task = async () => {
      if (!engine) {
        onStatus?.('Downloading and loading the browser model…');
        const { CreateWebWorkerMLCEngine } = await import('@mlc-ai/web-llm');
        requestSignal.throwIfAborted();
        worker = new Worker(new URL('./browser-ai-worker.js', import.meta.url), { type: 'module' });
        engine = await CreateWebWorkerMLCEngine(worker, model, {
          initProgressCallback: ({ progress }) => {
            onStatus?.(`Preparing browser model… ${Math.round(progress * 100)}%`);
          },
        });
      }
      requestSignal.throwIfAborted();
      onStatus?.('Generating locally in your browser…');
      const result = await engine.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.35,
        response_format: json ? { type: 'json_object' } : undefined,
      });
      const text = result.choices[0]?.message?.content?.trim();
      if (!text) throw new Error('The browser model returned no answer. Try again.');
      return text;
    };

    return await new Promise((resolve, reject) => {
      const rejectOnAbort = () => reject(requestSignal.reason);
      requestSignal.addEventListener('abort', rejectOnAbort, { once: true });
      task().then(resolve, reject).finally(() => requestSignal.removeEventListener('abort', rejectOnAbort));
    });
  } catch (error) {
    if (activeRequest === request) stopWorker();
    if (error.name === 'TimeoutError') throw new Error('The browser model took too long. Try again.');
    throw error;
  } finally {
    if (activeRequest === request) activeRequest = undefined;
    requestSignal.removeEventListener('abort', abort);
  }
}
