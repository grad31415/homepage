// トップページのお知らせ枠（スクロールできる枠）に、お知らせ一覧（news.html / news-en.html）の全件を表示します。
// 一覧を読み込めないときは、HTML に書いてある内容をそのまま表示します。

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
    if (entries) current.replaceChildren(...entries.children);
  } catch {
    // 読み込めなかったときは HTML の内容のまま
  }
}
refreshRecentNews();
