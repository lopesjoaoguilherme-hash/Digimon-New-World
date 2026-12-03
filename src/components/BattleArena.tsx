import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Shield, Zap, Target, TrendingUp, TrendingDown, Minus, Dices, Flame } from 'lucide-react';
import { Tamer, DiceCount, ModifierType } from '../types';
import { playTactileClick } from '../utils/audio';

interface BattleArenaProps {
  activeTamer: Tamer;
  diceCount: DiceCount;
  diceValues: number[];
  isRolling: boolean;
  onRoll: () => void;
  outcomeType?: 'critico' | 'falha' | 'padrao' | 'vantagem';
  outcomeLabel?: string;
  arenaBackgroundUrl?: string;
  onChangeDiceCount?: (count: DiceCount) => void;
  soundEnabled?: boolean;
  explodingDice?: boolean;
}

// Renders authentic D6 dice face with correct pip layout
const DiceFace: React.FC<{ value: number; isRolling: boolean; index?: number }> = ({
  value,
  isRolling,
  index = 0,
}) => {
  const getPips = (val: number) => {
    switch (val) {
      case 1:
        return (
          <div className="w-full h-full flex items-center justify-center">
            <span className="w-3.5 h-3.5 rounded-full bg-[#ba1a1a] shadow-inner"></span>
          </div>
        );
      case 2:
        return (
          <div className="w-full h-full p-1.5 flex flex-col justify-between">
            <div className="flex justify-end"><span className="w-2.5 h-2.5 rounded-full bg-[#24201c]"></span></div>
            <div className="flex justify-start"><span className="w-2.5 h-2.5 rounded-full bg-[#24201c]"></span></div>
          </div>
        );
      case 3:
        return (
          <div className="w-full h-full p-1.5 flex flex-col justify-between">
            <div className="flex justify-end"><span className="w-2 h-2 rounded-full bg-[#24201c]"></span></div>
            <div className="flex justify-center"><span className="w-2 h-2 rounded-full bg-[#24201c]"></span></div>
            <div className="flex justify-start"><span className="w-2 h-2 rounded-full bg-[#24201c]"></span></div>
          </div>
        );
      case 4:
        return (
          <div className="w-full h-full p-1.5 flex flex-col justify-between">
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
            </div>
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="w-full h-full p-1.5 flex flex-col justify-between">
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
            </div>
            <div className="flex justify-center">
              <span className="w-2 h-2 rounded-full bg-[#00a8e8]"></span>
            </div>
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
              <span className="w-2 h-2 rounded-full bg-[#24201c]"></span>
            </div>
          </div>
        );
      case 6:
      default:
        return (
          <div className="w-full h-full p-1.5 flex flex-col justify-between">
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
            </div>
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
            </div>
            <div className="flex justify-between">
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
              <span className="w-2 h-2 rounded-full bg-[#00658d]"></span>
            </div>
          </div>
        );
    }
  };

  const rollingVarClass = `dice-rolling-var-${index % 3}`;
  const landedClass = `dice-landed-${Math.min(Math.max(Math.round(value || 1), 1), 6)}`;

  return (
    <div className="relative select-none flex flex-col items-center">
      {/* 3D Perspective Scene Container */}
      <div className="dice-3d-scene">
        {/* 3D Cube with CSS 3D Transforms */}
        <div
          className={`dice-3d-cube ${isRolling ? rollingVarClass : landedClass}`}
          style={{
            animationDelay: isRolling ? `${(index * 60) % 180}ms` : undefined,
          }}
        >
          {/* Face 1 (Front) */}
          <div className="dice-face-3d dice-face-1">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(1)}
          </div>

          {/* Face 6 (Back - opposite 1) */}
          <div className="dice-face-3d dice-face-6">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(6)}
          </div>

          {/* Face 2 (Top) */}
          <div className="dice-face-3d dice-face-2">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(2)}
          </div>

          {/* Face 5 (Bottom - opposite 2) */}
          <div className="dice-face-3d dice-face-5">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(5)}
          </div>

          {/* Face 3 (Right) */}
          <div className="dice-face-3d dice-face-3">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(3)}
          </div>

          {/* Face 4 (Left - opposite 3) */}
          <div className="dice-face-3d dice-face-4">
            <div className="absolute inset-0.5 rounded-md border border-white/60 dark:border-white/10 pointer-events-none" />
            {getPips(4)}
          </div>
        </div>
      </div>

      {/* Dynamic 3D Contact Shadow beneath the tumbling die */}
      <div
        className={`w-10 sm:w-12 h-2.5 mt-1 rounded-full bg-[#24201c]/35 dark:bg-[#000000]/60 blur-[2px] transition-all duration-300 ${
          isRolling ? 'dice-shadow-animated' : 'opacity-40 scale-100'
        }`}
      />
    </div>
  );
};

