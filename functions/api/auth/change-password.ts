import { json, handleOptions, getAuthUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'POST') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const authUser = await getAuthUser(request, env);
    if (!authUser) return json({ success: false, message: '请先登录' }, 401);

    const { oldPassword, newPassword } = await request.json();
    if (!oldPassword || !newPassword) return json({ success: false, message: '原密码和新密码不能为空' }, 400);
    if (newPassword.length < 6) return json({ success: false, message: '新密码至少6位' }, 400);

    // Fetch user from DB
    const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(authUser.id).first();
    if (!user) return json({ success: false, message: '用户不存在' }, 404);

    if (user.password !== oldPassword) return json({ success: false, message: '原密码不正确' }, 400);

    await env.DB.prepare('UPDATE users SET password = ? WHERE id = ?').bind(newPassword, user.id).run();

    return json({ success: true, message: '密码修改成功' });
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
