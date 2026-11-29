import { ArrowUpRight, Check, Copy } from '@phosphor-icons/react';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { useState } from 'react';
import { hostnameOf } from '@tabyard/shared';
import { dictionaries, INSTALL_URL, localeFromParam } from '~/i18n';
import { fetchCollectionShare } from '~/server/fns';

export const Route = createFileRoute('/{-$locale}/c/$id')({
  loader: async ({ params }) => {
    const collection = await fetchCollectionShare({ data: params.id });
    if (!collection) throw notFound();
    return collection;
  },
  headers: () => ({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }),
  head: ({ loaderData, params }) => {
    const t = dictionaries[localeFromParam(params.locale)];
    return {
      meta: [
        { title: `${loaderData?.name ?? t.collectionShare} · ${t.siteName}` },
        { name: 'robots', content: 'noindex, nofollow' },
      ],
    };
  },
  notFoundComponent: MissingCollection,
  component: SharedCollection,
});

function MissingCollection() {
  const { locale } = Route.useParams();
  const t = dictionaries[localeFromParam(locale)];
  return (
    <p className="frost my-10 rounded-[20px] px-6 py-16 text-center text-slate-600 dark:text-slate-300">
      {t.collectionShareNotFound}
    </p>
  );
}

function SharedCollection() {
  const { locale: param } = Route.useParams();
  const locale = localeFromParam(param);
  const t = dictionaries[locale];
  const collection = Route.useLoaderData();
  const [copyStatus, setCopyStatus] = useState<'ready' | 'copied' | 'failed'>('ready');

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  return (
    <div className="grid gap-x-8 gap-y-6 py-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
      <header>
        <p className="text-sm text-slate-600 dark:text-slate-400">{t.collectionShare}</p>
        <h1 className="mt-2 text-4xl font-medium tracking-tight [overflow-wrap:anywhere]">
          {collection.name}
        </h1>
        <p className="mt-3 text-sm tabular-nums text-slate-600 dark:text-slate-400">
          {new Intl.NumberFormat(locale).format(collection.bookmarks.length)} {t.collectionShareItems}
        </p>
      </header>

      <aside className="frost rounded-[20px] p-5 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2">
        <h2 className="font-medium">{t.collectionShareImport}</h2>
        <p className="mt-2 text-pretty text-sm text-slate-600 dark:text-slate-400">{t.collectionShareHowToImport}</p>
        <button
          type="button"
          onClick={() => void copyLink()}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-4 text-sm text-white transition-[scale,background-color] hover:bg-ink/85 active:scale-[0.96] dark:bg-slate-100 dark:text-ink dark:hover:bg-slate-100/85"
        >
          {copyStatus === 'copied' ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copyStatus === 'copied' ? t.copied : t.collectionShareCopy}
        </button>
        {copyStatus === 'failed' && (
          <p role="status" className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t.collectionShareCopyFailed}</p>
        )}
        <a href={INSTALL_URL} className="mt-4 inline-block text-sm text-lake underline underline-offset-4 dark:text-slate-300">
          {t.install}
        </a>
      </aside>

      <ul className="frost min-w-0 divide-y divide-slate-900/10 overflow-hidden rounded-[20px] dark:divide-white/10">
        {collection.bookmarks.map(({ title, url }, index) => (
          <li key={index}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow ugc"
              className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/60 focus-visible:outline-offset-[-3px] dark:hover:bg-white/5"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-medium [overflow-wrap:anywhere]">{title || hostnameOf(url)}</span>
                <span className="mt-0.5 block truncate text-sm text-slate-600 dark:text-slate-400">{hostnameOf(url)}</span>
              </span>
              <ArrowUpRight aria-hidden className="size-4 shrink-0 text-slate-500 group-hover:text-lake dark:text-slate-400" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
