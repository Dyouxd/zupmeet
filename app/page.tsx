'use client';
import { useState } from 'react';
import Link from 'next/link';
import TermsModal from '@/components/TermsModal';

export default function Home() {
  const [showTerms, setShowTerms] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const menu = [
    { label: '🏠 Início', href: '/' },
    { label: '🔑 Entrar', href: '/auth/login' },
    { label: '📝 Criar Conta', href: '/auth/register' },
    { label: '📅 Agendar Reunião', href: '/schedule' },
  ];

  return (
    <main className="relative min-h-screen w-screen">
      {/* ===== CABEÇALHO ===== */}
      <header className="fixed top-0 inset-x-0 z-30 flex items-center justify-between px-4 md:px-8 py-5">
        <div className="flex items-center gap-3">
          <img src="/zupmeet-logo.png" alt="ZupMeet" className="h-10 md:h-12 w-auto drop-shadow-[0_0_10px_rgba(123,97,255,0.5)]" />
          <h1 className="font-display text-2xl md:text-3xl text-white tracking-wide drop-shadow-md">
            ZupMeet
          </h1>
        </div>
        
        <button onClick={() => setShowMobileMenu(true)} className="md:hidden glass px-3 py-2 text-dyona-dark text-xl border-white/20">☰</button>
        <button onClick={() => setShowTerms(true)} className="hidden md:block glass px-5 py-2 font-display text-sm text-dyona-dark hover:bg-white/20 transition border-white/20">
          ⚖️ Política de Uso
        </button>
      </header>

      {/* ===== MENU MOBILE ===== */}
      {showMobileMenu && (
        <div className="mobile-menu md:hidden">
          <button onClick={() => setShowMobileMenu(false)} className="absolute top-6 right-6 text-3xl text-white">✕</button>
          <nav className="flex flex-col gap-4 w-full max-w-xs px-6">
            {menu.map((m) => (
              <Link key={m.label} href={m.href} onClick={() => setShowMobileMenu(false)} className="wash-btn text-lg justify-center text-dyona-dark">
                {m.label}
              </Link>
            ))}
            <button onClick={() => { setShowMobileMenu(false); setShowTerms(true); }} className="wash-btn text-lg justify-center text-dyona-dark">⚖️ Política de Uso</button>
          </nav>
        </div>
      )}

      {/* ===== MENU LATERAL (Desktop) ===== */}
      <aside className="hidden md:block fixed left-8 top-1/2 -translate-y-1/2 z-20 w-60">
        <nav className="glass p-5 flex flex-col gap-3 border-white/30">
          <p className="font-display text-center text-dyona-dark/60 text-xs tracking-widest uppercase mb-1">Menu</p>
          {menu.map((m) => (
            <Link key={m.label} href={m.href} className="wash-btn">{m.label}</Link>
          ))}
        </nav>
      </aside>

      {/* ===== HERO CENTRAL ===== */}
      <section className="relative z-10 flex items-center justify-center min-h-screen px-4 md:px-6 pt-20 pb-32">
        <div className="glass max-w-3xl w-full p-8 md:p-12 text-center md:ml-64 border-white/40 shadow-2xl">
          <h2 className="font-display text-4xl md:text-6xl text-dyona-dark drop-shadow-sm leading-tight">
            Reuniões e atendimentos virtuais
          </h2>
          <p className="font-body text-lg md:text-xl text-dyona-dark/80 mt-6 font-medium">
            Videochamadas estáveis, chat completo e um <span className="text-dyona-purpleDark font-bold">assistente de IA</span> que resume tudo automaticamente.
          </p>
          
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/auth/register" className="wash-btn !w-auto !bg-dyona-green/20 !border-dyona-green/50 !text-dyona-dark font-bold px-8 py-3 justify-center hover:!bg-dyona-green/40">
              ✨ Começar Grátis
            </Link>
            <Link href="/schedule" className="wash-btn !w-auto px-8 py-3 justify-center hover:!bg-white/60">
              📅 Agendar Reunião
            </Link>
          </div>
        </div>
      </section>

      {/* ===== RODAPÉ FINO COM ROXO VIVO ===== */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-dyona-purple px-6 py-2">
        <div className="flex flex-col md:flex-row items-center justify-between gap-2">
          {/* Links centralizados */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 order-2 md:order-1">
            <Link href="/termos" className="text-xs text-white/80 hover:text-white transition-colors">
              Termos
            </Link>
            <Link href="/ajuda" className="text-xs text-white/80 hover:text-white transition-colors">
              Ajuda
            </Link>
            <Link href="/sobre" className="text-xs text-white/80 hover:text-white transition-colors">
              Sobre
            </Link>
            <Link href="/privacidade" className="text-xs text-white/80 hover:text-white transition-colors">
              Privacidade
            </Link>
          </div>
          
          {/* Copyright e Logo Dyona */}
          <div className="flex items-center gap-3 order-1 md:order-2">
            <p className="text-[10px] text-white/70">© 2026 ZupMeet</p>
            <a
              href="https://dyonasoftwarecompani.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <p className="text-[10px] text-white/70">
                Desenvolvido por <span className="text-dyona-green font-semibold">Dyona Software Compani</span>
              </p>
              <img src="/dyona-logo.png" alt="Dyona Software Compani" className="h-6 w-auto" />
            </a>
          </div>
        </div>
      </footer>

      {showTerms && <TermsModal onAccept={() => setShowTerms(false)} />}
    </main>
  );
}