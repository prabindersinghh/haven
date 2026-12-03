// Vercel serverless entry for POST /api/<name>. Bundled into a single file by
// scripts/build-embed.mjs so it can be dropped into any Vercel project's api/ folder.
// Reads NEXCONN_APP_KEY / NEXCONN_APP_SECRET / NEXCONN_REGION / HAVEN_DISPATCH_CHANNEL_ID
// from the project's environment; without credentials it answers in demo ("local") mode.

import { createSessionHandler, loadConfig } from './api.js';

const session = createSessionHandler(loadConfig());

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST');
    return res.end(JSON.stringify({ error: 'POST only' }));
  }
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const r = await session(body ?? {});
  res.statusCode = r.status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(r.json));
}
