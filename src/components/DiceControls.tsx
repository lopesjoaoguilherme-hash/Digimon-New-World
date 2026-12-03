import React from 'react';
import { LayoutGrid, SlidersHorizontal, Flame, Sparkles, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { DiceCount, ModifierType } from '../types';
import { playTactileClick } from '../utils/audio';

interface DiceControlsProps {
  diceCount: DiceCount;
  onChangeDiceCount: (count: DiceCount) => void;
  modifier: ModifierType;
  onChangeModifier: (mod: ModifierType) => void;
  soundEnabled: boolean;
  explodingDice: boolean;
  onToggleExplodingDice: () => void;
  isRolling?: boolean;
}

export const DiceControls: React.FC<DiceControlsProps> = ({
  diceCount,
  onChangeDiceCount,
  modifier,
  onChangeModifier,
  soundEnabled,
  explodingDice,
  onToggleExplodingDice,
  isRolling = false,
}) => {
  const diceOptions: DiceCount[] = [1, 2, 3, 4, 6];

  const getFormulaLabel = (count: DiceCount) => {
    switch (count) {
      case 1:
        return '1D6 Núcleo Digital';
      case 2:
        return '2D6 Combate Tático';
      case 3:
        return '3D6 Rajada de Energia';
      case 4:
        return '4D6 Hiper Ataque';
      case 6:
        return '6D6 Ultimate Burst';
    }
  };

  return (
    <motion.div
      animate={
        isRolling
          ? {
              x: [-2, 2, -2, 2, -1, 1, -1.5, 1.5, 0],
              y: [0, -1, 1, -1, 1, 0],
              boxShadow: [
                '0 0 15px rgba(0, 168, 232, 0.4), 0 0 25px rgba(243, 53, 9, 0.25), 3px 3px 0px #24201c',
                '0 0 26px rgba(0, 168, 232, 0.8), 0 0 42px rgba(243, 53, 9, 0.45), 3px 3px 0px #24201c',
                '0 0 15px rgba(0, 168, 232, 0.4), 0 0 25px rgba(243, 53, 9, 0.25), 3px 3px 0px #24201c',
              ],
            }
          : {
              x: 0,
              y: 0,
            }
      }
      transition={
        isRolling
          ? {
              x: { repeat: Infinity, duration: 0.14, ease: 'linear' },
              y: { repeat: Infinity, duration: 0.14, ease: 'linear' },
              boxShadow: { repeat: Infinity, duration: 0.4, ease: 'easeInOut' },
            }
          : { duration: 0.2 }
      }
      className={`relative overflow-hidden w-full bg-[#fcfaf6] border-2 rounded-xl p-3 sm:p-4 tactile-shadow flex flex-col gap-3 transition-colors duration-200 ${
        isRolling
          ? 'border-[#00a8e8] ring-2 ring-[#00a8e8]/50 ring-offset-1'
          : 'border-[#cfc5b8]'
      }`}
    >
      {/* Visual scanning energetic light beam when rolling */}
      {isRolling && (
        <motion.div
          aria-hidden="true"
          className="absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent pointer-events-none transform -skew-x-20 z-10"
          initial={{ left: '-25%' }}
          animate={{ left: ['-25%', '125%'] }}
          transition={{ repeat: Infinity, duration: 0.55, ease: 'easeInOut' }}
        />
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#ede7db] pb-2 relative z-10">
        <div className="flex items-center gap-2">
          <div className={`p-1 rounded transition-colors ${isRolling ? 'bg-[#00a8e8] text-white animate-pulse' : 'bg-[#ded7c8] text-[#24201c]'}`}>
            {isRolling ? <Zap className="w-3.5 h-3.5 fill-white" /> : <LayoutGrid className="w-3.5 h-3.5" />}
          </div>
          <span className="text-xs font-mono-tag font-bold tracking-wider uppercase text-[#24201c]">
            CONJUNTO DE DADOS
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isRolling && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-1 bg-[#00a8e8] text-white text-[10px] font-mono-tag font-bold px-2 py-0.5 rounded-full shadow-xs animate-pulse"
            >
              <Sparkles className="w-3 h-3 text-cyan-100 animate-spin" />
              <span>ENERGIZANDO DADOS...</span>
            </motion.div>
          )}

          {explodingDice && (
            <div className="flex items-center gap-1 bg-amber-500 text-white text-[10px] font-mono-tag font-bold px-2 py-0.5 rounded-full shadow-xs animate-pulse">
              <Flame className="w-3 h-3 fill-white" />
              <span>EXPLOSIVO</span>
            </div>
          )}
          <div className="bg-[#00658d] text-white text-[11px] font-mono-tag font-bold px-2.5 py-0.5 rounded-full shadow-xs">
            {getFormulaLabel(diceCount)}
          </div>
        </div>
      </div>

      {/* Dice Selection Buttons: [1D6] [2D6] [3D6] [4D6] [6D6] */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 relative z-10">
        {diceOptions.map((count) => {
          const isSelected = diceCount === count;
          return (
            <motion.button
              key={count}
              animate={
                isSelected && isRolling
                  ? {
                      scale: [1, 1.07, 1],
                      boxShadow: [
                        '0 0 8px rgba(0, 168, 232, 0.5)',
                        '0 0 16px rgba(0, 168, 232, 0.9)',
                        '0 0 8px rgba(0, 168, 232, 0.5)',
                      ],
                    }
                  : { scale: 1 }
              }
              transition={
                isSelected && isRolling
                  ? { repeat: Infinity, duration: 0.28, ease: 'easeInOut' }
                  : { duration: 0.15 }
              }
              onClick={() => {
                if (isRolling) return;
                playTactileClick(soundEnabled);
                onChangeDiceCount(count);
              }}
              disabled={isRolling}
              className={`py-2 px-1 rounded-sm text-xs sm:text-sm font-display font-bold text-center transition-all ${
                isSelected
                  ? isRolling
                    ? 'bg-[#00b4f0] text-white border-2 border-white ring-2 ring-[#00a8e8] tactile-shadow'
                    : 'bg-[#00a8e8] text-white border-2 border-[#24201c] tactile-shadow'
                  : 'bg-[#ece6da] hover:bg-[#ded7c8] text-[#24201c] border border-[#a59c90] hover:border-[#5c554b]'
              } ${isRolling ? 'cursor-wait' : 'cursor-pointer'}`}
            >
              {count}D6
            </motion.button>
          );
        })}
      </div>

      {/* Modifiers Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 relative z-10">
        <div className="flex items-center gap-1.5 text-xs font-mono-tag font-bold text-[#5c554b]">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Modificador de Dados:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              if (isRolling) return;
              playTactileClick(soundEnabled);
              onChangeModifier('normal');
            }}
            disabled={isRolling}
            className={`px-2.5 py-1 text-xs font-mono-tag font-bold rounded-sm border transition-all ${
              modifier === 'normal'
                ? 'bg-[#00a8e8] text-white border-[#24201c] tactile-shadow'
                : 'bg-[#ece6da] text-[#24201c] border-[#a59c90] hover:bg-[#ded7c8]'
            } ${isRolling ? 'opacity-90' : ''}`}
          >
            Normal (+0)
          </button>

          <button
            onClick={() => {
              if (isRolling) return;
              playTactileClick(soundEnabled);
              onChangeModifier('+1');
            }}
            disabled={isRolling}
            className={`px-2 py-1 text-xs font-mono-tag font-bold rounded-sm border transition-all ${
              modifier === '+1'
                ? 'bg-[#00a8e8] text-white border-[#24201c] tactile-shadow'
                : 'bg-[#ece6da] text-[#24201c] border-[#a59c90] hover:bg-[#ded7c8]'
            } ${isRolling ? 'opacity-90' : ''}`}
          >
            +1
          </button>

          <button
            onClick={() => {
              if (isRolling) return;
              playTactileClick(soundEnabled);
              onChangeModifier('+2');
            }}
            disabled={isRolling}
            className={`px-2 py-1 text-xs font-mono-tag font-bold rounded-sm border transition-all ${
              modifier === '+2'
                ? 'bg-[#00a8e8] text-white border-[#24201c] tactile-shadow'
                : 'bg-[#ece6da] text-[#24201c] border-[#a59c90] hover:bg-[#ded7c8]'
            } ${isRolling ? 'opacity-90' : ''}`}
          >
            +2
          </button>

          <button
            onClick={() => {
              if (isRolling) return;
              playTactileClick(soundEnabled);
              onChangeModifier(modifier === 'vantagem' ? 'normal' : 'vantagem');
            }}
            disabled={isRolling}
            className={`px-2.5 py-1 text-xs font-mono-tag font-bold rounded-sm border transition-all ${
              modifier === 'vantagem'
                ? 'bg-[#ba1a1a] text-white border-[#24201c] tactile-shadow ring-1 ring-red-400'
                : 'bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]/40 hover:bg-[#ffcdc7]'
            } ${isRolling ? 'opacity-90' : ''}`}
          >
            Vantagem
          </button>
        </div>
      </div>

      {/* Exploding Dice Toggle Section */}
      <div className="pt-2 border-t border-[#ede7db] relative z-10">
        <div className={`rounded-lg p-2.5 sm:p-3 border transition-all flex items-center justify-between gap-3 ${
          explodingDice
            ? 'bg-[#fff8ee] border-[#ffb86b] shadow-xs'
            : 'bg-[#f7f4ed] border-[#dcd4c5]'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`p-1.5 sm:p-2 rounded-md shrink-0 border transition-all ${
              explodingDice
                ? 'bg-amber-500 text-white border-amber-600 shadow-xs ring-1 ring-amber-300'
                : 'bg-[#ede7db] text-[#8e8477] border-[#cfc5b8]'
            }`}>
              <Flame className={`w-4 h-4 sm:w-5 sm:h-5 ${explodingDice ? 'fill-white animate-pulse' : ''}`} />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-xs sm:text-sm text-[#24201c]">
                  Dados Explosivos (Exploding Dice)
                </span>
                <span className={`text-[9px] font-mono-tag font-bold px-1.5 py-0.5 rounded-full border ${
                  explodingDice
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-[#ede7db] text-[#655d53] border-[#cfc5b8]'
                }`}>
                  {explodingDice ? 'ATIVADO' : 'DESLIGADO'}
                </span>
              </div>
              <p className="text-[11px] text-[#5c554b] mt-0.5 leading-tight">
                Se rolar <strong>6</strong>, rola um dado adicional recursivamente e adiciona à soma total!
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={explodingDice}
            onClick={() => {
              if (isRolling) return;
              playTactileClick(soundEnabled);
              onToggleExplodingDice();
            }}
            disabled={isRolling}
            className={`relative inline-flex h-6 w-11 sm:h-7 sm:w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              explodingDice ? 'bg-amber-500 shadow-xs' : 'bg-[#cfc5b8]'
            }`}
            title={explodingDice ? 'Desativar Dados Explosivos' : 'Ativar Dados Explosivos'}
            aria-label="Alternar Dados Explosivos"
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 sm:h-6 sm:w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                explodingDice ? 'translate-x-5 sm:translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
