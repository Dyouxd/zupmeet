'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [roomName, setRoomName] = useState('');
  const [summaries, setSummaries] = useState<any[]>([]);
  const [scheduled, setScheduled] = useState<any[]>([]);
  const router = useRouter();
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { if (!data.session) router.push('/auth/login'); else setUser(data.session.user); });
    supabase.from('summaries').select('*').order('created_at', { ascending: false }).then(({ data }) => setSummaries(data || []));
    supabase.from('scheduled_meetings').select('*').order('scheduled_at', { ascending: true }).then(({ data }) => setScheduled(data || []));
  }, []);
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
          <div className="flex gap-3">
            <input className="wash-input" placeholder="Nome da sala" value={roomName} onChange={(e) => setRoomName(e.target.value)} />
            <button onClick={() => roomName.trim() && (() => { const n = roomName.trim(); const code = Math.random().toString(36).slice(2, 8); router.push(`/meeting/${encodeURIComponent(n.toLowerCase().replace(/\s+/g, '-') + '-' + code)}`); })()} className="px-6 py-3 bg-dyona-purple text-white rounded-lg font-bold whitespace-nowrap">Iniciar Agora</button>
          </div>
        </div>
        <Link href="/schedule" className="block glass p-6 hover:bg-white/70 transition">
          <div className="flex items-center justify-between"><div><h2 className="text-lg font-bold mb-1 text-dyona-dark">📅 Agendar Reunião Futura</h2><p className="text-sm text-dyona-dark/70">Programe data, horário e convide por e-mail.</p></div><span className="text-3xl text-dyona-purple">→</span></div>
        </Link>
        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">📅 Próximas Reuniões</h2>
          {scheduled.length === 0 ? <p className="text-sm text-dyona-dark/60">Nenhuma reunião agendada.</p> : (
            <div className="space-y-3">{scheduled.map((s) => { const past = new Date(s.scheduled_at) < new Date(); return (
              <div key={s.id} className={`border rounded-lg p-4 ${past ? 'bg-white/40 opacity-60' : 'bg-white/60 border-dyona-purple/30'}`}>
                <div className="flex justify-between items-start"><div><h3 className="font-bold text-dyona-purpleDark">{s.title}</h3><p className="text-xs text-dyona-dark/70 mt-1">📆 {new Date(s.scheduled_at).toLocaleString('pt-BR')} • ⏱️ {s.duration_minutes} min</p></div>
                <button onClick={() => router.push(`/meeting/${s.room}`)} disabled={past} className={`px-4 py-2 rounded-lg font-bold text-sm ${past ? 'bg-gray-300 text-gray-500' : 'bg-dyona-purple text-white'}`}>{past ? 'Encerrada' : 'Entrar'}</button></div>
              </div> ); })}</div>
          )}
        </div>
        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">📊 Resumos Analíticos</h2>
          {summaries.length === 0 && <p className="text-sm text-dyona-dark/60">Nenhum resumo ainda. Participe de uma reunião e clique em "📊 Resumo".</p>}
          {summaries.map((s) => (<div key={s.id} className="border-t border-white/40 py-3"><p className="font-semibold text-dyona-purpleDark">Sala: {s.room}</p><p className="text-xs text-dyona-dark/60">{new Date(s.created_at).toLocaleString('pt-BR')}</p><p className="text-sm whitespace-pre-wrap mt-1 text-dyona-dark/90">{s.summary}</p></div>))}
        </div>
      </section>
    </main>
  );
}