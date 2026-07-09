// bloom-weighted-sididy-api · Express HTTP wrapper around bloom-weighted-sididy-sdk · MIT · AI-Native Solutions
import express from 'express';

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => res.json({ ok: true, tool: 'bloom-weighted-sididy', version: '1.0.0' }));

app.post('/scoreResponse', async (req, res) => {
  try {
    const { scoreResponse } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof scoreResponse === 'function' ? await scoreResponse(req.body) : { error: 'scoreResponse not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/renderRadial', async (req, res) => {
  try {
    const { renderRadial } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof renderRadial === 'function' ? await renderRadial(req.body) : { error: 'renderRadial not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/analyzeMismatch', async (req, res) => {
  try {
    const { analyzeMismatch } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof analyzeMismatch === 'function' ? await analyzeMismatch(req.body) : { error: 'analyzeMismatch not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/summariseMismatch', async (req, res) => {
  try {
    const { summariseMismatch } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof summariseMismatch === 'function' ? await summariseMismatch(req.body) : { error: 'summariseMismatch not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/openDB', async (req, res) => {
  try {
    const { openDB } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof openDB === 'function' ? await openDB(req.body) : { error: 'openDB not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/saveRecord', async (req, res) => {
  try {
    const { saveRecord } = await import('@ai-native-solutions/bloom-weighted-sididy-sdk');
    const out = typeof saveRecord === 'function' ? await saveRecord(req.body) : { error: 'saveRecord not callable' };
    res.json(out);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('bloom-weighted-sididy-api listening on :' + PORT));
