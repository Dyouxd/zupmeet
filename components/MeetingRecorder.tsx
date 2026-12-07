'use client';
import { useEffect, useRef, useState } from 'react';
import { useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { supabase } from '@/lib/supabaseClient';

export default function MeetingRecorder({ room, enabled }: { room: string; enabled: boolean }) {
  const micTracks = useTracks([Track.Source.Microphone]);
  const [rec, setRec] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const destRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  const sourcesRef = useRef<Map<string, MediaStreamAudioSourceNode>>(new Map());
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (!enabled) return;
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx: AudioContext = new AC();
    const dest = ctx.createMediaStreamDestination();
    ctxRef.current = ctx; destRef.current = dest;
    const resume = () => { ctx.resume().catch(() => {}); };
    resume();
    window.addEventListener('click', resume);

    let mr: MediaRecorder | null = null;
    try { mr = new MediaRecorder(dest.stream, { mimeType: 'audio/webm' }); } catch { return; }
    chunksRef.current = [];
    mr.ondataavailable = (e) => { if (e.data && e.data.size) chunksRef.current.push(e.data); };
    mr.start(1000);
    setRec(true);

    const flush = async () => {
      if (!chunksRef.current.length) return;
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      chunksRef.current = [];
      const path = `recordings/${room}/${Date.now()}.webm`;
      const { error } = await supabase.storage.from('chat-media').upload(path, blob, { contentType: 'audio/webm' });
      if (!error) {
        const { data } = supabase.storage.from('chat-media').getPublicUrl(path);
        await supabase.from('meeting_audio').insert({ room, url: data.publicUrl });
      }
    };
    timerRef.current = setInterval(flush, 30000);

    return () => {
      clearInterval(timerRef.current);
      window.removeEventListener('click', resume);
      try { mr && mr.state !== 'inactive' && mr.stop(); } catch {}
      setTimeout(flush, 400);
      sourcesRef.current.forEach((s) => { try { s.disconnect(); } catch {} });
      sourcesRef.current.clear();
      try { ctx.close(); } catch {}
      setRec(false);
    };
  }, [enabled, room]);

  useEffect(() => {
    const ctx = ctxRef.current, dest = destRef.current;
    if (!ctx || !dest) return;
    ctx.resume().catch(() => {});
    const seen = new Set<string>();
    micTracks.forEach((t: any) => {
      const ms = t.publication?.track?.mediaStreamTrack;
      if (!ms) return;
      const key = t.participant.sid + ':' + (t.publication?.trackSid || 'mic');
      seen.add(key);
      if (!sourcesRef.current.has(key)) {
        try { const src = ctx.createMediaStreamSource(new MediaStream([ms])); src.connect(dest); sourcesRef.current.set(key, src); } catch {}
      }
    });
    sourcesRef.current.forEach((src, key) => { if (!seen.has(key)) { try { src.disconnect(); } catch {} sourcesRef.current.delete(key); } });
  }, [micTracks]);

  if (!enabled || !rec) return null;
  return <div className="fixed top-3 left-3 z-50 bg-red-600 text-white text-xs px-3 py-1 rounded-full font-bold animate-pulse shadow-lg">🔴 Gravando a voz da reunião</div>;
}