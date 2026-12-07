"use client"
import { use, useEffect, useState, useRef } from "react"
import { useRoomContext } from "@livekit/components-react"
import { supabase } from "@/lib/supabaseClient"

export default function Room({ params }: { params: Promise<{ room: string }> }) {
  const { room } = use(params)
  const [username, setUsername] = useState("")
  const [isAdmin, setIsAdmin] = useState(false)
  const [isCreator, setIsCreator] = useState(false)
  const [waiting, setWaiting] = useState<any[]>([])
  const [handRaised, setHandRaised] = useState(false)
  const [chatOpen, setChatOpen] = useState(true)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [screenShareTrack, setScreenShareTrack] = useState<any>(null)
  const [audioInput, setAudioInput] = useState("")
  const [videoInput, setVideoInput] = useState("")
  const [audioOutput, setAudioOutput] = useState("")
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [showSummary, setShowSummary] = useState(false)
  const roomContext = useRoomContext()
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const saved = localStorage.getItem(`username_${room}`)
    if (saved) {
      setUsername(saved)
      checkAdmin(saved)
    }

    const subscribeWaiting = () => {
      supabase
        .channel(`waiting_${room}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "waiting_list", filter: `room=eq.${room}` }, (payload) => {
          fetchWaiting()
        })
        .subscribe()
    }

    const subscribeMessages = () => {
      supabase
        .channel(`messages_${room}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `room=eq.${room}` }, (payload) => {
          fetchMessages()
        })
        .subscribe()
    }

    fetchWaiting()
    fetchMessages()
    subscribeWaiting()
    subscribeMessages()

    const handleHandRaise = (payload: any) => {
      if (payload.message.type === "hand") {
        setHandRaised(payload.message.value)
      }
    }

    roomContext.on("chatMessage", handleHandRaise)

    return () => {
      roomContext.off("chatMessage", handleHandRaise)
    }
  }, [room])

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(setDevices)
  }, [])

  async function checkAdmin(name: string) {
    const { data } = await supabase.from("waiting_list").select("is_admin, is_first").eq("room", room).eq("name", name).single()
    setIsAdmin(data?.is_admin || false)
    setIsCreator(data?.is_first || false)
  }

  async function fetchWaiting() {
    const { data } = await supabase.from("waiting_list").select("*").eq("room", room).eq("status", "waiting")
    setWaiting(data || [])
  }

  async function fetchMessages() {
    const { data } = await supabase.from("messages").select("*").eq("room", room).order("created_at", { ascending: true })
    setMessages(data || [])
  }

  async function approveUser(id: string) {
    await supabase.from("waiting_list").update({ status: "approved" }).eq("id", id)
    const { data } = await supabase.from("waiting_list").select("name").eq("id", id).single()
    if (data) {
      roomContext.remoteParticipants.forEach((p) => {
        if (p.identity === data.name) {
          roomContext.switchActiveDevice("audioinput", audioInput)
          roomContext.switchActiveDevice("videoinput", videoInput)
        }
      })
    }
    fetchWaiting()
  }

  async function rejectUser(id: string) {
    await supabase.from("waiting_list").delete().eq("id", id)
    fetchWaiting()
  }

  async function toggleAdmin(id: string, current: boolean) {
    await supabase.from("waiting_list").update({ is_admin: !current }).eq("id", id)
    fetchWaiting()
  }

  async function sendMessage() {
    if (!newMessage.trim()) return
    await supabase.from("messages").insert({ room, sender: username, content: newMessage, type: "text" })
    setNewMessage("")
  }

  async function toggleHand() {
    const newState = !handRaised
    setHandRaised(newState)
    await roomContext.localParticipant.publishData(JSON.stringify({ type: "hand", value: newState }), { reliable: true })
  }

  async function generateSummary() {
    setShowSummary(true)
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <div className="flex-1 flex flex-col lg:flex-row">
        <div className="flex-1 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold">Sala: {room}</h1>
            {isAdmin && (
              <div className="flex gap-2">
                <button onClick={toggleHand} className={`px-4 py-2 rounded ${handRaised ? "bg-yellow-600" : "bg-gray-700"}`}>✋ {handRaised ? "Mão Levantada" : "Levantar Mão"}</button>
                {waiting.length > 0 && <span className="px-4 py-2 bg-red-600 rounded animate-pulse">{waiting.length} esperando</span>}
              </div>
            )}
            {!isAdmin && <button onClick={toggleHand} className={`px-4 py-2 rounded ${handRaised ? "bg-yellow-600" : "bg-gray-700"}`}>✋ {handRaised ? "Mão Levantada" : "Levantar Mão"}</button>}
          </div>

          {screenShareTrack && (
            <div className="mb-4 bg-black rounded-lg overflow-hidden">
              <video ref={(el) => el && screenShareTrack.attach(el)} autoPlay className="w-full" />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from(roomContext.remoteParticipants.values()).map((participant) => (
              <div key={participant.sid} className="bg-gray-800 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">{participant.identity}</span>
                  {handRaised && participant.identity === username && <span className="text-yellow-400">✋</span>}
                </div>
                <div className="bg-black rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={(el) => {
                      if (el) {
                        const videoTrack = participant.getTrack("video")
                        if (videoTrack) videoTrack.attach(el)
                      }
                    }}
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            ))}
          </div>

          {isAdmin && (
            <div className="mt-4 flex gap-2">
              <select value={audioInput} onChange={(e) => { setAudioInput(e.target.value); roomContext.switchActiveDevice("audioinput", e.target.value) }} className="flex-1 bg-gray-800 rounded px-3 py-2">
                <option value="">Microfone padrão</option>
                {devices.filter(d => d.kind === "audioinput").map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
              </select>
              <select value={videoInput} onChange={(e) => { setVideoInput(e.target.value); roomContext.switchActiveDevice("videoinput", e.target.value) }} className="flex-1 bg-gray-800 rounded px-3 py-2">
                <option value="">Câmera padrão</option>
                {devices.filter(d => d.kind === "videoinput").map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
              </select>
              <select value={audioOutput} onChange={(e) => { setAudioOutput(e.target.value); roomContext.switchActiveDevice("audiooutput", e.target.value) }} className="flex-1 bg-gray-800 rounded px-3 py-2">
                <option value="">Alto-falante padrão</option>
                {devices.filter(d => d.kind === "audiooutput").map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
              </select>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className={`w-full lg:w-96 bg-gray-800 flex flex-col ${chatOpen ? "" : "hidden lg:flex"}`}>
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h2 className="text-lg font-bold">Chat & Portaria</h2>
              <button onClick={() => setChatOpen(!chatOpen)} className="lg:hidden">✕</button>
            </div>

            {waiting.length > 0 && (
              <div className="p-4 border-b border-gray-700">
                <h3 className="font-semibold mb-2">Sala de Espera ({waiting.length})</h3>
                {waiting.map((user) => (
                  <div key={user.id} className="flex items-center justify-between mb-2">
                    <span>{user.name}</span>
                    <div className="flex gap-2">
                      <button onClick={() => approveUser(user.id)} className="px-3 py-1 bg-green-600 rounded text-sm">✓</button>
                      <button onClick={() => rejectUser(user.id)} className="px-3 py-1 bg-red-600 rounded text-sm">✕</button>
                      <button onClick={() => toggleAdmin(user.id, user.is_admin)} className={`px-3 py-1 rounded text-sm ${user.is_admin ? "bg-yellow-600" : "bg-gray-600"}`}>👑</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-2">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === username ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-xs rounded-lg px-3 py-2 ${msg.sender === username ? "bg-blue-600" : "bg-gray-700"}`}>
                    <div className="text-xs text-gray-300 mb-1">{msg.sender}</div>
                    <div>{msg.content}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-gray-700">
              <div className="flex gap-2">
                <input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={(e) => e.key === "Enter" && sendMessage()} placeholder="Mensagem..." className="flex-1 bg-gray-700 rounded px-3 py-2" />
                <button onClick={sendMessage} className="px-4 py-2 bg-blue-600 rounded">Enviar</button>
              </div>
            </div>

            {isCreator && (
              <div className="p-4 border-t border-gray-700">
                <button onClick={generateSummary} className="w-full px-4 py-3 bg-purple-600 rounded hover:bg-purple-700 transition">📊 Gerar Resumo Analítico</button>
              </div>
            )}
          </div>
        )}
      </div>

      {showSummary && (
        <SummaryModal room={room} onClose={() => setShowSummary(false)} />
      )}
    </div>
  )
}

function SummaryModal({ room, onClose }: { room: string; onClose: () => void }) {
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSummary(data)
        setLoading(false)
      })
  }, [room])

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold">Resumo Analítico</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
              <p className="mt-4">Gerando resumo...</p>
            </div>
          ) : summary ? (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold mb-2">Pautas Registradas</h3>
                <div className="space-y-3">
                  {summary.pautas.map((pauta: any, i: number) => (
                    <div key={i} className="bg-gray-700 rounded p-4">
                      <h4 className="font-semibold text-lg mb-2">{pauta.titulo}</h4>
                      <p className="text-gray-300 mb-2">{pauta.discussao}</p>
                      {pauta.acoes.length > 0 && (
                        <div className="mt-3">
                          <h5 className="font-semibold text-sm mb-1">Ações:</h5>
                          <ul className="list-disc list-inside space-y-1">
                            {pauta.acoes.map((acao: any, j: number) => (
                              <li key={j} className="text-sm text-gray-300">
                                {acao.texto} {acao.responsavel && <span className="text-blue-400">({acao.responsavel})</span>} {acao.prazo && <span className="text-yellow-400">[Prazo: {acao.prazo}]</span>}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold mb-2">Análise Geral</h3>
                <p className="text-gray-300">{summary.analise}</p>
              </div>

              <div className="flex gap-3">
                <button onClick={() => window.print()} className="flex-1 px-4 py-3 bg-blue-600 rounded hover:bg-blue-700">📄 Exportar PDF</button>
                <button onClick={() => { const blob = new Blob([JSON.stringify(summary, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `resumo_${room}_${Date.now()}.json`; a.click(); }} className="flex-1 px-4 py-3 bg-green-600 rounded hover:bg-green-700">💾 Salvar JSON</button>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-400">Erro ao gerar resumo</p>
          )}
        </div>
      </div>
    </div>
  )
}