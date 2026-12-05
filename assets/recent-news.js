// トップページのお知らせは、お知らせ一覧（news.html / news-en.html）の新しい順に3件を表示します。
// 一覧を読み込めないときは、HTML に書いてある3件をそのまま表示します。
const RECENT_NEWS_COUNT = 3;

async function refreshRecentNews() {
  if (!/^https?:$/.test(location.protocol)) return;
  const source = document.querySelector('[data-news-source]');
  const current = document.querySelector('[data-news-recent]');
  if (!source || !current) return;
  try {
    const response = await fetch(source.href);
    if (!response.ok) return;
    const archive = new DOMParser().parseFromString(await response.text(), 'text/html');
    const entries = archive.querySelector('.news-list');
    if (entries) current.replaceChildren(...Array.from(entries.children).slice(0, RECENT_NEWS_COUNT));
  } catch {
    // 読み込めなかったときは HTML の内容のまま
  }
}
refreshRecentNews();
