'use client';
import { useState } from 'react';

export default function InviteLink({ room, hostName }: { room: string; hostName: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  const link = `${site}/meeting/${room}?guest=1`;
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);

  async function copy() { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }

  async function sendEmail() {
    if (!email.trim()) { setMsg('Digite um e-mail.'); return; }
    setSending(true); setMsg('');
    try {
      const r = await fetch('/api/invites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, hostName, guestEmails: [email.trim()], link }) });
      const d = await r.json();
      setMsg(d.ok ? '✅ Convite enviado por e-mail!' : '❌ ' + (d.error || 'Falha ao enviar.'));
    } catch { setMsg('❌ Erro de conexão.'); }
    setSending(false);
  }

  return (
    <div className="p-4 space-y-3">
      <p className="text-sm text-white/70">Quem abrir o link só precisa digitar o nome para entrar.</p>
      <div className="bg-white/10 rounded-lg p-3 text-xs break-all text-white/80">{link}</div>
      <div className="flex gap-2">
        <button onClick={copy} className="flex-1 py-2 bg-dyona-purple text-white rounded-lg font-bold text-sm">{copied ? '✅ Copiado!' : '📋 Copiar link'}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent('Entre na minha reunião ZupMeet: ' + link)}`} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#25D366] text-white rounded-lg font-bold text-sm text-center">WhatsApp</a>
      </div>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail do convidado" className="w-full rounded-lg px-3 py-2 bg-white/10 text-white placeholder-white/40 text-sm outline-none" />
      <button onClick={sendEmail} disabled={sending} className="w-full py-2 bg-dyona-purpleDark text-white rounded-lg font-bold text-sm disabled:opacity-50">{sending ? 'Enviando...' : '✉️ Enviar por e-mail'}</button>
      {msg && <p className="text-sm text-center text-white/80">{msg}</p>}
    </div>
  );
}