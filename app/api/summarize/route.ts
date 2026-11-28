import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { transcribeAudio, summarizeMeeting } from '@/lib/ai';

export async function POST(req: NextRequest) {
  const { room } = await req.json();
  if (!room) return NextResponse.json({ error: 'room obrigatória' }, { status: 400 });

  // 1. Lê TODAS as mensagens do chat da sala
  const { data: messages } = await supabaseAdmin
    .from('messages')
    .select('*')
    .eq('room', room)
    .order('created_at', { ascending: true });

  let transcript = '';
  for (const m of messages ?? []) {
    if (m.type === 'text') {
      transcript += `[${m.created_at}] ${m.sender}: ${m.content}\n`;
    } else if (m.type === 'audio' && m.storage_path) {
      // 2. Transcreve os áudios enviados no chat (Whisper)
      try {
        const { data: blob } = await supabaseAdmin.storage
          .from('uploads')
          .download(m.storage_path);
        if (blob) {
          const buffer = Buffer.from(await blob.arrayBuffer());
          const text = await transcribeAudio(buffer);
          transcript += `[${m.created_at}] ${m.sender} (áudio): ${text}\n`;
        }
      } catch (e) {
        console.error('Falha ao transcrever áudio', e);
      }
    }
  }

  if (!transcript.trim())
    return NextResponse.json({ error: 'Nada para resumir — a sala não teve conversa.' }, { status: 400 });

  // 3. IA gera o resumo
  const summary = await summarizeMeeting(transcript);

  // 4. Salva o resumo na tabela summaries
  await supabaseAdmin.from('summaries').insert({ room, summary, transcript });

  return NextResponse.json({ summary });
}