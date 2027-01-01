# Markdown Preview Lab

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/)

[English README](README.md)

Markdownを外部へ送信せず、GitHub / Qiita / Zenn 風の見え方を比較しながら編集し、投稿先ごとの互換性も確認できる単一HTMLエディタです。

## 🚀 デモ

### [GitHub PagesでMarkdown Preview Labを開く](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/)

GitHub Pagesから最初のHTMLを読み込んだ後、Markdownの編集・プレビュー・互換性チェック・自動保存・ファイル読み込み・保存はブラウザー内で処理されます。入力したMarkdownがアプリからサーバーへ送信されることはありません。

![Markdownのレンダリングスタイルを並べて比較するMarkdown Preview Lab](assets/screenshot.png)

## 主な機能

- 左にMarkdown、右にリアルタイムプレビュー
- GitHub / Qiita / Zenn 風のプレビュースタイル
- Standard / Minimal / Print スタイル
- Custom CSSプレビュー
- 2種類のスタイルを同時に表示する比較モード
- **編集欄 + Preview A + Preview B の3ペイン連動スクロール**
- GitHub / Qiita / Zenn ごとの簡易互換度スコア
- 投稿先によって挙動が変わりやすい記法を警告
- 互換性警告をクリックして該当Markdown行へ移動
- LocalStorageへの自動保存と下書き自動復元
- 初回サンプルと、未編集時だけ表示される **「新規作成」** 導線
- 長文編集用の大きな編集ダイアログ
- 太字・斜体・見出し・リンク・コード・リストの入力補助
- 元に戻す・やり直す
- ファイル選択またはドラッグ&ドロップでMarkdown / テキストを読み込み
- 出力ファイル名を指定して `.md` 保存
- `.md` 拡張子を自動補完
- Markdownをクリップボードへコピー
- 1つのHTML内で日本語・英語を切り替え
- スマートフォン専用の「編集 / プレビュー / 比較」切替
- SVG faviconをHTML内に埋め込み
- CDNなし・外部ランタイムライブラリなし

## すぐに使う

### Webで使う

