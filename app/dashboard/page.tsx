'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function formatLines(text: string): string[] {
  return (text || '')
    .replace(/\r/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\*\*/g, '')
    .replace(/^\s*\|?\s*[-:\s]+[-: |\s]+\s*$/gm, '')
    .replace(/\|/g, '  •  ')
    .split('\n').map((l) => l.trim()).filter(Boolean);
}

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [roomName, setRoomName] = useState('');
  const [vis, setVis] = useState('private');
  const [summaries, setSummaries] = useState<any[]>([]);
  const [scheduled, setScheduled] = useState<any[]>([]);
  const [viewSum, setViewSum] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/auth/login');
      else {
        setUser(data.session.user);
        supabase.from('summaries').select('*').eq('owner_id', data.session.user.id).order('created_at', { ascending: false }).then(({ data: s }) => setSummaries(s || []));
        supabase.from('scheduled_meetings').select('*').eq('host_id', data.session.user.id).order('scheduled_at', { ascending: true }).then(({ data: m }) => setScheduled(m || []));
      }
    });
  }, []);

  function downloadDoc(s: any) {
    const lines = formatLines(s.summary);
    const html = `<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Resumo ${s.room}</title></head><body><h1>Resumo Analítico — Sala ${s.room}</h1><p>${new Date(s.created_at).toLocaleString('pt-BR')}</p>${lines.map((l) => `<p>${l}</p>`).join('')}</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `resumo-${s.room}-${new Date(s.created_at).toLocaleDateString('pt-BR').replace(/\//g, '-')}.doc`;
    a.click();
  }

  function downloadPdf(s: any) {
    const lines = formatLines(s.summary);
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><meta charset="utf-8"><title>Resumo ${s.room}</title><style>body{font-family:Georgia,serif;margin:40px;color:#1A1A2E}h1{font-size:22px}p{font-size:14px;line-height:1.6;margin:6px 0}.meta{color:#666;font-size:12px}</style></head><body><h1>📊 Resumo Analítico — Sala ${s.room}</h1><p class="meta">${new Date(s.created_at).toLocaleString('pt-BR')}</p>${lines.map((l) => `<p>${l}</p>`).join('')}<script>window.onload=()=>window.print()</script></body></html>`);
    w.document.close();
  }

  const byDate = summaries.reduce((acc: any, s) => { const d = new Date(s.created_at).toLocaleDateString('pt-BR'); (acc[d] = acc[d] || []).push(s); return acc; }, {});

  if (!user) return <p className="p-8 text-center text-white">Carregando...</p>;

  return (
    <main className="min-h-screen">
      <header className="glass sticky top-0 z-30 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3"><img src="/zupmeet-logo.png" alt="ZupMeet" className="h-9 w-auto" /><h1 className="text-xl font-bold text-dyona-dark">ZupMeet Dashboard</h1></div>
        <div className="flex items-center gap-4">
          <Link href="/profile" className="text-sm font-semibold text-dyona-purpleDark hover:underline">👤 Meu Perfil</Link>
          <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))} className="text-sm font-semibold text-dyona-purpleDark hover:underline">Sair</button>
        </div>
      </header>

      <section className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">⚡ Iniciar Reunião Imediata</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input className="wash-input" placeholder="Nome da sala" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
            <select value={vis} onChange={(e) => setVis(e.target.value)} className="wash-input sm:w-48">
              <option value="private">🔒 Privada (aprovar)</option>
              <option value="public">🔓 Pública (direto)</option>
            </select>
            <button onClick={() => { const n = roomName.trim(); if (!n) return; const code = Math.random().toString(36).slice(2, 8); router.push(`/meeting/${encodeURIComponent(n.toLowerCase().replace(/\s+/g, '-') + '-' + code)}`); }} className="px-6 py-3 bg-dyona-purple text-white rounded-lg font-bold whitespace-nowrap">Iniciar Agora</button>
          </div>
        </div>

        <Link href="/schedule" className="block glass p-6 hover:bg-white/70 transition">
          <div className="flex items-center justify-between"><div><h2 className="text-lg font-bold mb-1 text-dyona-dark">📅 Agendar Reunião Futura</h2><p className="text-sm text-dyona-dark/70">Programe data, horário e convide por e-mail.</p></div><span className="text-3xl text-dyona-purple">→</span></div>
        </Link>

        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">📅 Minhas Reuniões Agendadas</h2>
          {scheduled.length === 0 ? <p className="text-sm text-dyona-dark/60">Nenhuma reunião agendada.</p> : (
            <div className="space-y-3">{scheduled.map((s) => { const past = new Date(s.scheduled_at) < new Date(); return (
              <div key={s.id} className={`border rounded-lg p-4 ${past ? 'bg-white/40 opacity-60' : 'bg-white/60 border-dyona-purple/30'}`}>
                <div className="flex justify-between items-start"><div><h3 className="font-bold text-dyona-purpleDark">{s.title}</h3><p className="text-xs text-dyona-dark/70 mt-1">📆 {new Date(s.scheduled_at).toLocaleString('pt-BR')} • ⏱️ {s.duration_minutes} min</p></div>
                <button onClick={() => router.push(`/meeting/${s.room}`)} disabled={past} className={`px-4 py-2 rounded-lg font-bold text-sm ${past ? 'bg-gray-300 text-gray-500' : 'bg-dyona-purple text-white'}`}>{past ? 'Encerrada' : 'Entrar'}</button></div>
              </div> ); })}</div>
          )}
        </div>

        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-1 text-dyona-dark">📊 Meus Resumos Analíticos</h2>
          <p className="text-xs text-dyona-dark/60 mb-4">Somente os seus resumos aparecem aqui. Clique em "Ver" para abrir um resumo específico.</p>
          {summaries.length === 0 && <p className="text-sm text-dyona-dark/60">Nenhum resumo ainda. Entre em uma reunião e clique em 📊.</p>}
          {Object.entries(byDate).map(([date, list]: any) => (
            <div key={date} className="mb-4">
              <h3 className="text-sm font-bold text-dyona-purpleDark mb-2">🗓️ {date}</h3>
              <div className="space-y-2">
                {list.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between bg-white/60 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-sm font-semibold text-dyona-dark">Sala: {s.room}</p>
                      <p className="text-xs text-dyona-dark/60">{new Date(s.created_at).toLocaleTimeString('pt-BR')}</p>
                    </div>
                    <button onClick={() => setViewSum(s)} className="px-4 py-2 bg-dyona-purple text-white rounded-lg text-sm font-bold">👁 Ver</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {viewSum && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setViewSum(null)}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h3 className="font-bold text-dyona-dark">📊 Sala: {viewSum.room}</h3>
                <p className="text-xs text-gray-500">{new Date(viewSum.created_at).toLocaleString('pt-BR')}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => downloadPdf(viewSum)} className="px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-bold">⬇ PDF</button>
                <button onClick={() => downloadDoc(viewSum)} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold">⬇ DOC</button>
                <button onClick={() => setViewSum(null)} className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold">✕</button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto space-y-2">
              {formatLines(viewSum.summary).map((l, i) => (
                <p key={i} className={`text-sm text-gray-800 ${l.endsWith(':') ? 'font-bold text-dyona-purpleDark mt-3' : l.startsWith('•') ? 'pl-4' : ''}`}>{l}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}