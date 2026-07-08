#!/usr/bin/env node
// @ai-native-solutions/bloom-weighted-sididy-api
// Minimal-dependency HTTP proxy for the bloom-weighted si-didy SDK.
// Uses Node's built-in http module · zero web-framework surface.
// PRIVATE cosmology · AI-Native Solutions · MIT

import http from 'node:http';
import {
  scoreResponse, analyzeMismatch, foldRatio, summariseMismatch,
  overlay,
  renderRadial, mismatchAxes,
  exportComparison,
  getPreset, listPresets, PRESETS,
  SPINE, SPINE_GLYPHS, SPINE_NAMES
} from '@ai-native-solutions/bloom-weighted-sididy-sdk';

const PORT = parseInt(process.env.PORT || '7373', 10);
const HOST = process.env.HOST || '0.0.0.0';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function send(res, status, body, extraHeaders = {}) {
  const json = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': typeof body === 'string' ? (extraHeaders['Content-Type'] || 'text/plain; charset=utf-8') : 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(json),
    ...CORS,
    ...extraHeaders
  });
  res.end(json);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > 2 * 1024 * 1024) { reject(new Error('body too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8') || '{}';
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('invalid JSON body')); }
    });
    req.on('error', reject);
  });
}

function resolveUserBloom(body) {
  if (Array.isArray(body.user_bloom) && body.user_bloom.length === 7) return body.user_bloom.map(Number);
  if (typeof body.preset === 'string') return getPreset(body.preset);
  return getPreset('neutral');
}

// ============================================================================
// ROUTES
// ============================================================================

async function handleScore(req, res) {
  const body = await readBody(req);
  const text = String(body.text || '');
  if (!text) return send(res, 400, { error: 'text is required' });
  const score = scoreResponse(text);
  return send(res, 200, {
    axis_scores: score.axis_scores,
    bloom: score.bloomForm,
    state_vector: score.S,
    F: score.F,
    signature: score.signature,
    density: score.density,
    word_count: score.wordCount,
    kappa_band: score.band ? score.band.name : null
  });
}

async function handleOverlay(req, res) {
  const body = await readBody(req);
  const userBloom = resolveUserBloom(body);

  let respBloom, score;
  if (body.response_scores && Array.isArray(body.response_scores.bloom)) {
    respBloom = body.response_scores.bloom.map(Number);
    score = null;
  } else if (typeof body.text === 'string' && body.text) {
    score = scoreResponse(body.text);
    respBloom = score.bloomForm;
  } else {
    return send(res, 400, { error: 'either text or response_scores.bloom is required' });
  }

  const mismatches = analyzeMismatch(userBloom, respBloom);
  const fold = foldRatio(userBloom, respBloom);
  const summary = summariseMismatch(mismatches);
  const svg = renderRadial(userBloom, respBloom, mismatches);
  const axes = mismatchAxes(mismatches, 3);

  return send(res, 200, {
    user_bloom: userBloom,
    response_bloom: respBloom,
    mismatch_axes: axes,
    deltas: mismatches.map(m => ({ axis: m.name, glyph: m.glyph, delta: m.delta })),
    user_F: fold.userF,
    response_F: fold.respF,
    fold_ratio: fold.ratio,
    summary,
    svg,
    signature: score ? score.signature : null,
    kappa_band: score && score.band ? score.band.name : null
  });
}

async function handleExport(req, res) {
  const body = await readBody(req);
  const format = String(body.format || 'json').toLowerCase();
  if (!body.comparison) return send(res, 400, { error: 'comparison is required' });
  const out = exportComparison(body.comparison, format);
  const ct = format === 'markdown' || format === 'md' ? 'text/markdown; charset=utf-8' : 'application/json; charset=utf-8';
  return send(res, 200, out, { 'Content-Type': ct });
}

function handleHealth(req, res) {
  return send(res, 200, {
    service: 'bloom-weighted-sididy-api',
    version: '1.0.0',
    ok: true,
    presets: Object.keys(PRESETS),
    spine: SPINE,
    glyphs: SPINE_GLYPHS,
    names: SPINE_NAMES
  });
}

function handlePresets(req, res) {
  return send(res, 200, {
    spine: SPINE, glyphs: SPINE_GLYPHS, names: SPINE_NAMES,
    presets: PRESETS,
    catalogue: listPresets()
  });
}

// ============================================================================
// SERVER
// ============================================================================

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, '');

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname.replace(/\/$/, '') || '/';

  try {
    if (req.method === 'GET' && path === '/') return handleHealth(req, res);
    if (req.method === 'GET' && path === '/health') return handleHealth(req, res);
    if (req.method === 'GET' && path === '/presets') return handlePresets(req, res);
    if (req.method === 'POST' && path === '/score') return await handleScore(req, res);
    if (req.method === 'POST' && path === '/overlay') return await handleOverlay(req, res);
    if (req.method === 'POST' && path === '/export') return await handleExport(req, res);
    return send(res, 404, { error: 'not found', path });
  } catch (err) {
    return send(res, 500, { error: err.message });
  }
});

server.listen(PORT, HOST, () => {
  console.error(`bloom-weighted-sididy-api · listening on http://${HOST}:${PORT}`);
});
