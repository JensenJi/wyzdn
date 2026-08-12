import { json, handleOptions, jwtSign, rowToUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'POST') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const { email, password } = await request.json();
    if (!email || !password) return json({ success: false, message: '邮箱和密码不能为空' }, 400);

    const result = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!result) return json({ success: false, message: '用户不存在' }, 401);
    if (result.password !== password) return json({ success: false, message: '密码不正确' }, 401);
    if (result.status === 'banned') return json({ success: false, message: '账号已被封禁' }, 403);

    const token = await jwtSign({
      id: result.id,
      email: result.email,
      username: result.username,
      role: result.role,
      region: result.region,
      exp: Date.now() + 86400000,
    }, env.JWT_SECRET);

    return json({ success: true, token, user: rowToUser(result) });
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
