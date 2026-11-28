'use client';
export default function TermsModal({ onAccept }: { onAccept: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="glass max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-dyona-dark mb-3">📜 Política de Uso</h2>
        <ul className="text-sm text-dyona-dark/80 space-y-2 list-disc list-inside">
          <li>É proibido compartilhar nudez, conteúdo sexual ou ilegal.</li>
          <li>É proibido linguagem imprópria, ódio, assédio ou ameaças.</li>
          <li>Respeite todos os participantes.</li>
          <li>A reunião pode gerar um <b>resumo analítico</b> automático das mensagens e áudios.</li>
          <li>Violações podem resultar em remoção da sala.</li>
        </ul>
        <button onClick={onAccept} className="mt-5 w-full py-3 bg-dyona-purple text-white rounded-lg font-bold">Li e aceito</button>
      </div>
    </div>
  );
}