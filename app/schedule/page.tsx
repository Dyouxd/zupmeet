'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Schedule() {
  const [user, setUser] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('60');
  const [guestEmails, setGuestEmails] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/auth/login');
      else setUser(data.session.user);
    });
  }, []);

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg('');
    const roomSlug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    const scheduledAt = `${date}T${time}:00`;
    const { error } = await supabase.from('scheduled_meetings').insert({
      title, description, scheduled_at: scheduledAt, duration_minutes: parseInt(duration),
      host_id: user.id, host_name: user.user_metadata?.full_name || user.email, host_email: user.email,
      room: roomSlug, guest_emails: guestEmails.split(',').map((e) => e.trim()).filter(Boolean),
    });
    setLoading(false);
    if (error) { setMsg('❌ Erro: ' + error.message); }
    else {
      setMsg('✅ Reunião agendada com sucesso!');
      if (guestEmails.trim()) {
        await fetch('/api/invites', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room: roomSlug, hostName: user.user_metadata?.full_name || user.email,
            guestEmails: guestEmails.split(',').map((e) => e.trim()).filter(Boolean), scheduledAt, title }),
        });
      }
      setTimeout(() => router.push('/dashboard'), 2000);
    }
  }

  if (!user) return <p className="p-8 text-center text-white">Carregando...</p>;

  return (
    <main className="min-h-screen">
      <header className="glass sticky top-0 z-30 px-6 py-4 flex justify-between items-center border-b border-white/20 rounded-none">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="wash-btn !w-auto px-4">← Voltar</Link>
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-9 w-auto" />
          <h1 className="text-xl font-bold text-dyona-dark">Agendar Reunião</h1>
        </div>
        <span className="text-sm text-dyona-dark/70">👤 {user.email}</span>
      </header>

      <form onSubmit={handleSchedule} className="max-w-2xl mx-auto p-6 space-y-4">
        <div className="glass p-6 border border-white/40">
          <h2 className="text-lg font-bold mb-4 text-dyona-dark">Detalhes da Reunião</h2>
          <label className="block mb-3">
            <span className="text-sm font-semibold text-dyona-dark">Título *</span>
            <input className="wash-input mt-1" placeholder="Ex: Reunião de planejamento Q1" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label className="block mb-3">
            <span className="text-sm font-semibold text-dyona-dark">Descrição</span>
            <textarea className="wash-input mt-1" rows={3} placeholder="Pauta, objetivos, links importantes..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <label><span className="text-sm font-semibold text-dyona-dark">Data *</span>
              <input type="date" className="wash-input mt-1" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required /></label>
            <label><span className="text-sm font-semibold text-dyona-dark">Horário *</span>
              <input type="time" className="wash-input mt-1" value={time} onChange={(e) => setTime(e.target.value)} required /></label>
          </div>
          <label className="block mb-3">
            <span className="text-sm font-semibold text-dyona-dark">Duração (minutos)</span>
            <select className="wash-input mt-1" value={duration} onChange={(e) => setDuration(e.target.value)}>
              <option value="15">15 minutos</option><option value="30">30 minutos</option>
              <option value="60">1 hora</option><option value="90">1h30</option><option value="120">2 horas</option>
            </select>
          </label>
          <label className="block mb-3">
            <span className="text-sm font-semibold text-dyona-dark">Convidados (e-mails separados por vírgula)</span>
            <input className="wash-input mt-1" placeholder="joao@email.com, maria@email.com" value={guestEmails} onChange={(e) => setGuestEmails(e.target.value)} />
            <p className="text-xs text-dyona-dark/60 mt-1">Os convidados receberão um e-mail com o link da reunião.</p>
          </label>
        </div>
        <button type="submit" disabled={loading} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg hover:bg-blue-700 disabled:opacity-50 shadow-lg">
          {loading ? 'Agendando...' : '📅 Confirmar Agendamento'}
        </button>
        {msg && <div className={`p-4 rounded-lg text-center font-semibold ${msg.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{msg}</div>}
      </form>
    </main>
  );
}