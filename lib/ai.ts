import OpenAI from 'openai';

const groq = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' });

const CHAT_MODELS = [process.env.GROQ_MODEL, 'llama-3.1-8b-instant', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'meta-llama/llama-4-scout-17b-16e-instruct'].filter(Boolean) as string[];
const WHISPER_MODELS = ['whisper-large-v3-turbo', 'whisper-large-v3'];

export async function transcribeAudio(buffer: Buffer): Promise<string> {
  const blob = new Blob([new Uint8Array(buffer)], { type: 'audio/webm' });
  let last: any;
  for (const model of WHISPER_MODELS) {
    try { const r = await groq.audio.transcriptions.create({ file: blob as any, model, language: 'pt' }); return r.text; }
    catch (e) { last = e; }
  }
  throw last;
}

export async function summarizeMeeting(transcript: string): Promise<string> {
  let last: any;
  for (const model of CHAT_MODELS) {
    try {
      const r = await groq.chat.completions.create({
        model, temperature: 0.3,
        messages: [
          { role: 'system', content: 'Você é um assistente de reuniões. Gere um resumo analítico em português: 1) Assuntos tratados 2) Decisões 3) Próximos passos 4) Pontos de atenção. Se houver conteúdo impróprio ou ilegal, registre um ALERTA de moderação.' },
          { role: 'user', content: `Transcrição e mensagens:\n\n${transcript}` },
        ],
      });
      return r.choices[0].message.content ?? 'Sem conteúdo.';
    } catch (e) { last = e; }
  }
  throw last;
}