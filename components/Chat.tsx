'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Msg = { id: string; room: string; sender: string; type: string; content: string; file_name?: string; duration?: number; client_id?: string; created_at: string };

function AudioPlayer({ src, duration }: { src: string; duration?: number }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [prog, setProg] = useState(0);
  const toggle = () => { const a = ref.current; if (!a) return; playing ? a.pause() : a.play(); setPlaying(!playing); };
  return (
    <div className="flex items-center gap-2 min-w-[180px]">
      <audio ref={ref} src={src} onTimeUpdate={(e) => { const a = e.currentTarget; setProg(a.duration ? a.currentTime / a.duration : 0); }} onEnded={() => { setPlaying(false); setProg(0); }} />
      <button onClick={toggle} className="w-9 h-9 rounded-full bg-dyona-purple text-white flex items-center justify-center shrink-0">{playing ? '❚❚' : '▶'}</button>
      <div className="flex-1 h-6 flex items-end gap-[2px]">
        {Array.from({ length: 24 }).map((_, i) => (<span key={i} className="w-[3px] rounded-full" style={{ height: `${30 + ((i * 37) % 70)}%`, background: i / 24 <= prog ? '#00CC6A' : 'rgba(255,255,255,0.25)' }} />))}
      </div>
      <span className="text-[10px] text-white/50">{Math.round(duration || 0)}s</span>
    </div>
  );
}

async function saveFile(url: string, name: string) {
  try { const r = await fetch(url); const b = await r.blob(); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = name || 'arquivo'; a.click(); URL.revokeObjectURL(u); } catch { window.open(url, '_blank'); }
}

