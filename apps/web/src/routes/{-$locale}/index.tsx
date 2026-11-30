import { ArrowRight, Copy } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { PackCard } from '~/components/PackCard';
import { dictionaries, GROUP_HEX, INSTALL_URL, localeFromParam, type Dictionary } from '~/i18n';
import { fetchPacks } from '~/server/fns';

export const Route = createFileRoute('/{-$locale}/')({
  loader: async () => (await fetchPacks({ data: '' })).slice(0, 4),
  component: Landing,
});

function Landing() {
  const { locale: param } = Route.useParams();
  const t = dictionaries[localeFromParam(param)];
  const featured = Route.useLoaderData();

  return (
    <>
      <section className="grid min-h-[calc(100dvh-8rem)] grid-cols-[minmax(0,1fr)] items-center gap-10 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        <div className="max-w-md">
          <h1 className="rise text-4xl font-medium leading-[1.15] tracking-tight md:text-5xl" style={{ '--i': 0 } as React.CSSProperties}>
            {t.heroTitle}
          </h1>
          <p className="rise mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300" style={{ '--i': 1 } as React.CSSProperties}>
            {t.heroDesc}
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-3" style={{ '--i': 2 } as React.CSSProperties}>
            <a
              href={INSTALL_URL}
              className="pill-btn inline-flex items-center justify-center bg-ink text-sm font-medium text-white shadow-[0_8px_24px_rgb(34_43_53/0.18)] transition [--px:1.25rem] [--py:0.75rem] hover:bg-ink/85 active:scale-[0.98] dark:bg-slate-100 dark:text-ink dark:hover:bg-slate-100/85"
            >
              <span>{t.install}</span>
            </a>
            <Link
              to="/{-$locale}/packs"
              params={{ locale: param }}
              className="frost pill-btn inline-flex items-center text-sm transition [--bw:1px] [--icon-size:1rem] [--px:1.25rem] [--py:0.75rem] hover:bg-white/80 active:scale-[0.98] dark:hover:bg-white/10"
            >
              <span>{t.browsePacks}</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          <NativeCard t={t} />
          <SpecificCard t={t} />
          <ShareCard t={t} />
        </div>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 pb-20 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
        <div className="max-w-sm lg:order-last">
          <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{t.bentoNewtabTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">{t.bentoNewtabDesc}</p>
        </div>
        <div className="frost rounded-[20px] p-3">
          <img src="/newtab.webp" alt="" width={2048} height={1268} loading="lazy" className="w-full rounded-2xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:order-last lg:col-span-2">
          <ShotCard title={t.bentoSearchTitle} desc={t.bentoSearchDesc} src="/newtab-search.webp" />
          <ShotCard title={t.bentoWallpaperTitle} desc={t.bentoWallpaperDesc} src="/newtab-settings.webp" />
        </div>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-14">
        <div className="max-w-sm">
          <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{t.bentoCollectTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">{t.bentoCollectDesc}</p>
        </div>
        <div className="frost rounded-[20px] p-3">
          <img src="/collection.webp" alt="" width={2048} height={1269} loading="lazy" className="w-full rounded-2xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <ShotCard title={t.bentoXTitle} desc={t.bentoXDesc} src="/x-bookmarks.webp" />
          <ShotCard title={t.bentoAiTitle} desc={t.bentoAiDesc} src="/ai-organize.webp" />
        </div>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 pb-20 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
        <div className="max-w-sm lg:order-last">
          <h2 className="text-2xl font-medium tracking-tight md:text-3xl">{t.bentoCaptureTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">{t.bentoCaptureDesc}</p>
        </div>
        <div className="frost rounded-[20px] p-3">
          <img src="/capture-record.webp" alt="" width={2048} height={1269} loading="lazy" className="w-full rounded-2xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:order-last lg:col-span-2">
          <ShotCard title={t.bentoFullTitle} desc={t.bentoFullDesc} src="/capture-full.webp" />
          <ShotCard title={t.bentoRecordTitle} desc={t.bentoRecordDesc} src="/capture-options.webp" />
        </div>
      </section>

      {featured.length > 0 && (
        <section className="pb-16">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-medium tracking-tight">{t.featuredTitle}</h2>
            <Link
              to="/{-$locale}/packs"
              params={{ locale: param }}
              className="inline-flex items-center gap-1 text-sm text-lake hover:underline dark:text-slate-300"
            >
              {t.viewAll}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <PackCard key={p.code} pack={p} locale={param} t={t} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function CardText({ title, desc }: { title: string; desc: string }) {
  return (
    <div>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
    </div>
  );
}

const TAB_GROUPS = [
  { name: 'Dev', color: 'purple', tabs: ['github.com', 'vercel.com'] },
  { name: 'Design', color: 'pink', tabs: ['figma.com'] },
  { name: 'AI', color: 'cyan', tabs: ['claude.ai', 'chatgpt.com'] },
];

function NativeCard({ t }: { t: Dictionary }) {
  return (
    <div className="frost rise flex flex-col gap-6 rounded-[20px] p-6 sm:col-span-2" style={{ '--i': 3 } as React.CSSProperties}>
      <CardText title={t.bentoNativeTitle} desc={t.bentoNativeDesc} />
      <div className="overflow-hidden rounded-2xl bg-white/70 p-2 dark:bg-black/20">
        <div className="flex items-center gap-1.5 overflow-hidden">
          {TAB_GROUPS.map((g) => (
            <div key={g.name} className="flex shrink-0 items-center gap-1.5">
              <span
                className="rounded-md px-2 py-1 text-xs font-medium text-white"
                style={{ background: GROUP_HEX[g.color] }}
              >
                {g.name}
              </span>
              {g.tabs.map((tab) => (
                <span
                  key={tab}
                  className="rounded-lg border-b-2 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-sm dark:bg-white/10 dark:text-slate-300"
                  style={{ borderColor: GROUP_HEX[g.color] }}
                >
                  {tab}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SpecificCard({ t }: { t: Dictionary }) {
  const rows = [
    { pattern: 'chrome.com/docs', group: '文档', color: 'blue', hit: true },
    { pattern: 'chrome.com', group: '谷歌', color: 'green', hit: false },
  ];
  return (
    <div className="frost rise flex flex-col gap-5 rounded-[20px] p-6" style={{ '--i': 4 } as React.CSSProperties}>
      <CardText title={t.bentoSpecificTitle} desc={t.bentoSpecificDesc} />
      <ul className="space-y-2">
        {rows.map((r) => (
          <li
            key={r.pattern}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
              r.hit ? 'bg-white shadow-sm dark:bg-white/10' : 'text-slate-400'
            }`}
          >
            <span className="font-mono">{r.pattern}</span>
            <span className="flex items-center gap-1.5">
              {r.hit && <span className="text-lake dark:text-slate-300">{t.matched}</span>}
              <span className="size-2 rounded-full" style={{ background: GROUP_HEX[r.color] }} />
              {r.group}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ShareCard({ t }: { t: Dictionary }) {
  return (
    <div className="frost rise flex flex-col gap-5 rounded-[20px] p-6" style={{ '--i': 5 } as React.CSSProperties}>
      <CardText title={t.bentoShareTitle} desc={t.bentoShareDesc} />
      <div className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm dark:bg-white/10">
        <span className="font-mono text-lg tracking-[0.2em]">K7M2X9AB</span>
        <Copy className="size-4 text-lake dark:text-slate-300" />
      </div>
    </div>
  );
}

function ShotCard({ title, desc, src }: { title: string; desc: string; src: string }) {
  return (
    <div className="frost flex flex-col gap-5 rounded-[20px] p-6">
      <CardText title={title} desc={desc} />
      <img src={src} alt="" loading="lazy" className="w-full rounded-2xl" />
    </div>
  );
}
