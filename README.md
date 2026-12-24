# homepage

## PDF の追加方法

- 「制作物」は `recommended/` に、発表スライドは `materials/` に、ノートや配布資料は `handouts/` に追加します。
- サブフォルダも対象です。例：`materials/workshop/example.pdf`。
- PDF を置くだけで [資料ページ](https://grad31415.github.io/homepage/resources.html) に出ます（`.PDF` も対象）。
  日本語、空白、`#`、`&` を含むファイル名にも対応しています。
- タイトルと一言説明は `_data/pdfs.yml` に書きます。
  `recommended` が「制作物」、`slides` が「発表スライド」、`notes` が「ノート」で、書いた順に並びます。
  ここに書いていない PDF は、ファイル名のまま一覧の最後に出ます。
  `title_en` と `note_en` を書くと[英語版](https://grad31415.github.io/homepage/resources-en.html)に使われます。
- 日英の PDF を一つにまとめるときは、日本語版の項目に `translation` を追加し、その下に英訳の `file`、`pages`、`bytes`、`tex_zip` を書きます。ページの表示言語に合わせてメインの PDF が切り替わります。
- 「制作物」に Web アプリを載せるときは、`file` の代わりに `url` を書きます。英語版のリンクは `url_en` で指定できます。
- `pages` にページ数を書くと、説明の1行目に「12ページ」のように出ます。
- `bytes` に PDF のバイト数を書くと、資料一覧に KB または MB で表示します。
  PDF を差し替える際は `bytes` を更新するか、行を削除してください。
  未指定のサイト内 PDF は、リンクが画面に入るとブラウザが HEAD リクエストでサイズを確認します。
  サイズが取得できない場合は表示を省きます。
- PDF と同じフォルダに同じ名前の `.tex`（例：`foo.pdf` と `foo.tex`）を置くと、
  説明の下に TeX ソースのダウンロードリンクが自動で付きます。
- 複数の TeX ファイルや画像をまとめて配布する場合は、ZIP を置き、`tex_zip` にリポジトリのトップからのパスを指定します。
- `video` に動画の URL を書くと、説明の下に「解説動画（YouTube）」のリンクが付きます。
- ノートは `handouts/` 直下のフォルダごとにタブになります。
  タブの名前と順番は `_data/pdfs.yml` の `categories` で決めます
  （例：`handouts/Lie Algebra/` は「Lie代数」、英語版では「Lie algebras」）。
  タブ名の横に、そのフォルダにある PDF の件数を自動表示します。
  最初は一覧を閉じ、タブをクリックしたときだけ、そのフォルダの PDF を表示します。
  別のタブをクリックすると一覧を切り替え、同じタブを再クリックすると閉じます。
  フォルダ内のサブフォルダも同じタブに含み、`handouts/` 直下の PDF は「その他」にまとめます。
- GitHub でアップロードし、`main` にコミットすると、GitHub Pages のビルド完了後に一覧が更新されます。
  削除・移動・名前変更も、次のビルドで反映されます。

## Peskin Schroeder 問題解説

手書きノートの PDF は `handouts/Peskin問題解説/` に置きます。
TeX で組んだ PDF は `assets/peskin-tex/` に置き、`_data/pdfs.yml` の同じ問題の `tex_note` に
`file`、`pages`、`bytes` を書きます。解説動画の横に「手書きノート」「TeXノート」のリンクが並び、
タブの件数は1問につき1件のままです。TeX 版がない問題では、タイトルから手書きノートを開けます。

「問題解説」タブでは、`15` で第15章、`15.2` でその問題だけを表示します。
`handouts/Peskin問題解説/` にある PDF のタイトル（例：`Problem 15.2`）か
ファイル名（例：`PeskinP15.2.pdf`）から問題番号を読み取り、同じ番号は1問として数えます。
番号のない PDF は検索欄が空のときだけ表示し、集計には含めません。
`_data/pdfs.yml` の各問題に `difficulty: 1` ～ `3` を指定すると、ページ数の横に難易度（★）が表示されます。
検索と難易度の絞り込みは併用できます。初期表示は問題番号順です。
`youtube_date: "2026-12-12"` のように YouTube 動画の概要欄の日付を入力すると、作成日として表示されます。新着順ではこの日付が新しい問題から並びます。
同じ作成日なら問題番号順で、作成日がない問題は最後に並びます。

## トップページのお知らせ

トップページのお知らせ枠は高さが決まったスクロール枠で、`news.html`（英語版は `news-en.html`）の全件が新しい順に出ます。
お知らせを足すときは `news.html` と `news-en.html` の一覧の先頭に追加してください。
JavaScript が使えない環境のために、`index.html` と `index-en.html` の枠にも同じ内容を書いておくと確実です。

## GitHub Pages

このサイトは GitHub Pages 標準の Jekyll ビルドを使います。
リポジトリの **Settings → Pages** で、**Deploy from a branch**、
ブランチ **main**、フォルダ **/ (root)** を選んでください。
すでにこの設定で公開していれば、変更は不要です。

`resources.html` と `resources-en.html` は Jekyll の `site.static_files` から
一覧を生成します。ブラウザから GitHub API を呼び出す必要はありません。
ローカルで HTML を直接開く場合はテンプレートが処理されないため、
確認には Jekyll のビルドが必要です。

サイトの公開先を変える場合は、`_config.yml` の `url` と `baseurl` を更新します。
