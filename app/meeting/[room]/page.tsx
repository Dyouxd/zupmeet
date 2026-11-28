'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import {
  LiveKitRoom, RoomAudioRenderer,
  useParticipants, useRoomContext, useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';
import Chat from '@/components/Chat';
import InviteLink from '@/components/InviteLink';
import TermsModal from '@/components/TermsModal';
import { supabase } from '@/lib/supabaseClient';

/* ---------- TILE DE VÍDEO MANUAL ---------- */
function VideoTile({ participant }: { participant: any }) {
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare])
    .filter((t) => t.participant.sid === participant.sid);
  const videoTrack = tracks.find((t) => t.source === Track.Source.Camera) || tracks[0];
  const screenTrack = tracks.find((t) => t.source === Track.Source.ScreenShare);
  const activeTrack = screenTrack || videoTrack;

  return (
    <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
      {activeTrack ? (
        <video
          ref={(el) => {
            if (el && activeTrack.publication?.track) {
              activeTrack.publication.track.attach(el);
            }
          }}
          className="w-full h-full object-cover"
          autoPlay
          muted={participant.isLocal}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white text-4xl">
          {participant.identity?.charAt(0).toUpperCase() || '?'}
        </div>
      )}
      <div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-2 py-0.5 rounded">
        {participant.identity || 'Participante'}
      </div>
      {participant.attributes?.handRaised === 'true' && (
        <div className="absolute top-1 left-1 bg-yellow-400 text-black px-2 py-0.5 rounded-full text-xs font-bold shadow">
          🖐️
        </div>
      )}
    </div>
  );
}

/* ---------- BOTÃO LEVANTAR A MÃO ---------- */
function RaiseHandButton() {
  const room = useRoomContext();
  const [raised, setRaised] = useState(false);

  useEffect(() => {
    const lp = room.localParticipant;
    if (!lp) return;
    setRaised(lp.attributes?.handRaised === 'true');
    const handler = () => setRaised(lp.attributes?.handRaised === 'true');
    lp.on('attributesChanged', handler);
    return () => { lp.off('attributesChanged', handler); };
  }, [room]);

  return (
    <button
      onClick={() => room.localParticipant?.setAttributes({ handRaised: raised ? 'false' : 'true' })}
      className={`px-4 py-2 rounded-lg font-bold text-sm transition ${
        raised ? 'bg-yellow-400 text-black' : 'bg-white/15 text-white hover:bg-white/25'
      }`}
    >
      {raised ? '🖐️ Baixar' : '✋ Mão'}
    </button>
  );
}

/* ---------- PALCO DE VÍDEO ---------- */
function MeetingStage() {
  const participants = useParticipants();
  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-2">
      <div className="grid grid-cols-2 gap-2">
        {participants.map((p) => (
          <VideoTile key={p.sid} participant={p} />
        ))}
      </div>
    </div>
  );
}

