import OpenAI from 'openai';

// Groq é grátis e compatível com a API da OpenAI
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

export async function transcribeAudio(buffer: Buffer): Promise<string> {
  const uint8Array = new Uint8Array(buffer);
  const blob = new Blob([uint8Array], { type: 'audio/webm' });
  
  const result = await groq.audio.transcriptions.create({
    file: blob as any,
    model: 'whisper-large-v3-turbo',
    language: 'pt',
  });
  return result.text;
}

export async function summarizeMeeting(transcript: string): Promise<string> {
  const result = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3,
    messages: [
      {
        role: 'system',
        content:
          'Você é um assistente de reuniões. Gere um resumo estruturado em português: ' +
          '1) Assuntos tratados 2) Decisões tomadas 3) Próximos passos/pendências 4) Pontos de atenção. ' +
          'Se detectar linguagem imprópria ou conteúdo fora da lei, registre uma ALERTA de moderação.',
      },
      { role: 'user', content: `Transcrição e mensagens da reunião:\n\n${transcript}` },
    ],
  });
  return result.choices[0].message.content ?? 'Sem conteúdo para resumir.';
}