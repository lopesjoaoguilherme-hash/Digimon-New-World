import React from 'react';
import { Zap, Sparkles, Volume2, Square } from 'lucide-react';
import { playTactileClick } from '../utils/audio';

interface DigivolveButtonProps {
  isPlaying: boolean;
  onDigivolve: () => void;
  onStop?: () => void;
  soundEnabled?: boolean;
  compact?: boolean;
}

export const DigivolveButton: React.FC<DigivolveButtonProps> = ({
  isPlaying,
  onDigivolve,
  onStop,
  soundEnabled = true,
  compact = false,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTactileClick(soundEnabled);
    if (isPlaying && onStop) {
      onStop();
    } else {
      onDigivolve();
    }
  };

  if (compact) {
    return (
      <button
        id="btn-digievoluir-compact"
        type="button"
        onClick={handleClick}
        className={`relative flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-sm border-2 border-[#24201c] font-display font-black text-[11px] sm:text-xs uppercase tracking-wider transition-all select-none tactile-btn shrink-0 whitespace-nowrap min-w-fit ${
          isPlaying
            ? 'bg-[#c42804] text-white shadow-[0_2px_0_#961b00] animate-pulse'
            : 'bg-[#f33509] hover:bg-[#ff4b24] text-white shadow-[0_2px_0_#961b00] active:translate-y-0.5 active:shadow-none'
        }`}
        title={isPlaying ? 'Música de Digievolução tocando (clique para parar)' : 'Tocar música de Digievolução'}
      >
        <Zap className="w-3.5 h-3.5 fill-amber-200 text-amber-200 animate-bounce shrink-0" />
        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] whitespace-nowrap">
          {isPlaying ? 'DIGIEVOLUINDO...' : 'DIGIEVOLUIR'}
        </span>
        {isPlaying ? (
          <Square className="w-3 h-3 fill-white text-white ml-0.5 shrink-0" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-white/90 shrink-0" />
        )}
      </button>
    );
  }

  return (
    <div
      id="banner-digievoluir"
      onClick={handleClick}
      className={`w-full min-h-[76px] text-white rounded-xl p-3 sm:p-4 border-2 border-[#24201c] relative overflow-hidden flex flex-col justify-center select-none cursor-pointer transition-all active:translate-y-0.5 group shrink-0 ${
        isPlaying
          ? 'bg-[#c42804] shadow-[0_4px_0_#751500] ring-2 ring-amber-300/80 animate-pulse'
          : 'bg-[#f33509] hover:bg-[#ff4b24] shadow-[0_4px_0_#961b00] active:shadow-[0_1px_0_#961b00]'
      }`}
    >
      {/* Subtle digital background grid texture */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none"></div>

      <div className="flex items-center justify-between gap-2 sm:gap-3 relative z-10 w-full">
        {/* Left side: Icon + Title matching BigRollButton aesthetic */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-md flex items-center justify-center border border-white/40 shadow-inner text-white shrink-0 transition-transform group-hover:rotate-6 ${
              isPlaying ? 'bg-white/30' : 'bg-white/20'
            }`}
          >
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200 fill-amber-200 animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] sm:text-[10px] font-mono-tag tracking-wider text-white/90 uppercase leading-none font-bold whitespace-nowrap">
              TEMA MUSICAL
            </div>
            <h3 className="text-xs sm:text-base font-black font-display tracking-wider text-white leading-tight uppercase flex items-center gap-1.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] whitespace-nowrap">
              <span className="whitespace-nowrap">{isPlaying ? 'DIGIEVOLUINDO...' : 'DIGIEVOLUIR'}</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse shrink-0 hidden xs:inline-block" />
            </h3>
          </div>
        </div>

        {/* Right side: Action Button Pill */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 ml-auto">
          {isPlaying ? (
            <div
              className="flex items-center gap-1 sm:gap-1.5 bg-[#961b00] hover:bg-[#751500] text-white border-2 border-[#24201c] font-display font-black text-xs px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-[0_2px_0_#5a0f00] transition-all animate-pulse shrink-0 whitespace-nowrap"
              title="Parar música de Digievolução"
            >
              <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white shrink-0" />
              <span className="whitespace-nowrap">PARAR</span>
              <Volume2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-200 shrink-0" />
            </div>
          ) : (
            <div
              className="flex items-center gap-1.5 bg-[#961b00] group-hover:bg-[#751500] text-white border-2 border-[#24201c] font-display font-black text-xs px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-[0_2px_0_#5a0f00] transition-all group-hover:scale-105 active:scale-95 shrink-0 whitespace-nowrap"
              title="Tocar Música de Digievolução"
            >
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-ping shrink-0"></span>
              <span className="whitespace-nowrap">TEMA</span>
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-200 fill-amber-200 shrink-0" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
