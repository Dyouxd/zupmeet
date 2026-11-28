'use client';
import Link from 'next/link';

export default function Sobre() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="glass max-w-3xl w-full p-8 md:p-12">
        <h1 className="font-display text-3xl md:text-4xl text-dyona-dark mb-6">Sobre o ZupMeet</h1>
        <div className="space-y-4 text-dyona-dark/80">
          <p>O <strong>ZupMeet</strong> é uma plataforma de reuniões e atendimentos virtuais desenvolvida pela <strong>Dyona Software Compani</strong>.</p>
          <p>Nossa missão é conectar pessoas de forma simples, segura e inteligente, com tecnologia de ponta e assistente de IA integrado.</p>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Recursos</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Videochamadas HD via LiveKit</li>
            <li>Chat estilo WhatsApp com áudios e arquivos</li>
            <li>Links de convite para pessoas sem cadastro</li>
            <li>Assistente de IA que resume automaticamente as reuniões</li>
            <li>Agendamento de reuniões com envio de e-mails</li>
          </ul>
          <h2 className="font-display text-xl text-dyona-dark mt-6">Desenvolvedor</h2>
          <p>Este projeto foi desenvolvido por <a href="https://dyonasoftwarecompani.vercel.app" target="_blank" className="text-dyona-purpleDark underline">Dyona Software Compani</a>.</p>
        </div>
        <Link href="/" className="inline-block mt-8 wash-btn !w-auto px-6">← Voltar</Link>
      </div>
    </main>
  );
}