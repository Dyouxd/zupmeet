import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { to, text } = await req.json();
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_PHONE_NUMBER;

  if (!sid || !token || !from) {
    return NextResponse.json({ sent: false, reason: 'Twilio não configurado' });
  }

  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ To: to, From: from, Body: text }),
    });
    const data = await res.json();
    return NextResponse.json({ sent: res.ok, data });
  } catch (e) {
    return NextResponse.json({ sent: false, error: String(e) });
  }
}