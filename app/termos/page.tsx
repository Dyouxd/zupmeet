'use client';
import Link from 'next/link';

export default function Termos() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Termos de Uso</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <p>Ao utilizar o ZupMeet, você concorda com os seguintes termos:</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">1. Uso da Plataforma</h2>
          <p>O ZupMeet é uma plataforma de videochamadas e reuniões virtuais com assistente de IA. O uso é destinado a fins legítimos e profissionais.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">2. Conduta do Usuário</h2>
          <p>É proibido compartilhar conteúdo ilegal, nudez, linguagem imprópria ou qualquer material que viole as leis locais ou internacionais.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">3. Assistente de IA</h2>
          <p>Ao participar de reuniões, você concorda que um assistente de IA pode processar áudio e texto para gerar resumos automáticos.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">4. Responsabilidade</h2>
          <p>O usuário é responsável por suas ações e pelo conteúdo compartilhado durante as reuniões.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}