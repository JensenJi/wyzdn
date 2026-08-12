import { json, handleOptions, jwtSign, rowToUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'POST') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const { email, password, username } = await request.json();
    if (!email || !password || !username) return json({ success: false, message: '邮箱、密码和用户名不能为空' }, 400);

    // Check if email already exists
    const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (existing) return json({ success: false, message: '该邮箱已被注册' }, 409);

    const userId = crypto.randomUUID();
    const role = email === env.ADMIN_EMAIL ? 'super_admin' : 'user';

    await env.DB.prepare(
      'INSERT INTO users (id, username, email, password, role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(userId, username, email, password, role, 'active', new Date().toISOString()).run();

    // Fetch the created user
    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();

    const token = await jwtSign({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      region: user.region,
      exp: Date.now() + 86400000,
    }, env.JWT_SECRET);

    return json({ success: true, token, user: rowToUser(user) }, 201);
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