[デモを開く](https://ttomohisa.github.io/htmlapps-markdown-preview-lab/)だけで利用できます。インストールやアカウント登録は不要です。

### HTMLをダウンロードして使う

1. リポジトリの [`dist/index.html`](https://github.com/ttomohisa/htmlapps-markdown-preview-lab/blob/main/dist/index.html) を開き、**Download raw file** から保存します。
2. 最新のChromiumベースのブラウザー、Firefox、Safariなどで開きます。
3. そのままMarkdownを書き始めます。下書きはブラウザーのLocalStorageへ自動保存されます。

実行時にPython、Node.js、ローカルWebサーバー、外部CDNは不要です。

### リポジトリからビルドして使う（advance）

1. このリポジトリをダウンロードまたはクローンします。
2. Windowsで `build-standalone.bat` をダブルクリックするか、PowerShellから `build-standalone.ps1` を実行します。
3. 完全内包版が `dist/index.html` に生成されます。
4. 自己解凍形式の配布版は `dist/index.self-extract.html` に生成されます。
5. 生成されたHTMLを好きな場所へコピーして、ブラウザーで直接開けます。

このアプリには外部ランタイム依存がないため、ビルド時にサードパーティーライブラリを取得する必要もありません。

## 使い方

1. 左側の編集欄にMarkdownを書きます。
2. GitHub、Qiita、Zennなどのプレビュースタイルを選びます。
3. **表示 → 比較** に切り替えると、2種類のプレビューを同時表示できます。
4. **スクロール同期** を有効にしておくと、編集欄と2つの比較プレビューが連動します。
5. 下部の互換度スコアと警告を確認します。
6. 出力ファイル名を入力し、**保存** を押してMarkdownファイルをダウンロードします。

### 最初のサンプルについて

初回起動時は、主なMarkdown記法や比較機能をすぐ試せるようにサンプルが表示されます。

- サンプルをまだ編集していない状態では **「新規作成」** を押すと空の編集欄から始められます。
- サンプルをそのまま編集し始めると、「サンプル表示中」の案内は自動的に消えます。
- すでにLocalStorageへ保存された下書きがある場合は、サンプルではなく前回の内容を復元します。

### 比較モード

同じMarkdownが投稿先によってどのように見えるかを確認するためのモードです。

- Preview AとPreview Bで別々のスタイルを選択できます。
- 編集欄、Preview A、Preview Bの**どこをスクロールしても、残り2つが文書内の進捗率に合わせて追従**します。
- 個別に確認したい場合は **スクロール同期** をオフにできます。

### 互換性チェック

GitHub、Qiita、Zennで扱いが異なりやすいMarkdown記法を簡易解析します。プラットフォーム固有ブロック、数式、HTML、タスクリストなど、投稿前に確認したい箇所を見つけるための補助機能です。

表示されるパーセンテージは独自ルールによる目安です。公式の互換度ではなく、各サービスで完全に同じ表示になることを保証するものでもありません。

### 入力欄を大きくする

Markdown欄の見出しにある拡大アイコンを押すと、長文を編集しやすい大きな編集ダイアログが開きます。入力内容は元の編集欄へリアルタイムに同期され、閉じたあともカーソル位置を引き継ぎます。

### キーボード操作

| ショートカット | 操作 |
| --- | --- |
| `Tab` | Markdown編集欄へスペース2個を挿入 |
| `Ctrl` / `⌘` + `B` | 選択範囲を太字記法で囲む。未選択時は `bold` を挿入して選択 |
| `Ctrl` / `⌘` + `I` | 選択範囲を斜体記法で囲む。未選択時は `italic` を挿入して選択 |
| `Ctrl` / `⌘` + `S` | 現在の出力ファイル名でMarkdownを保存 |
| `Esc` | ブラウザー標準のdialog操作で開いているダイアログを閉じる |

書式ショートカットは、通常・拡大どちらの編集欄でもフォーカス中に使えます。ツールバーと同じ記法を挿入し、既存記法の解除は行いません。Alt/Shiftとの組み合わせや文字変換中の入力は処理せず、押し続けても記法を重ねて挿入しません。ツールバーのすべての書式操作と書式ショートカットは、直前に入力した文章も含めて、Undoで書式適用前の内容へ戻せます。

## 対応する主なMarkdown

組み込みレンダラーでは、よく使うMarkdownを中心に以下へ対応しています。

- 見出し
- 段落・改行
- 太字・斜体
- リンク
- インラインコード・コードブロック
- 番号付き・番号なしリスト
- 引用
- 水平線
- テーブル
- タスクリスト
- 画像
- 互換性チェック用の一部拡張記法

外部URLの画像は、通信防止のため実画像を読み込まずプレースホルダーとして表示します。

## GitHub / Qiita / Zenn風プレビューについて

GitHub、Qiita、Zennモードは、それぞれのサービスの公式レンダラーを内包したものではなく、**見た目と代表的な記法を比較するための近似プレビュー**です。

1つのブラウザー画面でタイポグラフィ・余白・一般的なMarkdownの表示・移植時の注意点を確認することを目的としています。表示の完全一致が必要な場合は、公開前に実際の投稿先でも最終確認してください。

## GitHub Pagesで公開する

このリポジトリには、単一HTMLをビルド・検証して `dist/` をGitHub Pagesへ公開するワークフローが含まれています。

1. リポジトリ名を `htmlapps-markdown-preview-lab` としてGitHubへプッシュします。
2. **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選択します。
3. `main` ブランチへプッシュするか、Actions画面からPages用ワークフローを手動実行します。
4. ビルド成功後、`https://ttomohisa.github.io/htmlapps-markdown-preview-lab/` で公開されます。

GitHub Pagesがまだ有効になっていない場合、同梱ワークフローはビルド自体を失敗扱いにせず、Workflow Summaryへ初回設定手順を表示します。

## 開発とビルド

```text
.
├─ src/index.template.html       # アプリ本体のソーステンプレート
├─ index.html                    # そのまま開ける単一HTML版
├─ app.config.json               # アプリ情報・ビルド設定
├─ dependencies.json             # ランタイム依存一覧（現在は空）
├─ build-standalone.bat          # Windows用ビルド入口
├─ build-standalone.ps1          # 単一HTMLビルダー
├─ scripts/
│  ├─ check-repository.ps1       # リポジトリ・ビルド検証
│  ├─ build-self-extract.ps1     # 自己解凍形式の生成
│  ├─ verify-standalone.ps1      # 単一HTML検証
│  └─ verify-self-extract.ps1    # 自己解凍版検証
├─ dist/
│  ├─ index.html                 # GitHub Pages公開用の生成物
│  └─ index.self-extract.html    # 自己解凍形式の生成物
└─ .github/workflows/
   ├─ build-standalone.yml       # ビルド検証
   └─ deploy-pages.yml           # GitHub Pages公開
```

`src/index.template.html` を編集した後は、以下で検証・再ビルドできます。

```powershell
./scripts/check-repository.ps1
```

リポジトリチェックでは、テンプレートで必須としているファイル構成を確認し、単一HTMLを再生成したうえで検証処理を実行します。

## プライバシーと通信防止

単一HTML版は、Markdownの内容を端末内に留めることを前提にしています。

- Content Security Policyに `connect-src 'none'` を設定
- CDNや外部ランタイムJavaScriptライブラリを使用しない
- 下書きは現在のブラウザーのLocalStorageへ保存
- Markdown内の外部画像URLへアクセスせず、プレビューではプレースホルダー表示
- GitHub Pages版では最初のHTML配信は発生しますが、入力したMarkdown本文をアプリがアップロードすることはありません

完全にネットワークを切って利用する場合は、`index.html` または生成済みの `dist/index.html` をローカルで開いてください。

## LocalStorageについて

自動保存はブラウザー内だけで行われます。以下には注意してください。

- サイトデータやブラウザーデータを削除すると、自動保存された下書きも消える場合があります。
- LocalStorageは重要な文書のバックアップ代わりにはなりません。
- 残したいMarkdownは定期的に **保存** して `.md` ファイルとして保管してください。
- ローカルHTML版とGitHub Pages版は保存元のOriginが異なるため、LocalStorageの下書きも別管理になる場合があります。

## 制限事項

- GitHub / Qiita / Zenn風プレビューは近似であり、公式レンダラーと表示が異なる場合があります。
- 互換度スコアは簡易判定のため、誤検出や未検出が発生する可能性があります。
- すべてのサービス固有Markdown拡張を再現することは目的としていません。
- 外部通信を禁止しているため、Markdown内のリモート画像は読み込みません。
- 非常に大きなMarkdownでは、端末性能によってリアルタイムプレビューが重くなる場合があります。
- LocalStorageの容量や保持条件はブラウザーや利用モードによって異なります。

## 使用ライブラリ

現在、**外部ランタイムライブラリへの依存はありません**。

| ライブラリ | バージョン | ライセンス | 用途 |
| --- | ---: | --- | --- |
| なし | — | — | Markdown解析・プレビュー・比較・互換性チェック・UIを単一HTML内で実装 |

リポジトリ内の通知事項は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) を確認してください。

## コントリビューション

バグ報告や機能提案はGitHub Issuesからお願いします。開発への参加方法は [CONTRIBUTING.md](CONTRIBUTING.md) を確認してください。

## ライセンス

Copyright © 2026 ttomohisa

このプロジェクトは [MIT License](LICENSE) で公開されています。

### 編集欄のキーボード検証
`scripts/check-repository.ps1` は、追加依存なしの `node tests/editor-formatting.cjs` を実行します。4種類のHTMLで実際のアプリ関数とイベント接続を検証し、書式ショートカット・Undo/Redoの区切り・拡大欄との同期・LocalStorage保存データ・リピートや修飾キーや文字変換の除外・従来のTab/保存操作を確認します。このNode検証は、実ブラウザーのフォーカス・レイアウト・IME入力・標準キーボード動作を再現するものではありません。

Tabで空白2文字を挿入し、Shift+Tabで編集欄からフォーカスを移動できます。`scripts/check-repository.ps1` 後、既存のNode.js用Playwright環境で `node tests/editor-tab.cjs` を実行します。環境が外部にある場合は `NODE_PATH` にnode_modulesを指定します。`PLAYWRIGHT_BROWSER_CHANNEL` の既定値は `msedge` です。両生成HTMLを直接開いて編集・Undo/Redo・自動保存・ダウンロード・キーボード移動を検証します。

### リンク描画の回帰テスト

`scripts/check-repository.ps1` は PowerShell と Node.js 18 以降を使い、ビルド・単体HTML検証・追加依存なしのリンク描画テストを実行します。ビルドはルートの `markdown-preview-lab.html` も更新し、ソースと両方の `dist` HTML の内容一致を確認します。描画テストだけを再実行する場合は、ビルド後に `node tests/inline-links.cjs` を実行してください。

### 保存と復旧について（v1.0.5）

Markdown本文・適用済みのCustom CSS・表示設定・ファイル名を、利用中のブラウザーのLocalStorageへ自動保存します。**保存が失敗した場合は、スマートフォンでも警告を表示**します。保存済みデータを読み込めない場合、元のデータを勝手に上書きしません。現在の文章を .md ファイルとして保存してから、画面の案内に従って再試行または上書きを選んでください。

**「保存」と「コピー」で取り出せるのはMarkdown本文のみ**です。プレビューHTML、Custom CSS、表示設定、Undo履歴は .md には入りません。残しておきたいCSSは別途控えてください。ファイル読み込みは5 MB以下のMarkdownまたはテキストに対応します。読み込み中に文章を編集した場合は、古い読み込み結果で上書きせず取りやめます。読み込み直前の編集内容はUndoで戻せます。

Custom CSSのリセットは確認画面を表示します。適用済みCSSと入力途中のCSSが対象で、Markdown本文は消えません。英語に切り替えると、まだ編集していない初回サンプルだけが英語になります。自分で入力した文章は変更しません。

追加の回帰テストは `node tests/audit-regressions.cjs` で実行できます。既存テストと合わせて `scripts/check-repository.ps1` から実行されます。実ブラウザーの操作確認を省略できるものではありません。

### スマートフォンでの表示（v1.0.5）

スマホではヘッダーがスクロールに追従しません。上部の説明文は残し、重複する見出しと「完全ローカル処理」の案内だけを非表示にして、説明文とカードの間に16pxの余白を設け、ツールの操作領域を広くしました。「スクロール同期」は横書きのまま表示します。コピー・元に戻す・やり直すボタンのアイコン位置も調整しています。

「投稿先の互換性チェック」は、GitHub・Qiita・Zennのスコア（%）を表示したまま、詳細だけ初期状態で閉じます。「詳細を見る」から指摘内容を開閉できます。

### マージ後のリリース

PRがmainへマージされると、`.github/workflows/release-on-main.yml` がテストと単一HTMLビルドを確認したうえで、`app.config.json` の `version` から `v<version>` 形式のタグとGitHub Releaseを作成します。すでに公開済みのバージョンは重複作成しません。GitHub Releaseには通常版とself-extract版のHTMLを添付します。マージ操作はリポジトリ管理者が行います。

### 余白とカードの見直し（v1.0.5）

アプリ本体の余白と要素間隔を8px単位に揃えました。編集画面と互換性チェックは外枠で区切り、内側のボタンやスコア表示では枠線・影を抑えています。GitHub・Qiita・Zenn風プレビュー内の文章間隔は、各表示スタイルを保つため変更していません。

### スマホのファイル操作バー（v1.0.5）

スマホ幅375px以上では、開く・ファイル名・保存・コピー・元に戻す・やり直すを1行に並べます。374px以下では、開く／ファイル名／保存とコピー／元に戻す／やり直すの2行に分け、ボタンがばらばらに折り返されないようにしています。操作ボタンのタップ領域は40px四方以上を確保し、ファイル名欄は利用できる幅に合わせて伸縮します。

### 見出し一覧と検索・置換（v1.1.0）

PCでは編集欄の「文書ツール」ボタンから、スマートフォンでは「編集／プレビュー／比較」タブの横にある文書ツールボタンから、「見出し一覧」と「検索・置換」を開けます。パネルを閉じれば編集欄の高さが戻ります。

- **見出し一覧**：`#` ～ `######` で書かれた見出しを表示します。選択すると本文の該当行へ移動します。コードブロック、先頭のFront Matter、数式ブロック、Zennのmessageブロック内は見出しとして扱いません。最大500件を表示します。
- **検索・置換**：通常の文字列として検索し、前／次の一致箇所へ移動できます。大文字・小文字を区別する設定もあります。1件ずつ置換、またはすべて置換ができます。正規表現検索には対応していません。一致箇所が5,000件を超える場合は全件置換を無効にします。
- **Undo**：置換操作を元に戻せます。検索する文字と置換する文字は自動保存の対象ではありません。Markdownの変更内容だけがこれまでどおり自動保存されます。

PCでは `Ctrl + F` / `⌘ + F` で検索タブを開けます（アプリの検索がブラウザーのページ内検索に優先します）。拡大編集を開いている場合も、そこに入力した文章を残して検索画面へ切り替えます。ESCキーでパネルを閉じます。

検索・置換パネルの「前へ」「次へ」は検索欄の右側にある矢印アイコンから操作します。矢印はボタン枠をなくし、置換・すべて置換も枠のない文字ボタンに整理しました。操作機能やUndoの動作は従来と変わりません。

## バージョンとライセンス

ヘルプの「アプリ情報」で、このファイルの版、生成日時（UTC）、本体のライセンス全文とソースコードの入手先を確認できます。画面幅が820px以下のときも同じ場所から開けます。「バージョン情報をコピー」に含まれるのは公開ビルド情報だけです。入力内容やファイル名は含みません。

## v1.1.1

コード例の言語名を濃くし、プレビューで読みやすくしました。

## v1.1.2

編集していないタブを閉じても、別タブで保存した文章は残ります。直前の入力が未保存なら離れる前に書き込みます。プレビューをキーボードでスクロールでき、チェック項目の名前も読み取れます。

## v1.1.3

通常画面と拡大画面で、複数行をまとめて入力したときに同じプレビューを何度も作り直す処理を省きました。本文や表示スタイルの変更はすぐに反映し、入力内容は従来どおり自動保存します。

## v1.1.4

編集欄から Shift+Tab で「プレビューに移動」を選び、Enter で本文を変えずにプレビューに移れます。比較表示でも左右のプレビューに名前を付け、キーボードでスクロールできるようにしました。Tab だけを押すと従来どおり空白が2つ入ります。

## v1.1.5

スクロール同期を有効にした比較表示で、プレビューを動かすと表示位置が先頭に戻る場合がある問題を修正しました。
