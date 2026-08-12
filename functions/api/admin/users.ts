import { json, handleOptions, getAuthUser, isAdminUser, rowToUser } from '../lib/shared';

export const onRequest = async ({ request, env }) => {
  if (request.method === 'OPTIONS') return handleOptions();

  const authUser = await getAuthUser(request, env);
  if (!authUser || !isAdminUser(authUser)) {
    return json({ success: false, message: 'Admin access required' }, 403);
  }

  const url = new URL(request.url);
  const pathParts = url.pathname.split('/').filter(Boolean);

  // GET /api/admin/users - list all users
  if (request.method === 'GET' && pathParts.length === 3) {
    try {
      const result = await env.DB.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
      const users = result.results.map(rowToUser);
      return json({ success: true, users });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // PUT /api/admin/users/[id]/role - update user role
  if (request.method === 'PUT' && pathParts.length === 5 && pathParts[4] === 'role') {
    try {
      const userId = pathParts[3];
      const { role } = await request.json();
      if (!['super_admin', 'admin', 'local_admin', 'user'].includes(role)) {
        return json({ success: false, message: 'Invalid role' }, 400);
      }

      const row = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
      if (!row) return json({ success: false, message: 'User not found' }, 404);

      await env.DB.prepare('UPDATE users SET role = ? WHERE id = ?').bind(role, userId).run();
      const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
      return json({ success: true, user: rowToUser(updated) });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // PUT /api/admin/users/[id]/status - update user status (ban/unban)
  if (request.method === 'PUT' && pathParts.length === 5 && pathParts[4] === 'status') {
    try {
      const userId = pathParts[3];
      const { status } = await request.json();
      if (!['active', 'banned'].includes(status)) {
        return json({ success: false, message: 'Invalid status' }, 400);
      }

      const row = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
      if (!row) return json({ success: false, message: 'User not found' }, 404);

      await env.DB.prepare('UPDATE users SET status = ? WHERE id = ?').bind(status, userId).run();
      const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
      return json({ success: true, user: rowToUser(updated) });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  // DELETE /api/admin/users/[id] - delete user
  if (request.method === 'DELETE' && pathParts.length === 4) {
    try {
      const userId = pathParts[3];
      const row = await env.DB.prepare('SELECT id, role FROM users WHERE id = ?').bind(userId).first();
      if (!row) return json({ success: false, message: 'User not found' }, 404);
      if (row.role === 'super_admin') return json({ success: false, message: 'Cannot delete super admin' }, 400);

      await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();
      return json({ success: true });
    } catch (err) {
      return json({ success: false, message: err.message }, 500);
    }
  }

  return json({ success: false, message: 'Endpoint not found' }, 404);
};
