import { json, handleOptions, getAuthUser, isAdminUser, rowToUser } from '../../../lib/shared';

export const onRequest = async ({ request, env, params }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'PUT') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const authUser = await getAuthUser(request, env);
    if (!authUser || !isAdminUser(authUser)) {
      return json({ success: false, message: 'Admin access required' }, 403);
    }

    const userId = params.id;
    if (!userId) return json({ success: false, message: 'User ID is required' }, 400);

    const { region } = await request.json();
    if (!region) return json({ success: false, message: 'Region is required' }, 400);

    const row = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
    if (!row) return json({ success: false, message: 'User not found' }, 404);

    await env.DB.prepare('UPDATE users SET region = ? WHERE id = ?').bind(region, userId).run();
    const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
    return json({ success: true, user: rowToUser(updated) });
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
