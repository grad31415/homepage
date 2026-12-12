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
    if (entries) {
      const box = current.closest('.news-window');
      const offset = box.scrollTop;
      current.replaceChildren(...entries.children);
      box.scrollTop = offset;
      current.dispatchEvent(new Event('news-updated', { bubbles: true }));
    }
  } catch {
    // 読み込めなかったときは HTML の内容のまま
  }
}
refreshRecentNews();
