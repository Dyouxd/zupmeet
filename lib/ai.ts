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

const ANALYSIS_PROMPT = 'Você é um secretário de reuniões focado em ANÁLISE DE TRABALHO. NÃO transcreva falas literalmente: RESUMA o que foi dito e EXTRAIA as pautas de trabalho discutidas, para análise posterior e ajuste do trabalho. Responda SOMENTE com JSON válido no formato: {"resumo_executivo":"...","destaques":["..."],"pautas":[{"titulo":"...","discussao":"...","decisoes":["..."],"acoes":[{"texto":"...","responsavel":"...","prazo":"..."}]}],"pontos_atencao":["..."]}. Use português, seja conciso e acionável.';

export async function extractAnalysis(transcript: string): Promise<any> {
  for (const model of CHAT_MODELS) {
    try {
      const r = await groq.chat.completions.create({ model, temperature: 0.2, messages: [{ role: 'system', content: ANALYSIS_PROMPT }, { role: 'user', content: transcript }] });
      const txt = r.choices[0].message.content || '';
      const s = txt.indexOf('{'); const e = txt.lastIndexOf('}');
      if (s >= 0 && e > s) return JSON.parse(txt.slice(s, e + 1));
    } catch {}
  }
  return null;
}

export async function summarizeMeeting(transcript: string): Promise<string> {
  let last: any;
  for (const model of CHAT_MODELS) {
    try {
      const r = await groq.chat.completions.create({ model, temperature: 0.3, messages: [{ role: 'system', content: 'Resuma a reunião em português com seções RESUMO EXECUTIVO:, 📌 DESTAQUES:, 🗣️ PAUTAS DISCUTIDAS:, ✅ DECISÕES:, 🎯 PRÓXIMOS PASSOS:, ⚠️ PONTOS DE ATENÇÃO: e bullets •. Não transcreva literalmente.' }, { role: 'user', content: transcript }] });
      return r.choices[0].message.content ?? 'Sem conteúdo.';
    } catch (e) { last = e; }
  }
  throw last;
}