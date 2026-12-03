import React from 'react';
import { Dices, Sparkles } from 'lucide-react';
import { Tamer } from '../types';

interface BigRollButtonProps {
  activeTamer: Tamer;
  isRolling: boolean;
  onRoll: () => void;
}

export const BigRollButton: React.FC<BigRollButtonProps> = ({
  activeTamer,
  isRolling,
  onRoll,
}) => {
  return (
    <button
      onClick={onRoll}
      disabled={isRolling}
      className={`w-full group relative py-3 sm:py-4 px-3 sm:px-4 rounded-xl border-2 border-[#24201c] font-display font-black text-sm sm:text-base md:text-lg uppercase tracking-wider transition-all flex items-center justify-center gap-2 sm:gap-3 select-none tactile-btn ${
        isRolling
          ? 'bg-[#00658d] text-white/80 cursor-wait'
          : 'bg-[#00a8e8] hover:bg-[#29bbf4] text-white shadow-[0_4px_0_#00658d] active:translate-y-1 active:shadow-[0_1px_0_#00658d]'
      }`}
    >
      {/* Dice icon inside rounded square */}
      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white/20 flex items-center justify-center border border-white/40 shadow-inner group-hover:rotate-12 transition-transform shrink-0">
        <Dices className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>

      <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] truncate max-w-[280px] sm:max-w-none text-center">
        {isRolling ? 'ROLANDO DADOS...' : `ROLAR DADOS (${activeTamer.name.toUpperCase()})`}
      </span>

      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-100 animate-pulse inline shrink-0" />
    </button>
  );
};
