'use client';
import { useState } from 'react';
import Link from 'next/link';
import TermsModal from '@/components/TermsModal';

export default function Home() {
  const [showTerms, setShowTerms] = useState(false);
  const [menu, setMenu] = useState(false);
  const links = [ { l: '🏠 Início', h: '/' }, { l: '🔑 Entrar', h: '/auth/login' }, { l: '📝 Criar Conta', h: '/auth/register' }, { l: '📅 Agendar Reunião', h: '/schedule' } ];
  return (
    <main className="relative min-h-screen w-screen">
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-4 md:px-8 py-5">
        <div className="flex items-center gap-3">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 md:h-12 w-auto" />
          <h1 className="font-display text-2xl md:text-3xl text-white drop-shadow-md">ZupMeet</h1>
        </div>
        <button onClick={() => setMenu(true)} className="md:hidden glass px-3 py-2 text-dyona-dark text-xl">☰</button>
        <button onClick={() => setShowTerms(true)} className="hidden md:block glass px-5 py-2 font-display text-sm text-dyona-dark">⚖️ Política de Uso</button>
      </header>
      {menu && (
        <div className="mobile-menu md:hidden">
          <button onClick={() => setMenu(false)} className="absolute top-6 right-6 text-3xl text-white">✕</button>
          <nav className="flex flex-col gap-4 w-full max-w-xs px-6">
            {links.map((m) => <Link key={m.l} href={m.h} onClick={() => setMenu(false)} className="wash-btn text-lg justify-center">{m.l}</Link>)}
            <button onClick={() => { setMenu(false); setShowTerms(true); }} className="wash-btn text-lg justify-center">⚖️ Política de Uso</button>
          </nav>
        </div>
      )}
      <aside className="hidden md:block fixed left-8 top-1/2 -translate-y-1/2 z-20 w-60">
        <nav className="glass p-5 flex flex-col gap-3">
          <p className="font-display text-center text-dyona-dark/60 text-xs tracking-widest uppercase mb-1">Menu</p>
          {links.map((m) => <Link key={m.l} href={m.h} className="wash-btn">{m.l}</Link>)}
        </nav>
      </aside>
      <section className="relative z-10 flex items-center justify-center min-h-screen px-4 md:px-6 pt-20 pb-32">
        <div className="glass max-w-3xl w-full p-8 md:p-12 text-center md:ml-64">
          <h2 className="font-display text-4xl md:text-6xl text-dyona-dark leading-tight">Reuniões e atendimentos virtuais</h2>
          <p className="font-body text-lg md:text-xl text-dyona-dark/80 mt-6 font-medium">Videochamadas estáveis, chat completo e <span className="text-dyona-purpleDark font-bold">resumo analítico</span> automático de cada reunião.</p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/auth/register" className="wash-btn !w-auto !bg-dyona-green/20 !border-dyona-green/50 font-bold px-8 py-3 justify-center">✨ Começar Grátis</Link>
            <Link href="/schedule" className="wash-btn !w-auto px-8 py-3 justify-center">📅 Agendar Reunião</Link>
          </div>
        </div>
      </section>
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-dyona-purple px-6 py-2">
        <div className="flex flex-col md:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 order-2 md:order-1">
            <Link href="/termos" className="text-xs text-white/80 hover:text-white">Termos</Link>
            <Link href="/ajuda" className="text-xs text-white/80 hover:text-white">Ajuda</Link>
            <Link href="/sobre" className="text-xs text-white/80 hover:text-white">Sobre</Link>
            <Link href="/privacidade" className="text-xs text-white/80 hover:text-white">Privacidade</Link>
          </div>
          <div className="flex items-center gap-3 order-1 md:order-2">
            <p className="text-[10px] text-white/70">© 2026 ZupMeet</p>
            <a href="https://dyonasoftwarecompani.vercel.app" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:opacity-80">
              <p className="text-[10px] text-white/70">Desenvolvido por <span className="text-dyona-green font-semibold">Dyona Software Compani</span></p>
              <img src="/dyona-logo.png" alt="Dyona" className="h-6 w-auto" />
            </a>
          </div>
        </div>
      </footer>
      {showTerms && <TermsModal onAccept={() => setShowTerms(false)} />}
    </main>
  );
}