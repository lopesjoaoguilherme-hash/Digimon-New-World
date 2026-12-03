import React from 'react';
import { History, Trash2, ArrowUpRight, Flame } from 'lucide-react';
import { RollHistoryItem } from '../types';
import { playTactileClick } from '../utils/audio';

interface HistorySectionProps {
  history: RollHistoryItem[];
  onClearHistory: () => void;
  soundEnabled: boolean;
}

export const HistorySection: React.FC<HistorySectionProps> = ({
  history,
  onClearHistory,
  soundEnabled,
}) => {
  return (
    <div className="w-full bg-[#fcfaf6] border-2 border-[#cfc5b8] rounded-xl p-3 sm:p-4 tactile-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#ede7db] pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#ded7c8] text-[#24201c]">
            <History className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-xs font-mono-tag font-bold tracking-wider uppercase text-[#24201c]">
            HISTÓRICO DE TRANSMISSÃO
          </h3>
        </div>

        {history.length > 0 && (
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onClearHistory();
            }}
            className="text-xs font-mono-tag text-[#ba1a1a] hover:text-[#93000a] font-bold transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Limpar</span>
          </button>
        )}
      </div>

      {/* History Items list */}
      <div className="flex flex-col gap-2.5">
        {history.length === 0 ? (
          <div className="py-6 text-center text-xs font-mono-tag text-[#8e8477]">
            Nenhum dado rolado gravado ainda. Faça uma rolagem na arena!
          </div>
        ) : (
          history.slice(0, 8).map((item) => {
            const isCritical = item.outcomeType === 'critico';
            const isFailure = item.outcomeType === 'falha';

            return (
              <div
                key={item.id}
                className={`w-full rounded-lg p-2.5 sm:p-3 border transition-all flex items-center justify-between gap-3 ${
                  isCritical
                    ? 'bg-[#f0f9ff] border-[#83cfff]'
                    : isFailure
                    ? 'bg-[#fff5f5] border-[#ffdad6]'
                    : 'bg-white border-[#cfc5b8]'
                }`}
              >
                {/* Left: Dice number boxes */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.diceValues.map((val, i) => {
                    const isExplodedSix = val === 6 && item.explodingDice;
                    const isBonusDie = i >= item.diceCount;
                    return (
                      <div
                        key={i}
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md flex items-center justify-center font-display font-black text-sm sm:text-base border relative ${
                          isExplodedSix
                            ? 'bg-amber-400 text-amber-950 border-amber-600 shadow-xs ring-1 ring-amber-500'
                            : isBonusDie
                            ? 'bg-orange-100 text-orange-950 border-orange-400'
                            : isCritical
                            ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff]'
                            : isFailure
                            ? 'bg-[#ffdad6] text-[#93000a] border-[#ffb4ab]'
                            : 'bg-[#ede7db] text-[#24201c] border-[#bdc8d1]'
                        }`}
                        title={
                          isExplodedSix
                            ? '6 Explodiu! Gerou novo dado'
                            : isBonusDie
                            ? 'Dado bônus gerado por explosão'
                            : undefined
                        }
                      >
                        {val}
                        {isExplodedSix && (
                          <Flame className="w-2.5 h-2.5 fill-amber-700 text-amber-800 absolute -top-1 -right-1" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Middle: Tamer info & outcome description */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono-tag font-bold px-1.5 py-0.5 rounded border ${
                        isCritical
                          ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff]'
                          : 'bg-[#f5edde] text-[#24201c] border-[#cfc5b8]'
                      }`}
                    >
                      {item.tamerName}
                    </span>
                    <span className="text-xs font-display font-bold text-[#24201c] truncate">
                      {item.outcomeLabel}
                    </span>
                    {item.explodedDiceCount && item.explodedDiceCount > 0 ? (
                      <span className="text-[9px] font-mono-tag font-bold px-1 py-0.2 rounded bg-amber-500 text-white shadow-2xs inline-flex items-center gap-0.5">
                        <Flame className="w-2.5 h-2.5 fill-white" />
                        <span>+{item.explodedDiceCount}</span>
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[10px] font-mono-tag text-[#8e8477] mt-0.5">
                    {item.timestamp}
                    {item.modifier !== 'normal' && (
                      <span className="ml-1 text-[#00658d] font-bold">
                        ({item.modifier.toUpperCase()})
                      </span>
                    )}
                    {item.explodingDice && (
                      <span className="ml-1 text-amber-700 font-bold">
                        • EXPLOSIVO
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Total Points */}
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-mono-tag text-[#895100] uppercase font-bold">
                    Total:
                  </div>
                  <div className="font-display font-black text-base sm:text-lg text-[#f33509] leading-none">
                    {item.total}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Official Digimon footer line */}
      <div className="pt-2 border-t border-[#ede7db] text-center">
        <p className="text-[10px] font-mono-tag tracking-widest text-[#a59c90] uppercase font-bold">
          DIGITAL MONSTERS • DIGIMON NEW WORLD
        </p>
      </div>
    </div>
  );
};
