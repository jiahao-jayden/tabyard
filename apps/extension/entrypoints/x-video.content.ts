import { browser, type Browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { downloadBlob } from '@/utils/clip/download';
import { resolveXLabels } from '@/utils/x/labels';
import type { XVideoReply } from '@/utils/x/video';
import '@/assets/x-video.css';

const PLAYER = '[data-testid="videoPlayer"], [data-testid="videoComponent"]';
const VIDEO_MENU_ITEM = '[data-testid="copyVideoLinkAtCurrentTimeContextMenuItem"], [data-testid="postVideoContextMenuItem"]';
const TARGET_ATTR = 'data-tabyard-x-video-target';
type DownloadStatus = 'progress' | 'success' | 'message';

function readVideoBlob(response: Response, onProgress: (percent: number | null) => void): Promise<Blob> {
  const total = Number(response.headers.get('content-length'));
  if (!response.body || !Number.isSafeInteger(total) || total <= 0) {
    onProgress(null);
    return response.blob();
  }

  let received = 0;
  let percent: number | null = 0;
  onProgress(percent);
  const body = response.body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      received += chunk.byteLength;
      const next = received > total ? null : Math.min(99, Math.floor(received / total * 100));
      if (next !== percent) {
        percent = next;
        onProgress(percent);
      }
      controller.enqueue(chunk);
    },
  }));
  return new Response(body, { headers: { 'content-type': 'video/mp4' } }).blob();
}

