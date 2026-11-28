'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
    });
    if (error) setMsg('❌ ' + error.message);
    else { setMsg('✅ Enviamos um link de recuperação para seu e-mail.'); setSent(true); }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="glass p-8 w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 w-auto" />
          <h1 className="text-2xl font-bold text-center text-dyona-dark">Recuperar Senha</h1>
        </div>
        <p className="text-sm text-dyona-dark/60 text-center mb-6">Informe seu e-mail para receber o link de recuperação.</p>
        <input type="email" className="wash-input mb-4" placeholder="E-mail cadastrado" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold hover:bg-dyona-purpleDark">Enviar Link</button>
        {msg && <p className="mt-3 text-sm text-center text-dyona-dark">{msg}</p>}
        <p className="mt-4 text-center text-sm text-dyona-dark"><Link href="/auth/login" className="text-dyona-purpleDark font-semibold">← Voltar ao Login</Link></p>
      </form>
    </main>
  );
}