import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/privacy')({
  head: () => ({
    meta: [{ title: '隐私政策 · Privacy Policy — Tabyard' }],
  }),
  component: Privacy,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-medium tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
    </section>
  );
}

function Privacy() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <p className="text-sm text-slate-500">最后更新：2026 年 11 月 29 日 · 适用产品：Tabyard Chrome 扩展</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">隐私政策</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Tabyard（以下简称"我们"）是一款 Chrome 扩展，可根据你自定义的规则将标签页自动归入 Chrome
        原生标签分组。本政策说明扩展会处理哪些数据。
      </p>

      <Section title="一、仅在本地处理的数据（不会离开你的设备）">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-ink dark:text-slate-100">标签页网址与标题</strong>：通过 <code>tabs</code>{' '}
            权限读取，在本地匹配你的分组规则（域名、路径、关键词、正则）。匹配过程完全在扩展内部完成，
            <strong className="text-ink dark:text-slate-100">我们不会将你的浏览记录传输到任何服务器</strong>。
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">你的规则与设置</strong>：保存在浏览器本地的扩展存储（<code>chrome.storage</code>）中。
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">截图、录屏与网页剪藏</strong>：仅在你主动操作时读取当前标签页的画面与页面内容，录屏时还会使用你开启的标签页声音、麦克风或摄像头。截图、录屏文件与收藏封面图只保存在本机浏览器存储中，由你自行预览、复制或下载，
            <strong className="text-ink dark:text-slate-100">不会上传到我们的服务器</strong>，封面图也不参与云同步。
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">新标签页（可选，默认关闭）</strong>：开启后，通过 <code>bookmarks</code>{' '}
            权限读取浏览器书签，用于在页面上展示；开启「搜索浏览历史」后，通过 <code>history</code>{' '}
            权限在本地检索历史记录。快捷方式、壁纸、本地上传的图片和页面设置只保存在本机，
            <strong className="text-ink dark:text-slate-100">不会上传到我们的服务器</strong>，也不参与云同步。
          </li>
        </ul>
        <p>
          新标签页还会在你使用相应功能时直接向第三方服务发起请求，这些请求不经过我们的服务器：搜索联想会把你输入的内容发送给当前选择的搜索引擎（可在新标签页设置中关闭）；
          添加快捷方式时会访问对应网站和 Google 图标服务以获取图标；壁纸会向必应、Lorem Picsum 或克利夫兰艺术博物馆获取图片。
        </p>
      </Section>

      <Section title="二、同步到服务器的数据（仅 Pro / 登录用户）">
        <p>如果你使用 GitHub / Google 登录并使用 Pro 功能，以下数据会同步到我们的后端 https://tabyard.jayden0.com（Cloudflare 基础设施）：</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>账号标识与邮箱（来自 OAuth，仅用于登录）；</li>
          <li>你的分组规则、扩展设置与收藏集（包括主动收藏的网址、标题、描述、封面图链接、已导入的 X 推文及文件夹，用于 Pro 多设备云同步）；</li>
          <li>你主动发布或分享的规则包（通过短码分享）。</li>
          <li>
            你在网站 MCP 页面生成的 MCP API key。我们只保存密钥的哈希。持有该密钥的程序可以读取并修改已同步的收藏和分组规则，每月最多 1000 次工具调用。密钥只完整显示一次，可随时作废。我们不会把这些数据发给模型服务商；是否把密钥交给某个客户端由你决定。
          </li>
        </ul>
        <p>云同步只处理你主动保存的收藏。X 抓取缓存保留在本机，导入收藏集后才参与同步。</p>
      </Section>

      <Section title="三、我们绝不做的事">
        <ul className="list-disc space-y-2 pl-5">
          <li>不出售、出租你的个人数据，也不把它交给广告或分析服务。你自己配置的 MCP 客户端，会用你提供的 API key 读取已同步的数据。</li>
          <li>不展示广告，不在扩展中使用第三方分析或追踪脚本；</li>
          <li>不将你的数据用于广告或用户画像。</li>
        </ul>
      </Section>

      <Section title="四、数据保留与删除">
        <p>
          同步的规则、设置与收藏集仅在账号有效期内保留。你可以随时在扩展设置中退出登录并删除云端数据，或联系我们要求彻底删除账号数据。
        </p>
        <p>
          当你生成收藏集分享链接时，我们会保存你填写的收藏集名称和预览中的标题、网址。任何拿到链接的人都能查看这份快照。你可以在生成链接的浏览器中撤销分享，撤销会删除服务器上的快照。
        </p>
      </Section>

      <Section title="五、安全">
        <p>数据传输全程使用 HTTPS/TLS 加密，后端存储访问权限受到严格限制。</p>
      </Section>

      <Section title="六、政策变更">
        <p>如本政策发生变更，我们会更新上方的"最后更新"日期，并酌情通过扩展或网站通知用户。</p>
      </Section>

      <Section title="七、联系我们">
        <p>
          网站：<a className="underline" href="https://tabyard.jayden0.com">https://tabyard.jayden0.com</a>
        </p>
      </Section>

      <hr className="my-12 border-slate-200 dark:border-slate-700" />

      <p className="text-sm text-slate-500">Last updated: November 29, 2026 · Applies to: Tabyard Chrome extension</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Tabyard ("we", "our") is a Chrome extension that automatically sorts your browser tabs into native Chrome tab
        groups based on rules you define. This policy explains what data the extension handles.
      </p>

      <Section title="1. Data processed locally (never leaves your device)">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-ink dark:text-slate-100">Tab URLs and page titles</strong>: read via the{' '}
            <code>tabs</code> permission to match your grouping rules (domain, path, keyword, regex). Matching
            happens entirely inside the extension on your device.{' '}
            <strong className="text-ink dark:text-slate-100">
              We do not transmit your browsing history to any server.
            </strong>
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">Your rules and settings</strong>: stored in the browser's
            local extension storage (<code>chrome.storage</code>).
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">Screenshots, recordings, and page clips</strong>: only when you
            start them, the extension reads the current tab's pixels and page content, plus the tab audio, microphone, or
            camera you turn on for a recording. Screenshots, recordings, and collection cover images stay in your browser's
            local storage for you to preview, copy, or download.{' '}
            <strong className="text-ink dark:text-slate-100">They are never uploaded to our servers</strong>, and cover
            images are not included in cloud sync.
          </li>
          <li>
            <strong className="text-ink dark:text-slate-100">New tab page (optional, off by default)</strong>: when on, the{' '}
            <code>bookmarks</code> permission lets the page show your browser bookmarks, and, if you turn on history
            search, the <code>history</code> permission lets it search your history locally. Shortcuts, wallpapers,
            uploaded images, and page settings stay in local storage,{' '}
            <strong className="text-ink dark:text-slate-100">are never uploaded to our servers</strong>, and are not
            part of cloud sync.
          </li>
        </ul>
        <p>
          The new tab page also contacts third-party services directly when you use the matching feature, never through
          our servers: search suggestions send what you type to the search engine you picked (can be turned off in new tab
          settings); adding a shortcut visits that site and Google's icon service to fetch its icon; wallpapers load
          images from Bing, Lorem Picsum, or the Cleveland Museum of Art.
        </p>
      </Section>

      <Section title="2. Data synced to our servers (Pro / signed-in users only)">
        <p>
          If you sign in (GitHub / Google OAuth) and use Pro features, the following syncs with our backend at
          https://tabyard.jayden0.com (Cloudflare infrastructure):
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Account identifier and email address (from OAuth, sign-in only);</li>
          <li>Your grouping rules, extension settings, and collection (saved URLs, titles, descriptions, cover image links, imported X posts, and folders, for Pro multi-device cloud sync);</li>
          <li>Rule packs you choose to publish or share (via short codes).</li>
          <li>
            The MCP API key you create on the website's MCP page. We store only a hash of the key. A program holding the key can read and change your synced collection and group rules, up to 1,000 tool calls per month. The full key is shown once and can be revoked. We do not send this data to model providers; you decide which client receives the key.
          </li>
        </ul>
        <p>
          Collection sync applies to links you choose to save. The X fetch cache stays on your device, and posts sync after you import them into your collection.
        </p>
      </Section>

      <Section title="3. What we never do">
        <ul className="list-disc space-y-2 pl-5">
          <li>We do not sell or rent your personal data, and we do not give it to advertising or analytics services. An MCP client you configure can read the synced data with the API key you give it.</li>
          <li>No ads, no third-party analytics or tracking scripts in the extension;</li>
          <li>We do not use your data for advertising or profiling.</li>
        </ul>
      </Section>

      <Section title="4. Retention and deletion">
        <p>
          Synced rules, settings, and collections are kept only while your account is active. You may sign out and delete cloud data
          anytime in the extension options, or contact us to request full deletion.
        </p>
        <p>
          When you create a collection share link, we store the collection name and a snapshot of the titles and web addresses shown in your preview.
          Anyone with the link can view it. You can revoke the link in the browser that created it to delete the snapshot from our servers.
        </p>
      </Section>

      <Section title="5. Security">
        <p>All data in transit is encrypted with HTTPS/TLS. Backend storage access is strictly restricted.</p>
      </Section>

      <Section title="6. Changes">
        <p>If this policy changes, we will update the "Last updated" date above and notify users where appropriate.</p>
      </Section>

      <Section title="7. Contact">
        <p>
          Website: <a className="underline" href="https://tabyard.jayden0.com">https://tabyard.jayden0.com</a>
        </p>
      </Section>
    </div>
  );
}
