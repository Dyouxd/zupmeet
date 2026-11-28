'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg('❌ ' + error.message);
    else router.push('/dashboard');
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleLogin} className="glass p-8 w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 w-auto" />
          <h1 className="text-2xl font-bold text-center text-dyona-dark">Entrar no ZupMeet</h1>
        </div>
        <p className="text-sm text-dyona-dark/60 text-center mb-6">Reuniões virtuais com assistente de IA</p>
        <input type="email" className="wash-input mb-3" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="wash-input mb-2" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <div className="text-right mb-4">
          <Link href="/auth/forgot-password" className="text-xs text-dyona-purpleDark hover:underline">Esqueci minha senha</Link>
        </div>
        <button className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark">Entrar</button>
        {msg && <p className="mt-3 text-sm text-center text-red-600">{msg}</p>}
        <p className="mt-4 text-center text-sm text-dyona-dark">Não tem conta? <Link href="/auth/register" className="text-dyona-purpleDark font-semibold">Cadastrar</Link></p>
      </form>
    </main>
  );
}