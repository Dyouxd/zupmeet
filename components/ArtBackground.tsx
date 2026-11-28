'use client';
import { useState, useEffect } from 'react';

// Obras-primas de museus do mundo todo (Wikimedia Commons, domínio público)
const ARTWORKS = [
  { file: 'Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg' },
  { file: 'Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg' },
  { file: '1665_Girl_with_a_Pearl_Earring.jpg' },
  { file: 'Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project_-_edited.jpg' },
  { file: 'The_Kiss_-_Gustav_Klimt_-_Google_Art_Project.jpg' },
  { file: 'Las_Meninas,_by_Diego_Velázquez,_from_Prado_in_Google_Earth.jpg' },
  { file: 'Eugène_Delacroix_-_La_liberté_guidant_le_peuple.jpg' },
  { file: 'Grant_Wood_-_American_Gothic_-_Google_Art_Project.jpg' },
  { file: 'The_Great_Wave_off_Kanagawa.jpg' },
  { file: 'Sanzio_01.jpg' },
  { file: "Monet's Impression, Sunrise.jpg" },
];

const FALLBACK = 'https://commons.wikimedia.org/wiki/Special:FilePath/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg?width=1920';
const imgUrl = (file: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1920`;

export default function ArtBackground() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % ARTWORKS.length), 8000);
    return () => clearInterval(t);
  }, []);

  const work = ARTWORKS[i];
  const prevWork = ARTWORKS[(i - 1 + ARTWORKS.length) % ARTWORKS.length];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-dyona-darker">
      {/* Imagens de fundo (crossfade) */}
      <img
        src={imgUrl(prevWork.file)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-0"
        onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK; }}
      />
      <img
        key={i}
        src={imgUrl(work.file)}
        alt=""
        className="fade-slow absolute inset-0 h-full w-full object-cover"
        onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK; }}
      />

      {/* Véu aquarela suave */}
      <div className="wash-overlay absolute inset-0" />
    </div>
  );
}