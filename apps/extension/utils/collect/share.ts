import {
  COLLECTION_SHARE_LIMITS,
  collectionShareIdSchema,
  collectionShareRecordSchema,
  collectionShareSchema,
  type CollectionShare,
  type CollectionShareRecord,
} from '@tabyard/shared';
import { browser } from 'wxt/browser';
import { API_URL, ApiError, request } from '../api';
import { withLock } from '../rules';

const PATH = '/api/collection-shares';
const OWNER_KEY = 'collectionShareOwner';

async function readOwner() {
  return collectionShareIdSchema.safeParse((await browser.storage.local.get(OWNER_KEY))[OWNER_KEY]);
}

export function collectionShareUrl(id: string, language: string): string {
  return `${API_URL}${language.startsWith('zh') ? '/zh' : ''}/c/${id}`;
}

export async function publishCollectionShare(input: CollectionShare): Promise<CollectionShareRecord> {
  if (input.bookmarks.length > COLLECTION_SHARE_LIMITS.bookmarks) throw new ApiError('collection_share_too_large');
  const collection = collectionShareSchema.safeParse(input);
  if (!collection.success) throw new ApiError('invalid_collection_share');
  const body = JSON.stringify(collection.data);
  if (new TextEncoder().encode(body).byteLength > COLLECTION_SHARE_LIMITS.bytes) {
    throw new ApiError('collection_share_too_large');
  }

  const token = await withLock(OWNER_KEY, async () => {
    const owner = await readOwner();
    if (owner.success) return owner.data;
    const next = crypto.randomUUID();
    await browser.storage.local.set({ [OWNER_KEY]: next });
    return next;
  });
  return collectionShareRecordSchema.parse(await request(PATH, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body,
  }));
}

export async function fetchCollectionShare(input: string): Promise<CollectionShare> {
  let code = input.trim();
  try {
    const url = new URL(code);
    if (url.origin !== new URL(API_URL).origin) throw new ApiError('invalid_collection_share_link');
    code = url.pathname.match(/^\/(?:zh\/)?c\/([^/]+)\/?$/)?.[1] ?? '';
  } catch (error) {
    if (error instanceof ApiError) throw error;
  }
  const id = collectionShareIdSchema.safeParse(code.toLowerCase());
  if (!id.success) throw new ApiError('invalid_collection_share_link');
  return collectionShareSchema.parse(await request(`${PATH}/${id.data}`, { cache: 'no-store' }));
}

export async function listCollectionShares(): Promise<CollectionShareRecord[]> {
  const owner = await readOwner();
  if (!owner.success) return [];
  return collectionShareRecordSchema.array().parse(await request(PATH, {
    headers: { Authorization: `Bearer ${owner.data}` },
    cache: 'no-store',
  }));
}

export async function revokeCollectionShare(id: string): Promise<void> {
  const owner = await readOwner();
  if (!owner.success) throw new ApiError('collection_share_not_found');
  try {
    await request(`${PATH}/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${owner.data}` } });
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== 'collection_share_not_found') throw error;
  }
}