export default function Chat({ room, username }: { room: string; username: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [view, setView] = useState<{ url: string; name: string; type: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.from('messages').select('*').eq('room', room).order('created_at', { ascending: true }).limit(200).then(({ data }) => setMsgs((data as Msg[]) || []));
    const ch = supabase.channel('chat:' + room).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room=eq.${room}` }, (p) => {
      const m = p.new as Msg;
      setMsgs((prev) => { const i = prev.findIndex((x) => x.client_id && x.client_id === m.client_id); if (i >= 0) { const c = [...prev]; c[i] = m; return c; } if (prev.some((x) => x.id === m.id)) return prev; return [...prev, m]; });
    }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [room]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = useCallback(async (type: string, content: string, extra?: Partial<Msg>) => {
    const client_id = Math.random().toString(36).slice(2);
    setMsgs((p) => [...p, { id: client_id, room, sender: username, type, content, client_id, created_at: new Date().toISOString(), ...extra }]);
    await supabase.from('messages').insert({ room, sender: username, type, content, client_id, file_name: extra?.file_name || null, duration: extra?.duration || 0 });
  }, [room, username]);

  async function sendText() { const t = text.trim(); if (!t) return; setText(''); await send('text', t); }

  async function uploadBlob(blob: Blob, name: string, type: string, duration?: number) {
    setBusy(true); setErr('');
    const path = `${room}/${Date.now()}-${name}`;
    const { error } = await supabase.storage.from('chat-media').upload(path, blob, { contentType: blob.type, upsert: true });
    setBusy(false);
    if (error) { setErr('Falha ao enviar: ' + error.message); return; }
    const { data } = supabase.storage.from('chat-media').getPublicUrl(path);
    await send(type, data.publicUrl, { file_name: name, duration });
  }

  async function toggleRec() {
    if (recording) { recRef.current?.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = []; startRef.current = Date.now();
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = async () => { stream.getTracks().forEach((t) => t.stop()); const blob = new Blob(chunksRef.current, { type: 'audio/webm' }); const dur = (Date.now() - startRef.current) / 1000; setRecording(false); await uploadBlob(blob, 'audio.webm', 'audio', dur); };
      rec.start(); recRef.current = rec; setRecording(true);
    } catch { setRecording(false); setErr('Microfone indisponível.'); }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) { const f = e.target.files?.[0]; if (!f) return; await uploadBlob(f, f.name, f.type.startsWith('image/') ? 'image' : 'file'); e.target.value = ''; }

  return (
    <div className="flex flex-col h-full relative">
      <style jsx>{`.chat-scroll::-webkit-scrollbar{width:8px}.chat-scroll::-webkit-scrollbar-track{background:transparent}.chat-scroll::-webkit-scrollbar-thumb{background:#7B61FF;border-radius:8px}`}</style>
      <div className="chat-scroll flex-1 overflow-y-auto p-3 space-y-2">
        {msgs.map((m) => {
          if (m.type === 'hand') return (<div key={m.id} className="flex justify-center"><span className="bg-yellow-400/20 text-yellow-200 text-xs px-3 py-1 rounded-full">{m.content === 'up' ? `✋ ${m.sender} levantou a mão` : `🖐️ ${m.sender} baixou a mão`}</span></div>);
          const mine = m.sender === username;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-lg px-3 py-2 ${mine ? 'bg-dyona-purple/60 text-white' : 'bg-white/10 text-white'}`}>
                {!mine && <p className="text-[11px] font-bold text-dyona-green mb-1">{m.sender}</p>}
                {m.type === 'text' && <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>}
                {m.type === 'audio' && <AudioPlayer src={m.content} duration={m.duration} />}
                {m.type === 'image' && <button onClick={() => setView({ url: m.content, name: m.file_name || 'imagem', type: 'image' })}><img src={m.content} alt={m.file_name} className="rounded max-h-48" /></button>}
                {m.type === 'file' && <button onClick={() => setView({ url: m.content, name: m.file_name || 'arquivo', type: 'file' })} className="text-sm text-dyona-green underline break-all text-left">📎 {m.file_name}</button>}
                <p className="text-[10px] text-white/40 text-right mt-1">{new Date(m.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      {err && <p className="text-xs text-red-300 bg-red-500/10 px-3 py-1">{err}</p>}
      <div className="shrink-0 p-2 bg-black/30 flex items-center gap-2">
        <input ref={fileRef} type="file" hidden onChange={onFile} />
        <button onClick={() => fileRef.current?.click()} disabled={busy} className="text-xl text-white/70">📎</button>
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendText()} placeholder="Mensagem..." className="flex-1 rounded-full px-4 py-2 bg-white/10 text-white placeholder-white/40 text-sm outline-none" />
        <button onClick={toggleRec} className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${recording ? 'bg-red-600 animate-pulse' : 'bg-dyona-purple'}`}>🎤</button>
        <button onClick={sendText} className="w-10 h-10 rounded-full bg-dyona-green text-dyona-dark flex items-center justify-center">➤</button>
      </div>

      {view && (
        <div className="absolute inset-0 z-50 bg-black/90 flex flex-col">
          <div className="flex items-center justify-between p-3 text-white">
            <span className="text-sm truncate">{view.name}</span>
            <div className="flex gap-2">
              <button onClick={() => saveFile(view.url, view.name)} className="bg-dyona-green text-dyona-dark px-3 py-1 rounded font-bold text-sm" title="Salvar">⬇ Salvar</button>
              <button onClick={() => setView(null)} className="bg-white/20 px-3 py-1 rounded font-bold text-sm" title="Fechar">✕</button>
            </div>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center p-4">
            {view.type === 'image' ? <img src={view.url} alt={view.name} className="max-h-full max-w-full object-contain rounded" /> : (
              <div className="bg-white rounded-xl p-8 text-center">
                <p className="text-5xl mb-3">📄</p>
                <p className="font-bold text-gray-800 break-all">{view.name}</p>
                <button onClick={() => saveFile(view.url, view.name)} className="mt-4 bg-dyona-purple text-white px-6 py-2 rounded-lg font-bold">⬇ Baixar arquivo</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}