import { defineConfig } from 'astro/config';

// 静的サイトとして出力します（dist/ に完成品ができる）。
// ★公開後に、実際のサイトのURLへ書き換えてください（検索エンジン向けの正規URLに使われます）。
export default defineConfig({
  site: 'https://tsukuru-site.growthteammanageuser.workers.dev/',
  output: 'static',
});
