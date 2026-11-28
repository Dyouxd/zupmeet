export async function sendInviteEmail(to: string, fromName: string, roomName: string, inviteLink: string) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY!,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'MeetAI', email: process.env.BREVO_SENDER_EMAIL! },
      to: [{ email: to }],
      subject: `🎥 Convite: ${roomName}`,
      htmlContent: `
        <div style="font-family:Arial;padding:20px">
          <h2 style="color:#0052CC">MeetAI — Convite para reunião</h2>
          <p><strong>${fromName}</strong> convidou você para participar da reunião <strong>"${roomName}"</strong>.</p>
          <p>Clique no botão abaixo para entrar (basta informar seu nome):</p>
          <a href="${inviteLink}" style="background:#0052CC;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">Participar da Reunião</a>
          <p style="color:#888;font-size:12px;margin-top:20px">
            ⚖️ Ao participar você concorda com nossa política: proibido nudez, conteúdo ilegal e linguagem imprópria.
          </p>
        </div>`,
    }),
  });
  return await res.json();
}