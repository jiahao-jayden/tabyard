import { env } from 'cloudflare:workers';
import {
  COLLECTION_SHARE_LIMITS,
  collectionShareIdSchema,
  collectionShareSchema,
  type CollectionShare,
  type CollectionShareRecord,
} from '@tabyard/shared';
import { digestHex, HttpError } from './packs';

async function requireOwner(request: Request): Promise<string> {
  const token = collectionShareIdSchema.safeParse(request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1]);
  if (!token.success) throw new HttpError(401, 'unauthorized');
  return digestHex('SHA-256', token.data);
}

export async function getCollectionShare(input: string): Promise<CollectionShare | null> {
  const id = collectionShareIdSchema.safeParse(input);
  if (!id.success) return null;
  const row = await env.DB.prepare('SELECT content FROM collection_shares WHERE id = ?')
    .bind(id.data)
    .first<{ content: string }>();
  return row ? collectionShareSchema.parse(JSON.parse(row.content)) : null;
}

export async function listCollectionShares(request: Request): Promise<CollectionShareRecord[]> {
  const owner = await requireOwner(request);
  const { results } = await env.DB.prepare(
    'SELECT id, name FROM collection_shares WHERE owner_hash = ? ORDER BY created_at DESC',
  ).bind(owner).all<CollectionShareRecord>();
  return results;
}

async function readCollectionShare(request: Request): Promise<CollectionShare> {
  if (Number(request.headers.get('Content-Length')) > COLLECTION_SHARE_LIMITS.bytes) {
    throw new HttpError(413, 'collection_share_too_large');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'invalid_collection_share');
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > COLLECTION_SHARE_LIMITS.bytes) {
      await reader.cancel();
      throw new HttpError(413, 'collection_share_too_large');
    }
    body += decoder.decode(value, { stream: true });
  }
  try {
    return collectionShareSchema.parse(JSON.parse(body + decoder.decode()));
  } catch {
    throw new HttpError(400, 'invalid_collection_share');
  }
}

export async function publishCollectionShare(request: Request): Promise<CollectionShareRecord> {
  const owner = await requireOwner(request);
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const { success } = await env.PUBLISH_LIMITER.limit({ key: `collection:${ip}` });
  if (!success) throw new HttpError(429, 'rate_limited');

  const collection = await readCollectionShare(request);
  const content = JSON.stringify(collection);
  const contentHash = await digestHex('SHA-256', content);
  // 重试或重复分享同一份快照时，返回已有链接。
  const record = await env.DB.prepare(
    `INSERT INTO collection_shares (id, owner_hash, content_hash, name, content, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (owner_hash, content_hash) DO UPDATE SET id = collection_shares.id
     RETURNING id, name`,
  ).bind(crypto.randomUUID(), owner, contentHash, collection.name, content, Date.now()).first<CollectionShareRecord>();
  if (!record) throw new HttpError(500, 'internal');
  return record;
}

export async function revokeCollectionShare(request: Request, input: string): Promise<void> {
  const owner = await requireOwner(request);
  const id = collectionShareIdSchema.safeParse(input);
  if (!id.success) throw new HttpError(404, 'collection_share_not_found');
  const result = await env.DB.prepare('DELETE FROM collection_shares WHERE id = ? AND owner_hash = ?')
    .bind(id.data, owner)
    .run();
  if (result.meta.changes !== 1) throw new HttpError(404, 'collection_share_not_found');
}
