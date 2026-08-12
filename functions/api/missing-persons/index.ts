import { json, handleOptions, rowToPerson, getAuthUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  // GET /api/missing-persons
  if (request.method === 'GET') {
    try {
      const url = new URL(request.url);
      const statusFilter = url.searchParams.get('status');
      const province = url.searchParams.get('province');
      const limit = parseInt(url.searchParams.get('limit') || '100');

      let sql = 'SELECT * FROM missing_persons';
      let conditions = [];
      let binds = [];

      if (statusFilter) {
        conditions.push('status = ?');
        binds.push(statusFilter);
      }
      if (province) {
        conditions.push('province = ?');
        binds.push(province);
      }

      if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
      sql += ' ORDER BY created_at DESC LIMIT ?';
      binds.push(limit);

      const stmt = env.DB.prepare(sql);
      const result = await stmt.bind(...binds).all();
      const persons = result.results.map(rowToPerson);

      return json({ success: true, persons });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // POST /api/missing-persons
  if (request.method === 'POST') {
    try {
      const authUser = await getAuthUser(request, env);
      if (!authUser) return json({ success: false, message: '请先登录' }, 401);

      const body = await request.json();
      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      await env.DB.prepare(`
        INSERT INTO missing_persons (
          id, system_id, name, gender, age, id_card, image, photos,
          missing_date, missing_location, province, city, district,
          phone, qq, wechat, home_address, missing_reason,
          height, weight, characteristics, clothing, description,
          status, concern_count, share_count, missing_year,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        body.systemId || `WZ${Date.now().toString().slice(-8)}`,
        body.name || '',
        body.gender || 'male',
        body.age || 0,
        body.idCard || '',
        body.image || '',
        body.photos ? JSON.stringify(body.photos) : '[]',
        body.missingDate || '',
        body.missingLocation || '',
        body.province || '',
        body.city || '',
        body.district || '',
        body.phone || '',
        body.qq || '',
        body.wechat || '',
        body.homeAddress || '',
        body.missingReason || '',
        body.height || '',
        body.weight || '',
        body.characteristics || '',
        body.clothing || '',
        body.description || '',
        body.status || 'pending',
        0, 0,
        body.missingDate ? new Date(body.missingDate).getFullYear() : null,
        now, now
      ).run();

      const row = await env.DB.prepare('SELECT * FROM missing_persons WHERE id = ?').bind(id).first();
      return json({ success: true, person: rowToPerson(row) }, 201);
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
