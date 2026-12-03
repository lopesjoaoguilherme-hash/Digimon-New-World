import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Dices,
  Heart,
  Edit2,
  Sparkles,
  Shield,
  Activity,
  History,
  TrendingUp,
  UserPlus,
  ArrowRight,
  ExternalLink,
  Image as ImageIcon,
  Zap,
} from 'lucide-react';
import { Tamer, RollHistoryItem } from '../types';
import { playTactileClick } from '../utils/audio';
import { DiceFrequencyChart } from './DiceFrequencyChart';
import { findAttachedAvatar } from '../data/attachedAvatars';
import { AnimatedNumber } from './AnimatedNumber';

interface TamersViewProps {
  tamers: Tamer[];
  activeTamerId: string;
  history: RollHistoryItem[];
  onSelectActiveTamer: (id: string) => void;
  onEditTamer: (tamer: Tamer) => void;
  onUpdatePv: (id: string, delta: number) => void;
  onUpdateLevel?: (id: string, deltaOrValue: number, isAbsolute?: boolean) => void;
  digievolvingTamerId?: string | null;
  onAddTamer: () => void;
  onGoToRoll: () => void;
  soundEnabled: boolean;
  darkMode?: boolean;
}

// Mini D6 Dice Face visualization
const MiniDice: React.FC<{ value: number }> = ({ value }) => {
  return (
    <span className="w-5 h-5 rounded-xs bg-white border border-[#5c554b] text-[#24201c] font-display font-black text-xs inline-flex items-center justify-center shadow-xs">
      {value}
    </span>
  );
};

