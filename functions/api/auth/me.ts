import { json, handleOptions, getAuthUser, rowToUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'GET') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const authUser = await getAuthUser(request, env);
    if (!authUser) return json({ success: false, message: '未登录或登录已过期' }, 401);

    // Fetch fresh user data from DB
    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(authUser.id).first();
    if (!user) return json({ success: false, message: '用户不存在' }, 404);

    return json({ success: true, user: rowToUser(user) });
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
