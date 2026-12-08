// Cloudflare Worker：お問い合わせフォームの受け口（/api/contact）だけを担当します。
// それ以外のページ（HTML/CSS/画像）は Cloudflare が dist/ から直接配信します（wrangler.jsonc の assets）。
// 受け取った内容は、メール送信サービス Resend の API を使って、あなたのメールアドレスへ送ります。
//
// Cloudflare の「Variables and Secrets」（実行時）に、次の名前で登録します。
//   RESEND_API_KEY      … Resend のAPIキー（シークレット）
//   CONTACT_TO_EMAIL    … 通知を受け取るメールアドレス
//   CONTACT_FROM_EMAIL  … （任意）送信元。未設定なら Resend のテスト用アドレスを使います

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max);
// 件名に改行を混ぜて悪用されないよう、改行は空白に置き換える
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ');

async function handleContact(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();

  // ハニーポット：入力されていたらボットとみなし、成功を装って破棄する
  if (clip(form.get('website'), 100)) return new Response('ok');

  // 個人情報の取扱いへの同意（フォームのチェック欄）がない送信は受け付けない
  if (form.get('agree') !== 'on') return new Response('同意が必要です', { status: 400 });

  const title = clip(form.get('title'), 100);
  const name = clip(form.get('name'), 100);
  const contact = clip(form.get('contact'), 200);
  const message = clip(form.get('message'), 3000);
  if (!title || !name || !contact || !message) return new Response('入力が足りません', { status: 400 });

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL) return new Response('受付先が未設定です', { status: 500 });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL || 'Contact Form <onboarding@resend.dev>',
      to: [env.CONTACT_TO_EMAIL],
      subject: oneLine(`【お問い合わせ】${title}`),
      text: `タイトル: ${title}\nお名前: ${name}\n連絡先: ${contact}\n\n内容:\n${message}\n\n（個人情報の取扱い・外国にある事業者への提供に同意済み）\n`,
    }),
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