export const TamersView: React.FC<TamersViewProps> = ({
  tamers,
  activeTamerId,
  history,
  onSelectActiveTamer,
  onEditTamer,
  onUpdatePv,
  onUpdateLevel,
  digievolvingTamerId,
  onAddTamer,
  onGoToRoll,
  soundEnabled,
  darkMode = false,
}) => {
  const [filterId, setFilterId] = useState<string>('all');

  const displayedTamers =
    filterId === 'all' ? tamers : tamers.filter((t) => t.id === filterId);

  const displayedHistory =
    filterId === 'all' ? history : history.filter((h) => h.tamerId === filterId);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Header section with summary stats */}
      <div className="bg-[#fcfaf6] border-2 border-[#cfc5b8] rounded-xl p-3.5 sm:p-4 tactile-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ede7db] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[#004c6b] text-white">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-display font-black tracking-tight text-[#24201c] uppercase">
                Tamers & Digimons da Mesa
              </h2>
              <p className="text-xs font-mono-tag text-[#5c554b]">
                Visão detalhada e individual de cada jogador da aventura
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onAddTamer();
              }}
              disabled={tamers.length >= 5}
              className={`flex items-center gap-1.5 text-xs font-mono-tag font-bold px-3 py-1.5 rounded-md border transition-all ${
                tamers.length >= 5
                  ? 'bg-[#e0d9ca] text-[#a59c90] border-[#bdc8d1] cursor-not-allowed'
                  : 'bg-[#ffdcbc] hover:bg-[#ffb86b] text-[#683d00] border-[#ffb86b] tactile-btn'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Novo Tamer</span>
            </button>
          </div>
        </div>

        {/* Filter chips to view all or isolate a specific tamer */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => {
              playTactileClick(soundEnabled);
              setFilterId('all');
            }}
            className={`text-xs font-mono-tag font-bold px-3 py-1 rounded-full border shrink-0 transition-colors ${
              filterId === 'all'
                ? 'bg-[#004c6b] text-white border-[#004c6b]'
                : 'bg-[#ede7db] text-[#5c554b] border-[#cfc5b8] hover:border-[#5c554b]'
            }`}
          >
            Todos ({tamers.length})
          </button>
          {tamers.map((t) => {
            const isSelected = filterId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  playTactileClick(soundEnabled);
                  setFilterId(t.id);
                }}
                className={`text-xs font-mono-tag font-bold px-2.5 py-1 rounded-full border shrink-0 flex items-center gap-1.5 transition-colors ${
                  isSelected
                    ? 'bg-[#00658d] text-white border-[#00658d]'
                    : 'bg-[#ede7db] text-[#5c554b] border-[#cfc5b8] hover:border-[#5c554b]'
                }`}
              >
                <span className="truncate max-w-[90px]">{t.name}</span>
                {t.id === activeTamerId && (
                  <span className="w-2 h-2 rounded-full bg-[#83cfff] animate-pulse"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Distribuição de Frequência de Dados - Exclusiva da Página Tamers */}
      <DiceFrequencyChart history={displayedHistory} darkMode={darkMode} />

      {/* Tamers List: Individual Full Cards with Main-Page Summary Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {displayedTamers.map((tamer) => {
          const isActive = tamer.id === activeTamerId;
          const tamerHistory = history.filter((h) => h.tamerId === tamer.id);
          const totalRolls = tamerHistory.length;
          const criticals = tamerHistory.filter((h) => h.outcomeType === 'critico').length;
          const failures = tamerHistory.filter((h) => h.outcomeType === 'falha').length;
          const lastRollItem = tamerHistory[0];

          // PV percentage for gauge
          const pvPercent = Math.min(100, Math.max(0, Math.round((tamer.currentPv / tamer.maxPv) * 100)));
          const isLowPv = tamer.currentPv <= 5;

          return (
            <section
              key={tamer.id}
              className={`bg-[#fcfaf6] border-2 rounded-xl transition-all tactile-shadow overflow-hidden relative ${
                isActive
                  ? 'border-[#00a8e8] ring-2 ring-[#00a8e8]/30'
                  : 'border-[#cfc5b8]'
              }`}
            >
              {/* Digievolving Typewriter Card Overlay */}
              {digievolvingTamerId === tamer.id && (
                <div className="absolute inset-0 z-30 bg-black/85 rounded-xl flex flex-col items-center justify-center p-4 text-center border-2 border-amber-400 shadow-2xl pointer-events-none">
                  <span className="text-amber-400 font-display font-black text-2xl sm:text-3xl uppercase tracking-wider animate-pulse">
                    ⚡ DIGIEVOLUI! ⚡
                  </span>
                  <span className="text-sm font-mono-tag text-zinc-300 mt-2">
                    {tamer.digimonName} atingiu o Nível 10!
                  </span>
                </div>
              )}
              {/* Card Banner: Header with Active Turn Indicator & Quick Action */}
              <div
                className={`px-4 py-2.5 flex items-center justify-between gap-3 border-b ${
                  isActive
                    ? 'bg-[#c6e7ff]/60 border-[#83cfff]'
                    : 'bg-[#ede7db]/80 border-[#cfc5b8]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono-tag font-bold text-[#5c554b] uppercase tracking-wider">
                    JOGADOR
                  </span>
                  {isActive ? (
                    <span className="bg-[#00a8e8] text-white text-[10px] font-mono-tag font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase animate-pulse shadow-xs">
                      SUA VEZ (ATIVO NA ARENA)
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        playTactileClick(soundEnabled);
                        onSelectActiveTamer(tamer.id);
                      }}
                      className="text-[10px] font-mono-tag font-bold text-[#00658d] hover:underline uppercase"
                    >
                      Definir como Ativo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      onEditTamer(tamer);
                    }}
                    title="Escolher avatar da galeria de anexos"
                    className="flex items-center gap-1 text-xs font-mono-tag font-bold text-[#f33509] hover:text-white hover:bg-[#f33509] bg-white border border-[#f33509] px-2 py-1 rounded-sm shadow-xs transition-colors"
                  >
                    <ImageIcon className="w-3 h-3" />
                    <span>Avatar</span>
                  </button>
                  <button
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      onEditTamer(tamer);
                    }}
                    className="flex items-center gap-1 text-xs font-mono-tag font-bold text-[#5c554b] hover:text-[#00658d] bg-white border border-[#cfc5b8] px-2 py-1 rounded-sm shadow-xs transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Editar Ficha</span>
                  </button>
                </div>
              </div>

              {/* Main Card Content */}
              <div className="p-4 flex flex-col gap-4">
                {/* Profile Identity Row: Avatar, Names, Crest */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Big Visual Avatar with click-to-edit */}
                    <button
                      type="button"
                      onClick={() => {
                        playTactileClick(soundEnabled);
                        onEditTamer(tamer);
                      }}
                      title="Clique para escolher um avatar dos anexos"
                      className="group w-20 h-20 aspect-square rounded-xl bg-[#ede7db] border-2 border-[#5c554b] p-1 hover:border-[#f33509] overflow-hidden shrink-0 flex items-center justify-center relative shadow-sm transition-all cursor-pointer"
                    >
                      {tamer.avatarUrl ? (
                        <img
                          src={tamer.avatarUrl}
                          alt={tamer.name}
                          className="w-full h-full object-cover drop-shadow-xs transition-transform group-hover:scale-105"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <span className="text-xl font-display font-black text-[#00658d]">
                          {tamer.name.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[9px] font-mono-tag font-bold transition-opacity">
                        <ImageIcon className="w-4 h-4 mb-0.5" />
                        <span>Mudar</span>
                      </div>
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-display font-black text-[#24201c]">
                          {tamer.name}
                        </h3>
                        <span className="text-xs font-mono-tag font-bold px-2 py-0.5 rounded-sm bg-[#e8f0fe] border border-[#bdc8d1] text-[#1a73e8]">
                          {tamer.crest || 'Digiescolhido'}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-mono-tag text-[#5c554b]">
                        <span className="font-bold text-[#24201c] flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5 text-[#00658d]" />
                          {tamer.digimonName}
                        </span>
                        <span>•</span>
                        <span className="bg-[#f0ebd9] px-1.5 py-0.5 rounded border border-[#d6cebf] text-[#655d53]">
                          {tamer.digimonStage}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary Metric Badges */}
                  <div className="w-auto flex items-center justify-end gap-3 bg-[#f5edde] p-2 px-3 rounded-lg border border-[#ded7c8]">
                    <div className="text-center">
                      <span className="text-[10px] font-mono-tag text-[#8e8477] uppercase block">
                        Pontuação
                      </span>
                      <span className="text-base font-display font-black text-[#00658d]">
                        {tamer.totalPts}
                        <span className="text-[10px] font-normal ml-0.5">pts</span>
                      </span>
                    </div>

                    <div className="h-6 w-px bg-[#cfc5b8]"></div>

                    <div className="text-center">
                      <span className="text-[10px] font-mono-tag text-[#8e8477] uppercase block">
                        Último D6
                      </span>
                      <span className="text-base font-display font-black text-[#24201c]">
                        {tamer.lastRoll !== undefined ? tamer.lastRoll : '-'}
                      </span>
                    </div>

                    <div className="h-6 w-px bg-[#cfc5b8]"></div>

                    <div className="text-center">
                      <span className="text-[10px] font-mono-tag text-[#8e8477] uppercase block">
                        Dados Rolados
                      </span>
                      <span className="text-base font-display font-black text-[#5c554b]">
                        {totalRolls}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Health / PV Bar + Tactile Controls */}
                <div className="bg-[#f5edde] p-3 rounded-lg border border-[#ded7c8] flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart
                        className={`w-4 h-4 ${
                          isLowPv ? 'text-red-600 animate-bounce' : 'text-red-500 fill-red-500'
                        }`}
                      />
                      <span className="text-xs font-mono-tag font-bold text-[#24201c] flex items-center gap-1">
                        Pontos de Vida (PV):{' '}
                        <AnimatedNumber
                          value={tamer.currentPv}
                          duration={500}
                          className="text-sm font-black inline-block"
                        />{' '}
                        /<span className="text-[#8e8477] font-normal">{tamer.maxPv}</span>
                      </span>
                    </div>

                    {/* Stepper buttons [-] [+] */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          playTactileClick(soundEnabled);
                          onUpdatePv(tamer.id, -5);
                        }}
                        className="px-2 py-0.5 rounded bg-white hover:bg-[#ede7db] text-[#ba1a1a] font-mono-tag font-bold text-[11px] border border-[#5c554b] shadow-xs active:scale-95"
                        title="Perder 5 PV"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => {
                          playTactileClick(soundEnabled);
                          onUpdatePv(tamer.id, -1);
                        }}
                        className="w-7 h-7 rounded bg-white hover:bg-[#ede7db] text-[#24201c] font-mono-tag font-bold text-sm flex items-center justify-center border border-[#5c554b] shadow-xs active:scale-95"
                        title="Perder 1 PV"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => {
                          playTactileClick(soundEnabled);
                          onUpdatePv(tamer.id, 1);
                        }}
                        className="w-7 h-7 rounded bg-white hover:bg-[#ede7db] text-[#24201c] font-mono-tag font-bold text-sm flex items-center justify-center border border-[#5c554b] shadow-xs active:scale-95"
                        title="Recuperar 1 PV"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => {
                          playTactileClick(soundEnabled);
                          onUpdatePv(tamer.id, 5);
                        }}
                        className="px-2 py-0.5 rounded bg-white hover:bg-[#ede7db] text-[#00658d] font-mono-tag font-bold text-[11px] border border-[#5c554b] shadow-xs active:scale-95"
                        title="Recuperar 5 PV"
                      >
                        +5
                      </button>
                    </div>
                  </div>

                  {/* Progress gauge */}
                  <div className="w-full bg-[#ded7c8] h-2.5 rounded-full overflow-hidden border border-[#5c554b]/30">
                    <div
                      className={`h-full transition-all duration-300 ${
                        pvPercent <= 25
                          ? 'bg-red-500'
                          : pvPercent <= 50
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pvPercent}%` }}
                    />
                  </div>

                  {/* Level Controls (0 a 10) & Digievolve Progression */}
                  <div className="pt-2.5 mt-1 border-t border-[#ded7c8] flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-500 fill-amber-400" />
                        <span className="text-xs font-mono-tag font-bold text-[#24201c] flex items-center gap-1.5">
                          <span>Nível de Digievolução:</span>
                          <span className="text-amber-700 font-black text-sm">
                            {tamer.level ?? 0}
                          </span>
                          <span className="text-[#8e8477] font-normal text-xs">/ 10</span>
                        </span>
                      </div>

                      {/* Level Stepper Buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled);
                            onUpdateLevel?.(tamer.id, -1);
                          }}
                          disabled={(tamer.level ?? 0) <= 0}
                          className="w-7 h-7 rounded bg-white hover:bg-[#ede7db] disabled:opacity-40 disabled:cursor-not-allowed text-[#24201c] font-mono-tag font-bold text-sm flex items-center justify-center border border-[#5c554b] shadow-xs active:scale-95 cursor-pointer"
                          title="Diminuir nível (-1)"
                        >
                          -1
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled);
                            onUpdateLevel?.(tamer.id, 1);
                          }}
                          className="px-2.5 h-7 rounded bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-600 font-mono-tag font-bold text-xs flex items-center justify-center shadow-xs active:scale-95 cursor-pointer gap-1"
                          title="Aumentar nível (+1) • Ao chegar a 10 Digievolui!"
                        >
                          <Zap className="w-3 h-3 fill-amber-500" />
                          +1 Nível
                        </button>
                      </div>
                    </div>

                    {/* 10 Clickable Level Ticks */}
                    <div className="flex items-center gap-1 pt-0.5">
                      {Array.from({ length: 10 }).map((_, idx) => {
                        const isFilled = (tamer.level ?? 0) > idx;
                        const targetLvl = idx + 1;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              playTactileClick(soundEnabled);
                              onUpdateLevel?.(tamer.id, targetLvl, true);
                            }}
                            className={`flex-1 h-3.5 rounded transition-all cursor-pointer flex items-center justify-center text-[9px] font-mono-tag font-bold border ${
                              isFilled
                                ? targetLvl === 10
                                  ? 'bg-amber-500 border-amber-600 text-white shadow-[0_0_8px_#f59e0b]'
                                  : 'bg-amber-400 border-amber-500 text-amber-950'
                                : 'bg-[#ded7c8] border-[#c4bcae] text-[#8e8477] hover:bg-[#eae4d8]'
                            }`}
                            title={`Definir Nível para ${targetLvl}`}
                          >
                            {targetLvl}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-tag text-[#8e8477]">
                      <span>Nível 0 (Inicial)</span>
                      <span className="text-amber-600 font-bold">Nível 10 = DIGIEVOLUÇÃO</span>
                    </div>
                  </div>
                </div>

                {/* Summary of Arena Rolls (Last transmission from this Tamer) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Last Transmission summary */}
                  <div className="bg-white p-3 rounded-lg border border-[#cfc5b8] flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between border-b border-[#ede7db] pb-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-mono-tag font-bold text-[#5c554b]">
                        <Activity className="w-3.5 h-3.5 text-[#00658d]" />
                        <span>ÚLTIMA ROLAGEM NA ARENA</span>
                      </div>
                      {lastRollItem && (
                        <span className="text-[10px] font-mono-tag text-[#8e8477]">
                          {lastRollItem.timestamp}
                        </span>
                      )}
                    </div>

                    {lastRollItem ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-mono-tag text-[#5c554b]">
                              Dados:
                            </span>
                            <div className="flex items-center gap-1">
                              {lastRollItem.diceValues.map((v, idx) => (
                                <MiniDice key={idx} value={v} />
                              ))}
                            </div>
                            {lastRollItem.modifier !== 'normal' && (
                              <span className="text-[10px] font-mono-tag px-1 py-0.5 rounded bg-[#f5edde] border border-[#cfc5b8] text-[#5c554b]">
                                {lastRollItem.modifier}
                              </span>
                            )}
                          </div>
                          <span
                            className={`text-[10px] font-mono-tag font-bold px-1.5 py-0.5 rounded uppercase tracking-wider w-fit ${
                              lastRollItem.outcomeType === 'critico'
                                ? 'bg-[#c6e7ff] text-[#004c6b]'
                                : lastRollItem.outcomeType === 'falha'
                                ? 'bg-[#ffdad6] text-[#ba1a1a]'
                                : 'bg-[#ffdcbc] text-[#895100]'
                            }`}
                          >
                            {lastRollItem.outcomeLabel}
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-[10px] font-mono-tag text-[#8e8477] block">
                            Total
                          </span>
                          <span className="text-xl font-display font-black text-[#24201c]">
                            {lastRollItem.total}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2 text-xs font-mono-tag text-[#8e8477] italic text-center">
                        Nenhum dado rolado por este Tamer nesta sessão.
                      </div>
                    )}
                  </div>

                  {/* Battle Stats summary & Arena Quick Launcher */}
                  <div className="bg-white p-3 rounded-lg border border-[#cfc5b8] flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between border-b border-[#ede7db] pb-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-mono-tag font-bold text-[#5c554b]">
                        <TrendingUp className="w-3.5 h-3.5 text-[#f33509]" />
                        <span>ESTATÍSTICAS DA SESSÃO</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-around gap-2 text-center py-1">
                      <div>
                        <span className="text-xs font-mono-tag text-emerald-700 font-bold block">
                          Críticos
                        </span>
                        <span className="text-base font-display font-black text-emerald-800">
                          {criticals}
                        </span>
                      </div>
                      <div className="h-6 w-px bg-[#ede7db]"></div>
                      <div>
                        <span className="text-xs font-mono-tag text-red-600 font-bold block">
                          Falhas
                        </span>
                        <span className="text-base font-display font-black text-red-700">
                          {failures}
                        </span>
                      </div>
                      <div className="h-6 w-px bg-[#ede7db]"></div>
                      <div>
                        <span className="text-xs font-mono-tag text-[#5c554b] font-bold block">
                          Total
                        </span>
                        <span className="text-base font-display font-black text-[#24201c]">
                          {totalRolls}
                        </span>
                      </div>
                    </div>

                    {/* Action button: Roll with this Tamer in the Battle Arena */}
                    <button
                      onClick={() => {
                        playTactileClick(soundEnabled);
                        onSelectActiveTamer(tamer.id);
                        onGoToRoll();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-1.5 px-3 rounded-md bg-[#ffdcbc] hover:bg-[#ffb86b] text-[#683d00] border border-[#ffb86b] font-display font-bold text-xs tactile-btn transition-colors"
                    >
                      <Dices className="w-3.5 h-3.5" />
                      <span>Rolar Dados na Arena com {tamer.name}</span>
                      <ArrowRight className="w-3 h-3 ml-auto" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
