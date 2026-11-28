import { NextRequest, NextResponse } from 'next/server';

const MET = 'https://collectionapi.metmuseum.org/public/collection/v1';

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q') || 'painting';

  try {
    // 1. Busca obras públicas com imagem
    const search = await fetch(
      `${MET}/search?q=${encodeURIComponent(q)}&hasImage=true&isPublicDomain=true`
    );
    const searchData = await search.json();
    const ids: number[] = searchData.objectIDs || [];

    // 2. Pega a primeira obra que tiver imagem boa
    for (const id of ids.slice(0, 10)) {
      const obj = await (await fetch(`${MET}/objects/${id}`)).json();
      const image = obj.primaryImage || obj.primaryImageSmall;
      if (image) {
        return NextResponse.json({
          image,
          title: obj.title || '',
          artist: obj.artistDisplayName || 'Artista desconhecido',
          year: obj.objectDate || '',
        });
      }
    }
    return NextResponse.json({ image: null });
  } catch {
    return NextResponse.json({ image: null });
  }
}