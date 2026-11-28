import type { Metadata } from 'next';
import { Cinzel, Lora } from 'next/font/google';
import './globals.css';
import ArtBackground from '@/components/ArtBackground';

const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', display: 'swap' });
const lora = Lora({ subsets: ['latin'], variable: '--font-lora', display: 'swap' });

export const metadata: Metadata = {
  title: 'ZupMeet - Reuniões e Atendimentos Virtuais com IA',
  description: 'Plataforma de videochamadas com chat estilo WhatsApp, links de convite e assistente de IA que resume automaticamente suas reuniões.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${lora.variable}`}>
      <body className="font-body antialiased">
        {/* Fundo global com slideshow de quadros famosos */}
        <ArtBackground />
        {/* Conteúdo de cada página fica por cima do fundo */}
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}