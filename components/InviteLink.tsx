'use client';
import { useState } from 'react';

export default function InviteLink({ room, hostName }: { room: string; hostName: string }) {
  const [link, setLink] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  async function createInvite() {
    const res = await fetch('/api/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room, hostName, guestEmail: email || undefined }),
    });
    const data = await res.json();
    setLink(data.inviteLink);
    setMsg(email ? '✉️ Convite enviado por e-mail (Brevo)!' : '✅ Link criado!');
  }

  return (
    <div className="p-4 space-y-3">
      <h3 className="font-bold">🔗 Convidar (sem cadastro)</h3>
      <p className="text-xs text-gray-500">Quem abrir o link só precisa digitar o nome para entrar.</p>
      <input className="w-full p-2 border rounded-lg text-sm" placeholder="E-mail do convidado (opcional)" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button onClick={createInvite} className="w-full py-2 bg-primary text-white rounded-lg font-bold text-sm">Gerar Convite</button>
      {link && (
        <div className="bg-gray-100 p-2 rounded text-xs break-all">
          {link}
          <button onClick={() => { navigator.clipboard.writeText(link); setMsg('📋 Copiado!'); }} className="block mt-2 text-primary font-bold">Copiar link</button>
        </div>
      )}
      {msg && <p className="text-sm text-green-600">{msg}</p>}
    </div>
  );
}