export const BattleArena: React.FC<BattleArenaProps> = ({
  activeTamer,
  diceCount,
  diceValues,
  isRolling,
  onRoll,
  outcomeType,
  outcomeLabel,
  arenaBackgroundUrl,
  onChangeDiceCount,
  soundEnabled = true,
  explodingDice = false,
}) => {
  const isCritical = outcomeType === 'critico';
  const isFailure = outcomeType === 'falha';
  const bonusExplodedCount = Math.max(0, diceValues.length - diceCount);

  const totalDiceRoll = diceValues.reduce((a, b) => a + b, 0);

  // Quick dice options for 1-click presets
  const quickDicePresets: { count: DiceCount; label: string }[] = [
    { count: 1, label: '1D6' },
    { count: 2, label: '2D6' },
    { count: 3, label: '3D6' },
    { count: 4, label: '4D6' },
    { count: 6, label: '6D6' },
  ];

  // Compute tier (High, Medium, Low) dynamically based on number of dice rolled
  // Min possible = diceCount * 1, Max possible = diceCount * 6
  // Range = 5 * diceCount. Divide into three segments.
  const getRollTier = () => {
    const minPossible = diceCount * 1;
    const maxPossible = diceCount * 6;
    const range = maxPossible - minPossible; // e.g. 1 die: range 5 (1 to 6)
    
    // Low threshold: bottom ~33%, High threshold: top ~33%
    const lowCutoff = minPossible + range / 3;
    const highCutoff = minPossible + (range * 2) / 3;

    if (totalDiceRoll > highCutoff) {
      return {
        level: 'high',
        label: 'Alto',
        title: `Resultado Alto (${totalDiceRoll} de máx ${maxPossible})`,
        icon: TrendingUp,
        className: 'bg-[#d1fae5] text-[#047857] border-[#a7f3d0]',
      };
    } else if (totalDiceRoll < lowCutoff) {
      return {
        level: 'low',
        label: 'Baixo',
        title: `Resultado Baixo (${totalDiceRoll} de mín ${minPossible})`,
        icon: TrendingDown,
        className: 'bg-[#fee2e2] text-[#b91c1c] border-[#fca5a5]',
      };
    } else {
      return {
        level: 'medium',
        label: 'Médio',
        title: `Resultado Médio (${totalDiceRoll} em ${diceCount}D6)`,
        icon: Minus,
        className: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
      };
    }
  };

  const rollTier = getRollTier();
  const TierIcon = rollTier.icon;

  return (
    <div className="w-full flex flex-col gap-1.5">
      {/* Battle Mat Subheader */}
      <div className="flex items-center justify-between px-1 text-xs font-mono-tag text-[#5c554b]">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#00a8e8]"></div>
          <span className="font-bold text-[#24201c] tracking-wider uppercase">
            MESA DE BATALHA
          </span>
        </div>
        <div>
          <span>Limite Oficial: Até 5 Tamers</span>
        </div>
      </div>

      {/* The Arena Box */}
      <div 
        onClick={() => {
          if (!isRolling) onRoll();
        }}
        className="w-full bg-[#ded7c8] border-2 border-[#5c554b] rounded-xl overflow-hidden tactile-shadow-lg cursor-pointer group transition-all relative select-none"
      >
        {/* Top Tech Header Bar */}
        <div className="bg-[#f5edde] border-b-2 border-[#5c554b] px-2.5 sm:px-3 py-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] font-mono-tag text-[#5c554b]">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="text-[#00a8e8] font-bold shrink-0">:: DW-CORE</span>
            <span className="text-[#f33509] font-bold truncate">◆ ARENA DIGITAL ◆</span>
            {explodingDice && (
              <span className="hidden min-[480px]:inline-flex items-center gap-1 bg-amber-500 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.2 rounded shadow-xs animate-pulse shrink-0">
                <Flame className="w-3 h-3 fill-white" />
                <span>EXPLOSIVO</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[#00658d] font-bold shrink-0">
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>ONLINE</span>
          </div>
        </div>

        {/* Sub-header inside arena: Active tamer + Last outcome */}
        <div className="bg-[#ede7db]/80 px-2.5 sm:px-3 py-1.5 sm:py-2 border-b border-[#cfc5b8] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            {activeTamer.avatarUrl && (
              <img
                src={activeTamer.avatarUrl}
                alt={activeTamer.digimonName}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-md object-cover bg-white/50 p-0.5 border border-[#5c554b] shrink-0"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}
            <span className="text-[11px] sm:text-xs font-mono-tag font-bold px-1.5 sm:px-2 py-0.5 rounded bg-white border border-[#5c554b] text-[#24201c] shadow-xs truncate max-w-[120px] sm:max-w-none">
              {activeTamer.name}
            </span>
            <span className="hidden min-[450px]:inline text-[10px] sm:text-[11px] font-mono-tag text-[#5c554b] truncate">
              ({activeTamer.digimonName})
            </span>
            {bonusExplodedCount > 0 && (
              <span className="inline-flex items-center gap-0.5 sm:gap-1 bg-amber-500 text-white font-mono-tag font-bold text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded border border-amber-600 shadow-xs animate-bounce shrink-0">
                <Flame className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white" />
                <span>+{bonusExplodedCount}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 text-right shrink-0">
            <span className="hidden sm:inline text-xs font-display text-[#5c554b]">Último:</span>
            <div className="flex items-center gap-1">
              <span className="font-display font-black text-xs sm:text-sm text-[#24201c]">
                {totalDiceRoll}
              </span>

              {/* Summary icon indicating High, Medium, or Low */}
              <span
                className={`inline-flex items-center gap-0.5 px-1 sm:px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] font-mono-tag font-bold leading-none ${rollTier.className}`}
                title={rollTier.title}
              >
                <TierIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span className="uppercase">{rollTier.label}</span>
              </span>
            </div>

            {outcomeLabel && (
              <span
                className={`text-[9px] sm:text-[10px] font-mono-tag font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                  isCritical
                    ? 'bg-[#00a8e8] text-white animate-pulse'
                    : isFailure
                    ? 'bg-[#ba1a1a] text-white'
                    : 'bg-[#ffdcbc] text-[#895100]'
                }`}
              >
                {outcomeLabel.replace(/^\d+D6 • /, '')}
              </span>
            )}
          </div>
        </div>

        {/* Quick Dice Roll Preset Bar (1d6, 2d6, 3d6, etc.) */}
        {onChangeDiceCount && (
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-[#f0ebd9]/90 px-3 py-1.5 border-b border-[#cfc5b8] flex items-center justify-between gap-2 text-xs font-mono-tag"
          >
            <div className="flex items-center gap-1.5 text-[#5c554b] font-bold text-[10px] uppercase tracking-wider shrink-0">
              <Dices className="w-3.5 h-3.5 text-[#00658d]" />
              <span className="inline">ROLAGEM RÁPIDA:</span>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto py-0.5">
              {quickDicePresets.map((preset) => {
                const isSelected = diceCount === preset.count;
                return (
                  <button
                    key={preset.count}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      playTactileClick(soundEnabled);
                      onChangeDiceCount(preset.count);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono-tag font-bold transition-all border tactile-btn shrink-0 ${
                      isSelected
                        ? 'bg-[#00658d] text-white border-[#004c6b] shadow-xs scale-105 ring-1 ring-[#00a8e8]'
                        : 'bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] border-[#cfc5b8]'
                    }`}
                    title={`Ajustar rolagem para ${preset.label}`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* The 3D Grid Arena Surface */}
        <div className="relative h-72 w-full overflow-hidden flex items-center justify-center bg-[#eae3d5] perspective-arena">
          {/* Optional Direct Image background for the arena */}
          {arenaBackgroundUrl && (
            <img
              src={arenaBackgroundUrl}
              alt="Arena Matrix Background"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none mix-blend-multiply"
              referrerPolicy="no-referrer"
            />
          )}

          {/* Perspective grid floor */}
          <div className="absolute inset-x-0 -bottom-10 h-72 arena-grid tilted-grid pointer-events-none opacity-60"></div>

          {/* Glowing Digital Targeting Rings */}
          <div className="absolute w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-full border-2 border-[#00a8e8]/50 flex items-center justify-center pointer-events-none">
            {/* Outer crosshairs */}
            <div className="absolute w-full h-[1px] bg-[#00a8e8]/30"></div>
            <div className="absolute h-full w-[1px] bg-[#00a8e8]/30"></div>

            {/* Inner ring */}
            <div className="w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 rounded-full border-2 border-[#f33509]/70 flex items-center justify-center animate-spin [animation-duration:18s]">
              <div className="w-2 h-2 rounded-full bg-[#f33509] absolute -top-1"></div>
            </div>
          </div>

          {/* Dice display area */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-4 sm:gap-6 p-4 max-w-sm sm:max-w-xl">
            {diceValues.map((val, idx) => (
              <DiceFace key={idx} value={val} isRolling={isRolling} index={idx} />
            ))}
          </div>

          {/* Critical Success Flash Overlay */}
          <AnimatePresence>
            {isCritical && !isRolling && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-[#00a8e8]/15 backdrop-blur-[1px] flex items-center justify-center pointer-events-none"
              >
                <div className="bg-[#24201c] text-[#00a8e8] border-2 border-[#00a8e8] px-4 py-1.5 rounded font-display font-black text-sm tracking-widest uppercase shadow-[0_0_15px_rgba(0,168,232,0.8)]">
                  ★ CRITICAL SUCCESS! DIGIVOLUTION POWER ★
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Arena Bottom Footer / Touch to roll banner */}
        <div className="bg-[#f5edde] border-t-2 border-[#5c554b] px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] font-mono-tag">
          <div className="flex items-center gap-1.5 text-[#00658d] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#00a8e8] animate-ping"></span>
            <span>ARENA DE {activeTamer.name.toUpperCase()} • TOQUE PARA ROLAR</span>
          </div>
          <div className="text-[#8e8477] text-[10px] uppercase font-bold tracking-wider">
            « DIGITAMA // TAMER MATRIX »
          </div>
        </div>
      </div>
    </div>
  );
};
