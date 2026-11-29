import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { COLLECTION_SHARE_LIMITS, type CollectionShare, type CollectionShareRecord } from '@tabyard/shared';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/utils/api';
import {
  collectionShareUrl, fetchCollectionShare, listCollectionShares, publishCollectionShare, revokeCollectionShare,
} from '@/utils/collect/share';
import { importCollectionShare } from '@/utils/collect/store';
import { errorMessage } from './errors';

export type CollectionShareMode =
  | { type: 'publish'; collection: CollectionShare }
  | { type: 'import' }
  | { type: 'manage' };

interface DialogActions {
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onClose: () => void;
}

export function CollectionShareDialog({ mode, onClose }: { mode: CollectionShareMode; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const actions = { busy, setBusy, onClose };
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl" showCloseButton={!busy}>
        {mode.type === 'publish' && <PublishShare {...actions} collection={mode.collection} />}
        {mode.type === 'import' && <ImportShare {...actions} />}
        {mode.type === 'manage' && <ManageShares {...actions} />}
      </DialogContent>
    </Dialog>
  );
}

function BookmarkList({ bookmarks }: Pick<CollectionShare, 'bookmarks'>) {
  return (
    <ul className="max-h-56 min-w-0 divide-y overflow-y-auto rounded-lg border">
      {bookmarks.slice(0, COLLECTION_SHARE_LIMITS.bookmarks).map(({ title, url }, index) => (
        <li key={index} className="px-3 py-2">
          {title && <div className="font-medium [overflow-wrap:anywhere]">{title}</div>}
          <div className="text-xs text-muted-foreground [overflow-wrap:anywhere]">{url}</div>
        </li>
      ))}
    </ul>
  );
}

function useShareFeedback() {
  const { t, i18n } = useTranslation();
  const report = (error: unknown) => toast.error(error instanceof ApiError ? errorMessage(error) : t('errors.internal'));
  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t('collectionShare.copied'));
    } catch {
      toast.error(t('collectionShare.copyFailed'));
    }
  };
  return { t, language: i18n.language, report, copy };
}

