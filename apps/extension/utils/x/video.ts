export interface XVideoFile {
  url: string;
  postId?: string;
  index?: number;
}

export type XVideoReply = { ok: true; file: XVideoFile | null } | { ok: false };

/** 由后台通过 executeScript 在 X 的主世界执行，不能引用外部变量。 */
export function readXVideo(token: string): XVideoFile | null {
  const player = document.querySelector(`[data-tabyard-x-video-target="${token}"]`);
  if (!player) return null;

  interface PlayerProps {
    variants?: Array<{ type?: string; bitrate?: number; src?: string }>;
    videoId?: { type?: string; id?: string; index?: number };
  }
  interface Fiber {
    return?: Fiber;
    memoizedProps?: PlayerProps;
  }

  // blob: 播放地址来自 MediaSource。播放器的 React props 还保留了直接的 MP4 地址。
  const component = player.matches('[data-testid="videoComponent"]')
    ? player
    : player.querySelector('[data-testid="videoComponent"]') ?? player;
  const key = Object.keys(component).find((name) => name.startsWith('__reactFiber$'));
  let fiber = key ? (component as unknown as Record<string, Fiber>)[key] : undefined;
  for (let depth = 0; fiber && depth < 16; depth++, fiber = fiber.return) {
    const { variants, videoId } = fiber.memoizedProps ?? {};
    if (!Array.isArray(variants)) continue;
    let best: { url: string; bitrate: number } | undefined;
    for (const variant of variants) {
      if (variant?.type !== 'video/mp4' || typeof variant.src !== 'string') continue;
      const url = URL.parse(variant.src);
      if (!url || url.origin !== 'https://video.twimg.com' || url.username || url.password ||
          !url.pathname.endsWith('.mp4')) continue;
      const bitrate = typeof variant.bitrate === 'number' && Number.isFinite(variant.bitrate) ? variant.bitrate : 0;
      if (!best || bitrate > best.bitrate) best = { url: url.href, bitrate };
    }
    if (best) return {
      url: best.url,
      postId: videoId?.type === 'tweet' ? videoId.id : undefined,
      index: videoId?.index,
    };
  }

  const video = player.querySelector('video');
  const url = video?.currentSrc || video?.src;
  return url ? { url } : null;
}
