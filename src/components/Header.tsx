import React from 'react';
import { Volume2, VolumeX, Image as ImageIcon, Moon, Sun, Settings, Swords, BookOpen } from 'lucide-react';
import { playTactileClick } from '../utils/audio';
import { DigivolveButton } from './DigivolveButton';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenImageModal: () => void;
  onOpenSettings: () => void;
  autoRollOnTurnChange?: boolean;
  customLogoUrl?: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isDigivolving?: boolean;
  onTriggerDigivolve?: () => void;
  onStopDigivolve?: () => void;
  onOpenBossBattle?: () => void;
  isBossBattleOpen?: boolean;
  onOpenManual?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  soundEnabled,
  onToggleSound,
  onOpenImageModal,
  onOpenSettings,
  autoRollOnTurnChange = false,
  customLogoUrl,
  darkMode,
  onToggleDarkMode,
  isDigivolving = false,
  onTriggerDigivolve,
  onStopDigivolve,
  onOpenBossBattle,
  isBossBattleOpen = false,
  onOpenManual,
}) => {
  return (
    <header className="w-full bg-[#f5edde] border-b-2 border-[#5c554b] px-2.5 sm:px-6 lg:px-8 py-2 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-hidden sm:overflow-visible">
        {/* Logo area - Fixed / Non-shrinking on mobile, TV, and desktop */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 select-none">
          <div 
            onClick={onOpenImageModal}
            className="cursor-pointer group flex items-center transition-transform hover:scale-105 select-none shrink-0"
            title="Clique para gerenciar imagens e links diretos"
          >
            <img 
              src={customLogoUrl || '/logo.png'} 
              alt="Logo Digimon New World" 
              className="h-8 sm:h-9 md:h-10 w-auto object-contain drop-shadow-sm max-w-[105px] sm:max-w-[160px] shrink-0" 
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Title snippet */}
          <div className="hidden min-[480px]:block min-w-0 shrink-0">
            <p className="text-[10px] sm:text-xs text-[#5c554b] font-medium leading-none truncate">
              Uma digiaventura!
            </p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#00a8e8] animate-pulse shrink-0"></span>
              <span className="text-[9px] sm:text-[11px] font-mono-tag font-bold uppercase tracking-wider text-[#24201c] truncate">
                ARENA DIGITAL
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls - On mobile/Android: scrollable via finger drag with smooth momentum touch; on desktop/TV (sm and up): normal fixed row */}
        <div className="flex-1 sm:flex-initial flex items-center gap-1.5 sm:gap-1.5 overflow-x-auto sm:overflow-visible py-1 px-1 sm:px-0 no-scrollbar justify-start sm:justify-end touch-pan-x [-webkit-overflow-scrolling:touch] overscroll-x-contain min-w-0">
          {/* Enfrentar Boss Quick Button */}
          {onOpenBossBattle && (
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onOpenBossBattle();
              }}
              className={`flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-mono-tag font-bold px-2 sm:px-2.5 py-1.5 rounded-sm border tactile-btn transition-all shrink-0 whitespace-nowrap ${
                isBossBattleOpen
                  ? 'bg-[#ba1a1a] hover:bg-[#93000a] text-white border-[#5c221a] shadow-xs ring-1 ring-red-400'
                  : 'bg-[#ffdad6] hover:bg-[#ffcdc7] text-[#93000a] border-[#ba1a1a]'
              }`}
              title="Abrir janela de Batalha contra Boss (não bloqueia as outras ferramentas da mesa)"
              aria-label="Enfrentar Boss"
            >
              <Swords className={`w-3.5 h-3.5 ${isBossBattleOpen ? 'text-white animate-pulse' : 'text-[#93000a]'}`} />
              <span className="inline">Boss</span>
              {isBossBattleOpen && (
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 animate-ping inline-block" />
              )}
            </button>
          )}

          {/* Digievoluir Quick Button */}
          {onTriggerDigivolve && (
            <div className="shrink-0">
              <DigivolveButton
                isPlaying={isDigivolving}
                onDigivolve={onTriggerDigivolve}
                onStop={onStopDigivolve}
                soundEnabled={soundEnabled}
                compact={true}
              />
            </div>
          )}

          {/* Digital Dark Mode Toggle */}
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onToggleDarkMode();
            }}
            className={`flex items-center gap-1 text-[11px] sm:text-xs font-mono-tag font-bold px-2 sm:px-2.5 py-1.5 rounded-sm border border-[#5c554b] tactile-btn transition-all shrink-0 whitespace-nowrap ${
              darkMode
                ? 'bg-[#1b2b40] text-[#00e5ff] border-[#00e5ff]/50'
                : 'bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c]'
            }`}
            title={darkMode ? 'Alternar para Modo Claro' : 'Ativar Modo Digital Escuro'}
            aria-label="Alternar Modo Digital Escuro"
          >
            {darkMode ? (
              <Sun className="w-3.5 h-3.5 text-[#ffb86b]" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#5c554b]" />
            )}
            <span className="hidden sm:inline">
              {darkMode ? 'Escuro' : 'Modo'}
            </span>
          </button>

          {/* Manual de Regras In-App Button */}
          <button
            id="header-manual-button"
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled);
              onOpenManual?.();
            }}
            className="flex items-center gap-1 bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] text-[11px] sm:text-xs font-mono-tag font-bold px-2 sm:px-2.5 py-1.5 rounded-sm border border-[#5c554b] tactile-btn transition-all cursor-pointer shrink-0 whitespace-nowrap"
            title="Abrir Manual de Regras integrado"
            aria-label="Abrir Manual de Regras"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#00658d]" />
            <span className="inline">Manual</span>
          </button>

          {/* Direct Image Links / Personalize Arena Button */}
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onOpenImageModal();
            }}
            className="hidden md:flex items-center gap-1 bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] text-xs font-mono-tag font-bold px-2 sm:px-2.5 py-1.5 rounded-sm border border-[#5c554b] tactile-btn transition-all shrink-0 whitespace-nowrap"
            title="Personalize a arena com fundos, mapas e imagens"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#00658d]" />
            <span>Personalize</span>
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              onToggleSound();
              playTactileClick(!soundEnabled);
            }}
            className={`p-1.5 sm:p-2 rounded-sm border border-[#5c554b] tactile-btn transition-colors shrink-0 ${
              soundEnabled ? 'bg-[#c6e7ff] text-[#00658d]' : 'bg-[#ede7db] text-[#5c554b]'
            }`}
            title={soundEnabled ? 'Silenciar sons digitais' : 'Ativar sons digitais'}
            aria-label="Controle de Áudio"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          {/* Settings Modal Button */}
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onOpenSettings();
            }}
            className={`flex items-center gap-1 text-[11px] sm:text-xs font-mono-tag font-bold p-1.5 sm:px-2.5 sm:py-1.5 rounded-sm border tactile-btn transition-all shrink-0 whitespace-nowrap ${
              autoRollOnTurnChange
                ? 'bg-amber-100 text-amber-900 border-amber-500 shadow-xs'
                : 'bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] border-[#5c554b]'
            }`}
            title="Abrir Configurações (Rolagem Automática, Sons, Tempo)"
            aria-label="Configurações da Arena"
          >
            <Settings className={`w-3.5 h-3.5 ${autoRollOnTurnChange ? 'text-amber-600' : 'text-[#00658d]'}`} />
            <span className="hidden lg:inline">Config</span>
            {autoRollOnTurnChange && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
