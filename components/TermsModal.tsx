'use client';
import { useState } from 'react';

export default function TermsModal({ onAccept }: { onAccept: () => void }) {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl border border-gray-200">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 flex items-center gap-2">
          ⚖️ Política de Uso e Conduta
        </h2>
        <div className="h-64 overflow-y-auto border border-gray-300 rounded-lg p-4 mb-4 text-sm text-gray-700 bg-gray-50">
          <p className="mb-3"><strong>1. Proibição de Conteúdo Ilícito:</strong> É estritamente proibido compartilhar, exibir ou discutir qualquer conteúdo que viole as leis locais ou internacionais, incluindo materiais ilegais, pirataria ou atividades criminosas.</p>
          <p className="mb-3"><strong>2. Política de Nudez e Conteúdo Sexual:</strong> A exibição de nudez, conteúdo sexualmente explícito, sugestivo ou qualquer forma de exploração é terminantemente proibida. A violação resultará em banimento imediato e denúncia às autoridades.</p>
          <p className="mb-3"><strong>3. Linguagem Imprópria e Assédio:</strong> Não é tolerado qualquer tipo de discurso de ódio, assédio, bullying, discriminação ou uso de linguagem ofensiva e imprópria durante as reuniões, no chat ou em perfis.</p>
          <p className="mb-3"><strong>4. Gravação e Assistente de IA:</strong> Ao participar, você concorda que um assistente de IA pode processar o áudio e texto da reunião exclusivamente para gerar resumos automáticos e transcrições para os participantes autorizados da sala.</p>
          <p><strong>5. Responsabilidade do Usuário:</strong> O usuário é totalmente responsável por suas ações, pelo conteúdo que compartilha e por garantir que os convidados via link sigam estas regras.</p>
        </div>
        <label className="flex items-start mb-6 cursor-pointer">
          <input 
            type="checkbox" 
            className="mt-1 mr-3 h-5 w-5 text-primary rounded border-gray-300 focus:ring-primary" 
            checked={accepted} 
            onChange={(e) => setAccepted(e.target.checked)} 
          />
          <span className="text-sm text-gray-800 font-medium">Li, compreendi e concordo integralmente com os termos de uso e política de conduta acima.</span>
        </label>
        <button 
          onClick={onAccept}
          disabled={!accepted}
          className={`w-full py-3 rounded-lg font-bold text-white text-lg transition-all ${accepted ? 'bg-primary hover:bg-blue-700 shadow-lg' : 'bg-gray-300 cursor-not-allowed'}`}
        >
          Aceitar e Participar da Reunião
        </button>
      </div>
    </div>
  );
}