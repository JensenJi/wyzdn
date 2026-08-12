// Shared utilities for all Pages Functions

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

export function handleOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

// HMAC-based JWT using Web Crypto API
function base64UrlEncode(str) {
  const encoded = btoa(unescape(encodeURIComponent(str)));
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return decodeURIComponent(escape(atob(str)));
}

export async function jwtSign(payload, secret) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const data = headerB64 + '.' + payloadB64;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  const signatureB64 = base64UrlEncode(
    String.fromCharCode(...new Uint8Array(signature))
  );
  return data + '.' + signatureB64;
}

export async function jwtVerify(token, secret) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid token format');

  const [headerB64, payloadB64, signatureB64] = parts;
  const data = headerB64 + '.' + payloadB64;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const sigStr = base64UrlDecode(signatureB64);
  const sigBytes = new Uint8Array(sigStr.length);
  for (let i = 0; i < sigStr.length; i++) sigBytes[i] = sigStr.charCodeAt(i);

  const isValid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(data));
  if (!isValid) throw new Error('Invalid token signature');

  return JSON.parse(base64UrlDecode(payloadB64));
}

// Extract and verify Bearer token from request
export async function getAuthUser(request, env) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7);
  try {
    const payload = await jwtVerify(token, env.JWT_SECRET);
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// Check if user is admin (any admin role)
export function isAdminUser(user) {
  return user && (user.role === 'super_admin' || user.role === 'admin' || user.role === 'local_admin');
}

// Check if user is super admin
export function isSuperAdminUser(user) {
  return user && user.role === 'super_admin';
}

// Parse photos JSON safely
export function parsePhotos(photosStr) {
  if (!photosStr) return [];
  try {
    const parsed = JSON.parse(photosStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Convert DB row to MissingPerson object
export function rowToPerson(row) {
  if (!row) return null;
  return {
    id: row.id,
    systemId: row.system_id || '',
    name: row.name,
    gender: row.gender || 'male',
    age: row.age || 0,
    idCard: row.id_card || '',
    image: row.image || '',
    photos: parsePhotos(row.photos),
    missingDate: row.missing_date || '',
    missingLocation: row.missing_location || '',
    province: row.province || '',
    city: row.city || '',
    district: row.district || '',
    phone: row.phone || '',
    qq: row.qq || '',
    wechat: row.wechat || '',
    homeAddress: row.home_address || '',
    missingReason: row.missing_reason || '',
    height: row.height || '',
    weight: row.weight || '',
    characteristics: row.characteristics || '',
    clothing: row.clothing || '',
    description: row.description || '',
    status: row.status || 'pending',
    concernCount: row.concern_count || 0,
    shareCount: row.share_count || 0,
    missingYear: row.missing_year || null,
    createdAt: row.created_at || '',
  };
}

// Convert DB row to safe User object (without password)
export function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    status: row.status || 'active',
    region: row.region || '',
    createdAt: row.created_at || '',
  };
}
