import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';

const reply = (body, status = 200) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store' }
});

export default async function workspace(request) {
  const match = /^Bearer ([a-f0-9]{32})$/.exec(request.headers.get('authorization') || '');
  if (!match) return reply({}, 401);
  const id = createHash('sha256').update(match[1]).digest('hex');
  const store = getStore({ name: 'savekart-workspaces', consistency: 'strong' });
  if (request.method === 'GET') {
    const entry = await store.getWithMetadata(id, { type: 'json' });
    return reply({ data: entry?.data ?? null, revision: entry?.etag ?? null });
  }
  if (request.method !== 'PUT') return reply({}, 405);
  const raw = await request.text();
  if (raw.length > 2000000) return reply({}, 413);
  let body;
  try { body = JSON.parse(raw); } catch { return reply({}, 400); }
  if (!body?.data || Array.isArray(body.data) || typeof body.data !== 'object' ||
      !(body.revision === null || typeof body.revision === 'string')) return reply({}, 400);
  const condition = body.revision === null ? { onlyIfNew: true } : { onlyIfMatch: body.revision };
  const result = await store.setJSON(id, body.data, condition);
  return result.modified ? reply({ revision: result.etag }) : reply({}, 409);
}
