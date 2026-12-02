import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { summarizeMeeting, transcribeAudio } from '@/lib/ai';

export async function POST(req: NextRequest) {
  const { room, ownerId, ownerEmail } = await req.json();
  try {
    const { data: msgs } = await supabaseAdmin.from('messages').select('*').eq('room', room).order('created_at', { ascending: true });
    const lines: string[] = [];
    for (const m of msgs || []) {
      if (m.type === 'text') lines.push(`${m.sender}: ${m.content}`);
      else if (m.type === 'hand') lines.push(`[${m.sender} ${m.content === 'up' ? 'levantou' : 'baixou'} a mão]`);
      else if (m.type === 'audio') { try { const buf = Buffer.from(await (await fetch(m.content)).arrayBuffer()); lines.push(`${m.sender} (áudio): ${await transcribeAudio(buf)}`); } catch { lines.push(`${m.sender} enviou um áudio.`); } }
      else lines.push(`${m.sender} enviou um arquivo (${m.file_name || 'anexo'}).`);
    }
    if (lines.length === 0) return NextResponse.json({ summary: 'Ainda não há mensagens nesta reunião para resumir.' });
    const summary = await summarizeMeeting(lines.join('\n'));
    await supabaseAdmin.from('summaries').insert({ room, summary, owner_id: ownerId || null, owner_email: ownerEmail || null });
    return NextResponse.json({ summary });
  } catch (e: any) { return NextResponse.json({ error: 'Falha no resumo: ' + (e?.message || e) }); }
}