function PublishShare({ collection, busy, setBusy, onClose }: DialogActions & { collection: CollectionShare }) {
  const { t, language, report, copy } = useShareFeedback();
  const [name, setName] = useState(collection.name.slice(0, COLLECTION_SHARE_LIMITS.name));
  const [result, setResult] = useState<CollectionShareRecord | null>(null);
  const overLimit = collection.bookmarks.length > COLLECTION_SHARE_LIMITS.bookmarks;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !name.trim() || overLimit) return;
    setBusy(true);
    try {
      setResult(await publishCollectionShare({ ...collection, name }));
    } catch (error) {
      report(error);
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    const url = collectionShareUrl(result.id, language);
    return (
      <>
        <DialogHeader>
          <DialogTitle>{t('collectionShare.created')}</DialogTitle>
          <DialogDescription>{t('collectionShare.createdDesc', { name: result.name })}</DialogDescription>
        </DialogHeader>
        <Input autoFocus readOnly value={url} aria-label={t('collectionShare.link')} onFocus={(e) => e.currentTarget.select()} />
        <DialogFooter>
          <Button variant="outline" asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">{t('collectionShare.open')}</a>
          </Button>
          <Button onClick={() => void copy(url)}>{t('collectionShare.copy')}</Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <form className="contents" onSubmit={(event) => void submit(event)}>
      <DialogHeader>
        <DialogTitle>{t('collectionShare.publish')}</DialogTitle>
        <DialogDescription>{t('collectionShare.publishDesc')}</DialogDescription>
      </DialogHeader>
      <div className="min-w-0 space-y-2">
        <Label htmlFor="collection-share-name">{t('collectionShare.name')}</Label>
        <Input id="collection-share-name" value={name} onChange={(e) => setName(e.target.value)}
          maxLength={COLLECTION_SHARE_LIMITS.name} disabled={busy} required />
      </div>
      {overLimit ? (
        <p role="alert" className="text-destructive">
          {t('collectionShare.itemLimit', { n: COLLECTION_SHARE_LIMITS.bookmarks })}
        </p>
      ) : (
        <>
          <p className="text-sm tabular-nums text-muted-foreground">
            {t('collectionShare.items', { n: collection.bookmarks.length })}
          </p>
          <BookmarkList bookmarks={collection.bookmarks} />
        </>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{t('collect.cancel')}</Button>
        <Button type="submit" disabled={busy || !name.trim() || overLimit}>
          {busy ? t('collectionShare.creating') : t('collectionShare.create')}
        </Button>
      </DialogFooter>
    </form>
  );
}

function ImportShare({ busy, setBusy, onClose }: DialogActions) {
  const { t, report } = useShareFeedback();
  const [link, setLink] = useState('');
  const [collection, setCollection] = useState<CollectionShare | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || !link.trim()) return;
    setBusy(true);
    try {
      if (!collection) {
        setCollection(await fetchCollectionShare(link));
      } else {
        const added = await importCollectionShare(collection);
        toast.success(t('collectionShare.imported', { added, skipped: collection.bookmarks.length - added }));
        onClose();
      }
    } catch (error) {
      report(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="contents" onSubmit={(event) => void submit(event)}>
      <DialogHeader>
        <DialogTitle>{t('collectionShare.import')}</DialogTitle>
        <DialogDescription>{t('collectionShare.importDesc')}</DialogDescription>
      </DialogHeader>
      <div className="min-w-0 space-y-2">
        <Label htmlFor="collection-share-link">{t('collectionShare.link')}</Label>
        <Input id="collection-share-link" value={link} onChange={(e) => {
          setLink(e.target.value);
          setCollection(null);
        }} disabled={busy} required />
      </div>
      {collection && (
        <>
          <p className="font-medium [overflow-wrap:anywhere]">
            {collection.name} · {t('collectionShare.items', { n: collection.bookmarks.length })}
          </p>
          <BookmarkList bookmarks={collection.bookmarks} />
        </>
      )}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{t('collect.cancel')}</Button>
        <Button type="submit" disabled={busy || !link.trim()}>
          {busy ? t('collectionShare.working') : collection ? t('collectionShare.save') : t('collectionShare.preview')}
        </Button>
      </DialogFooter>
    </form>
  );
}

function ManageShares({ busy, setBusy }: DialogActions) {
  const { t, language, report, copy } = useShareFeedback();
  const [records, setRecords] = useState<CollectionShareRecord[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void listCollectionShares().then(
      (result) => { if (active) setRecords(result); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [attempt]);

  const revoke = async (record: CollectionShareRecord) => {
    if (busy || !window.confirm(t('collectionShare.revokeConfirm', { name: record.name }))) return;
    setBusy(true);
    try {
      await revokeCollectionShare(record.id);
      setRecords((current) => current?.filter((item) => item.id !== record.id) ?? null);
      toast.success(t('collectionShare.revoked'));
    } catch (error) {
      report(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>{t('collectionShare.manage')}</DialogTitle>
        <DialogDescription>{t('collectionShare.manageDesc')}</DialogDescription>
      </DialogHeader>
      {failed ? (
        <div className="space-y-2">
          <p role="alert" className="text-destructive">{t('collectionShare.loadFailed')}</p>
          <Button variant="outline" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>
            {t('ai.retry')}
          </Button>
        </div>
      ) : !records || records.length === 0 ? (
        <p role="status" className="text-muted-foreground">
          {records ? t('collectionShare.noShares') : t('collectionShare.working')}
        </p>
      ) : (
        <ul className="max-h-80 min-w-0 divide-y overflow-y-auto rounded-lg border">
          {records.map((record) => {
            const url = collectionShareUrl(record.id, language);
            return (
              <li key={record.id} className="flex items-center gap-2 px-3 py-2">
                <a href={url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-medium hover:underline">
                  {record.name}
                </a>
                <Button size="icon-sm" variant="ghost" aria-label={t('collectionShare.copy')} onClick={() => void copy(url)}>
                  <Copy />
                </Button>
                <Button size="sm" variant="destructive" disabled={busy} onClick={() => void revoke(record)}>
                  {t('collectionShare.revoke')}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
