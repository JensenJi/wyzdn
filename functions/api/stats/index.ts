import { json, handleOptions } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  // GET /api/stats
  if (request.method === 'GET') {
    try {
      // Get total visits count
      const visitRow = await env.DB.prepare("SELECT value FROM stats WHERE key = 'total_visits'").first();
      const loggedInRow = await env.DB.prepare("SELECT value FROM stats WHERE key = 'total_logged_in'").first();

      // Get today's visits
      const today = new Date().toISOString().split('T')[0];
      const todayRow = await env.DB.prepare(
        "SELECT COUNT(*) as count FROM visitors WHERE date(timestamp) = ?"
      ).bind(today).first();

      // Get device breakdown
      const deviceResult = await env.DB.prepare(
        "SELECT device, COUNT(*) as count FROM visitors WHERE device != '' GROUP BY device"
      ).all();

      // Get browser breakdown
      const browserResult = await env.DB.prepare(
        "SELECT browser, COUNT(*) as count FROM visitors WHERE browser != '' GROUP BY browser"
      ).all();

      // Get province breakdown from missing persons
      const provinceResult = await env.DB.prepare(
        "SELECT province, COUNT(*) as count FROM missing_persons WHERE province != '' GROUP BY province"
      ).all();

      const stats = {
        total: parseInt(visitRow?.value || '0'),
        loggedIn: parseInt(loggedInRow?.value || '0'),
        today: todayRow?.count || 0,
        browsers: Object.fromEntries(browserResult.results.map(r => [r.browser, r.count])),
        devices: Object.fromEntries(deviceResult.results.map(r => [r.device, r.count])),
        provinces: Object.fromEntries(provinceResult.results.map(r => [r.province, r.count])),
      };

      return json({ success: true, stats });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // POST /api/stats - increment visitor count
  if (request.method === 'POST') {
    try {
      const body = await request.json();

      // Insert visitor record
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

      // Increment total visits
      await env.DB.prepare(
        "INSERT INTO stats (key, value) VALUES ('total_visits', '1') ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT)"
      ).run();

      if (body.loggedIn) {
        await env.DB.prepare(
          "INSERT INTO stats (key, value) VALUES ('total_logged_in', '1') ON CONFLICT(key) DO UPDATE SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT)"
        ).run();
      }

      return json({ success: true });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
