# つくる部サイト（Astro ＋ microCMS ＋ Cloudflare Workers）

トップ／インフォメーション／アプリ一覧／わたしたち／お問い合わせ の5ページの静的サイトです。
くわしい手順は、一緒にお渡しした「構築手順書」を見てください。

## フォルダの中身
- `src/` … サイト本体（ページ、部品、見た目）。`src/config.ts` でサイト名、`src/pages/about.astro` でメンバー紹介を変えられます
- `worker/index.ts` … お問い合わせフォームの受け口（Slackへ転送）
- `wrangler.jsonc` … Cloudflareへの公開設定（`name` は Cloudflare 側の名前と同じにする）
- `.env.example` … microCMSの接続情報の書き方見本（コピーして `.env` を作る。`.env` は公開されません）

## 前のZIPからの変更点
以前のZIPは Cloudflare Pages 用でした。Cloudflare が新規プロジェクトには Workers を勧めているため、Workers 用に作り直しています。古いZIPは使わないでください。

## 動作確認の状況
- お問い合わせ受け口（`worker/index.ts`）と金額・日付の表示処理は、疑似データで動作テスト済み
- Astroのビルド、Cloudflareへの公開、microCMSとの接続は、作成環境がネットワークに繋がらず未確認
