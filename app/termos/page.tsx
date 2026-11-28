'use client';
import Link from 'next/link';
export default function Termos() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Termos de Uso</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <p>É proibido nudez, conteúdo sexual, ilegal, linguagem imprópria, ódio ou assédio.</p>
          <p>As reuniões podem gerar um resumo analítico automático das mensagens e áudios.</p>
          <p>O usuário é responsável pelo conteúdo que compartilha.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}