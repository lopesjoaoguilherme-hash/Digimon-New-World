import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Users, StepForward, UserPlus, Heart, Edit2, ShieldAlert, Zap, Swords } from 'lucide-react';
import { Tamer } from '../types';
import { playTactileClick } from '../utils/audio';
import { TurnTimer } from './TurnTimer';
import { AnimatedNumber } from './AnimatedNumber';

interface TamersBarProps {
  tamers: Tamer[];
  activeTamerId: string;
  onSelectActiveTamer: (id: string) => void;
  onNextTurn: () => void;
  onAddTamer: () => void;
  onEditTamer: (tamer: Tamer) => void;
  onUpdatePv: (id: string, delta: number) => void;
  onUpdateLevel?: (id: string, deltaOrValue: number, isAbsolute?: boolean) => void;
  digievolvingTamerId?: string | null;
  onOpenTamersView?: () => void;
  soundEnabled: boolean;
  autoRollOnTurnChange?: boolean;
  onToggleAutoRoll?: () => void;
  turnTimerDuration?: number;
  onOpenBossBattle?: () => void;
  isBossBattleOpen?: boolean;
}

export const TamersBar: React.FC<TamersBarProps> = ({
  tamers,
  activeTamerId,
  onSelectActiveTamer,
  onNextTurn,
  onAddTamer,
  onEditTamer,
  onUpdatePv,
  onUpdateLevel,
  digievolvingTamerId,
  onOpenTamersView,
  soundEnabled,
  autoRollOnTurnChange = false,
  onToggleAutoRoll,
  turnTimerDuration = 120,
  onOpenBossBattle,
  isBossBattleOpen = false,
}) => {
  // Track shake triggers for cards when taking damage
  const [shakingCards, setShakingCards] = useState<Record<string, number>>({});
  const prevPvRef = useRef<Record<string, number>>({});

  // Detect whenever PV drops (damage applied via handleUpdatePv or battle)
  useEffect(() => {
    tamers.forEach((t) => {
      const prev = prevPvRef.current[t.id];
      if (prev !== undefined && t.currentPv < prev) {
        setShakingCards((prevMap) => ({ ...prevMap, [t.id]: (prevMap[t.id] || 0) + 1 }));
      }
      prevPvRef.current[t.id] = t.currentPv;
    });
  }, [tamers]);

  const handlePvChange = (tamerId: string, delta: number) => {
    playTactileClick(soundEnabled);
    if (delta < 0) {
      setShakingCards((prevMap) => ({ ...prevMap, [tamerId]: (prevMap[tamerId] || 0) + 1 }));
    }
    onUpdatePv(tamerId, delta);
  };

  return (
    <div className="w-full flex flex-col gap-2.5">
      {/* Top Bar with Jogadores da Mesa */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div
          onClick={() => {
            if (onOpenTamersView) {
              playTactileClick(soundEnabled);
              onOpenTamersView();
            }
          }}
          className={`flex items-center gap-2 ${onOpenTamersView ? 'cursor-pointer group' : ''}`}
          title={onOpenTamersView ? 'Ver página completa de Tamers' : undefined}
        >
          <div className="p-1.5 rounded-sm bg-[#ece6da] border border-[#5c554b] text-[#24201c] group-hover:bg-[#c6e7ff] transition-colors">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-mono-tag font-bold tracking-wider uppercase text-[#24201c] group-hover:text-[#00658d] transition-colors block">
              JOGADORES DA MESA
            </span>
          </div>
          <div className="bg-[#c6e7ff] text-[#004c6b] text-[11px] font-mono-tag font-bold px-2 py-0.5 rounded-sm border border-[#83cfff]">
            {tamers.length} Tamers
          </div>
        </div>

        {/* Turn Countdown Timer */}
        <TurnTimer
          activeTamerId={activeTamerId}
          activeTamerName={tamers.find((t) => t.id === activeTamerId)?.name}
          soundEnabled={soundEnabled}
          onNextTurn={onNextTurn}
          defaultDuration={turnTimerDuration}
        />

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5 scrollbar-none shrink-0">
          {/* Quick Auto-Roll Toggle Button */}
          {onToggleAutoRoll && (
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onToggleAutoRoll();
              }}
              className={`flex items-center gap-1 text-[11px] font-mono-tag font-bold px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm border tactile-btn transition-all shrink-0 ${
                autoRollOnTurnChange
                  ? 'bg-amber-100 text-amber-900 border-amber-400 shadow-xs ring-1 ring-amber-300'
                  : 'bg-[#ece6da] hover:bg-[#ded7c8] text-[#5c554b] border-[#cfc5b8]'
              }`}
              title={
                autoRollOnTurnChange
                  ? 'Modo Rolagem Automática ATIVADO: ao mudar de turno, os dados rolam automaticamente. Clique para desativar.'
                  : 'Modo Rolagem Automática DESATIVADO. Clique para ativar.'
              }
              aria-label="Alternar Rolagem Automática"
            >
              <Zap className={`w-3.5 h-3.5 ${autoRollOnTurnChange ? 'text-amber-600 fill-amber-500 animate-pulse' : 'text-[#8e8477]'}`} />
              <span className="inline">Auto:</span>
              <span className={autoRollOnTurnChange ? 'text-amber-800 font-extrabold' : 'text-[#8e8477]'}>
                {autoRollOnTurnChange ? 'ON' : 'OFF'}
              </span>
            </button>
          )}

          {/* Enfrentar Boss */}
          {onOpenBossBattle && (
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onOpenBossBattle();
              }}
              className={`flex items-center gap-1 text-xs font-mono-tag font-bold px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm border tactile-btn transition-colors shrink-0 ${
                isBossBattleOpen
                  ? 'bg-[#ba1a1a] hover:bg-[#93000a] text-white border-[#5c221a] ring-1 ring-red-400'
                  : 'bg-[#ffdad6] hover:bg-[#ffcdc7] text-[#93000a] border-[#ba1a1a]'
              }`}
              title="Abrir painel de Batalha contra Boss (não bloqueia as outras ferramentas da mesa)"
            >
              <Swords className={`w-3.5 h-3.5 ${isBossBattleOpen ? 'animate-pulse' : ''}`} />
              <span className="inline">Boss</span>
            </button>
          )}

          {/* Passar Vez */}
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onNextTurn();
            }}
            className="flex items-center gap-1 bg-[#ffdcbc] hover:bg-[#ffb86b] text-[#683d00] text-xs font-display font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm border border-[#ffb86b] tactile-btn transition-colors shrink-0"
            title="Passar o turno para o próximo Tamer da mesa"
          >
            <StepForward className="w-3.5 h-3.5 fill-current" />
            <span>Passar Vez</span>
          </button>

          {/* Adicionar Tamer (max 5) */}
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              onAddTamer();
            }}
            disabled={tamers.length >= 5}
            className={`flex items-center gap-1 text-xs font-mono-tag font-bold px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-sm border transition-colors shrink-0 ${
              tamers.length >= 5
                ? 'bg-[#e0d9ca] text-[#a59c90] border-[#bdc8d1] cursor-not-allowed'
                : 'bg-[#ece6da] hover:bg-[#ded7c8] text-[#24201c] border-[#5c554b] tactile-btn'
            }`}
            title={tamers.length >= 5 ? 'Limite de 5 Tamers atingido' : 'Adicionar novo Tamer à mesa'}
          >
            <UserPlus className="w-3.5 h-3.5 text-[#00658d]" />
            <span className="inline">Adicionar</span>
          </button>
        </div>
      </div>

      {/* Cards container - with smooth shake animation on damage */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {tamers.map((tamer) => {
          const isActive = tamer.id === activeTamerId;
          const isShaking = Boolean(shakingCards[tamer.id]);
          // Check if current HP is below 20% of maximum HP
          const isCriticalPv = tamer.maxPv > 0 ? (tamer.currentPv / tamer.maxPv) < 0.2 : tamer.currentPv <= 5;

          return (
            <motion.div
              key={tamer.id}
              animate={
                shakingCards[tamer.id]
                  ? {
                      x: [0, -8, 8, -6, 6, -3, 3, 0],
                      rotate: [0, -1, 1, -0.5, 0.5, 0],
                    }
                  : { x: 0, rotate: 0 }
              }
              transition={{
                duration: 0.42,
                ease: 'easeInOut',
              }}
              onClick={() => {
                if (!isActive) {
                  playTactileClick(soundEnabled);
                  onSelectActiveTamer(tamer.id);
                }
              }}
              className={`relative rounded-lg p-3 transition-all cursor-pointer border-2 ${
                isCriticalPv
                  ? `bg-[#fff2f2] animate-critical-pulse ${
                      isActive ? 'ring-3 ring-[#00a8e8] shadow-lg' : ''
                    }`
                  : isActive
                  ? 'bg-white border-[#00a8e8] shadow-md ring-2 ring-[#00a8e8]/30'
                  : 'bg-[#fcfaf6] border-[#cfc5b8] hover:border-[#a59c90]'
              }`}
            >
              {/* Critical HP Alert Ribbon Beacon */}
              {isCriticalPv && (
                <div className="absolute -top-2.5 -right-1.5 flex items-center z-10">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-60 animate-ping" />
                  <span className="relative inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-mono-tag font-bold text-white shadow-sm border border-white">
                    <ShieldAlert className="w-2.5 h-2.5" />
                    <span>PV &lt; 20%</span>
                  </span>
                </div>
              )}

              {/* Header inside card */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {/* Direct Image Avatar or Digital Badge */}
                  <div className={`w-10 h-10 aspect-square rounded-md bg-[#ede7db] border ${isCriticalPv ? 'border-red-400' : 'border-[#5c554b]'} p-0.5 overflow-hidden shrink-0 flex items-center justify-center relative shadow-xs`}>
                    {tamer.avatarUrl ? (
                      <img
                        src={tamer.avatarUrl}
                        alt={tamer.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          // Fallback to stylized icon if image link fails
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className={`text-xs font-mono-tag font-bold ${isCriticalPv ? 'text-red-600' : 'text-[#00658d]'}`}>
                        {tamer.name.substring(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="truncate">
                    <div className="flex items-center gap-1">
                      <h4 className={`font-display font-bold text-sm truncate ${isCriticalPv ? 'text-red-900' : 'text-[#24201c]'}`}>
                        {tamer.name}
                      </h4>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          playTactileClick(soundEnabled);
                          onEditTamer(tamer);
                        }}
                        className="p-1 text-[#5c554b] hover:text-[#00658d] transition-colors"
                        title="Editar Tamer e Link Direto da Imagem"
                        aria-label={`Editar ${tamer.name}`}
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-[11px] font-mono-tag text-[#5c554b]">
                      Total: <span className="font-bold text-[#24201c]">{tamer.totalPts} pts</span>
                    </p>
                  </div>
                </div>

                {/* Partner Digimon tag */}
                <div className="text-right">
                  <span className={`inline-block text-[10px] font-mono-tag font-bold px-1.5 py-0.5 rounded border ${
                    isCriticalPv 
                      ? 'bg-red-100 border-red-200 text-red-700' 
                      : 'bg-[#f0ebd9] border-[#d6cebf] text-[#655d53]'
                  }`}>
                    {tamer.digimonName}
                  </span>
                </div>
              </div>

              {/* PV Gauge & Controls */}
              <div className={`mt-2.5 pt-2 border-t ${isCriticalPv ? 'border-red-200' : 'border-[#ede7db]'} flex items-center justify-between gap-2`}>
                <div className="flex items-center gap-1.5">
                  <Heart className={`w-3.5 h-3.5 ${
                    isCriticalPv
                      ? 'text-red-600 fill-red-600 animate-bounce'
                      : tamer.currentPv <= 5
                      ? 'text-red-600 animate-bounce'
                      : 'text-red-500 fill-red-500'
                  }`} />
                  <span
                    className={`text-xs font-mono-tag font-bold inline-flex items-center gap-1 ${
                      isCriticalPv ? 'text-red-600 font-extrabold' : 'text-[#24201c]'
                    }`}
                  >
                    <span>PV:</span>
                    <AnimatedNumber value={tamer.currentPv} duration={500} />
                    <span className="text-[#a59c90] font-normal">/{tamer.maxPv}</span>
                  </span>
                </div>

                {/* PV buttons [-] [+] with damage shake feedback */}
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handlePvChange(tamer.id, -1)}
                    className="w-6 h-6 rounded-xs bg-[#f5edde] hover:bg-[#ffdcbc] hover:border-[#f33509] text-[#24201c] font-mono-tag font-bold text-xs flex items-center justify-center border border-[#5c554b] active:scale-95 transition-all cursor-pointer"
                    title="Diminuir PV (Aplica dano e treme o cartão)"
                  >
                    -
                  </button>
                  <button
                    onClick={() => handlePvChange(tamer.id, 1)}
                    className="w-6 h-6 rounded-xs bg-[#f5edde] hover:bg-[#ded7c8] text-[#24201c] font-mono-tag font-bold text-xs flex items-center justify-center border border-[#5c554b] active:scale-95 transition-all cursor-pointer"
                    title="Aumentar PV (Cura)"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Level (0 a 10) Controls & Stepper */}
              <div className={`mt-2 pt-1.5 border-t ${isCriticalPv ? 'border-red-200' : 'border-[#ede7db]'} flex items-center justify-between gap-1.5`}>
                <div className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span className="text-xs font-mono-tag font-bold text-[#24201c] flex items-center gap-1">
                    <span className="text-[10px] text-[#5c554b] uppercase font-semibold">Nível:</span>
                    <span className="text-amber-700 font-extrabold text-xs">{tamer.level ?? 0}</span>
                    <span className="text-[#a59c90] text-[10px] font-normal">/10</span>
                  </span>
                </div>

                {/* Level Stepper Buttons */}
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onUpdateLevel?.(tamer.id, -1)}
                    disabled={(tamer.level ?? 0) <= 0}
                    className="w-5 h-5 rounded-xs bg-[#f5edde] hover:bg-[#ded7c8] disabled:opacity-30 disabled:cursor-not-allowed text-[#24201c] font-mono-tag font-bold text-xs flex items-center justify-center border border-[#5c554b] active:scale-95 transition-all cursor-pointer"
                    title="Diminuir nível (-1)"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLevel?.(tamer.id, 1)}
                    className="px-1.5 h-5 rounded-xs bg-amber-100 hover:bg-amber-200 border border-amber-600 text-amber-900 font-mono-tag font-bold text-[10px] flex items-center justify-center active:scale-95 transition-all cursor-pointer shadow-xs"
                    title="Subir de nível (+1) • Ao atingir 10 Digievolui!"
                  >
                    +1 NV
                  </button>
                </div>
              </div>

              {/* 10 Clickable Level Mini-Pips */}
              <div className="mt-1 flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                {Array.from({ length: 10 }).map((_, idx) => {
                  const isFilled = (tamer.level ?? 0) > idx;
                  const lvlNum = idx + 1;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onUpdateLevel?.(tamer.id, lvlNum, true)}
                      className={`flex-1 h-1.5 rounded-xs transition-all cursor-pointer ${
                        isFilled
                          ? lvlNum === 10
                            ? 'bg-amber-500 shadow-[0_0_6px_#f59e0b]'
                            : 'bg-amber-400'
                          : 'bg-[#ded7c8] hover:bg-[#cfc5b8]'
                      }`}
                      title={`Definir Nível para ${lvlNum}`}
                    />
                  );
                })}
              </div>

              {/* Digievolving Typewriter Card Overlay */}
              {digievolvingTamerId === tamer.id && (
                <div className="absolute inset-0 z-30 bg-black/85 rounded-lg flex flex-col items-center justify-center p-2 text-center border-2 border-amber-400 shadow-xl pointer-events-none">
                  <span className="text-amber-400 font-display font-black text-xs uppercase tracking-widest animate-pulse">
                    ⚡ DIGIEVOLUI! ⚡
                  </span>
                  <span className="text-[10px] font-mono-tag text-zinc-300 mt-0.5">
                    Nível 10 Atingido!
                  </span>
                </div>
              )}

              {/* Bottom info row: Último Roll + Status Badge */}
              <div className="mt-2 flex items-center justify-between pt-1 text-[11px] font-mono-tag">
                <div className="text-[#5c554b]">
                  Último: <span className="font-bold text-[#24201c]">{tamer.lastRoll ?? '-'}</span>
                </div>

                {isActive ? (
                  <span className={`${
                    isCriticalPv ? 'bg-red-600 ring-2 ring-red-300' : 'bg-[#00a8e8]'
                  } text-white text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase animate-pulse shadow-xs flex items-center gap-1`}>
                    {isCriticalPv && <ShieldAlert className="w-3 h-3 text-white" />}
                    SUA VEZ
                  </span>
                ) : isCriticalPv ? (
                  <span className="text-red-600 font-bold text-[10px] uppercase flex items-center gap-1 animate-pulse">
                    <ShieldAlert className="w-3 h-3 text-red-600" />
                    PERIGO (&lt;20%)
                  </span>
                ) : (
                  <span className="text-[#8e8477] text-[10px] uppercase">
                    AGUARDANDO
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
