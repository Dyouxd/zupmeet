'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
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
  useEffect(() => {
    const el = ref.current; const tr = trackRef?.publication?.track;
    if (el && tr) { tr.attach(el); return () => { tr.detach(el); }; }
  }, [trackRef?.publication?.track]);
  return <video ref={ref} autoPlay playsInline muted={trackRef?.participant?.isLocal} className="w-full h-full object-cover" />;
}

function VideoTile({ p, raised }: { p: any; raised: boolean }) {
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare]).filter((t: any) => t.participant.sid === p.sid);
  const active = tracks.find((t: any) => t.source === Track.Source.ScreenShare) || tracks.find((t: any) => t.source === Track.Source.Camera);
  return (
    <div className="relative min-h-0 overflow-hidden rounded-xl bg-[#1a1a2e]">
      {active ? <TrackVideo trackRef={active} /> : (
        <div className="w-full h-full flex items-center justify-center text-white text-5xl font-bold bg-gradient-to-br from-dyona-purpleDark to-dyona-darker">{(p.identity || '?').charAt(0).toUpperCase()}</div>
      )}
      <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">{p.identity}{p.isLocal ? ' (você)' : ''}</div>
      {raised && <div className="absolute top-2 left-2 bg-yellow-400 text-black px-2 py-1 rounded-full text-xs font-bold shadow">✋ Mão levantada</div>}
    </div>
  );
}

function RoomInner({ room, username, isGuest, onExit }: any) {
  const rk = useRoomContext();
  const participants = useParticipants();
  const [hands, setHands] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState('');
  const [panel, setPanel] = useState(false);
  const [tab, setTab] = useState<'chat' | 'invite' | 'analise'>('chat');
  const [summary, setSummary] = useState('');
  const [loadingSum, setLoadingSum] = useState(false);
  const [mic, setMic] = useState(true); const [cam, setCam] = useState(true); const [screen, setScreen] = useState(false);

  useEffect(() => {
    const map = new Map<string, any>();
    participants.forEach((p: any) => {
      const fn = () => {
        const v = p.attributes?.handRaised === 'true';
        setHands((h) => ({ ...h, [p.sid]: v }));
        if (v && !p.isLocal) setToast(`✋ ${p.identity} levantou a mão`);
      };
      map.set(p.sid, fn); p.on('attributesChanged', fn);
      setHands((h) => ({ ...h, [p.sid]: p.attributes?.handRaised === 'true' }));
    });
    return () => { map.forEach((fn, sid) => { const p = participants.find((x: any) => x.sid === sid); p?.off('attributesChanged', fn); }); };
  }, [participants]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2500); return () => clearTimeout(t); }, [toast]);

  const toggleHand = () => {
    const lp = rk.localParticipant; if (!lp) return;
    const next = !hands[lp.sid];
    lp.setAttributes({ handRaised: next ? 'true' : 'false' });
    setHands((h) => ({ ...h, [lp.sid]: next }));
    setToast(next ? '✋ Você levantou a mão' : 'Você baixou a mão');
  };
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
    <div className="flex flex-col h-dvh overflow-hidden bg-dyona-darker">
      {toast && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-yellow-400 text-black px-4 py-2 rounded-full font-bold text-sm shadow-lg">{toast}</div>}
      <div className={`flex-1 min-h-0 grid ${grid} auto-rows-fr gap-2 p-2`}>
        {participants.map((p: any) => <VideoTile key={p.sid} p={p} raised={!!hands[p.sid]} />)}
      </div>

      <div className="shrink-0 bg-black/95 px-2 py-2 flex flex-wrap items-center justify-center gap-2 border-t border-white/10">
        <button onClick={toggleMic} className={`px-3 py-2 rounded-lg text-sm font-bold ${mic ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{mic ? '🎤' : '🔇'}</button>
        <button onClick={toggleCam} className={`px-3 py-2 rounded-lg text-sm font-bold ${cam ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{cam ? '📷' : '🚫'}</button>
        <button onClick={toggleScreen} className={`px-3 py-2 rounded-lg text-sm font-bold ${screen ? 'bg-green-600 text-white' : 'bg-white/15 text-white'}`}>🖥️</button>
        <button onClick={toggleHand} className={`px-3 py-2 rounded-lg text-sm font-bold ${hands[rk.localParticipant?.sid || ''] ? 'bg-yellow-400 text-black' : 'bg-white/15 text-white'}`}>✋ Mão</button>
        <button onClick={() => setPanel(true)} className="px-3 py-2 rounded-lg text-sm font-bold bg-white/15 text-white">💬 Painel</button>
        <button onClick={genSummary} disabled={loadingSum} className="px-3 py-2 rounded-lg text-sm font-bold bg-dyona-purple text-white disabled:opacity-50">{loadingSum ? '…' : '📊 Resumo'}</button>
        <button onClick={onExit} className="px-3 py-2 rounded-lg text-sm font-bold bg-red-600 text-white">{isGuest ? '📴 Encerrar' : '📴 Sair'}</button>
      </div>

      <aside className={`bg-white flex flex-col ${panel ? 'fixed inset-x-0 bottom-0 h-[60dvh] z-40 rounded-t-2xl shadow-2xl' : 'hidden lg:flex lg:absolute lg:top-0 lg:right-0 lg:h-full lg:w-96 lg:border-l'}`}>
        <div className="flex border-b shrink-0">
          {(['chat', 'invite', 'analise'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm font-bold ${tab === t ? 'text-dyona-purpleDark border-b-2 border-dyona-purpleDark' : 'text-gray-500'}`}>
              {t === 'chat' ? '💬 Chat' : t === 'invite' ? '🔗 Convites' : '📊 Análise'}
            </button>
          ))}
          <button onClick={() => setPanel(false)} className="lg:hidden px-3 text-gray-500 font-bold">✕</button>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden">
          {tab === 'chat' && <Chat room={room} username={username} />}
          {tab === 'invite' && <InviteLink room={room} hostName={username} />}
          {tab === 'analise' && (
            <div className="p-4 overflow-y-auto h-full">
              <h3 className="font-bold mb-2 text-dyona-dark">📊 Resumo Analítico</h3>
              <p className="text-sm whitespace-pre-wrap text-gray-700">{summary || 'Clique em "📊 Resumo" para gerar o resumo analítico da reunião (mensagens e áudios).'}</p>
            </div>
          )}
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

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!isGuest && !data.session) router.push('/auth/login');
      else if (data.session) setUsername(data.session.user.user_metadata?.full_name || data.session.user.email || 'Participante');
      setLoadingAuth(false);
    });
  }, []);

  async function join() {
    if (!username.trim()) return; setError('');
    try {
      const r = await fetch('/api/livekit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room, username }) });
      const d = await r.json();
      if (d.token && d.url) { setToken(d.token); setUrl(d.url); setJoined(true); } else setError('Erro ao gerar token.');
    } catch { setError('Erro de conexão.'); }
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