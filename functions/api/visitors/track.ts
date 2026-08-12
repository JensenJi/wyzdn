import { json, handleOptions } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  // GET /api/visitors - list visitors (admin only)
  if (request.method === 'GET') {
    try {
      const result = await env.DB.prepare(
        'SELECT * FROM visitors ORDER BY timestamp DESC LIMIT 500'
      ).all();
      return json({ success: true, visitors: result.results });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // POST /api/visitors - track visitor
  if (request.method === 'POST') {
    try {
      const body = await request.json();
      const visitorId = crypto.randomUUID();

      await env.DB.prepare(`
        INSERT INTO visitors (id, ip, device, browser, os, location, path, screen_width, screen_height, language, referrer)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        visitorId,
        body.ip || request.headers.get('CF-Connecting-IP') || '',
        body.device || '',
        body.browser || '',
        body.os || '',
        body.location || '',
        body.path || '',
        body.screenWidth || 0,
        body.screenHeight || 0,
        body.language || '',
        body.referrer || ''
      ).run();

      return json({ success: true, visitor: { id: visitorId, ...body } }, 201);
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
