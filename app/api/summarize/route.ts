import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { extractAnalysis, summarizeMeeting, transcribeAudio } from '@/lib/ai';
import { renderAnalysis } from '@/lib/report';

export async function POST(req: NextRequest) {
  const { room, ownerId, ownerEmail } = await req.json();
  try {
    const parts: string[] = [];
    const { data: audios } = await supabaseAdmin.from('meeting_audio').select('url').eq('room', room).order('created_at', { ascending: true });
    for (const a of audios || []) {
      try { const buf = Buffer.from(await (await fetch(a.url)).arrayBuffer()); const t = await transcribeAudio(buf); if (t) parts.push('[FALA NA CHAMADA] ' + t); } catch {}
    }
    const { data: msgs } = await supabaseAdmin.from('messages').select('*').eq('room', room).order('created_at', { ascending: true });
    for (const m of msgs || []) {
      if (m.type === 'text') parts.push(`[CHAT] ${m.sender}: ${m.content}`);
      else if (m.type === 'audio') { try { const buf = Buffer.from(await (await fetch(m.content)).arrayBuffer()); parts.push(`[CHAT-ÁUDIO] ${m.sender}: ${await transcribeAudio(buf)}`); } catch {} }
    }
    if (parts.length === 0) return NextResponse.json({ summary: 'Ainda não há fala nem mensagens registradas nesta reunião.' });
    const transcript = parts.join('\n');
    const analysis = await extractAnalysis(transcript);
    const summary = analysis ? renderAnalysis(analysis) : await summarizeMeeting(transcript);
    const { data: creatorRow } = await supabaseAdmin.from('lobby').select('user_id').eq('room', room).eq('is_creator', true).limit(1).maybeSingle();
    const finalOwner = creatorRow?.user_id || ownerId || null;
    await supabaseAdmin.from('summaries').insert({ room, summary, owner_id: finalOwner, owner_email: ownerEmail || null });
    let pautas: any[] = [];
    if (analysis?.pautas?.length) {
      const rows = analysis.pautas.map((p: any) => ({
        room, owner_id: finalOwner,
        titulo: p.titulo || 'Pauta',
        discussao: p.discussao || '',
        decisoes: (p.decisoes || []).join(' '),
        acoes: (p.acoes || []).map((x: any) => ({ texto: x.texto || '', responsavel: x.responsavel || '', prazo: x.prazo || '', done: false })),
        status: 'aberta',
      }));
      const { data } = await supabaseAdmin.from('pautas').insert(rows).select();
      pautas = data || [];
    }
    return NextResponse.json({ summary, pautas });
  } catch (e: any) { return NextResponse.json({ error: 'Falha no resumo: ' + (e?.message || e) }); }
}