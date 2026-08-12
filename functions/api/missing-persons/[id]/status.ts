import { json, handleOptions, rowToPerson, getAuthUser, isAdminUser } from '../../lib/shared';

export const onRequest = async ({ request, env, params }) => {
  if (request.method === 'OPTIONS') return handleOptions();
  if (request.method !== 'PUT') return json({ success: false, message: 'Method not allowed' }, 405);

  try {
    const authUser = await getAuthUser(request, env);
    if (!authUser || !isAdminUser(authUser)) {
      return json({ success: false, message: 'Admin access required' }, 403);
    }

    const personId = params.id;
    if (!personId) return json({ success: false, message: 'Person ID is required' }, 400);

    const { status } = await request.json();
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return json({ success: false, message: 'Invalid status' }, 400);
    }

    const row = await env.DB.prepare('SELECT id FROM missing_persons WHERE id = ?').bind(personId).first();
    if (!row) return json({ success: false, message: 'Person not found' }, 404);

    await env.DB.prepare('UPDATE missing_persons SET status = ?, updated_at = ? WHERE id = ?')
      .bind(status, new Date().toISOString(), personId).run();

    const updated = await env.DB.prepare('SELECT * FROM missing_persons WHERE id = ?').bind(personId).first();
    return json({ success: true, person: rowToPerson(updated) });
  } catch (err) {
    return json({ success: false, message: err.message }, 500);
  }
};
