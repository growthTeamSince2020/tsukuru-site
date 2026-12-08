// Cloudflare Worker：お問い合わせフォームの受け口（/api/contact）だけを担当します。
// それ以外のページ（HTML/CSS/画像）は Cloudflare が dist/ から直接配信します（wrangler.jsonc の assets）。
// 受け取った内容は Slack の Incoming Webhook に転送します（通知先は仮置き）。
// 環境変数 CONTACT_WEBHOOK_URL は Cloudflare の「Variables and Secrets」（実行時）に登録します。

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  CONTACT_WEBHOOK_URL?: string;
}

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max);

async function handleContact(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();

  // ハニーポット：入力されていたらボットとみなし、成功を装って破棄する
  if (clip(form.get('website'), 100)) return new Response('ok');

  const title = clip(form.get('title'), 100);
  const name = clip(form.get('name'), 100);
  const contact = clip(form.get('contact'), 200);
  const message = clip(form.get('message'), 3000);
  if (!title || !name || !contact || !message) return new Response('入力が足りません', { status: 400 });

  if (!env.CONTACT_WEBHOOK_URL) return new Response('受付先が未設定です', { status: 500 });

  const text = `📩 お問い合わせ\n*タイトル*: ${title}\n*お名前*: ${name}\n*連絡先*: ${contact}\n*内容*:\n${message}`;
  const res = await fetch(env.CONTACT_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  return res.ok ? new Response('ok') : new Response('送信に失敗しました', { status: 502 });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request); // 念のため：API以外は静的ファイルに任せる
  },
};
