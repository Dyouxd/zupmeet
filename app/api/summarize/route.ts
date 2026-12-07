import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabaseAdmin"
import { Groq } from "groq-sdk"

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: Request) {
  try {
    const { room } = await req.json()

    // Verificar se o usuário é o criador da sala
    const { data: creator } = await supabaseAdmin
      .from("waiting_list")
      .select("name")
      .eq("room", room)
      .eq("is_first", true)
      .single()

    if (!creator) {
      return NextResponse.json({ error: "Apenas o criador da sala pode gerar resumos" }, { status: 403 })
    }

    // Buscar todas as mensagens da sala
    const { data: messages } = await supabaseAdmin
      .from("messages")
      .select("*")
      .eq("room", room)
      .order("created_at", { ascending: true })

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "Não há mensagens para resumir" }, { status: 400 })
    }

    // Buscar áudios da reunião
    const { data: audios } = await supabaseAdmin
      .from("meeting_audio")
      .select("*")
      .eq("room", room)
      .order("created_at", { ascending: true })

    // Extrair texto dos áudios
    let audioTexts = ""
    if (audios && audios.length > 0) {
      for (const audio of audios) {
        try {
          const response = await fetch(audio.url)
          const buffer = await response.arrayBuffer()
          const transcription = await groq.audio.transcriptions.create({
            file: new File([buffer], "audio.webm", { type: "audio/webm" }),
            model: "whisper-large-v3-turbo",
            language: "pt",
          })
          audioTexts += `\n[ÁUDIO - ${audio.created_at}]: ${transcription.text}\n`
        } catch (e) {
          console.error("Erro ao transcrever áudio:", e)
        }
      }
    }

    // Preparar contexto para análise
    const chatText = messages.map((m) => `[${m.created_at}] ${m.sender}: ${m.content}`).join("\n")
    const fullContext = `CHAT:\n${chatText}\n${audioTexts}`

    // Gerar resumo analítico com IA
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `Você é um assistente especializado em analisar reuniões e extrair pautas importantes.
Analise o contexto da reunião (chat + transcrições de áudio) e identifique:
1. Pautas principais discutidas (tópicos importantes)
2. Para cada pauta: título, discussão resumida, ações decididas (com responsável e prazo se mencionados)
3. Análise geral da reunião

Responda APENAS em JSON válido no formato:
{
  "pautas": [
    {
      "titulo": "string",
      "discussao": "string",
      "acoes": [
        {
          "texto": "string",
          "responsavel": "string (opcional)",
          "prazo": "string (opcional)"
        }
      ]
    }
  ],
  "analise": "string (análise geral da reunião)"
}`
        },
        {
          role: "user",
          content: `Contexto da reunião:\n${fullContext}`
        }
      ],
      temperature: 0.3,
      max_tokens: 4000
    })

    const response = completion.choices[0].message.content
    const summary = JSON.parse(response)

    // Salvar resumo no banco
    await supabaseAdmin.from("summaries").insert({
      room,
      summary: summary,
      owner_id: creator.name,
      created_at: new Date().toISOString()
    })

    return NextResponse.json(summary)
  } catch (error: any) {
    console.error("Erro ao gerar resumo:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}