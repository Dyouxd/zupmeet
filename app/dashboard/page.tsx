"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [summaries, setSummaries] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  const [scheduled, setScheduled] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  async function checkUser() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push("/auth/login")
    } else {
      setUser(session.user)
      loadUserData(session.user.id)
    }
  }

  async function loadUserData(userId: string) {
    // Carregar apenas resumos do próprio usuário
    const { data: summariesData } = await supabase
      .from("summaries")
      .select("*")
      .eq("owner_id", userId)
      .order("created_at", { ascending: false })
    
    setSummaries(summariesData || [])

    // Carregar reuniões agendadas pelo usuário
    const { data: scheduledData } = await supabase
      .from("scheduled_meetings")
      .select("*")
      .eq("host_id", userId)
      .order("scheduled_at", { ascending: true })
    
    setScheduled(scheduledData || [])
  }

  async function createRoom() {
    const room = Math.random().toString(36).substring(7)
    router.push(`/meeting/${room}`)
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Meu Dashboard</h1>
          <div className="flex gap-4">
            <button onClick={createRoom} className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition">+ Nova Sala</button>
            <button onClick={() => router.push("/schedule")} className="px-6 py-3 bg-green-600 rounded-lg hover:bg-green-700 transition">📅 Agendar Reunião</button>
            <button onClick={logout} className="px-6 py-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition">Sair</button>
          </div>
        </div>

        {user && (
          <div className="mb-8 bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">Bem-vindo, {user.email}</h2>
            <p className="text-gray-400">Aqui estão suas reuniões, pautas e agendamentos</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-4">📊 Meus Resumos Analíticos</h2>
            <div className="space-y-4">
              {summaries.length === 0 ? (
                <p className="text-gray-400">Nenhum resumo gerado ainda</p>
              ) : (
                summaries.map((summary) => (
                  <div key={summary.id} className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">Sala: {summary.room}</h3>
                      <span className="text-sm text-gray-400">{new Date(summary.created_at).toLocaleDateString("pt-BR")}</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-3">{summary.summary.analise.substring(0, 150)}...</p>
                    <div className="flex gap-2">
                      <button onClick={() => router.push(`/summary/${summary.id}`)} className="px-4 py-2 bg-purple-600 rounded text-sm hover:bg-purple-700">Ver Detalhes</button>
                      <button onClick={() => { const blob = new Blob([JSON.stringify(summary.summary, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `resumo_${summary.room}_${Date.now()}.json`; a.click(); }} className="px-4 py-2 bg-gray-700 rounded text-sm hover:bg-gray-600">💾 JSON</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">📅 Reuniões Agendadas</h2>
            <div className="space-y-4">
              {scheduled.length === 0 ? (
                <p className="text-gray-400">Nenhuma reunião agendada</p>
              ) : (
                scheduled.map((meeting) => (
                  <div key={meeting.id} className="bg-gray-800 rounded-lg p-4 hover:bg-gray-700 transition">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{meeting.title}</h3>
                      <span className="text-sm text-gray-400">{new Date(meeting.scheduled_at).toLocaleDateString("pt-BR")}</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-2">Duração: {meeting.duration_minutes} minutos</p>
                    <p className="text-sm text-gray-400 mb-3">Convidados: {meeting.guest_emails?.length || 0}</p>
                    <button onClick={() => router.push(`/meeting/${meeting.room}`)} className="px-4 py-2 bg-green-600 rounded text-sm hover:bg-green-700">Entrar na Sala</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}