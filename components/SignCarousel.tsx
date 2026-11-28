'use client';
import { useEffect, useState } from 'react';

type Sign = {
  name: string;
  api: string;
  dates: string;
  element: string;
  planet: string;
  symbol: string;
  color: string;
};

const SIGNS: Sign[] = [
  { name: 'Áries',       api: 'aries',       dates: '21/03 – 19/04', element: 'Fogo',  planet: 'Marte',     symbol: '♈', color: '#C0392B' },
  { name: 'Touro',       api: 'taurus',      dates: '20/04 – 20/05', element: 'Terra', planet: 'Vênus',     symbol: '♉', color: '#7E5A2B' },
  { name: 'Gêmeos',      api: 'gemini',      dates: '21/05 – 20/06', element: 'Ar',    planet: 'Mercúrio',  symbol: '♊', color: '#2E86C1' },
  { name: 'Câncer',      api: 'cancer',      dates: '21/06 – 22/07', element: 'Água',  planet: 'Lua',       symbol: '♋', color: '#1F618D' },
  { name: 'Leão',        api: 'leo',         dates: '23/07 – 22/08', element: 'Fogo',  planet: 'Sol',       symbol: '♌', color: '#C9A227' },
  { name: 'Virgem',      api: 'virgo',       dates: '23/08 – 22/09', element: 'Terra', planet: 'Mercúrio',  symbol: '♍', color: '#6B8E23' },
  { name: 'Libra',       api: 'libra',       dates: '23/09 – 22/10', element: 'Ar',    planet: 'Vênus',     symbol: '♎', color: '#8E44AD' },
  { name: 'Escorpião',   api: 'scorpio',     dates: '23/10 – 21/11', element: 'Água',  planet: 'Plutão',    symbol: '♏', color: '#922B21' },
  { name: 'Sagitário',   api: 'sagittarius', dates: '22/11 – 21/12', element: 'Fogo',  planet: 'Júpiter',   symbol: '♐', color: '#B9770E' },
  { name: 'Capricórnio', api: 'capricorn',   dates: '22/12 – 19/01', element: 'Terra', planet: 'Saturno',   symbol: '♑', color: '#5D6D7E' },
  { name: 'Aquário',     api: 'aquarius',    dates: '20/01 – 18/02', element: 'Ar',    planet: 'Urano',     symbol: '♒', color: '#2874A6' },
  { name: 'Peixes',      api: 'pisces',      dates: '19/02 – 20/03', element: 'Água',  planet: 'Netuno',    symbol: '♓', color: '#117A65' },
];

export default function SignCarousel() {
  const [i, setI] = useState(0);
  const [horoscope, setHoroscope] = useState('');
  const [loading, setLoading] = useState(false);

  const sign = SIGNS[i];

  // Busca a previsão do dia na API gratuita (sem chave)
  useEffect(() => {
    let active = true;
    setLoading(true);
    setHoroscope('');
    fetch(`https://freehoroscopeapi.com/api/v1/get-horoscope/daily?sign=${sign.api}`)
      .then((r) => r.json())
      .then((j) => { if (active) setHoroscope(j?.data?.horoscope || 'Consulte os astros ao entrar na reunião.'); })
      .catch(() => { if (active) setHoroscope('Previsão indisponível no momento — mas a reunião continua estrelada. ✨'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [i]);

  // Auto-rotação a cada 7s
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % SIGNS.length), 7000);
    return () => clearInterval(t);
  }, []);

  const prev = () => setI((p) => (p - 1 + SIGNS.length) % SIGNS.length);
  const next = () => setI((p) => (p + 1) % SIGNS.length);

  return (
    <div className="rustic-card p-6 md:p-10 relative overflow-hidden">
      {/* Constelação decorativa */}
      <div className="absolute inset-0 opacity-10 pointer-events-none text-6xl select-none"
           style={{ backgroundImage: 'radial-gradient(#2E241B 1px, transparent 1px)', backgroundSize: '26px 26px' }} />

      <div key={i} className="slide-anim relative z-10 flex flex-col md:flex-row items-center gap-8">
        {/* Símbolo grande */}
        <div className="shrink-0 w-44 h-44 md:w-56 md:h-56 rounded-full flex items-center justify-center border-4"
             style={{ borderColor: sign.color, color: sign.color, background: 'rgba(255,255,255,0.35)' }}>
          <span className="zodiac-symbol">{sign.symbol}</span>
        </div>

        {/* Texto do signo */}
        <div className="flex-1 text-center md:text-left">
          <p className="uppercase tracking-widest text-sm font-bold" style={{ color: sign.color }}>
            {sign.element} · {sign.planet}
          </p>
          <h3 className="font-display text-4xl md:text-5xl etched my-2">{sign.name}</h3>
          <p className="text-charcoal/70 mb-4">{sign.dates}</p>
          <div className="bg-parchment/70 border border-wood/40 rounded-lg p-4 italic text-charcoal/80 min-h-[96px]">
            {loading ? 'Consultando os astros… 🔭' : `“${horoscope}”`}
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="relative z-10 mt-6 flex items-center justify-center gap-4">
        <button onClick={prev} className="rustic-btn !w-auto px-4" aria-label="Anterior">◀</button>
        <div className="flex gap-2">
          {SIGNS.map((s, idx) => (
            <button key={s.api} onClick={() => setI(idx)}
              className={`w-3 h-3 rounded-full border border-charcoal transition ${idx === i ? 'scale-125' : 'opacity-40'}`}
              style={{ background: idx === i ? s.color : '#D2B48C' }} aria-label={s.name} />
          ))}
        </div>
        <button onClick={next} className="rustic-btn !w-auto px-4" aria-label="Próximo">▶</button>
      </div>
    </div>
  );
}