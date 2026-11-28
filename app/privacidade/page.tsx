'use client';
import Link from 'next/link';
export default function Privacidade() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Política de Privacidade</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <p>Coletamos apenas o necessário: e-mail, nome e dados de uso.</p>
          <p>Seus dados não são vendidos nem compartilhados com terceiros.</p>
          <p>Utilizamos criptografia e práticas de segurança padrão.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}