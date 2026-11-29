import { z } from 'zod';
import { collectSchema } from './collect';

export const COLLECTION_SHARE_LIMITS = { name: 60, bookmarks: 500, bytes: 256_000 } as const;

export const collectionShareIdSchema = z.uuidv4();
export const collectionShareRecordSchema = z.object({
  id: collectionShareIdSchema,
  name: z.string(),
});

const bookmarkSchema = collectSchema.shape.bookmarks.element.pick({ title: true, url: true }).refine(({ url }) => {
  try {
    const parsed = new URL(url);
    return !parsed.username && !parsed.password;
  } catch {
    return false;
  }
});

export const collectionShareSchema = z.object({
  name: z.string().trim().min(1).max(COLLECTION_SHARE_LIMITS.name),
  bookmarks: z.array(bookmarkSchema).min(1).max(COLLECTION_SHARE_LIMITS.bookmarks),
});

export type CollectionShare = z.infer<typeof collectionShareSchema>;
export type CollectionShareRecord = z.infer<typeof collectionShareRecordSchema>;
