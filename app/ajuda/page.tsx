'use client';
import Link from 'next/link';
export default function Ajuda() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Central de Ajuda</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <h2 className="font-display text-xl text-dyona-dark">Como criar uma reunião?</h2><p>Faça login e clique em "Iniciar Reunião Imediata" ou "Agendar".</p>
          <h2 className="font-display text-xl text-dyona-dark mt-4">Como convidar sem conta?</h2><p>Na sala, abra "🔗 Convites" e copie o link ou envie por e-mail/WhatsApp.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-4">Como funciona o resumo?</h2><p>Clique em "📊 Resumo" para gerar o resumo analítico das mensagens e áudios.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}