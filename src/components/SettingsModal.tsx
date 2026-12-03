import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Settings,
  Dices,
  Zap,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  Timer,
  Check,
  Sparkles,
  Sliders,
  Image as ImageIcon,
  Flame,
  ShieldCheck,
} from 'lucide-react';
import { playTactileClick } from '../utils/audio';
import { PWAInstallButton } from './PWAControls';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  autoRollOnTurnChange: boolean;
  onToggleAutoRoll: () => void;
  explodingDice: boolean;
  onToggleExplodingDice: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  turnTimerDuration: number;
  onChangeTimerDuration: (seconds: number) => void;
  onOpenImageModal: () => void;
  onOpenLegal: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  autoRollOnTurnChange,
  onToggleAutoRoll,
  explodingDice,
  onToggleExplodingDice,
  soundEnabled,
  onToggleSound,
  darkMode,
  onToggleDarkMode,
  turnTimerDuration,
  onChangeTimerDuration,
  onOpenImageModal,
  onOpenLegal,
}) => {
  if (!isOpen) return null;

  const timerOptions = [
    { seconds: 30, label: '30s' },
    { seconds: 60, label: '1 min' },
    { seconds: 90, label: '1m 30s' },
    { seconds: 120, label: '2 min' },
    { seconds: 180, label: '3 min' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        {/* Backdrop */}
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

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg bg-[#fcfaf6] border-2 border-[#5c554b] rounded-xl shadow-2xl p-4 sm:p-6 overflow-hidden flex flex-col gap-5 z-10 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-[#ede7db] pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-[#c6e7ff] text-[#00658d] border border-[#83cfff]">
                <Settings className="w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#24201c] tracking-tight">
                  CONFIGURAÇÕES DA ARENA
                </h3>
                <p className="text-[11px] sm:text-xs text-[#655d53]">
                  Preferências de combate, automações e multimídia
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="p-1.5 rounded-lg text-[#655d53] hover:text-[#24201c] hover:bg-[#ede7db] transition-colors"
              title="Fechar configurações"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section: Rolagem Automática (Highlighted Main Feature) */}
          <div className="bg-[#fff9ef] border-2 border-[#ffb86b] rounded-xl p-3.5 sm:p-4 shadow-xs flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className={`p-2 rounded-lg shrink-0 border ${
                  autoRollOnTurnChange
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs'
                    : 'bg-[#ede7db] text-[#655d53] border-[#bdc8d1]'
                }`}>
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#24201c]">
                      Rolagem Automática
                    </h4>
                    <span className={`text-[10px] font-mono-tag font-bold px-2 py-0.5 rounded-full border ${
                      autoRollOnTurnChange
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-[#ede7db] text-[#655d53] border-[#cfc5b8]'
                    }`}>
                      {autoRollOnTurnChange ? 'ATIVADO' : 'DESATIVADO'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5c554b] mt-1 leading-relaxed">
                    Rola automaticamente os dados na arena sempre que o turno de um Tamer for alterado (por passagem de vez ou seleção manual).
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={autoRollOnTurnChange}
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onToggleAutoRoll();
                }}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  autoRollOnTurnChange ? 'bg-amber-500' : 'bg-[#cfc5b8]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    autoRollOnTurnChange ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Info tip when active */}
            {autoRollOnTurnChange && (
              <div className="bg-amber-100/70 border border-amber-300/80 rounded-lg p-2.5 text-[11px] text-amber-900 flex items-center gap-2">
                <Dices className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Ao passar a vez ou selecionar outro Tamer, a arena efetuará a rolagem de dados automaticamente para o novo Tamer ativo!
                </span>
              </div>
            )}
          </div>

          {/* Section: Dados Explosivos (Exploding Dice) */}
          <div className="bg-[#fff8ee] border border-[#ffb86b] rounded-xl p-3.5 sm:p-4 shadow-xs flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className={`p-2 rounded-lg shrink-0 border ${
                  explodingDice
                    ? 'bg-amber-500 text-white border-amber-600 shadow-xs ring-1 ring-amber-300'
                    : 'bg-[#ede7db] text-[#655d53] border-[#bdc8d1]'
                }`}>
                  <Flame className={`w-5 h-5 ${explodingDice ? 'fill-white animate-pulse' : ''}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#24201c]">
                      Dados Explosivos (Exploding Dice)
                    </h4>
                    <span className={`text-[10px] font-mono-tag font-bold px-2 py-0.5 rounded-full border ${
                      explodingDice
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-[#ede7db] text-[#655d53] border-[#cfc5b8]'
                    }`}>
                      {explodingDice ? 'ATIVADO' : 'DESATIVADO'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5c554b] mt-1 leading-relaxed">
                    Sempre que um dado obtiver a face máxima <strong>6</strong>, rola automaticamente um dado adicional e soma o resultado ao total da rolagem, de forma recursiva.
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={explodingDice}
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onToggleExplodingDice();
                }}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  explodingDice ? 'bg-amber-500' : 'bg-[#cfc5b8]'
                }`}
                aria-label="Alternar Dados Explosivos"
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    explodingDice ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Section: Cronômetro de Turno */}
          <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-xl p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#00658d]" />
                <h4 className="font-display font-bold text-xs sm:text-sm text-[#24201c]">
                  Tempo do Cronômetro de Turno
                </h4>
              </div>
              <span className="text-xs font-mono-tag font-bold text-[#00658d] bg-[#c6e7ff] px-2 py-0.5 rounded border border-[#83cfff]">
                {turnTimerDuration >= 60 ? `${turnTimerDuration / 60} min (${turnTimerDuration}s)` : `${turnTimerDuration}s`}
              </span>
            </div>
            <p className="text-[11px] text-[#655d53]">
              Duração regressiva padrão para a vez de cada Tamer antes do alarme visual e sonoro.
            </p>

            {/* Duration Selector Buttons */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2 pt-1">
              {timerOptions.map((opt) => {
                const isSelected = turnTimerDuration === opt.seconds;
                return (
                  <button
                    key={opt.seconds}
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      onChangeTimerDuration(opt.seconds);
                    }}
                    className={`py-1.5 rounded-lg text-xs font-mono-tag font-bold border tactile-btn transition-all text-center ${
                      isSelected
                        ? 'bg-[#00a8e8] text-white border-[#0077a5] shadow-xs ring-1 ring-[#00a8e8]'
                        : 'bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] border-[#cfc5b8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Audio & Theme Switches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Som Digital */}
            <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg ${soundEnabled ? 'bg-[#c6e7ff] text-[#00658d]' : 'bg-[#ede7db] text-[#8e8477]'}`}>
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </div>
                <div>
                  <h5 className="font-display font-bold text-xs text-[#24201c]">Sons do Digivice</h5>
                  <p className="text-[10px] text-[#655d53]">{soundEnabled ? 'Ativados' : 'Mudo'}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onToggleSound();
                  playTactileClick(!soundEnabled);
                }}
                className={`px-2.5 py-1 text-xs font-mono-tag font-bold rounded border tactile-btn transition-colors ${
                  soundEnabled
                    ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff]'
                    : 'bg-[#ede7db] text-[#655d53] border-[#bdc8d1]'
                }`}
              >
                {soundEnabled ? 'LIGADO' : 'DESLIGADO'}
              </button>
            </div>

            {/* Tema Escuro */}
            <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg ${darkMode ? 'bg-[#1b2b40] text-[#00e5ff]' : 'bg-[#ede7db] text-[#5c554b]'}`}>
                  {darkMode ? <Sun className="w-4 h-4 text-[#ffb86b]" /> : <Moon className="w-4 h-4" />}
                </div>
                <div>
                  <h5 className="font-display font-bold text-xs text-[#24201c]">Tema Visual</h5>
                  <p className="text-[10px] text-[#655d53]">{darkMode ? 'Modo Escuro' : 'Modo Claro'}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onToggleDarkMode();
                }}
                className={`px-2.5 py-1 text-xs font-mono-tag font-bold rounded border tactile-btn transition-colors ${
                  darkMode
                    ? 'bg-[#1b2b40] text-[#00e5ff] border-[#00e5ff]/50'
                    : 'bg-[#ede7db] text-[#24201c] border-[#bdc8d1]'
                }`}
              >
                {darkMode ? 'ESCURO' : 'CLARO'}
              </button>
            </div>
          </div>

          {/* Section: Privacidade, Segurança de Dados & Instalação PWA */}
          <div className="bg-[#f7f4ed] border border-[#dcd4c5] rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <h5 className="font-display font-bold text-xs text-[#24201c]">
                    Privacidade, Dados Locais e Aviso Legal
                  </h5>
                  <p className="text-[10px] text-[#655d53]">
                    Zero coleta de dados • Apagar dados locais • Termos e isenção legal
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onClose();
                  onOpenLegal();
                }}
                className="px-2.5 py-1.5 bg-[#ede7db] hover:bg-[#ded7c8] text-[#004c6b] border border-[#5c554b] rounded text-[11px] font-mono-tag font-bold shrink-0 cursor-pointer"
              >
                Abrir
              </button>
            </div>
            <PWAInstallButton />
          </div>

          {/* Shortcut to Arena Customization */}
          <div className="pt-2 border-t border-[#ede7db] flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
                onOpenImageModal();
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 text-xs font-mono-tag font-bold text-[#00658d] hover:text-[#004c6b] hover:underline"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Gerenciar Imagens, Mapas e Fundos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="w-full sm:w-auto px-5 py-2 bg-[#24201c] hover:bg-[#38332d] text-white font-display font-bold text-xs rounded-lg shadow-xs transition-colors text-center"
            >
              Concluir
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
