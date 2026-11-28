import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { hostName, guestEmails, link, room } = await req.json();
  const key = process.env.BREVO_API_KEY;
  const sender = process.env.BREVO_SENDER_EMAIL;
  if (!key || !sender) return NextResponse.json({ ok: false, error: 'Brevo não configurado no servidor.' });
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: { name: 'ZupMeet', email: sender },
        to: (guestEmails || []).map((e: string) => ({ email: e })),
        subject: `${hostName} convidou você para uma reunião`,
        htmlContent: `<div style="font-family:sans-serif"><h2>Você foi convidado 🎥</h2><p><b>${hostName}</b> convidou você para a sala <b>${room}</b>.</p><p><a href="${link}" style="background:#7B61FF;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">Entrar na reunião</a></p><p style="color:#888;font-size:12px">Ou copie: ${link}</p></div>`,
      }),
    });
    if (!res.ok) { const t = await res.text(); return NextResponse.json({ ok: false, error: 'Brevo: ' + t }); }
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ ok: false, error: String(e) }); }
}