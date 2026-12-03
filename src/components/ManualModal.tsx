import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, Dices, Flame, Swords, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { playTactileClick } from '../utils/audio';

interface ManualModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
}

export const ManualModal: React.FC<ManualModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
}) => {
  const [zoomed, setZoomed] = useState(false);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            playTactileClick(soundEnabled);
            onClose();
          }}
          className="absolute inset-0"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-3xl bg-[#fcfaf6] border-2 border-[#5c554b] rounded-xl shadow-2xl overflow-hidden flex flex-col z-10 max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-[#24201c] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#5c554b]">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#00a8e8]" />
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base tracking-wide">
                  MANUAL DE REGRAS — ARENA DIGITAL
                </h3>
                <p className="text-[10px] font-mono-tag text-[#cfc5b8]">
                  Guia integrado da mesa RPG (disponível offline)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="p-1.5 rounded text-[#cfc5b8] hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Fechar manual"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
            {/* Local Reference Sheet Image */}
            <div className="bg-[#f5edde] border border-[#cfc5b8] rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono-tag font-bold uppercase text-[#24201c]">
                  Folha de Referência Rápida
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setZoomed(!zoomed);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#ede7db] hover:bg-[#ded7c8] border border-[#5c554b] text-[11px] font-mono-tag font-bold text-[#24201c]"
                >
                  {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                  <span>{zoomed ? 'Ajustar Tela' : 'Ampliar'}</span>
                </button>
              </div>
              <div className={`overflow-auto rounded-lg border border-[#cfc5b8] bg-white ${zoomed ? 'max-h-[60vh]' : ''}`}>
                <img
                  src="/manual/page_1.jpg"
                  alt="Folha de regras do RPG de mesa"
                  className={zoomed ? 'w-[140%] max-w-none h-auto' : 'w-full h-auto object-contain'}
                />
              </div>
            </div>

            {/* Quick Digital Rules Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-lg p-3 space-y-1">
                <div className="font-display font-bold text-[#004c6b] flex items-center gap-1.5">
                  <Dices className="w-4 h-4" />
                  <span>Sistema de Dados (D6)</span>
                </div>
                <p className="text-[#4a433b] leading-relaxed">
                  Escolha entre 1D6, 2D6 ou 3D6 e aplique modificadores (Normal, +1, +2 ou Vantagem). Face 6 gera Sucesso Crítico e face 1 em todos os dados gera Falha Crítica.
                </p>
              </div>

              <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-lg p-3 space-y-1">
                <div className="font-display font-bold text-amber-800 flex items-center gap-1.5">
                  <Flame className="w-4 h-4" />
                  <span>Dados Explosivos</span>
                </div>
                <p className="text-[#4a433b] leading-relaxed">
                  Ative nas Configurações ou controles de dados: cada dado com resultado 6 rola automaticamente um dado extra somado ao total.
                </p>
              </div>

              <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-lg p-3 space-y-1">
                <div className="font-display font-bold text-[#ba1a1a] flex items-center gap-1.5">
                  <Swords className="w-4 h-4" />
                  <span>Batalha de Boss</span>
                </div>
                <p className="text-[#4a433b] leading-relaxed">
                  Abra o painel de Boss pelo topo da tela para acompanhar o PV do chefe em uma janela flutuante sem bloquear a rolagem de dados dos jogadores.
                </p>
              </div>

              <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-lg p-3 space-y-1">
                <div className="font-display font-bold text-[#00658d] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Nível 10 &amp; Evolução</span>
                </div>
                <p className="text-[#4a433b] leading-relaxed">
                  Ao atingir o Nível 10 na barra de um Tamer, a animação de evolução é disparada automaticamente e o contador reinicia para o próximo ciclo.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-[#f5edde] px-4 py-2.5 border-t border-[#dcd4c5] flex items-center justify-end">
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="px-4 py-1.5 bg-[#24201c] hover:bg-[#38332d] text-white text-xs font-display font-bold rounded-lg transition-colors"
            >
              Fechar Manual
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
