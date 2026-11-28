'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setMsg('');
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name, phone } },
    });
    setLoading(false);
    if (error) { setMsg('❌ ' + error.message); return; }

    // SMS desativado por enquanto (Twilio não configurado)
// Quando configurar, descomente o bloco abaixo:
/*
if (phone) {
  try {
    await fetch('/api/sms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: phone, text: `Bem-vindo(a) ao ZupMeet, ${name}! Seu cadastro foi criado com sucesso.` }),
    });
  } catch {}
}
*/
    setMsg('✅ Conta criada! Verifique seu e-mail e faça login.');
    setTimeout(() => router.push('/auth/login'), 2000);
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleRegister} className="glass p-8 w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 w-auto" />
          <h1 className="text-2xl font-bold text-center text-dyona-dark">Criar Conta ZupMeet</h1>
        </div>
        <p className="text-sm text-dyona-dark/60 text-center mb-6">Reuniões virtuais com assistente de IA</p>
        <input className="wash-input mb-3" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" className="wash-input mb-3" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="tel" className="wash-input mb-3" placeholder="Celular (com DDI, ex: +5511999999999)" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input type="password" className="wash-input mb-4" placeholder="Senha (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        <button disabled={loading} className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark disabled:opacity-50">{loading ? 'Criando...' : 'Cadastrar'}</button>
        {msg && <p className="mt-3 text-sm text-center text-dyona-dark">{msg}</p>}
        <p className="mt-4 text-center text-sm text-dyona-dark">Já tem conta? <Link href="/auth/login" className="text-dyona-purpleDark font-semibold">Entrar</Link></p>
      </form>
    </main>
  );
}