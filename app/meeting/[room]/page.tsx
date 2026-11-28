'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { LiveKitRoom, RoomAudioRenderer, useParticipants, useRoomContext, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';
import Chat from '@/components/Chat';
import InviteLink from '@/components/InviteLink';
import TermsModal from '@/components/TermsModal';
import { supabase } from '@/lib/supabaseClient';

function TrackVideo({ trackRef }: { trackRef: any }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; const tr = trackRef?.publication?.track; if (el && tr) { tr.attach(el); return () => { tr.detach(el); }; } }, [trackRef?.publication?.track]);
  return <video ref={ref} autoPlay playsInline muted={trackRef?.participant?.isLocal} className="w-full h-full object-contain bg-black" />;
}

function VideoTile({ p, raised }: { p: any; raised: boolean }) {
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]).filter((t: any) => t.participant.sid === p.sid);
  const active = tracks.find((t: any) => t.source === Track.Source.ScreenShare) || tracks.find((t: any) => t.source === Track.Source.Camera);
  return (
    <div className="relative min-h-0 overflow-hidden rounded-xl bg-black">
      {active ? <TrackVideo trackRef={active} /> : (<div className="w-full h-full flex items-center justify-center text-white text-5xl font-bold bg-gradient-to-br from-dyona-purpleDark to-dyona-darker">{(p.identity || '?').charAt(0).toUpperCase()}</div>)}
      <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">{p.identity}{p.isLocal ? ' (você)' : ''}</div>
      {raised && <div className="absolute bottom-2 right-2 bg-yellow-400 text-black w-7 h-7 rounded-full flex items-center justify-center text-sm shadow">✋</div>}
    </div>
  );
}

function RoomInner({ room, username, isGuest, onExit }: any) {
  const rk = useRoomContext();
  const participants = useParticipants();
  const [hands, setHands] = useState<Record<string, boolean>>({});
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<'chat' | 'invite' | 'analise'>('chat');
  const [summary, setSummary] = useState('');
  const [loadingSum, setLoadingSum] = useState(false);
  const [mic, setMic] = useState(true); const [cam, setCam] = useState(true); const [screen, setScreen] = useState(false);

  useEffect(() => {
    supabase.from('messages').select('sender,content').eq('room', room).eq('type', 'hand').order('created_at', { ascending: true }).then(({ data }) => { const m: Record<string, boolean> = {}; (data || []).forEach((r: any) => { m[r.sender] = r.content === 'up'; }); setHands(m); });
    const ch = supabase.channel('hands:' + room).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room=eq.${room}` }, (p) => { const m = p.new as any; if (m.type === 'hand') setHands((h) => ({ ...h, [m.sender]: m.content === 'up' })); }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [room]);

  async function toggleHand() {
    const next = !hands[username];
    setHands((h) => ({ ...h, [username]: next }));
    await supabase.from('messages').insert({ room, sender: username, type: 'hand', content: next ? 'up' : 'down', client_id: Math.random().toString(36).slice(2) });
  }
  const toggleMic = () => { const lp = rk.localParticipant; if (!lp) return; const v = !lp.isMicrophoneEnabled; lp.setMicrophoneEnabled(v); setMic(v); };
  const toggleCam = () => { const lp = rk.localParticipant; if (!lp) return; const v = !lp.isCameraEnabled; lp.setCameraEnabled(v); setCam(v); };
  const toggleScreen = async () => { const lp = rk.localParticipant; if (!lp) return; const v = !screen; await lp.setScreenShareEnabled(v); setScreen(v); };

  async function genSummary() {
    setLoadingSum(true); setTab('analise'); setPanel(true);
    try { const r = await fetch('/api/summarize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room }) }); const d = await r.json(); setSummary(d.summary || d.error || 'Nada para resumir.'); }
    catch { setSummary('Erro ao gerar resumo.'); }
    setLoadingSum(false);
  }

  const n = participants.length;
  const grid = n <= 1 ? 'grid-cols-1' : n === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2';

  return (
    <div className="flex flex-col lg:flex-row h-dvh overflow-hidden bg-dyona-darker">
      <div className="flex flex-col flex-1 min-h-0">
        <div className={`flex-1 min-h-0 grid ${grid} auto-rows-fr gap-2 p-2`}>
          {participants.map((p: any) => <VideoTile key={p.sid} p={p} raised={!!hands[p.identity]} />)}
        </div>
        <div className="shrink-0 bg-black/95 px-2 py-2 flex flex-wrap items-center justify-center gap-2 border-t border-white/10">
          <button onClick={toggleMic} className={`px-3 py-2 rounded-lg text-sm font-bold ${mic ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{mic ? '🎤' : '🔇'}</button>
          <button onClick={toggleCam} className={`px-3 py-2 rounded-lg text-sm font-bold ${cam ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{cam ? '📷' : '🚫'}</button>
          <button onClick={toggleScreen} className={`px-3 py-2 rounded-lg text-sm font-bold ${screen ? 'bg-green-600 text-white' : 'bg-white/15 text-white'}`}>🖥️</button>
          <button onClick={toggleHand} className={`px-3 py-2 rounded-lg text-sm font-bold ${hands[username] ? 'bg-yellow-400 text-black' : 'bg-white/15 text-white'}`}>✋ Mão</button>
          <button onClick={() => setPanel(true)} className="lg:hidden px-3 py-2 rounded-lg text-sm font-bold bg-white/15 text-white">💬 Painel</button>
          <button onClick={genSummary} disabled={loadingSum} className="px-3 py-2 rounded-lg text-sm font-bold bg-dyona-purple text-white disabled:opacity-50">{loadingSum ? '…' : '📊 Resumo'}</button>
          <button onClick={onExit} className="px-3 py-2 rounded-lg text-sm font-bold bg-red-600 text-white">{isGuest ? '📴 Encerrar' : '📴 Sair'}</button>
        </div>
      </div>

      <aside className={`bg-white flex flex-col lg:flex lg:w-96 lg:h-full lg:border-l ${panel ? 'fixed inset-x-0 bottom-0 h-[60dvh] z-40 rounded-t-2xl shadow-2xl lg:static lg:h-full lg:rounded-none lg:shadow-none' : 'hidden lg:flex'}`}>
        <div className="flex border-b shrink-0">
          {(['chat', 'invite', 'analise'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm font-bold ${tab === t ? 'text-dyona-purpleDark border-b-2 border-dyona-purpleDark' : 'text-gray-500'}`}>{t === 'chat' ? '💬 Chat' : t === 'invite' ? '🔗 Convites' : '📊 Análise'}</button>
          ))}
          <button onClick={() => setPanel(false)} className="lg:hidden px-3 text-gray-500 font-bold">✕</button>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden">
          {tab === 'chat' && <Chat room={room} username={username} />}
          {tab === 'invite' && <InviteLink room={room} hostName={username} />}
          {tab === 'analise' && (<div className="p-4 overflow-y-auto h-full"><h3 className="font-bold mb-2 text-dyona-dark">📊 Resumo Analítico</h3><p className="text-sm whitespace-pre-wrap text-gray-700">{summary || 'Clique em "📊 Resumo" para gerar o resumo analítico da reunião.'}</p></div>)}
        </div>
      </aside>
      <RoomAudioRenderer />
    </div>
  );
}