export default defineContentScript({
  matches: ['https://x.com/*', 'https://twitter.com/*'],
  async main(ctx) {
    let { language } = await browser.storage.local.get('language');
    if (ctx.isInvalid) return;

    const getLabels = () => resolveXLabels(language, document.documentElement.lang).xVideo;
    const onLanguageChanged = (changes: Record<string, Browser.storage.StorageChange>, area: string) => {
      if (area === 'local' && changes.language) language = changes.language.newValue;
    };
    browser.storage.onChanged.addListener(onLanguageChanged);

    const status = document.createElement('div');
    status.setAttribute('data-tabyard-x-video-status', '');
    const liquid = document.createElement('div');
    liquid.setAttribute('data-tabyard-x-video-liquid', '');
    liquid.setAttribute('aria-hidden', 'true');
    const statusRow = document.createElement('div');
    statusRow.setAttribute('data-tabyard-x-video-row', '');
    statusRow.setAttribute('aria-hidden', 'true');
    const statusText = document.createElement('span');
    const percentText = document.createElement('span');
    percentText.setAttribute('data-tabyard-x-video-percent', '');
    statusRow.append(statusText, percentText);
    const success = document.createElement('div');
    success.setAttribute('data-tabyard-x-video-success', '');
    success.setAttribute('aria-hidden', 'true');
    const announcement = document.createElement('span');
    announcement.id = 'tabyard-x-video-status-label';
    announcement.setAttribute('role', 'status');
    const progress = document.createElement('progress');
    progress.setAttribute('aria-labelledby', announcement.id);
    progress.max = 100;
    progress.hidden = true;
    status.append(liquid, statusRow, success, announcement, progress);
    document.body.append(status);
    let statusTimeout: number | undefined;
    let downloading = false;
    let menuButton: HTMLButtonElement | undefined;
    let stopWatching: (() => void) | undefined;
    let removeItem: (() => void) | undefined;

    const showStatus = (text: string, state: DownloadStatus, duration?: number) => {
      clearTimeout(statusTimeout);
      status.dataset.state = state;
      status.setAttribute('data-visible', '');
      announcement.textContent = text;
      progress.hidden = state !== 'progress';
      if (state === 'success') success.textContent = text;
      else statusText.textContent = text;
      if (state === 'message') percentText.textContent = '';
      if (duration) statusTimeout = ctx.setTimeout(() => {
        status.removeAttribute('data-visible');
        announcement.textContent = '';
      }, duration);
    };

    const showProgress = (percent: number | null) => {
      status.toggleAttribute('data-indeterminate', percent === null);
      status.style.setProperty('--tabyard-x-video-fill', `${percent ?? 0}%`);
      if (percent === null) progress.removeAttribute('value');
      else progress.value = percent;
      percentText.textContent = percent === null ? '' : `${percent}%`;
    };

    const download = async (player: Element) => {
      const labels = getLabels();
      downloading = true;
      const token = crypto.randomUUID();
      player.setAttribute(TARGET_ATTR, token);
      showStatus(labels.preparing, 'progress');
      showProgress(null);
      try {
        const reply: XVideoReply | undefined = await browser.runtime.sendMessage({ type: 'x-video-resolve', token });
        if (ctx.isInvalid) return;
        if (!reply?.ok) throw new Error('Could not read the X video player');
        const { file } = reply;
        const url = typeof file?.url === 'string' ? URL.parse(file.url) : null;
        if (!url || url.origin !== 'https://video.twimg.com' || url.username || url.password ||
            !url.pathname.endsWith('.mp4')) {
          showStatus(labels.unavailable, 'message', 5000);
          return;
        }
        const response = await fetch(url, { credentials: 'omit', redirect: 'error', signal: ctx.signal });
        if (response.status !== 200 || response.headers.get('content-type')?.split(';')[0] !== 'video/mp4') {
          await response.body?.cancel();
          throw new Error('Unexpected X video response');
        }
        showStatus(labels.downloading, 'progress');
        const blob = await readVideoBlob(response, showProgress);
        if (ctx.isInvalid) return;
        if (!blob.size) throw new Error('Empty X video');

        const postId = typeof file?.postId === 'string' && /^\d{1,25}$/.test(file.postId) ? file.postId : '';
        const index = typeof file?.index === 'number' && Number.isSafeInteger(file.index) && file.index >= 0 && file.index < 100
          ? `-${file.index + 1}` : '';
        downloadBlob(blob, postId ? `x-${postId}${index}.mp4` : 'x-video.mp4');
        showProgress(100);
        showStatus(labels.downloadReady, 'success', 1800);
      } catch {
        if (ctx.isValid) showStatus(labels.failed, 'message', 5000);
      } finally {
        player.removeAttribute(TARGET_ATTR);
        downloading = false;
        if (menuButton) menuButton.disabled = false;
      }
    };

    ctx.addEventListener(window, 'contextmenu', (event) => {
      stopWatching?.();
      removeItem?.();
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      const player = event.target.closest(PLAYER);
      if (!player) return;

      // X 把播放器菜单挂在页面的浮层中。只处理本次右键新打开的视频菜单。
      const existing = new Set(document.querySelectorAll(VIDEO_MENU_ITEM));
      const observer = new MutationObserver(() => {
        const nativeItem = Array.from(document.querySelectorAll(VIDEO_MENU_ITEM)).find((item) => !existing.has(item));
        const menu = nativeItem?.closest<HTMLElement>('[role="menu"]');
        const dropdown = nativeItem?.closest('[data-testid="Dropdown"]');
        if (!menu || !dropdown || !nativeItem) return;
        stopWatching?.();

        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('role', 'menuitem');
        button.setAttribute('data-tabyard-x-video', '');
        button.className = nativeItem.className;
        const label = nativeItem.querySelector('span');
        if (label) {
          const { color, font } = getComputedStyle(label);
          button.style.color = color;
          button.style.font = font;
        }
        const labels = getLabels();
        const title = document.createElement('span');
        title.textContent = labels.download;
        const provider = document.createElement('span');
        provider.id = 'tabyard-x-video-provider';
        provider.textContent = labels.provider;
        button.setAttribute('aria-label', labels.download);
        button.setAttribute('aria-describedby', provider.id);
        button.append(title, provider);
        button.disabled = downloading;
        button.onclick = (click) => {
          if (!click.isTrusted || downloading) return;
          click.stopPropagation();
          // 走 X 菜单自己的 Escape 处理，确保浮层和焦点同时关闭。
          menu.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', bubbles: true }));
          void download(player);
        };
        dropdown.append(button);
        menuButton = button;

        const top = menu.style.top;
        const overflow = menu.getBoundingClientRect().bottom - window.innerHeight + 8;
        if (top.endsWith('px') && overflow > 0) menu.style.top = `${Math.max(8, parseFloat(top) - overflow)}px`;
        removeItem = () => {
          button.remove();
          menuButton = undefined;
          if (menu.isConnected && top.endsWith('px') && overflow > 0) menu.style.top = top;
          removeItem = undefined;
        };
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const timeout = ctx.setTimeout(() => stopWatching?.(), 1000);
      stopWatching = () => {
        observer.disconnect();
        clearTimeout(timeout);
        stopWatching = undefined;
      };
    }, { capture: true });

    ctx.onInvalidated(() => {
      browser.storage.onChanged.removeListener(onLanguageChanged);
      stopWatching?.();
      removeItem?.();
      status.remove();
    });
  },
});
