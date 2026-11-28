'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type Msg = { id: number; sender: string; content: string; type: 'text' | 'audio' | 'file'; file_url?: string; file_name?: string; created_at: string };

export default function Chat({ room, username }: { room: string; username: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from('messages').select('*').eq('room', room).order('created_at', { ascending: true }).then(({ data }) => setMessages(data || []));
    const channel = supabase
      .channel(`chat-${room}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room=eq.${room}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new as Msg]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [room]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function sendText() {
    if (!text.trim()) return;
    await supabase.from('messages').insert({ room, sender: username, content: text, type: 'text' });
    setText('');
  }

  async function sendFile(file: File) {
    const path = `${room}/${Date.now()}-${file.name}`;
    const { data: upload } = await supabase.storage.from('uploads').upload(path, file);
    if (!upload) return;
    const { data: pub } = supabase.storage.from('uploads').getPublicUrl(path);
    await supabase.from('messages').insert({ room, sender: username, content: file.name, type: 'file', file_url: pub.publicUrl, file_name: file.name, storage_path: path });
  }

  async function startAudio() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const rec = new MediaRecorder(stream);
    mediaRef.current = rec;
    chunksRef.current = [];
    rec.ondataavailable = (e) => chunksRef.current.push(e.data);
    rec.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const path = `${room}/audio-${Date.now()}.webm`;
      await supabase.storage.from('uploads').upload(path, blob);
      const { data: pub } = supabase.storage.from('uploads').getPublicUrl(path);
      await supabase.from('messages').insert({ room, sender: username, content: '🎤 Mensagem de voz', type: 'audio', file_url: pub.publicUrl, storage_path: path });
      stream.getTracks().forEach((t) => t.stop());
    };
    rec.start();
    setRecording(true);
  }

  function stopAudio() { mediaRef.current?.stop(); setRecording(false); }

  return (
    <div className="flex flex-col h-full bg-[#ECE5DD]">
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === username ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-lg p-2 text-sm shadow ${m.sender === username ? 'bg-[#DCF8C6]' : 'bg-white'}`}>
              <p className="text-xs text-gray-500 font-bold">{m.sender}</p>
              {m.type === 'text' && <p>{m.content}</p>}
              {m.type === 'audio' && <audio controls src={m.file_url} className="w-full mt-1" />}
              {m.type === 'file' && <a href={m.file_url} download className="text-primary underline">📎 {m.file_name}</a>}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="p-2 bg-white border-t flex items-center gap-2">
        <label className="cursor-pointer text-xl" title="Enviar arquivo">
          📎<input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && sendFile(e.target.files[0])} />
        </label>
        <input className="flex-1 p-2 border rounded-full text-sm" placeholder="Mensagem..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendText()} />
        <button onClick={recording ? stopAudio : startAudio} className={`text-xl ${recording ? 'text-red-600 animate-pulse' : ''}`} title="Gravar áudio">
          {recording ? '⏹️' : '🎤'}
        </button>
        <button onClick={sendText} className="text-xl text-primary font-bold" title="Enviar">➤</button>
      </div>
    </div>
  );
}