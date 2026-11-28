'use client';
import Link from 'next/link';

export default function Privacidade() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Política de Privacidade</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <p>O ZupMeet respeita sua privacidade e está comprometido em proteger seus dados pessoais.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Dados Coletados</h2>
          <p>Coletamos apenas informações necessárias para o funcionamento da plataforma: e-mail, nome e dados de uso da plataforma.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Como Usamos os Dados</h2>
          <p>Seus dados são usados para autenticação, criação de reuniões e geração de resumos por IA. Não vendemos ou compartilhamos seus dados com terceiros.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Segurança</h2>
          <p>Utilizamos criptografia e práticas de segurança padrão da indústria para proteger suas informações.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Contato</h2>
          <p>Para dúvidas sobre privacidade, entre em contato através do site da <a href="https://dyonasoftwarecompani.vercel.app" target="_blank" className="text-dyona-purpleDark underline">Dyona Software Compani</a>.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}