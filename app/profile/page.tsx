'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/auth/login');
      else {
        setUser(data.session.user);
        setPhone(data.session.user.user_metadata?.phone || '');
      }
    });
  }, []);

  async function savePhone() {
    setSaving(true); setMsg('');
    const { error } = await supabase.auth.updateUser({ data: { phone } });
    setSaving(false);
    setMsg(error ? '❌ ' + error.message : '✅ Telefone atualizado!');
  }

  async function savePassword() {
    if (!password) return;
    setSaving(true); setMsg('');
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false); setPassword('');
    setMsg(error ? '❌ ' + error.message : '✅ Senha atualizada!');
  }

  if (!user) return <p className="p-8 text-center text-white">Carregando...</p>;

  return (
    <main className="min-h-screen">
      <header className="glass sticky top-0 z-30 px-6 py-4 flex items-center gap-3">
        <Link href="/dashboard" className="wash-btn !w-auto px-4">← Voltar</Link>
        <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-9 w-auto" />
        <h1 className="text-xl font-bold text-dyona-dark">Meu Perfil</h1>
      </header>

      <section className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">👤 Dados da conta</h2>
          <div className="space-y-2 text-dyona-dark">
            <p><span className="font-semibold">Nome:</span> {user.user_metadata?.full_name || '—'}</p>
            <p><span className="font-semibold">E-mail:</span> {user.email}</p>
          </div>
        </div>

        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">📱 Telefone</h2>
          <input type="tel" className="wash-input mb-3" placeholder="+5511999999999" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button onClick={savePhone} disabled={saving} className="px-5 py-2 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark disabled:opacity-50">Salvar telefone</button>
        </div>

        <div className="glass p-6">
          <h2 className="text-lg font-bold mb-3 text-dyona-dark">🔒 Alterar senha</h2>
          <input type="password" className="wash-input mb-3" placeholder="Nova senha (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} />
          <button onClick={savePassword} disabled={saving || !password} className="px-5 py-2 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark disabled:opacity-50">Salvar senha</button>
        </div>

        {msg && <div className="glass p-4 text-center font-semibold text-dyona-dark">{msg}</div>}
      </section>
    </main>
  );
}