/* ---------- BARRA DE CONTROLE ---------- */
function ControlDock({ isGuest, onExit, onSummary, loadingSummary, onOpenPanel }: any) {
  const room = useRoomContext();
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenOn, setScreenOn] = useState(false);

  const toggleMic = useCallback(() => {
    const lp = room.localParticipant;
    if (!lp) return;
    const newState = !lp.isMicrophoneEnabled;
    lp.setMicrophoneEnabled(newState);
    setMicOn(newState);
  }, [room]);

  const toggleCam = useCallback(() => {
    const lp = room.localParticipant;
    if (!lp) return;
    const newState = !lp.isCameraEnabled;
    lp.setCameraEnabled(newState);
    setCamOn(newState);
  }, [room]);

  const toggleScreen = useCallback(async () => {
    const lp = room.localParticipant;
    if (!lp) return;
    if (screenOn) {
      await lp.setScreenShareEnabled(false);
      setScreenOn(false);
    } else {
      await lp.setScreenShareEnabled(true);
      setScreenOn(true);
    }
  }, [room, screenOn]);

  return (
    <div className="shrink-0 bg-black/95 px-2 py-2 flex flex-wrap items-center justify-center gap-2 border-t border-white/10">
      <button onClick={toggleMic} className={`px-3 py-2 rounded-lg text-xs font-bold ${micOn ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>
        {micOn ? '🎤' : '🔇'}
      </button>
      <button onClick={toggleCam} className={`px-3 py-2 rounded-lg text-xs font-bold ${camOn ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>
        {camOn ? '📷' : '🚫'}
      </button>
      <button onClick={toggleScreen} className={`px-3 py-2 rounded-lg text-xs font-bold ${screenOn ? 'bg-green-600 text-white' : 'bg-white/15 text-white'}`}>
        🖥️
      </button>
      <RaiseHandButton />
      <button onClick={onOpenPanel} className="px-3 py-2 rounded-lg text-xs font-bold bg-white/15 text-white">
        💬 Painel
      </button>
      <button onClick={onSummary} disabled={loadingSummary} className="px-3 py-2 rounded-lg text-xs font-bold bg-green-600 text-white disabled:opacity-50">
        {loadingSummary ? '🤖...' : '🤖 Resumo'}
      </button>
      <button onClick={onExit} className="px-3 py-2 rounded-lg text-xs font-bold bg-red-600 text-white">
        {isGuest ? '📴 Encerrar' : '📴 Sair'}
      </button>
    </div>
  );
}

/* ---------- PÁGINA ---------- */
export default function Meeting() {
  const { room } = useParams<{ room: string }>();
  const search = useSearchParams();
  const isGuest = search.get('guest') === '1';
  const router = useRouter();

  const [token, setToken] = useState('');
  const [url, setUrl] = useState('');
  const [username, setUsername] = useState('');
  const [joined, setJoined] = useState(false);
  const [showTerms, setShowTerms] = useState(true);
  const [showPanel, setShowPanel] = useState(false);
  const [tab, setTab] = useState<'chat' | 'invite' | 'ai'>('chat');
  const [summary, setSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!isGuest && !data.session) router.push('/auth/login');
      else if (data.session) setUsername(data.session.user.user_metadata?.full_name || data.session.user.email || 'Participante');
      setLoadingAuth(false);
    });
  }, []);

  async function join() {
    if (!username.trim()) return;
    setError('');
    try {
      const res = await fetch('/api/livekit', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room, username }),
      });
      const data = await res.json();
      if (data.token && data.url) { setToken(data.token); setUrl(data.url); setJoined(true); }
      else setError('Erro ao gerar token: ' + (data.error || 'verifique as chaves LIVEKIT'));
    } catch { setError('Erro de conexão com o servidor.'); }
  }

  async function generateSummary() {
    setLoadingSummary(true); setTab('ai'); setShowPanel(true);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room }),
      });
      const data = await res.json();
      setSummary(data.summary || data.error || 'Nada para resumir.');
    } catch { setSummary('Erro ao gerar resumo.'); }
    setLoadingSummary(false);
  }

  function exitRoom() {
    if (isGuest) router.push('/');
    else router.push('/dashboard');
  }

  if (loadingAuth) return <p className="p-8 text-center text-white">Carregando...</p>;
  if (showTerms) return <TermsModal onAccept={() => setShowTerms(false)} />;

  if (!joined) {
    return (
      <div className="relative min-h-dvh flex items-center justify-center px-4">
        <button onClick={() => router.push(isGuest ? '/' : '/dashboard')} className="absolute top-4 left-4 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold shadow">
          {isGuest ? '← Encerrar' : '← Voltar ao Dashboard'}
        </button>
        <div className="glass p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-bold mb-2 text-dyona-dark">🎥 Sala: {room}</h1>
          <p className="text-dyona-dark/70 mb-4">
            {isGuest ? 'Você foi convidado por um link. Informe seu nome:' : 'Confirme seu nome para entrar:'}
          </p>
          <input className="wash-input mb-4" placeholder="Seu nome" value={username} onChange={(e) => setUsername(e.target.value)} />
          <button onClick={join} disabled={!username.trim()} className="w-full py-3 bg-dyona-purple text-white rounded-lg font-bold disabled:opacity-50">
            Entrar na Reunião
          </button>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom video={true} audio={true} token={token} serverUrl={url} connect={true} data-lk-theme="default" className="h-dvh">
      <div className="flex flex-col h-dvh overflow-hidden">
        <MeetingStage />
        <ControlDock isGuest={isGuest} onExit={exitRoom} onSummary={generateSummary} loadingSummary={loadingSummary} onOpenPanel={() => setShowPanel(true)} />
        <aside className={`bg-white border-t lg:border-t-0 lg:border-l flex flex-col ${
          showPanel
            ? 'fixed inset-0 top-auto h-[60dvh] z-40'
            : 'hidden lg:flex lg:absolute lg:top-0 lg:right-0 lg:h-full lg:w-96'
        }`}>
          <div className="flex border-b shrink-0">
            {(['chat', 'invite', 'ai'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`flex-1 py-3 text-sm font-bold ${tab === t ? 'text-dyona-purpleDark border-b-2 border-dyona-purpleDark' : 'text-gray-500'}`}>
                {t === 'chat' ? '💬 Chat' : t === 'invite' ? '🔗 Convites' : '🤖 IA'}
              </button>
            ))}
            <button onClick={() => setShowPanel(false)} className="lg:hidden px-3 text-gray-500 font-bold">✕</button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            {tab === 'chat' && <Chat room={room} username={username} />}
            {tab === 'invite' && <InviteLink room={room} hostName={username} />}
            {tab === 'ai' && (
              <div className="p-4 overflow-y-auto h-full">
                <h3 className="font-bold mb-2 text-dyona-dark">🤖 Resumo da Reunião</h3>
                <p className="text-sm whitespace-pre-wrap text-gray-700">
                  {summary || 'Clique em "🤖 Resumo" para a IA assistir a call e resumir tudo.'}
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}