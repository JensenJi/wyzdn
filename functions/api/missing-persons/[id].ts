import { json, handleOptions, rowToPerson, getAuthUser } from '../lib/shared';

export const onRequest = async ({ request, env, params }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  const personId = params.id;
  if (!personId) return json({ success: false, message: 'Person ID is required' }, 400);

  // GET /api/missing-persons/[id]
  if (request.method === 'GET') {
    try {
      const row = await env.DB.prepare('SELECT * FROM missing_persons WHERE id = ?').bind(personId).first();
      if (!row) return json({ success: false, message: 'Person not found' }, 404);
      return json({ success: true, person: rowToPerson(row) });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // DELETE /api/missing-persons/[id]
  if (request.method === 'DELETE') {
    try {
      const authUser = await getAuthUser(request, env);
      if (!authUser || !['super_admin', 'admin'].includes(authUser.role)) {
        return json({ success: false, message: 'Admin access required' }, 403);
      }

      const row = await env.DB.prepare('SELECT id FROM missing_persons WHERE id = ?').bind(personId).first();
      if (!row) return json({ success: false, message: 'Person not found' }, 404);

      await env.DB.prepare('DELETE FROM missing_persons WHERE id = ?').bind(personId).run();
      return json({ success: true });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Method not allowed' }, 405);
};
