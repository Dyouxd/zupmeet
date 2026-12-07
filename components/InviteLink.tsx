'use client';
import { useState } from 'react';

export default function InviteLink({ room, hostName }: { room: string; hostName: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  const priv = `${site}/meeting/${room}?guest=1`;
  const pub = `${site}/meeting/${room}?guest=1&acc=1`;
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState<'priv' | 'pub'>('priv');
  const [msg, setMsg] = useState('');
  const [copied, setCopied] = useState('');
  const [sending, setSending] = useState(false);
  const link = kind === 'priv' ? priv : pub;

  async function copy(l: string, tag: string) { await navigator.clipboard.writeText(l); setCopied(tag); setTimeout(() => setCopied(''), 1500); }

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
    <div className="p-4 space-y-4 overflow-y-auto h-full">
      <div className="bg-white/5 rounded-lg p-3 space-y-2">
        <p className="text-sm font-bold text-yellow-300">🔒 Convite privado</p>
        <p className="text-xs text-white/60">Quem receber precisa ser <b>aceito por um admin</b> para entrar.</p>
        <div className="bg-white/10 rounded p-2 text-xs break-all text-white/80">{priv}</div>
        <div className="flex gap-2">
          <button onClick={() => copy(priv, 'priv')} className="flex-1 py-2 bg-dyona-purple text-white rounded-lg font-bold text-xs">{copied === 'priv' ? '✅ Copiado!' : '📋 Copiar'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent('Convite privado ZupMeet: ' + priv)}`} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#25D366] text-white rounded-lg font-bold text-xs text-center">WhatsApp</a>
        </div>
      </div>
      <div className="bg-white/5 rounded-lg p-3 space-y-2">
        <p className="text-sm font-bold text-dyona-green">🔓 Convite público</p>
        <p className="text-xs text-white/60">Quem receber <b>entra direto</b>, sem aprovação.</p>
        <div className="bg-white/10 rounded p-2 text-xs break-all text-white/80">{pub}</div>
        <div className="flex gap-2">
          <button onClick={() => copy(pub, 'pub')} className="flex-1 py-2 bg-dyona-purple text-white rounded-lg font-bold text-xs">{copied === 'pub' ? '✅ Copiado!' : '📋 Copiar'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent('Convite público ZupMeet: ' + pub)}`} target="_blank" rel="noreferrer" className="flex-1 py-2 bg-[#25D366] text-white rounded-lg font-bold text-xs text-center">WhatsApp</a>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xs text-white/60">Enviar por e-mail:</p>
        <select value={kind} onChange={(e) => setKind(e.target.value as any)} className="w-full rounded-lg px-3 py-2 bg-white/10 text-white text-sm outline-none">
          <option value="priv">🔒 Privado (precisa aprovação)</option>
          <option value="pub">🔓 Público (entra direto)</option>
        </select>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail do convidado" className="w-full rounded-lg px-3 py-2 bg-white/10 text-white placeholder-white/40 text-sm outline-none" />
        <button onClick={sendEmail} disabled={sending} className="w-full py-2 bg-dyona-purpleDark text-white rounded-lg font-bold text-sm disabled:opacity-50">{sending ? 'Enviando...' : '✉️ Enviar por e-mail'}</button>
        {msg && <p className="text-sm text-center text-white/80">{msg}</p>}
      </div>
    </div>
  );
}