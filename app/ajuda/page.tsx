'use client';
import Link from 'next/link';

export default function Ajuda() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Central de Ajuda</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <h2 className="font-display text-xl text-dyona-dark">Como criar uma reunião?</h2>
          <p>Faça login, clique em "Agendar Reunião" ou "Iniciar Reunião Imediata" no dashboard.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Como convidar pessoas sem conta?</h2>
          <p>Dentro da reunião, clique na aba "🔗 Convites" e gere um link ou envie por e-mail.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Como funciona o resumo por IA?</h2>
          <p>Durante a reunião, clique em "🤖 Gerar Resumo com IA". A IA analisa o chat e áudios e gera um resumo automático.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Problemas técnicos?</h2>
          <p>Entre em contato conosco pelo site oficial da Dyona Software Compani.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}