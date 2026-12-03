import React, { useState } from 'react';
import {
  Skull,
  Swords,
  Heart,
  Plus,
  Minus,
  X,
  Minimize2,
  Maximize2,
  RotateCcw,
  Sparkles,
  Flame,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Edit3,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BossEncounter } from '../types';
import { BOSS_PRESETS, BossPreset } from '../data/bossPresets';
import { playTactileClick, playDamageSound, playHealSound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { AnimatedNumber } from './AnimatedNumber';

interface BossBattleWindowProps {
  isOpen: boolean;
  onClose: () => void;
  boss: BossEncounter;
  onUpdateBoss: (updated: BossEncounter) => void;
  soundEnabled: boolean;
  onLogCombat?: (text: string, type: 'attack' | 'damage' | 'heal' | 'critical' | 'info') => void;
}

export const BossBattleWindow: React.FC<BossBattleWindowProps> = ({
  isOpen,
  onClose,
  boss,
  onUpdateBoss,
  soundEnabled,
  onLogCombat,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isChangingBoss, setIsChangingBoss] = useState(false);
  const [customNameInput, setCustomNameInput] = useState('');
  const [customMaxPvInput, setCustomMaxPvInput] = useState(boss.maxPv.toString());
  const [isEditingCustom, setIsEditingCustom] = useState(false);
  const [recentDamageFlash, setRecentDamageFlash] = useState(false);

  if (!isOpen) return null;

  const currentPv = boss.currentPv;
  const maxPv = Math.max(1, boss.maxPv);
  const pvPercentage = Math.max(0, Math.min(100, Math.round((currentPv / maxPv) * 100)));
  const isDefeated = currentPv <= 0;
  const isCritical = currentPv > 0 && pvPercentage <= 25;
  const isWarning = currentPv > 0 && pvPercentage > 25 && pvPercentage <= 50;

  const triggerDamageFlash = () => {
    setRecentDamageFlash(true);
    setTimeout(() => setRecentDamageFlash(false), 450);
  };

  const handleAdjustPv = (delta: number) => {
    playTactileClick(soundEnabled);
    const newPv = Math.max(0, Math.min(boss.maxPv * 2, boss.currentPv + delta));
    const wasDefeated = boss.isDefeated;
    const nowDefeated = newPv <= 0;

    if (delta < 0) {
      playDamageSound(soundEnabled);
      triggerDamageFlash();
    } else if (delta > 0) {
      playHealSound(soundEnabled);
    }

    onUpdateBoss({
      ...boss,
      currentPv: newPv,
      isDefeated: nowDefeated,
    });

    // Audio & Confetti on defeat
    if (nowDefeated && !wasDefeated) {
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ba1a1a', '#f33509', '#ffd700', '#ffffff'],
      });
      onLogCombat?.(
        `🏆 VITÓRIA DIGITAL! O Boss ${boss.name} (${boss.digimonName}) foi totalmente derrotado pelos Tamers!`,
        'critical'
      );
    } else if (delta < 0) {
      onLogCombat?.(
        `💥 DANO AO BOSS! ${boss.digimonName} sofreu ${Math.abs(delta)} de dano! (PV: ${newPv}/${boss.maxPv})`,
        'damage'
      );
    } else if (delta > 0) {
      onLogCombat?.(
        `💚 RECUPERAÇÃO DO BOSS! ${boss.digimonName} regenerou +${delta} de PV. (PV: ${newPv}/${boss.maxPv})`,
        'heal'
      );
    }
  };

  const handleSelectPreset = (preset: BossPreset) => {
    playTactileClick(soundEnabled);
    onUpdateBoss({
      id: preset.id,
      name: preset.name,
      digimonName: preset.digimonName,
      stage: preset.stage,
      currentPv: preset.defaultPv,
      maxPv: preset.defaultPv,
      badgeColor: preset.badgeColor,
      description: preset.description,
      avatarUrl: preset.avatarUrl,
      isDefeated: false,
    });
    setCustomMaxPvInput(preset.defaultPv.toString());
    setIsChangingBoss(false);
    onLogCombat?.(
      `⚠️ ALERTA DE COMBATE! Um novo Boss surgiu na Arena: ${preset.name} (${preset.digimonName} - ${preset.defaultPv} PV)!`,
      'info'
    );
  };

  const handleResetBoss = () => {
    playTactileClick(soundEnabled);
    onUpdateBoss({
      ...boss,
      currentPv: boss.maxPv,
      isDefeated: false,
    });
    onLogCombat?.(
      `🔄 REINÍCIO DA BATALHA! O Boss ${boss.digimonName} teve seu PV totalmente restaurado para ${boss.maxPv}!`,
      'heal'
    );
  };

  const handleSaveCustomBoss = (e: React.FormEvent) => {
    e.preventDefault();
    playTactileClick(soundEnabled);
    const parsedPv = Math.max(1, parseInt(customMaxPvInput, 10) || 50);
    const name = customNameInput.trim() || boss.name;

    onUpdateBoss({
      ...boss,
      name,
      digimonName: name,
      maxPv: parsedPv,
      currentPv: parsedPv,
      isDefeated: false,
    });
    setIsEditingCustom(false);
    setIsChangingBoss(false);
  };

  return (
    <div
      id="boss-battle-non-blocking-dock"
      className="fixed z-40 pointer-events-none inset-x-0 bottom-20 sm:bottom-6 sm:right-6 sm:left-auto flex justify-center sm:justify-end px-2.5 sm:px-0"
    >
      <motion.div
        layout
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className={`pointer-events-auto bg-[#1a1412] text-white border-2 rounded-xl shadow-2xl overflow-hidden font-body transition-all duration-200 ${
          isDefeated
            ? 'border-zinc-500 shadow-zinc-900/50'
            : isCritical
            ? 'border-red-500 shadow-red-900/40 ring-2 ring-red-500/50'
            : 'border-[#f33509] shadow-[0_10px_35px_rgba(243,53,9,0.35)]'
        } ${isMinimized ? 'w-full max-w-sm' : 'w-full max-w-md'}`}
      >
        {/* Top Header Bar */}
        <div
          className={`px-3 py-2 border-b flex items-center justify-between gap-2 select-none ${
            isDefeated
              ? 'bg-zinc-800/90 border-zinc-700 text-zinc-300'
              : 'bg-gradient-to-r from-[#2c100c] via-[#1f1614] to-[#120b0a] border-[#5c221a] text-white'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`p-1 rounded-md shrink-0 border ${
                isDefeated
                  ? 'bg-zinc-700 border-zinc-600 text-zinc-400'
                  : 'bg-[#f33509] border-red-400 text-white shadow-xs'
              }`}
            >
              {isDefeated ? (
                <Skull className="w-4 h-4" />
              ) : (
                <Swords className="w-4 h-4 animate-pulse" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-display font-black text-xs sm:text-sm tracking-wide text-red-200 truncate uppercase">
                  {boss.digimonName}
                </span>
                <span
                  className={`text-[9px] font-mono-tag font-bold px-1.5 py-0.2 rounded ${
                    isDefeated
                      ? 'bg-zinc-700 text-zinc-300'
                      : isCritical
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-[#ba1a1a]/80 text-red-100'
                  }`}
                >
                  {isDefeated ? 'DERROTADO' : boss.stage || 'BOSS'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick window controls (Minimize / Close) */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Quick PV Counter in Header when minimized */}
                {isMinimized && (
                  <span
                    className={`text-xs font-mono-tag font-bold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                      isDefeated
                        ? 'bg-zinc-700 text-zinc-300 border-zinc-600'
                        : isCritical
                        ? 'bg-red-950 text-red-300 border-red-600'
                        : 'bg-[#2a1714] text-amber-300 border-[#702920]'
                    }`}
                  >
                    <AnimatedNumber value={currentPv} duration={500} />/{maxPv} PV ({pvPercentage}%)
                  </span>
                )}

            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                setIsMinimized(!isMinimized);
              }}
              className="p-1 rounded hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              title={isMinimized ? 'Expandir painel do Boss' : 'Minimizar para barra compacta'}
              aria-label={isMinimized ? 'Expandir' : 'Minimizar'}
            >
              {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="p-1 rounded hover:bg-red-600/30 text-zinc-300 hover:text-red-300 transition-colors"
              title="Fechar janela da batalha (pode ser reaberta a qualquer momento)"
              aria-label="Fechar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Minimized Fast Controls Row */}
        {isMinimized && (
          <div className="p-2.5 bg-[#120d0c] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-zinc-400 font-mono-tag">Controle de PV:</span>
              <button
                onClick={() => handleAdjustPv(-1)}
                className="w-7 h-7 rounded bg-[#2b1613] hover:bg-red-900 border border-[#782c23] text-red-300 font-black text-sm flex items-center justify-center transition-colors active:scale-95"
                title="-1 PV"
              >
                -1
              </button>
              <button
                onClick={() => handleAdjustPv(-5)}
                className="px-2 h-7 rounded bg-[#3d1813] hover:bg-red-900 border border-[#943125] text-red-200 font-mono-tag font-bold text-xs flex items-center justify-center transition-colors active:scale-95"
                title="-5 PV"
              >
                -5
              </button>
              <button
                onClick={() => handleAdjustPv(1)}
                className="w-7 h-7 rounded bg-[#132715] hover:bg-green-900 border border-[#2b592f] text-green-300 font-black text-sm flex items-center justify-center transition-colors active:scale-95"
                title="+1 PV"
              >
                +1
              </button>
            </div>

            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                setIsMinimized(false);
              }}
              className="text-[11px] font-display font-bold text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>Ver Detalhes</span>
              <ChevronUp className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Expanded Full Control Body */}
        <AnimatePresence>
          {!isMinimized && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-3.5 sm:p-4 flex flex-col gap-3.5 overflow-hidden"
            >
              {/* Boss Presentation Card */}
              <div
                className={`relative rounded-xl p-3 border transition-colors ${
                  recentDamageFlash
                    ? 'bg-red-900/60 border-red-500 ring-2 ring-red-400'
                    : isDefeated
                    ? 'bg-zinc-900/90 border-zinc-700'
                    : 'bg-[#241a17] border-[#4a2e28]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Boss Avatar Image */}
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-lg border-2 p-0.5 shrink-0 overflow-hidden relative flex items-center justify-center shadow-md ${
                      isDefeated
                        ? 'border-zinc-600 bg-zinc-800'
                        : 'border-[#f33509] bg-[#140b09]'
                    }`}
                  >
                    {boss.avatarUrl ? (
                      <img
                        src={boss.avatarUrl}
                        alt={boss.digimonName}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover object-top rounded ${isDefeated ? 'grayscale opacity-60' : ''}`}
                      />
                    ) : (
                      <Skull className={`w-8 h-8 ${isDefeated ? 'text-zinc-500' : 'text-[#f33509]'}`} />
                    )}

                    {isDefeated && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <Skull className="w-6 h-6 text-red-500 animate-bounce" />
                      </div>
                    )}
                  </div>

                  {/* Boss Title & Description */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display font-black text-sm sm:text-base text-white truncate">
                        {boss.name}
                      </h3>
                      <button
                        onClick={() => {
                          playTactileClick(soundEnabled);
                          setIsChangingBoss(!isChangingBoss);
                        }}
                        className="text-[10px] font-mono-tag text-amber-400 hover:text-amber-300 underline flex items-center gap-1 shrink-0"
                        title="Trocar o Boss ou escolher outro Digimon"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Trocar Boss</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5 leading-snug">
                      {boss.description || `Um formidável adversário ${boss.stage} desafiando todos os Tamers.`}
                    </p>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-[10px] font-mono-tag bg-black/40 text-zinc-300 px-2 py-0.5 rounded border border-white/10">
                        {boss.digimonName}
                      </span>
                      {isCritical && !isDefeated && (
                        <span className="text-[10px] font-mono-tag bg-red-950 text-red-300 px-1.5 py-0.2 rounded border border-red-700 animate-pulse flex items-center gap-1">
                          <Flame className="w-3 h-3 fill-red-500" />
                          <span>PERIGO CRÍTICO</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Victory state banner */}
                {isDefeated && (
                  <div className="mt-3 p-2 rounded-lg bg-zinc-800 border border-zinc-600 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-zinc-200">
                      <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                      <span className="text-xs font-display font-black text-amber-300">
                        INIMIGO DERROTADO!
                      </span>
                    </div>
                    <button
                      onClick={handleResetBoss}
                      className="px-2.5 py-1 text-xs font-mono-tag font-bold bg-[#f33509] hover:bg-[#d42d07] text-white rounded border border-red-300 transition-colors flex items-center gap-1 active:scale-95"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Ressuscitar</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Boss Selector Panel (if open) */}
              {isChangingBoss && (
                <div className="bg-[#181110] border border-[#522a23] rounded-xl p-3 flex flex-col gap-2.5 max-h-72 overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <span className="text-xs font-mono-tag font-bold text-amber-300 uppercase">
                      Escolha o Boss da Batalha:
                    </span>
                    <button
                      onClick={() => setIsChangingBoss(false)}
                      className="text-zinc-400 hover:text-white text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 1. Requested Boss Presets */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono-tag text-zinc-400 font-bold flex items-center justify-between">
                      <span>Chefes Principais (10 Opções):</span>
                      <span className="text-amber-400 text-[9px]">Clique para selecionar</span>
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {BOSS_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => handleSelectPreset(preset)}
                          className={`text-left p-2 rounded-lg border transition-all flex items-center gap-2 ${
                            boss.digimonName === preset.digimonName
                              ? 'bg-red-950/90 border-red-500 text-white shadow-md ring-1 ring-red-500'
                              : 'bg-black/40 hover:bg-black/60 border-white/15 text-zinc-300 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="w-8 h-8 rounded bg-zinc-800 overflow-hidden shrink-0 border border-white/20">
                            <img
                              src={preset.avatarUrl}
                              alt={preset.digimonName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-display font-bold block truncate text-zinc-100">
                              {preset.name}
                            </span>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="text-[10px] font-mono-tag font-bold text-amber-400 bg-black/50 px-1 py-0.2 rounded border border-amber-500/30">
                                {preset.defaultPv} PV
                              </span>
                              <span className="text-[9px] font-mono-tag text-zinc-400 truncate">
                                {preset.stage.split(' ')[0]}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Custom Name & PV Input */}
                  <div className="pt-1 border-t border-white/10">
                    {!isEditingCustom ? (
                      <button
                        onClick={() => setIsEditingCustom(true)}
                        className="text-xs font-mono-tag text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Criar Boss Personalizado com PV Customizado...</span>
                      </button>
                    ) : (
                      <form onSubmit={handleSaveCustomBoss} className="flex flex-col gap-2 mt-1">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Nome do Boss (ex: VenomMyotismon X)"
                            value={customNameInput}
                            onChange={(e) => setCustomNameInput(e.target.value)}
                            className="flex-1 bg-black/60 border border-white/20 rounded px-2 py-1 text-xs text-white"
                          />
                          <input
                            type="number"
                            placeholder="PV Max"
                            value={customMaxPvInput}
                            onChange={(e) => setCustomMaxPvInput(e.target.value)}
                            className="w-20 bg-black/60 border border-white/20 rounded px-2 py-1 text-xs text-white text-center font-mono-tag"
                            min="1"
                            max="999"
                          />
                        </div>
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsEditingCustom(false)}
                            className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-xs"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-0.5 rounded bg-[#f33509] text-white text-xs font-bold"
                          >
                            Aplicar
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* Health Bar (RPG Style Boss Meter) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-mono-tag font-bold">
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    <Heart className={`w-3.5 h-3.5 ${isDefeated ? 'text-zinc-500' : 'text-red-500 fill-red-500 animate-pulse'}`} />
                    <span>ENERGIA VITAL (PV):</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm sm:text-base font-display font-black tracking-tight inline-flex items-center gap-1 ${
                        isDefeated
                          ? 'text-zinc-500'
                          : isCritical
                          ? 'text-red-400'
                          : isWarning
                          ? 'text-yellow-400'
                          : 'text-green-400'
                      }`}
                    >
                      <AnimatedNumber value={currentPv} duration={500} /> <span className="text-xs text-zinc-500 font-normal">/ {maxPv} PV</span>
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono-tag">({pvPercentage}%)</span>
                  </div>
                </div>

                {/* Progress Bar Gauge */}
                <div className="w-full bg-[#120908] h-4 rounded-full p-0.5 border border-[#522923] overflow-hidden shadow-inner relative">
                  <motion.div
                    className={`h-full rounded-full transition-all duration-300 relative ${
                      isDefeated
                        ? 'bg-zinc-700'
                        : isCritical
                        ? 'bg-gradient-to-r from-red-700 to-red-500'
                        : isWarning
                        ? 'bg-gradient-to-r from-amber-600 to-yellow-500'
                        : 'bg-gradient-to-r from-green-600 to-emerald-400'
                    }`}
                    style={{ width: `${pvPercentage}%` }}
                  >
                    <div className="absolute inset-0 bg-white/15 animate-pulse rounded-full" />
                  </motion.div>
                </div>
              </div>

              {/* Tactical PV Controls: -1, +1 (equal to tamers) and -5, +5, -10, +10 */}
              <div className="flex flex-col gap-2 pt-1 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono-tag text-zinc-400 uppercase">
                    Ajustar Pontos de Vida (PV):
                  </span>
                  <button
                    onClick={handleResetBoss}
                    className="text-[10px] font-mono-tag text-zinc-400 hover:text-white flex items-center gap-1 transition-colors"
                    title="Restaurar PV do Boss para o máximo"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Restaurar PV</span>
                  </button>
                </div>

                {/* Primary -1 and +1 Buttons (equal to tamers) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleAdjustPv(-1)}
                    className="py-2 px-3 rounded-lg bg-[#3a1510] hover:bg-[#521c16] active:bg-[#6e231b] border-2 border-[#822a20] text-red-200 font-display font-black text-sm flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-98"
                    title="Causar 1 de dano ao Boss (igual aos Tamers)"
                  >
                    <Minus className="w-4 h-4 text-red-400" />
                    <span>DANO -1 PV</span>
                  </button>

                  <button
                    onClick={() => handleAdjustPv(1)}
                    className="py-2 px-3 rounded-lg bg-[#142e18] hover:bg-[#1b3d20] active:bg-[#25522b] border-2 border-[#2b592f] text-green-200 font-display font-black text-sm flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-98"
                    title="Curar 1 de PV do Boss (igual aos Tamers)"
                  >
                    <Plus className="w-4 h-4 text-green-400" />
                    <span>CURA +1 PV</span>
                  </button>
                </div>

                {/* Quick Tactical Attack Hit Buttons: -5, -10, +5, +10 */}
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => handleAdjustPv(-5)}
                    className="py-1 px-1 rounded bg-[#2c100c] hover:bg-red-950 border border-[#6b231a] text-red-300 font-mono-tag font-bold text-xs transition-colors active:scale-95"
                    title="Golpe de 5 de dano"
                  >
                    -5 PV
                  </button>
                  <button
                    onClick={() => handleAdjustPv(-10)}
                    className="py-1 px-1 rounded bg-[#45120d] hover:bg-red-900 border border-[#94271c] text-red-200 font-mono-tag font-bold text-xs transition-colors active:scale-95"
                    title="Super Golpe de 10 de dano"
                  >
                    -10 PV
                  </button>
                  <button
                    onClick={() => handleAdjustPv(5)}
                    className="py-1 px-1 rounded bg-[#102413] hover:bg-green-950 border border-[#214a26] text-green-300 font-mono-tag font-bold text-xs transition-colors active:scale-95"
                    title="Regeneração de 5 de PV"
                  >
                    +5 PV
                  </button>
                  <button
                    onClick={() => handleAdjustPv(10)}
                    className="py-1 px-1 rounded bg-[#15331a] hover:bg-green-900 border border-[#2e6334] text-green-200 font-mono-tag font-bold text-xs transition-colors active:scale-95"
                    title="Regeneração de 10 de PV"
                  >
                    +10 PV
                  </button>
                </div>
              </div>

              {/* Bottom Actions Row */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                <span className="text-[11px] text-zinc-400 font-mono-tag">
                  Status: {isDefeated ? 'Derrotado' : 'Em Combate'}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      setIsMinimized(true);
                    }}
                    className="text-zinc-400 hover:text-white underline text-[11px] font-mono-tag"
                  >
                    Minimizar
                  </button>
                  <button
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono-tag text-[11px] border border-zinc-600 transition-colors"
                  >
                    Encerrar Batalha
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
