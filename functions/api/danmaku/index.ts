import { json, handleOptions, getAuthUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  // GET /api/danmaku - list danmaku messages
  if (request.method === 'GET') {
    try {
      const result = await env.DB.prepare(
        'SELECT * FROM danmaku_messages ORDER BY created_at DESC LIMIT 100'
      ).all();

      const messages = result.results.map(r => ({
        id: r.id,
        text: r.text,
        color: r.color || '#DC143C',
        speed: r.speed || 5,
        fontSize: r.font_size || 18,
      }));

      return json({ success: true, messages });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // POST /api/danmaku - submit danmaku message
  if (request.method === 'POST') {
    try {
      const authUser = await getAuthUser(request, env);
      if (!authUser) return json({ success: false, message: '请先登录' }, 401);

      const { text } = await request.json();
      if (!text || !text.trim()) return json({ success: false, message: '弹幕内容不能为空' }, 400);
      if (text.length > 50) return json({ success: false, message: '弹幕内容不能超过50字' }, 400);

      await env.DB.prepare(
        'INSERT INTO danmaku_messages (text, color, user_id, user_name) VALUES (?, ?, ?, ?)'
      ).bind(text.trim(), '#DC143C', authUser.id, authUser.username).run();

      return json({ success: true }, 201);
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
