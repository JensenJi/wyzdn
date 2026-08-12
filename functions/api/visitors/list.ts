import { json, handleOptions, getAuthUser, isAdminUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  // GET /api/visitors/list - list visitors (admin only)
  if (request.method === 'GET') {
    try {
      const authUser = await getAuthUser(request, env);
      if (!authUser || !isAdminUser(authUser)) {
        return json({ success: false, message: 'Admin access required' }, 403);
      }

      const result = await env.DB.prepare(
        'SELECT * FROM visitors ORDER BY timestamp DESC LIMIT 500'
      ).all();
      return json({ success: true, visitors: result.results });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
