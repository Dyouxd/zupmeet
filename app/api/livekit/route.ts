import { NextRequest, NextResponse } from 'next/server';
import { createRoomToken } from '@/lib/livekit';

export async function POST(req: NextRequest) {
  const { room, username, isAdmin } = await req.json();
  if (!room || !username)
    return NextResponse.json({ error: 'room e username obrigatórios' }, { status: 400 });
  const token = await createRoomToken(room, username, !!isAdmin);
  return NextResponse.json({ token, url: process.env.NEXT_PUBLIC_LIVEKIT_URL });
}