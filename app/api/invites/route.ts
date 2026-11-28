import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { room, hostName, guestEmails, scheduledAt, title } = body;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const inviteLink = `${baseUrl}/meeting/${room}?guest=1`;

  const results = [];

  for (const guestEmail of guestEmails || []) {
    const code = Math.random().toString(36).slice(2, 10);
    
    await supabaseAdmin.from('invites').insert({
      room,
      code,
      host_name: hostName,
      guest_email: guestEmail,
    });

    // Enviar e-mail via Brevo
    try {
      const emailRes = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY!,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'MeetAI', email: process.env.BREVO_SENDER_EMAIL || 'noreply@meetai.com' },
          to: [{ email: guestEmail }],
          subject: scheduledAt ? `📅 Convite: ${title}` : `🎥 Convite: ${room}`,
          htmlContent: `
            <div style="font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto">
              <h2 style="color:#0052CC">${scheduledAt ? '📅 Reunião Agendada' : '🎥 Convite para Reunião'}</h2>
              <p><strong>${hostName}</strong> convidou você para participar${scheduledAt ? ` da reunião "${title}"` : ''}.</p>
              ${scheduledAt ? `<p style="background:#f0f0f0;padding:10px;border-radius:8px">📆 <strong>Data:</strong> ${new Date(scheduledAt).toLocaleString('pt-BR')}</p>` : ''}
              <p style="margin:20px 0">Clique no botão abaixo para participar (basta informar seu nome):</p>
              <a href="${inviteLink}" style="background:#0052CC;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:bold">Participar da Reunião</a>
              <p style="color:#888;font-size:12px;margin-top:30px;border-top:1px solid #eee;padding-top:15px">
                ⚖️ Ao participar você concorda com nossa política de uso: proibido nudez, conteúdo ilegal e linguagem imprópria.
              </p>
            </div>
          `,
        }),
      });
      results.push({ email: guestEmail, status: emailRes.ok ? 'sent' : 'failed' });
    } catch (e) {
      results.push({ email: guestEmail, status: 'error', error: String(e) });
    }
  }

  return NextResponse.json({ inviteLink, results });
}