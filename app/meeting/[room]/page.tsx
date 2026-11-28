'use client';
import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { LiveKitRoom, RoomAudioRenderer, useParticipants, useRoomContext, useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { BackgroundBlur, BackgroundTransformer } from '@livekit/track-processors';
import '@livekit/components-styles';
import Chat from '@/components/Chat';
import InviteLink from '@/components/InviteLink';
import TermsModal from '@/components/TermsModal';
import { supabase } from '@/lib/supabaseClient';

const BG_PRESETS = [
  { label: 'Escritório', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=640&q=60' },
  { label: 'Praia', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=640&q=60' },
  { label: 'Montanhas', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=640&q=60' },
  { label: 'Cidade', url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=640&q=60' },
  { label: 'Espaço', url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=640&q=60' },
  { label: 'Biblioteca', url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=640&q=60' },
  { label: 'Café', url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=640&q=60' },
  { label: 'Floresta', url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=640&q=60' },
  { label: 'Pôr do sol', url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c8be?w=640&q=60' },
  { label: 'Lago', url: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=640&q=60' },
  { label: 'Deserto', url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=640&q=60' },
  { label: 'Sala de estar', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=640&q=60' },
  { label: 'Sala de aula', url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=640&q=60' },
  { label: 'Jardim', url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=640&q=60' },
  { label: 'Neve', url: 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=640&q=60' },
  { label: 'Cachoeira', url: 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=640&q=60' },
  { label: 'Abstrato', url: 'https://images.unsplash.com/photo-1550684376-efcbd6e3f031?w=640&q=60' },
  { label: 'Estúdio', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=640&q=60' },
];

function TrackVideo({ trackRef }: { trackRef: any }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; const tr = trackRef?.publication?.track; if (el && tr) { tr.attach(el); return () => { tr.detach(el); }; } }, [trackRef?.publication?.track]);
  return <video ref={ref} autoPlay playsInline muted={trackRef?.participant?.isLocal} className="w-full h-full object-contain bg-black" />;
}

function BgMenu({ bgProps }: any) {
  const { open, toggle, apply, bg, upload } = bgProps;
  return (
    <div className="absolute top-2 left-2 z-20">
      <button onClick={toggle} title="Fundo da câmera (desfoque / virtual)" className={`w-8 h-8 rounded text-sm ${open ? 'bg-dyona-purple text-white' : 'bg-black/60 text-white hover:bg-black/80'}`}>🎭</button>
      {open && (
        <div className="mt-1 w-44 max-h-72 overflow-y-auto bg-black/90 rounded-lg p-2 space-y-1 border border-white/20">
          <div className="flex justify-between items-center mb-1">
            <span className="text-white text-xs font-bold">🎭 Fundo</span>
            <button onClick={toggle} className="text-white/70 text-xs">✕</button>
          </div>
          <button onClick={() => apply('none')} className={`w-full text-left text-xs px-2 py-1 rounded ${bg === 'none' ? 'bg-dyona-purple text-white' : 'text-white hover:bg-white/10'}`}>🚫 Sem fundo</button>
          <button onClick={() => apply('blur')} className={`w-full text-left text-xs px-2 py-1 rounded ${bg === 'blur' ? 'bg-dyona-purple text-white' : 'text-white hover:bg-white/10'}`}>🌫️ Desfoque leve</button>
          <button onClick={() => apply('blur2')} className={`w-full text-left text-xs px-2 py-1 rounded ${bg === 'blur2' ? 'bg-dyona-purple text-white' : 'text-white hover:bg-white/10'}`}>🌫️ Desfoque forte</button>
          <button onClick={upload} className="w-full text-left text-xs px-2 py-1 rounded text-white hover:bg-white/10">📤 Minha imagem</button>
          <div className="h-px bg-white/20 my-1" />
          {BG_PRESETS.map((p: any) => (
            <button key={p.url} onClick={() => apply(p.url)} className={`w-full flex items-center gap-2 px-1 py-1 rounded ${bg === p.url ? 'bg-dyona-purple' : 'hover:bg-white/10'}`}>
              <img src={p.url} alt={p.label} className="w-8 h-5 object-cover rounded" />
              <span className="text-white text-xs">{p.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Tile({ trackRef, p, raised, busy, label, onPin, big, bgProps }: any) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`relative min-h-0 overflow-hidden rounded-xl bg-black ${big ? 'flex-1' : ''}`}>
      {busy?.frame ? (<img src={busy.frame} className="w-full h-full object-contain opacity-70" alt="" />)
        : trackRef ? <TrackVideo trackRef={trackRef} />
        : (<div className="w-full h-full flex items-center justify-center text-white text-5xl font-bold bg-gradient-to-br from-dyona-purpleDark to-dyona-darker">{(p?.identity || '?').charAt(0).toUpperCase()}</div>)}
      {busy && <div className="absolute inset-0 flex items-center justify-center"><span className="bg-orange-500 text-white px-4 py-2 rounded-full font-bold">⏸️ Ocupado</span></div>}
      <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">{label}</div>
      {raised && <div className="absolute bottom-2 right-2 bg-yellow-400 text-black w-7 h-7 rounded-full flex items-center justify-center text-sm shadow" title="Mão levantada">✋</div>}
      {p?.isLocal && bgProps && <BgMenu bgProps={bgProps} />}
      <div className="absolute top-2 right-2 flex gap-1">
        {onPin && <button onClick={onPin} title="Fixar / aumentar este vídeo" className="bg-black/60 hover:bg-black/80 text-white w-7 h-7 rounded text-xs">📌</button>}
        <button onClick={() => ref.current?.requestFullscreen?.()} title="Tela cheia" className="bg-black/60 hover:bg-black/80 text-white w-7 h-7 rounded text-xs">⛶</button>
      </div>
    </div>
  );
}

function RoomInner({ room, username, isGuest, onExit }: any) {
  const rk = useRoomContext();
  const participants = useParticipants();
  const camTracks = useTracks([Track.Source.Camera]);
  const shareTracks = useTracks([Track.Source.ScreenShare]);
  const [hands, setHands] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Record<string, any>>({});
  const [pinned, setPinned] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tab, setTab] = useState<'chat' | 'invite'>('chat');
  const [sumOpen, setSumOpen] = useState(false);
  const [devOpen, setDevOpen] = useState(false);
  const [summary, setSummary] = useState(''); const [loadingSum, setLoadingSum] = useState(false);
  const [mic, setMic] = useState(true); const [cam, setCam] = useState(true); const [screen, setScreen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [bg, setBg] = useState('none');
  const [bgOpen, setBgOpen] = useState(false);
  const chanRef = useRef<any>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const rawRef = useRef<{ track: any; ms: MediaStreamTrack } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const procRef = useRef<{ processor: any; cancel: () => void } | null>(null);
  const modeRef = useRef<'raw' | 'proc'>('raw');
  const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => { setPanelOpen(typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches); }, []);
  useEffect(() => { if (devOpen) navigator.mediaDevices.enumerateDevices().then(setDevices).catch(() => {}); }, [devOpen]);
  useEffect(() => () => { procRef.current?.cancel(); procRef.current?.processor?.destroy?.().catch(() => {}); }, []);

  useEffect(() => {
    const ch = supabase.channel('live:' + room, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'hand' }, ({ payload }) => setHands((h) => ({ ...h, [payload.sender]: payload.up })));
    ch.on('broadcast', { event: 'busy' }, ({ payload }) => setBusy((b) => ({ ...b, [payload.sender]: payload.on ? { frame: payload.frame } : undefined })));
    ch.subscribe(); chanRef.current = ch;
    supabase.from('messages').select('sender,content').eq('room', room).eq('type', 'hand').order('created_at', { ascending: true }).then(({ data }) => { const m: Record<string, boolean> = {}; (data || []).forEach((r: any) => { m[r.sender] = r.content === 'up'; }); setHands(m); });
    return () => { supabase.removeChannel(ch); };
  }, [room]);

  const broadcast = (event: string, payload: any) => chanRef.current?.send({ type: 'broadcast', event, payload });

  async function toggleHand() {
    const next = !hands[username];
    setHands((h) => ({ ...h, [username]: next }));
    broadcast('hand', { sender: username, up: next });
    await supabase.from('messages').insert({ room, sender: username, type: 'hand', content: next ? 'up' : 'down', client_id: Math.random().toString(36).slice(2) });
  }

  async function toggleBusy() {
    const lp = rk.localParticipant; if (!lp) return;
    if (!isBusy) {
      let frame = '';
      try {
        const tr = lp.getTrackPublication(Track.Source.Camera)?.track as any;
        const ms = tr?.mediaStreamTrack;
        if (ms) { const v = document.createElement('video'); v.srcObject = new MediaStream([ms]); await v.play(); const c = document.createElement('canvas'); c.width = 320; c.height = 180; c.getContext('2d')?.drawImage(v, 0, 0, 320, 180); frame = c.toDataURL('image/jpeg', 0.6); v.srcObject = null; }
      } catch {}
      await lp.setCameraEnabled(false); setCam(false); setIsBusy(true);
      setBusy((b) => ({ ...b, [username]: { frame } }));
      broadcast('busy', { sender: username, on: true, frame });
    } else {
      await lp.setCameraEnabled(true); setCam(true); setIsBusy(false);
      setBusy((b) => ({ ...b, [username]: undefined }));
      broadcast('busy', { sender: username, on: false });
    }
  }

  const toggleMic = () => { const lp = rk.localParticipant; if (!lp) return; const v = !lp.isMicrophoneEnabled; lp.setMicrophoneEnabled(v); setMic(v); };
  const toggleCam = () => { const lp = rk.localParticipant; if (!lp) return; const v = !lp.isCameraEnabled; lp.setCameraEnabled(v); setCam(v); };
  const toggleScreen = async () => { const lp = rk.localParticipant; if (!lp) return; const v = !screen; await lp.setScreenShareEnabled(v); setScreen(v); };
  async function switchDevice(kind: MediaDeviceKind, id: string) { try { await (rk as any).switchActiveDevice(kind, id); } catch { alert('Não foi possível trocar o dispositivo.'); } }

  function ensureRaw(): HTMLVideoElement | null {
    const lp = rk.localParticipant;
    if (!rawRef.current) {
      const t = lp.getTrackPublication(Track.Source.Camera)?.track as any;
      if (!t) { alert('Ligue a câmera primeiro para aplicar o fundo.'); return null; }
      rawRef.current = { track: t, ms: t.mediaStreamTrack as MediaStreamTrack };
    }
    let v = hiddenVideoRef.current;
    if (!v) { v = document.createElement('video'); v.muted = true; v.playsInline = true; v.style.display = 'none'; document.body.appendChild(v); hiddenVideoRef.current = v; }
    if (!v.srcObject) { v.srcObject = new MediaStream([rawRef.current.ms]); v.play().catch(() => {}); }
    return v;
  }

  function startPump(v: HTMLVideoElement, processor: any) {
    const canvas = canvasRef.current!;
    let id = 0;
    const loop = () => {
      if (v.readyState >= 2 && typeof (window as any).VideoFrame !== 'undefined') {
        try { const f = new (window as any).VideoFrame(v); processor.transform(f, { enqueue: () => {} }).catch(() => {}); } catch {}
      }
      id = v.requestVideoFrameCallback(loop);
    };
    id = v.requestVideoFrameCallback(loop);
    procRef.current = { processor, cancel: () => v.cancelVideoFrameCallback(id) };
  }

  function stopProc() { procRef.current?.cancel(); procRef.current?.processor?.destroy?.().catch(() => {}); procRef.current = null; }

  async function publishProcessed(canvas: HTMLCanvasElement) {
    const lp = rk.localParticipant;
    if (modeRef.current === 'proc' || !rawRef.current) return;
    const msTrack = canvas.captureStream(30).getVideoTracks()[0];
    await lp.unpublishTrack(rawRef.current.track, false);
    await lp.publishTrack(msTrack, { source: Track.Source.Camera });
    modeRef.current = 'proc';
  }

  async function publishRaw() {
    const lp = rk.localParticipant;
    if (modeRef.current === 'raw' || !rawRef.current) return;
    const cur = lp.getTrackPublication(Track.Source.Camera)?.track as any;
    if (cur) await lp.unpublishTrack(cur, true);
    await lp.publishTrack(rawRef.current.ms, { source: Track.Source.Camera });
    modeRef.current = 'raw';
  }

  async function applyBg(mode: string) {
    setBg(mode);
    try {
      if (mode === 'none') { stopProc(); await publishRaw(); return; }
      const v = ensureRaw(); if (!v) return;
      if (!canvasRef.current) { const c = document.createElement('canvas'); c.width = 640; c.height = 360; canvasRef.current = c; }
      stopProc();
      let processor: any;
      if (mode === 'blur') processor = BackgroundBlur(12);
      else if (mode === 'blur2') processor = BackgroundBlur(30);
      else { let path = mode; if (mode.startsWith('http')) { const b = await (await fetch(mode)).blob(); path = URL.createObjectURL(b); } processor = new BackgroundTransformer({ imagePath: path }); }
      await processor.init({ inputElement: v, outputCanvas: canvasRef.current });
      startPump(v, processor);
      await publishProcessed(canvasRef.current);
    } catch (e: any) { alert('Falha no fundo: ' + (e?.message || e)); }
  }

  function onBgFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => applyBg(String(r.result));
    r.readAsDataURL(f);
    e.target.value = '';
  }

  async function genSummary() {
    setLoadingSum(true); setSumOpen(true);
    try { const r = await fetch('/api/summarize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room }) }); const d = await r.json(); setSummary(d.summary || d.error || 'Nada para resumir.'); }
    catch { setSummary('Erro ao gerar resumo.'); }
    setLoadingSum(false);
  }

  const bgProps = { open: bgOpen, toggle: () => setBgOpen((o) => !o), apply: applyBg, bg, upload: () => bgFileRef.current?.click() };
  const share = shareTracks[0];
  const pinnedTrack = pinned ? camTracks.find((t: any) => t.participant.sid === pinned) : null;
  const main = share || pinnedTrack;
  const n = participants.length;
  const grid = n <= 1 ? 'grid-cols-1' : n === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2';
  const label = (p: any) => `${p.identity}${p.isLocal ? ' (você)' : ''}`;

  return (
    <div className="flex flex-col lg:flex-row h-dvh overflow-hidden bg-dyona-darker">
      <input ref={bgFileRef} type="file" accept="image/*" hidden onChange={onBgFile} />
      <div className="flex flex-col flex-1 min-h-0">
        {main ? (
          <div className="flex-1 min-h-0 flex flex-col gap-2 p-2">
            <Tile trackRef={main} p={main.participant} raised={!!hands[main.participant.identity]} busy={busy[main.participant.identity]} label={label(main.participant) + (main.source === Track.Source.ScreenShare ? ' • tela' : '')} big onPin={() => setPinned(null)} bgProps={bgProps} />
            <div className="shrink-0 h-24 flex gap-2 overflow-x-auto">
              {participants.map((p: any) => { const t = camTracks.find((x: any) => x.participant.sid === p.sid); return (<div key={p.sid} className="w-36 shrink-0"><Tile trackRef={t} p={p} raised={!!hands[p.identity]} busy={busy[p.identity]} label={label(p)} onPin={() => setPinned(p.sid)} bgProps={bgProps} /></div>); })}
            </div>
          </div>
        ) : (
          <div className={`flex-1 min-h-0 grid ${grid} auto-rows-fr gap-2 p-2`}>
            {participants.map((p: any) => { const t = camTracks.find((x: any) => x.participant.sid === p.sid); return <Tile key={p.sid} trackRef={t} p={p} raised={!!hands[p.identity]} busy={busy[p.identity]} label={label(p)} onPin={() => setPinned(p.sid)} bgProps={bgProps} />; })}
          </div>
        )}

        <div className="shrink-0 bg-black/95 px-2 py-2 flex flex-wrap items-center justify-center gap-2 border-t border-white/10">
          <button onClick={toggleMic} title="Microfone" className={`px-3 py-2 rounded-lg text-sm font-bold ${mic ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{mic ? '🎤' : '🔇'}</button>
          <button onClick={toggleCam} title="Câmera" className={`px-3 py-2 rounded-lg text-sm font-bold ${cam ? 'bg-white/15 text-white' : 'bg-red-600 text-white'}`}>{cam ? '📷' : '🚫'}</button>
          <button onClick={toggleScreen} title="Compartilhar tela" className={`px-3 py-2 rounded-lg text-sm font-bold ${screen ? 'bg-green-600 text-white' : 'bg-white/15 text-white'}`}>🖥️</button>
          <button onClick={toggleHand} title="Levantar a mão" className={`px-3 py-2 rounded-lg text-sm font-bold ${hands[username] ? 'bg-yellow-400 text-black' : 'bg-white/15 text-white'}`}>✋</button>
          <button onClick={toggleBusy} title="Ficar ocupado (congela imagem)" className={`px-3 py-2 rounded-lg text-sm font-bold ${isBusy ? 'bg-orange-500 text-white' : 'bg-white/15 text-white'}`}>⏸️</button>
          <button onClick={() => setDevOpen(true)} title="Dispositivos" className="px-3 py-2 rounded-lg text-sm font-bold bg-white/15 text-white">⚙️</button>
          <button onClick={genSummary} disabled={loadingSum} title="Resumo analítico" className="px-3 py-2 rounded-lg text-sm font-bold bg-dyona-purple text-white disabled:opacity-50">{loadingSum ? '…' : '📊'}</button>
          <button onClick={onExit} className="px-3 py-2 rounded-lg text-sm font-bold bg-red-600 text-white">{isGuest ? '📴' : '📴 Sair'}</button>
        </div>
      </div>

      {/* FITA LATERAL (expande / encolhe) */}
      <aside className={`fixed inset-y-0 right-0 z-40 flex overflow-hidden border-l border-white/10 bg-dyona-darker/85 backdrop-blur-md transition-all duration-300 lg:static lg:z-auto ${panelOpen ? 'w-[85vw] max-w-sm lg:w-96 lg:max-w-none' : 'w-10'}`}>
        <button onClick={() => setPanelOpen((o) => !o)} title={panelOpen ? 'Encolher chat' : 'Abrir chat'} className="w-10 shrink-0 flex items-center justify-center bg-white/5 hover:bg-white/15 text-white/70 hover:text-white">
          <span className="[writing-mode:vertical-rl] text-xs font-bold tracking-widest">{panelOpen ? '💬 FECHAR' : '💬 CHAT'}</span>
        </button>
        {panelOpen && (
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex border-b border-white/10 shrink-0">
              <button onClick={() => setTab('chat')} className={`flex-1 py-3 text-xs font-bold ${tab === 'chat' ? 'text-dyona-green border-b-2 border-dyona-green' : 'text-white/50 hover:text-white/80'}`}>💬 Chat</button>
              <button onClick={() => setTab('invite')} className={`flex-1 py-3 text-xs font-bold ${tab === 'invite' ? 'text-dyona-green border-b-2 border-dyona-green' : 'text-white/50 hover:text-white/80'}`}>🔗 Convites</button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {tab === 'chat' ? <Chat room={room} username={username} /> : <InviteLink room={room} hostName={username} />}
            </div>
          </div>
        )}
      </aside>

      {sumOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setSumOpen(false)}>
          <div className="bg-dyona-darker border border-white/20 rounded-xl max-w-lg w-full p-6 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-white">📊 Resumo Analítico</h3>
              <button onClick={() => setSumOpen(false)} className="text-white/60 hover:text-white">✕</button>
            </div>
            <p className="text-sm whitespace-pre-wrap text-white/80">{summary || 'Gerando...'}</p>
          </div>
        </div>
      )}

      {devOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setDevOpen(false)}>
          <div className="bg-dyona-darker border border-white/20 rounded-xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-white">⚙️ Dispositivos</h3>
              <button onClick={() => setDevOpen(false)} className="text-white/60 hover:text-white">✕</button>
            </div>
            <div className="space-y-3">
              {(['audioinput', 'videoinput', 'audiooutput'] as MediaDeviceKind[]).map((kind) => (
                <label key={kind} className="block text-sm">
                  <span className="text-white/70">{kind === 'audioinput' ? '🎤 Microfone' : kind === 'videoinput' ? '📷 Câmera' : '🔊 Alto-falante'}</span>
                  <select onChange={(e) => switchDevice(kind, e.target.value)} className="wash-input mt-1">
                    {devices.filter((d) => d.kind === kind).map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label || kind}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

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