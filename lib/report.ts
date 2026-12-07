export function formatLines(text: string): string[] {
  return (text || '')
    .replace(/\r/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\*\*/g, '')
    .replace(/^\s*\|?\s*[-:\s]+[-: |\s]+\s*$/gm, '')
    .replace(/\|/g, '  •  ')
    .split('\n').map((l) => l.trim()).filter(Boolean);
}

export function isHeading(l: string): boolean {
  return l.endsWith(':') || /^(RESUMO EXECUTIVO|📌||✅|🎯|⚠)/.test(l);
}

export function renderAnalysis(a: any): string {
  const L: string[] = [];
  if (a?.resumo_executivo) { L.push('RESUMO EXECUTIVO:'); L.push('• ' + a.resumo_executivo); }
  if (a?.destaques?.length) { L.push('📌 DESTAQUES:'); a.destaques.forEach((d: string) => L.push('• ' + d)); }
  if (a?.pautas?.length) { L.push('🗣️ PAUTAS DISCUTIDAS:'); a.pautas.forEach((p: any) => L.push('• ' + p.titulo + (p.discussao ? ' — ' + p.discussao : ''))); }
  const dec = (a?.pautas || []).flatMap((p: any) => p.decisoes || []);
  if (dec.length) { L.push('✅ DECISÕES:'); dec.forEach((d: string) => L.push('• ' + d)); }
  const ac = (a?.pautas || []).flatMap((p: any) => (p.acoes || []).map((x: any) => x.texto + (x.responsavel ? ' (resp: ' + x.responsavel + ')' : '') + (x.prazo ? ' (prazo: ' + x.prazo + ')' : '')));
  if (ac.length) { L.push('🎯 PRÓXIMOS PASSOS:'); ac.forEach((d: string) => L.push('• ' + d)); }
  if (a?.pontos_atencao?.length) { L.push('⚠️ PONTOS DE ATENÇÃO:'); a.pontos_atencao.forEach((d: string) => L.push('• ' + d)); }
  return L.join('\n');
}

export function downloadDoc(room: string, createdAt: string, summary: string) {
  const lines = formatLines(summary);
  const html = `<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Resumo ${room}</title></head><body><h1>Resumo Analítico — Sala ${room}</h1><p>${new Date(createdAt).toLocaleString('pt-BR')}</p>${lines.map((l) => isHeading(l) ? `<h2>${l}</h2>` : `<p>${l}</p>`).join('')}</body></html>`;
  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `resumo-${room}-${new Date(createdAt).toLocaleDateString('pt-BR').replace(/\//g, '-')}.doc`;
  a.click();
}

export function downloadPdf(room: string, createdAt: string, summary: string) {
  const lines = formatLines(summary);
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<html><head><meta charset="utf-8"><title>Resumo ${room}</title><style>body{font-family:Georgia,serif;margin:40px;color:#1A1A2E}h1{font-size:22px}h2{font-size:16px;color:#5A3FD6;margin-top:18px}p{font-size:14px;line-height:1.6;margin:6px 0}.meta{color:#666;font-size:12px}</style></head><body><h1>📊 Resumo Analítico — Sala ${room}</h1><p class="meta">${new Date(createdAt).toLocaleString('pt-BR')}</p>${lines.map((l) => isHeading(l) ? `<h2>${l}</h2>` : `<p>${l}</p>`).join('')}<script>window.onload=()=>window.print()</script></body></html>`);
  w.document.close();
}