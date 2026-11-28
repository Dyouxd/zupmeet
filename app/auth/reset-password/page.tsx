'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      else setMsg('⚠️ Abra o link de recuperação no mesmo navegador.');
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMsg('❌ ' + error.message);
    else { setMsg('✅ Senha atualizada! Redirecionando...'); setTimeout(() => router.push('/dashboard'), 1500); }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="glass p-8 w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 w-auto" />
          <h1 className="text-2xl font-bold text-center text-dyona-dark">Nova Senha</h1>
        </div>
        <input type="password" className="wash-input mb-4" placeholder="Nova senha (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required disabled={!ready} />
        <button className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark disabled:opacity-50">Atualizar Senha</button>
        {msg && <p className="mt-3 text-sm text-center text-dyona-dark">{msg}</p>}
      </form>
    </main>
  );
}