export default function Meeting() {
  const { room } = useParams<{ room: string }>();
  const search = useSearchParams();
  const isGuest = search.get('guest') === '1';
  const router = useRouter();
  const [token, setToken] = useState(''); const [url, setUrl] = useState('');
  const [username, setUsername] = useState(''); const [joined, setJoined] = useState(false);
  const [showTerms, setShowTerms] = useState(true); const [loadingAuth, setLoadingAuth] = useState(true); const [error, setError] = useState('');

  useEffect(() => { supabase.auth.getSession().then(({ data }) => { if (!isGuest && !data.session) router.push('/auth/login'); else if (data.session) setUsername(data.session.user.user_metadata?.full_name || data.session.user.email || 'Participante'); setLoadingAuth(false); }); }, []);

  async function join() {
    if (!username.trim()) return; setError('');
    try { const r = await fetch('/api/livekit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, username }) }); const d = await r.json(); if (d.token && d.url) { setToken(d.token); setUrl(d.url); setJoined(true); } else setError('Erro ao gerar token.'); } catch { setError('Erro de conexão.'); }
  }

  if (loadingAuth) return <p className="p-8 text-center text-white">Carregando...</p>;
  if (showTerms) return <TermsModal onAccept={() => setShowTerms(false)} />;

  if (!joined) return (
    <div className="relative min-h-dvh flex items-center justify-center px-4">
      <button onClick={() => router.push(isGuest ? '/' : '/dashboard')} className="absolute top-4 left-4 px-4 py-2 bg-white rounded-lg text-sm font-semibold shadow">{isGuest ? '← Encerrar' : '← Voltar'}</button>
      <div className="glass p-8 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold mb-2 text-dyona-dark">🎥 Sala: {room}</h1>
        <p className="text-dyona-dark/70 mb-4">{isGuest ? 'Você foi convidado. Informe seu nome:' : 'Confirme seu nome:'}</p>
        <input className="wash-input mb-4" placeholder="Seu nome" value={username} onChange={(e) => setUsername(e.target.value)} />
        <button onClick={join} disabled={!username.trim()} className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold disabled:opacity-50">Entrar na Reunião</button>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );

  return (
    <LiveKitRoom video audio token={token} serverUrl={url} connect data-lk-theme="default" className="h-dvh">
      <RoomInner room={room} username={username} isGuest={isGuest} onExit={() => router.push(isGuest ? '/' : '/dashboard')} />
    </LiveKitRoom>
  );
}