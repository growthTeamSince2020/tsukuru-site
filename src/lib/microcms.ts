// microCMS の REST API を fetch で呼ぶだけの小さな取得関数。
// 環境変数が未設定のときはサンプルデータを返すので、microCMS の準備前でもビルドできます。

const domain = import.meta.env.MICROCMS_SERVICE_DOMAIN;
const apiKey = import.meta.env.MICROCMS_API_KEY;

export type News = {
  id: string;
  title: string;
  body: string; // リッチエディタのHTML
  publishedAt: string; // microCMS が自動で持つ公開日時
};

export type AppItem = {
  id: string;
  name: string;
  purpose: string; // 目的
  usage: string; // 用途
  price?: number | null; // 0または空 = 無料
  url?: string; // ストア等のリンク
};

const SAMPLE_NEWS: News[] = [
  { id: 'sample-1', 
    title: 'サイトをつくりはじめました', 
    body: '<p>サンプルのお知らせです。microCMSを設定すると本物の記事に置き換わります。</p>', 
    publishedAt: '2026-10-01T00:00:00.000Z' },
];
const SAMPLE_APPS: AppItem[] = [
  { id: 'sample-a', name: 'やることタイマー', purpose: '集中したい時間を区切る', usage: '作業・勉強のおともに', price: 0 },
  { id: 'sample-b', name: '単語帳ギルド', purpose: '語彙をコツコツ育てる', usage: '毎日の学習に', price: 480 },
];

async function fetchList<T>(endpoint: string, fallback: T[]): Promise<T[]> {
  if (!domain || !apiKey) {
    console.warn(`[microCMS] 環境変数が未設定のため ${endpoint} はサンプルデータを使います`);
    return fallback;
  }
  const res = await fetch(
    `https://${domain}.microcms.io/api/v1/${endpoint}?limit=100&orders=-publishedAt`,
    { headers: { 'X-MICROCMS-API-KEY': apiKey } },
  );
  if (!res.ok) throw new Error(`microCMS ${endpoint} の取得に失敗: ${res.status}`);
  const json = await res.json();
  return json.contents as T[];
}

export const getNews = () => fetchList<News>('news', SAMPLE_NEWS);
export const getApps = () => fetchList<AppItem>('apps', SAMPLE_APPS);

export const formatDate = (iso: string) =>
  new Date(iso)
    .toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' })
    .replaceAll('/', '.');

// 金額が未入力（空）のときも落ちないよう、0円または空＝無料として扱います
export const isFree = (price?: number | null) => !price;
export const formatPrice = (price?: number | null) => (isFree(price) ? '無料' : `¥${Number(price).toLocaleString('ja-JP')}`);
