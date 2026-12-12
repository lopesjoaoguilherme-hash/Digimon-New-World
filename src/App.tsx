import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { SpotifyBanner } from './components/SpotifyBanner';
import { TamersBar } from './components/TamersBar';
import { DiceControls } from './components/DiceControls';
import { BattleArena } from './components/BattleArena';
import { BigRollButton } from './components/BigRollButton';
import { HistorySection } from './components/HistorySection';
import { CombatLogPanel } from './components/CombatLogPanel';
import { BottomNav } from './components/BottomNav';
import { ImageLinksModal } from './components/ImageLinksModal';
import { TamerEditModal } from './components/TamerEditModal';
import { TamersView } from './components/TamersView';
import { DigivolveButton } from './components/DigivolveButton';
import { DigivolutionPlayer } from './components/DigivolutionPlayer';
import { SettingsModal } from './components/SettingsModal';
import { BossBattleWindow } from './components/BossBattleWindow';
import { DigievolveTypewriterAnimation } from './components/DigievolveTypewriterAnimation';
import { LegalModal } from './components/LegalModal';
import { ManualModal } from './components/ManualModal';
import { OfflineIndicator } from './components/PWAControls';
import { Tamer, DiceCount, ModifierType, RollHistoryItem, ActiveTab, CombatLogEntry, BossEncounter, CombatLogType } from './types';
import { INITIAL_TAMERS, INITIAL_HISTORY } from './utils/defaults';
import { INITIAL_BOSS, BOSS_PRESETS } from './data/bossPresets';
import { playDiceRollSound, playDiceHitSound, playExplodingDiceSound } from './utils/audio';
import { resolveDirectImageUrl } from './utils/imageUrl';

export default function App() {
  // Persistence state
  const [tamers, setTamers] = useState<Tamer[]>(() => {
    try {
      const saved = localStorage.getItem('digimon_tamers');
      if (saved) {
        const parsed: Tamer[] = JSON.parse(saved);
        return parsed.map((t) => {
          let avatar = t.avatarUrl;
          // Ensure all attached avatars are identical to attachments (not cropped _head.png)
          if (avatar && avatar.includes('_head.png')) {
            avatar = avatar.replace('_head.png', '.png');
          }
          if (t.id === 'tamer-1' && (!avatar || avatar.includes('unsplash') || avatar.includes('cults3d'))) {
            avatar = '/avatars/personagem_6_taichi.png';
          }
          if (t.id === 'tamer-2' && (!avatar || avatar.includes('unsplash'))) {
            avatar = '/avatars/personagem_1_yamato.png';
          }
          if (t.id === 'tamer-3' && (!avatar || avatar.includes('unsplash'))) {
            avatar = '/avatars/personagem_7_takeru.png';
          }
          let stage = t.digimonStage;
          if (!stage || stage.includes('Baby') || stage.includes('Bebê') || stage === 'Rookie') {
            stage = 'Rookie (Criança)';
          }
          let crest = t.crest;
          if (crest) {
            if (crest.includes('Coragem')) crest = 'Brasão da Coragem';
            else if (crest.includes('Amizade')) crest = 'Brasão da Amizade';
            else if (crest.includes('Amor')) crest = 'Brasão do Amor';
            else if (crest.includes('Conhecimento') || crest.includes('Sabedoria')) crest = 'Brasão do Conhecimento/ Sabedoria';
            else if (crest.includes('Sinceridade') || crest.includes('Pureza')) crest = 'Brasão da Sinceridade / Pureza';
            else if (crest.includes('Confiabilidade') || crest.includes('Honestidade') || crest.includes('Confiança') || crest.includes('Fidelidade')) crest = 'Brasão da Confiabilidade / Honestidade';
            else if (crest.includes('Esperança')) crest = 'Brasão da Esperança';
            else if (crest.includes('Luz')) crest = 'Brasão da Luz';
          } else {
            crest = 'Brasão da Coragem';
          }
          let digi = t.digimonName;
          if (digi) {
            if (digi.includes('Biyomon') || digi.includes('Piyomon')) digi = 'Biyomon';
            else if (digi.includes('Tailmon') || digi.includes('Gatomon')) digi = 'Tailmon';
            else if (digi === 'Digimon') digi = 'Agumon';
          } else {
            digi = 'Agumon';
          }
          return {
            ...t,
            avatarUrl: avatar,
            digimonStage: stage,
            crest: crest,
            digimonName: digi,
            level: typeof t.level === 'number' ? Math.max(0, Math.min(10, t.level)) : 0,
          };
        });
      }
      return INITIAL_TAMERS;
    } catch {
      return INITIAL_TAMERS;
    }
  });

  const [activeTamerId, setActiveTamerId] = useState<string>(() => {
    return tamers[0]?.id || 'tamer-1';
  });

  const [history, setHistory] = useState<RollHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('digimon_roll_history');
      return saved ? JSON.parse(saved) : INITIAL_HISTORY;
    } catch {
      return INITIAL_HISTORY;
    }
  });

  const [diceCount, setDiceCount] = useState<DiceCount>(1);
  const [modifier, setModifier] = useState<ModifierType>('normal');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('rolar');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('digimon_dark_mode') === 'true';
  });

  // Direct image links customizations
  const [arenaBackgroundUrl, setArenaBackgroundUrl] = useState<string>(() => {
    return localStorage.getItem('digimon_arena_bg') || '';
  });
  const [customLogoUrl, setCustomLogoUrl] = useState<string>(() => {
    const saved = localStorage.getItem('digimon_logo_url');
    if (!saved || saved === '' || saved.includes('favicon')) {
      return '/logo.png';
    }
    return saved;
  });
  const [spotifyUrl, setSpotifyUrl] = useState<string>(() => {
    const saved = localStorage.getItem('digimon_spotify_url');
    if (
      !saved ||
      saved === 'https://open.spotify.com/playlist/37i9dQZF1DXdLEN7aqioXM' ||
      saved.includes('1V7iSndQG8HzefXOXKcG7Z')
    ) {
      return '';
    }
    return saved;
  });

  // Current arena dice state
  const [diceValues, setDiceValues] = useState<number[]>([6]);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [lastOutcome, setLastOutcome] = useState<{
    type: 'critico' | 'falha' | 'padrao' | 'vantagem';
    label: string;
  }>({
    type: 'critico',
    label: '1D6 • Sucesso Crítico',
  });

  // Modals state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const p = window.location.pathname.replace(/\/+$/, '');
    return p === '/privacidade' || p === '/excluir-conta';
  });
  const [legalInitialTab, setLegalInitialTab] = useState<'privacidade' | 'legal' | 'termos'>('privacidade');
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [editingTamer, setEditingTamer] = useState<Tamer | null>(null);
  const [isDigivolving, setIsDigivolving] = useState<boolean>(false);

  // Digievolving state triggered when reaching level 10
  const [digievolvingTamer, setDigievolvingTamer] = useState<{
    id: string;
    tamerName: string;
    digimonName: string;
    avatarUrl?: string;
  } | null>(null);

  // Auto-roll mode and turn timer settings
  const [autoRollOnTurnChange, setAutoRollOnTurnChange] = useState<boolean>(() => {
    return localStorage.getItem('digimon_auto_roll_turn') === 'true';
  });
  const [turnTimerDuration, setTurnTimerDuration] = useState<number>(() => {
    const saved = localStorage.getItem('digimon_timer_duration');
    return saved ? Number(saved) : 120; // 2 minutes default
  });
  const [explodingDice, setExplodingDice] = useState<boolean>(() => {
    return localStorage.getItem('digimon_exploding_dice') === 'true';
  });

  // Boss Battle state
  const [isBossBattleOpen, setIsBossBattleOpen] = useState<boolean>(() => {
    return localStorage.getItem('digimon_boss_open') === 'true';
  });
  const [boss, setBoss] = useState<BossEncounter>(() => {
    try {
      const saved = localStorage.getItem('digimon_current_boss');
      if (saved) {
        const parsed: BossEncounter = JSON.parse(saved);
        const matchingPreset = BOSS_PRESETS.find(
          (p) =>
            p.digimonName.toLowerCase() === parsed.digimonName?.toLowerCase() ||
            p.name.toLowerCase() === parsed.name?.toLowerCase() ||
            p.id === parsed.id ||
            (p.id === 'boss-alphamon' && (parsed.id === 'boss-aphamon' || parsed.digimonName?.toLowerCase() === 'aphamon'))
        );
        if (matchingPreset) {
          return {
            ...parsed,
            name: matchingPreset.name,
            digimonName: matchingPreset.digimonName,
            stage: matchingPreset.stage,
            maxPv: matchingPreset.defaultPv,
            currentPv: Math.min(parsed.currentPv, matchingPreset.defaultPv),
            badgeColor: matchingPreset.badgeColor,
            avatarUrl: matchingPreset.avatarUrl,
          };
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BOSS;
  });

  // Combat narrative logs state
  const [combatLogs, setCombatLogs] = useState<CombatLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem('digimon_combat_logs');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return [
      {
        id: 'log-init-1',
        timestamp: timeStr,
        tamerName: 'Sistema',
        text: 'Sessão de combate iniciada na Arena Digital.',
        type: 'info',
        dateCreated: Date.now() - 20000,
      },
      {
        id: 'log-init-2',
        timestamp: timeStr,
        tamerName: 'Taichi',
        text: 'Taichi e Agumon entraram em prontidão de combate!',
        type: 'attack',
        dateCreated: Date.now() - 10000,
      },
    ];
  });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('digimon_tamers', JSON.stringify(tamers));
  }, [tamers]);

  useEffect(() => {
    localStorage.setItem('digimon_roll_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('digimon_combat_logs', JSON.stringify(combatLogs));
  }, [combatLogs]);

  useEffect(() => {
    localStorage.setItem('digimon_arena_bg', arenaBackgroundUrl);
  }, [arenaBackgroundUrl]);

  useEffect(() => {
    localStorage.setItem('digimon_logo_url', customLogoUrl);
  }, [customLogoUrl]);

  useEffect(() => {
    localStorage.setItem('digimon_spotify_url', spotifyUrl);
  }, [spotifyUrl]);

  useEffect(() => {
    localStorage.setItem('digimon_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('digimon_auto_roll_turn', String(autoRollOnTurnChange));
  }, [autoRollOnTurnChange]);

  useEffect(() => {
    localStorage.setItem('digimon_timer_duration', String(turnTimerDuration));
  }, [turnTimerDuration]);

  useEffect(() => {
    localStorage.setItem('digimon_exploding_dice', String(explodingDice));
  }, [explodingDice]);

  useEffect(() => {
    localStorage.setItem('digimon_boss_open', String(isBossBattleOpen));
  }, [isBossBattleOpen]);

  useEffect(() => {
    localStorage.setItem('digimon_current_boss', JSON.stringify(boss));
  }, [boss]);

  const handleLogCombatFromBoss = (text: string, type: CombatLogType) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newEntry: CombatLogEntry = {
      id: `combat-boss-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: timeStr,
      tamerName: boss.name,
      text,
      type,
      dateCreated: Date.now(),
    };
    setCombatLogs((prev) => [newEntry, ...prev.slice(0, 49)]);
  };

  const activeTamer = tamers.find((t) => t.id === activeTamerId) || tamers[0];

  // Refs for tracking turn changes and executing auto-roll
  const prevActiveTamerRef = useRef<string | null>(null);
  const isFirstMountRef = useRef<boolean>(true);
  const handleRollDiceRef = useRef<(tamer?: Tamer) => void>(() => {});

  // Automatic Roll when turn changes
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      prevActiveTamerRef.current = activeTamerId;
      return;
    }

    if (prevActiveTamerRef.current !== activeTamerId) {
      const prevId = prevActiveTamerRef.current;
      prevActiveTamerRef.current = activeTamerId;

      if (autoRollOnTurnChange && prevId !== null) {
        const nextTamer = tamers.find((t) => t.id === activeTamerId) || tamers[0];
        if (nextTamer) {
          const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const autoNoticeLog: CombatLogEntry = {
            id: `autoroll-notice-${Date.now()}`,
            timestamp: timeStr,
            tamerId: nextTamer.id,
            tamerName: nextTamer.name,
            text: `⚡ ROLAGEM AUTOMÁTICA ATIVA: Turno alterado para ${nextTamer.name}. Rolando dados automaticamente na arena!`,
            type: 'info',
            dateCreated: Date.now(),
          };
          setCombatLogs((prev) => [autoNoticeLog, ...prev]);

          // Delay slightly so the turn shift is clearly visible before dice roll animation begins
          const rollTimer = setTimeout(() => {
            handleRollDiceRef.current(nextTamer);
          }, 350);

          return () => clearTimeout(rollTimer);
        }
      }
    }
  }, [activeTamerId, autoRollOnTurnChange, tamers]);

  // Rotate turn to next tamer
  const handleNextTurn = () => {
    const currentIndex = tamers.findIndex((t) => t.id === activeTamerId);
    const nextIndex = (currentIndex + 1) % tamers.length;
    setActiveTamerId(tamers[nextIndex].id);
  };

  // Add a new tamer (up to 5 limit as shown in UI)
  const handleAddTamer = () => {
    if (tamers.length >= 5) return;
    const nextNum = tamers.length + 1;
    const greekLetters = ['Alpha', 'Beta', 'Gama', 'Delta', 'Omega'];
    const newName = `Tamer ${greekLetters[nextNum - 1] || nextNum}`;

    const newTamer: Tamer = {
      id: `tamer-${Date.now()}`,
      name: newName,
      totalPts: 20,
      currentPv: 20,
      maxPv: 20,
      lastRoll: undefined,
      digimonName: 'Agumon',
      digimonStage: 'Rookie (Criança)',
      avatarUrl: '/avatars/personagem_6_taichi.png',
      crest: 'Brasão da Coragem',
    };

    setTamers([...tamers, newTamer]);
    setActiveTamerId(newTamer.id);
  };

  // Update Tamer PV
  const handleUpdatePv = (tamerId: string, delta: number) => {
    const target = tamers.find((t) => t.id === tamerId);
    if (target) {
      const updated = Math.max(0, Math.min(target.maxPv, target.currentPv + delta));
      if (updated !== target.currentPv) {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const isDamage = delta < 0;
        const amt = Math.abs(delta);
        let narrative = '';

        if (isDamage) {
          if (updated === 0) {
            narrative = `${target.name} sofreu ${amt} de dano fatal e caiu em combate! (0/${target.maxPv} PV)`;
          } else if (updated <= 5) {
            narrative = `${target.name} sofreu ${amt} de dano! Estado de perigo crítico (${updated}/${target.maxPv} PV).`;
          } else {
            narrative = `${target.name} sofreu ${amt} de dano (${updated}/${target.maxPv} PV).`;
          }
        } else {
          if (updated === target.maxPv) {
            narrative = `${target.name} recuperou +${amt} PV e restaurou a vida máxima! (${updated}/${target.maxPv} PV).`;
          } else {
            narrative = `${target.name} recuperou +${amt} PV (${updated}/${target.maxPv} PV).`;
          }
        }

        const newLog: CombatLogEntry = {
          id: `pv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: timeStr,
          tamerId: target.id,
          tamerName: target.name,
          text: narrative,
          type: isDamage ? 'damage' : 'heal',
          dateCreated: Date.now(),
        };

        setCombatLogs((prev) => [newLog, ...prev]);
      }
    }

    setTamers(
      tamers.map((t) => {
        if (t.id === tamerId) {
          const updated = Math.max(0, Math.min(t.maxPv, t.currentPv + delta));
          return { ...t, currentPv: updated };
        }
        return t;
      })
    );
  };

  // Update Tamer Digievolve Level (0 - 10)
  const handleUpdateLevel = (tamerId: string, deltaOrValue: number, isAbsolute: boolean = false) => {
    const target = tamers.find((t) => t.id === tamerId);
    if (!target) return;

    const currentLevel = target.level ?? 0;
    const targetLevel = isAbsolute
      ? Math.max(0, Math.min(10, deltaOrValue))
      : Math.max(0, Math.min(10, currentLevel + deltaOrValue));

    // When reaching level 10, trigger "DIGIEVOLUI" typewriter animation and reset level back to 0!
    if (targetLevel === 10) {
      setTamers((prev) =>
        prev.map((t) => (t.id === tamerId ? { ...t, level: 10 } : t))
      );

      setDigievolvingTamer({
        id: target.id,
        tamerName: target.name,
        digimonName: target.digimonName,
        avatarUrl: target.avatarUrl,
      });

      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const digiLog: CombatLogEntry = {
        id: `digievolve-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: timeStr,
        tamerId: target.id,
        tamerName: target.name,
        text: `⚡ DIGIEVOLUI! ${target.digimonName} alcançou o Nível 10! A energia digital atinge o ápice e o nível foi zerado.`,
        type: 'digivolve',
        dateCreated: Date.now(),
      };
      setCombatLogs((prev) => [digiLog, ...prev]);
      return;
    }

    // Normal level update (0 to 9)
    setTamers((prev) =>
      prev.map((t) => (t.id === tamerId ? { ...t, level: targetLevel } : t))
    );
  };

  const handleCompleteDigievolveAnimation = () => {
    if (digievolvingTamer) {
      const tamerId = digievolvingTamer.id;
      // Reset level to 0 as explicitly requested when closing the Digievolui window
      setTamers((prev) =>
        prev.map((t) => (t.id === tamerId ? { ...t, level: 0 } : t))
      );
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const resetLog: CombatLogEntry = {
        id: `digievolve-closed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: timeStr,
        tamerId: tamerId,
        tamerName: digievolvingTamer.tamerName,
        text: `⚡ DIGIEVOLUI concluído! Janela fechada e nível de ${digievolvingTamer.digimonName} zerado (0).`,
        type: 'digivolve',
        dateCreated: Date.now(),
      };
      setCombatLogs((prev) => [resetLog, ...prev]);
      setDigievolvingTamer(null);
    }
  };

  // Save Tamer edits
  const handleSaveTamer = (updatedTamer: Tamer) => {
    setTamers(tamers.map((t) => (t.id === updatedTamer.id ? updatedTamer : t)));
  };

  // Delete Tamer
  const handleDeleteTamer = (id: string) => {
    if (tamers.length <= 1) return;
    const updated = tamers.filter((t) => t.id !== id);
    setTamers(updated);
    if (activeTamerId === id) {
      setActiveTamerId(updated[0].id);
    }
  };

  // Roll Dice Engine
  const handleRollDice = (tamerToRoll?: Tamer) => {
    const targetTamer = tamerToRoll || activeTamer;
    if (isRolling || !targetTamer) return;

    setIsRolling(true);
    playDiceRollSound(soundEnabled);

    // Roll duration: 3D CSS rotation animation actively tumbles the dice cubes
    setTimeout(() => {
      // 1. Initial roll generation
      let initialValues = Array.from({ length: diceCount }, () => Math.floor(Math.random() * 6) + 1);

      // Advantage handling for initial dice
      if (modifier === 'vantagem') {
        initialValues = initialValues.map((v) => Math.max(v, Math.floor(Math.random() * 6) + 1));
      }

      // 2. Exploding Dice Engine: If active and any die is 6, roll an extra die recursively
      let finalValues = [...initialValues];
      let explodedCount = 0;

      if (explodingDice) {
        const queue = [...initialValues];
        let safetyLimit = 60; // Safeguard against astronomical improbable infinite loops

        while (queue.length > 0 && safetyLimit > 0) {
          safetyLimit--;
          const dieVal = queue.shift()!;
          if (dieVal === 6) {
            const extraDie = Math.floor(Math.random() * 6) + 1;
            finalValues.push(extraDie);
            queue.push(extraDie);
            explodedCount++;
          }
        }
      }

      // Modifier calculation
      let modNum = 0;
      if (modifier === '+1') modNum = 1;
      if (modifier === '+2') modNum = 2;

      const baseSum = finalValues.reduce((a, b) => a + b, 0);
      const totalResult = baseSum + modNum;

      // Determine outcome quality
      let outcomeType: 'critico' | 'falha' | 'padrao' | 'vantagem' = 'padrao';
      let outcomeLabel = `${diceCount}D6 • Padrão`;

      if (diceCount === 1) {
        if (initialValues[0] === 6 || explodedCount > 0) {
          outcomeType = 'critico';
          outcomeLabel = explodedCount > 0 ? `1D6 (+${explodedCount}💥) • Sucesso Explosivo` : '1D6 • Sucesso Crítico';
        } else if (initialValues[0] === 1) {
          outcomeType = 'falha';
          outcomeLabel = '1D6 • Falha Crítica';
        }
      } else {
        const sixes = finalValues.filter((v) => v === 6).length;
        const ones = finalValues.filter((v) => v === 1).length;

        if (explodedCount > 0) {
          outcomeType = 'critico';
          outcomeLabel = `${diceCount}D6 (+${explodedCount}💥) • ${explodedCount >= 2 ? 'Super Explosão Crítica' : 'Sucesso Explosivo'}`;
        } else if (sixes >= 2 || (diceCount <= 2 && sixes >= 1 && baseSum >= 10)) {
          outcomeType = 'critico';
          outcomeLabel = `${diceCount}D6 • Sucesso Crítico`;
        } else if (ones === diceCount) {
          outcomeType = 'falha';
          outcomeLabel = `${diceCount}D6 • Falha Crítica`;
        } else if (modifier === 'vantagem') {
          outcomeType = 'vantagem';
          outcomeLabel = `${diceCount}D6 • Vantagem`;
        }
      }

      setDiceValues(finalValues);
      setLastOutcome({ type: outcomeType, label: outcomeLabel });
      setIsRolling(false);

      // Audio & Visual celebratory feedback
      const isCritical = outcomeType === 'critico';
      const isFailure = outcomeType === 'falha';

      if (explodedCount > 0) {
        playExplodingDiceSound(soundEnabled);
      } else {
        playDiceHitSound(soundEnabled, isCritical, isFailure);
      }

      if (isCritical || explodedCount > 0) {
        confetti({
          particleCount: explodedCount > 0 ? 55 + explodedCount * 15 : 50,
          spread: 65,
          origin: { y: 0.65 },
          colors: explodedCount > 0 
            ? ['#f59e0b', '#f97316', '#ef4444', '#ffd700', '#00a8e8'] 
            : ['#00a8e8', '#f33509', '#ffffff', '#ffd700'],
        });
      }

      // Update target tamer's last roll and points
      setTamers((prev) =>
        prev.map((t) =>
          t.id === targetTamer.id
            ? {
                ...t,
                lastRoll: totalResult,
                totalPts: t.totalPts + (isCritical ? 2 : 1),
              }
            : t
        )
      );

      // Add to Transmission History
      const newHistoryItem: RollHistoryItem = {
        id: `roll-${Date.now()}`,
        tamerId: targetTamer.id,
        tamerName: targetTamer.name,
        diceCount,
        diceValues: finalValues,
        modifier,
        modifierValue: modNum,
        total: totalResult,
        outcomeType,
        outcomeLabel,
        timestamp: 'Agora há pouco',
        dateCreated: Date.now(),
        explodingDice,
        explodedDiceCount: explodedCount,
      };

      setHistory((prev) => [newHistoryItem, ...prev]);

      // Add to Combat Narrative Log
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      let rollNarrative = '';
      let logType: CombatLogEntry['type'] = 'attack';

      if (explodedCount > 0) {
        logType = 'critical';
        rollNarrative = `💥 DADOS EXPLOSIVOS! ${targetTamer.name} rolou 6 com ${targetTamer.digimonName}, detonando +${explodedCount} dado(s) adicional(is)! (Total: ${totalResult})`;
      } else if (outcomeType === 'critico') {
        logType = 'critical';
        rollNarrative = `${targetTamer.name} desferiu um Golpe Crítico devastador com ${targetTamer.digimonName}! (Total: ${totalResult})`;
      } else if (outcomeType === 'falha') {
        logType = 'fumble';
        rollNarrative = `${targetTamer.name} e ${targetTamer.digimonName} falharam na investida! (Total: ${totalResult})`;
      } else if (outcomeType === 'vantagem') {
        logType = 'attack';
        rollNarrative = `${targetTamer.name} atacou com sucesso e vantagem tática! (Total: ${totalResult})`;
      } else {
        rollNarrative = `${targetTamer.name} atacou com sucesso usando ${targetTamer.digimonName}! (Total: ${totalResult})`;
      }

      const rollCombatLog: CombatLogEntry = {
        id: `roll-log-${Date.now()}`,
        timestamp: timeStr,
        tamerId: targetTamer.id,
        tamerName: targetTamer.name,
        text: rollNarrative,
        type: logType,
        dateCreated: Date.now(),
      };

      setCombatLogs((prev) => [rollCombatLog, ...prev]);
    }, 650);
  };

  // Keep handleRollDiceRef updated for effect invocation
  useEffect(() => {
    handleRollDiceRef.current = handleRollDice;
  });

  // Direct Image URLs handlers
  const handleApplyImageToTamer = (tamerId: string, url: string) => {
    const resolved = resolveDirectImageUrl(url);
    setTamers((prev) =>
      prev.map((t) => (t.id === tamerId ? { ...t, avatarUrl: resolved } : t))
    );
  };

  const handleApplyImageToArena = (url: string) => {
    setArenaBackgroundUrl(resolveDirectImageUrl(url));
  };

  const handleApplyImageToLogo = (url: string) => {
    setCustomLogoUrl(resolveDirectImageUrl(url));
  };

  // Digivolution handlers (synthesized Web Audio digital theme — offline & policy compliant)
  const handleTriggerDigivolve = () => {
    setIsDigivolving(true);
    try {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#f33509', '#ffaa00', '#00a8e8', '#ffffff'],
      });
    } catch (e) {
      console.error(e);
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const activeTamerObj = tamers.find((t) => t.id === activeTamerId) || tamers[0];
    const digivolveLog: CombatLogEntry = {
      id: `digivolve-log-${Date.now()}`,
      timestamp: timeStr,
      tamerId: activeTamerObj?.id,
      tamerName: activeTamerObj?.name || 'Tamer',
      text: `⚡ DIGIEVOLUÇÃO ATIVADA! O poder digital de ${activeTamerObj?.digimonName || 'Digimon'} despertou e o tema sintetizado de evolução está tocando!`,
      type: 'critical',
      dateCreated: Date.now(),
    };
    setCombatLogs((prev) => [digivolveLog, ...prev]);
  };

  const handleStopDigivolve = (reason?: 'finished' | 'manual') => {
    setIsDigivolving(false);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const stopLog: CombatLogEntry = {
      id: `stop-digivolve-${Date.now()}`,
      timestamp: timeStr,
      tamerName: 'Sistema',
      text: reason === 'finished'
        ? '⚡ Tema de digievolução concluído! Janela encerrada automaticamente.'
        : 'O tema de digievolução foi interrompido.',
      type: 'info',
      dateCreated: Date.now(),
    };
    setCombatLogs((prev) => [stopLog, ...prev]);
  };

  // Clear all local user data stored on device (Google Play Data Deletion compliance)
  const handleClearAllLocalData = () => {
    const keysToRemove = [
      'digimon_tamers',
      'digimon_roll_history',
      'digimon_combat_logs',
      'digimon_arena_bg',
      'digimon_logo_url',
      'digimon_spotify_url',
      'digimon_dark_mode',
      'digimon_auto_roll_turn',
      'digimon_timer_duration',
      'digimon_exploding_dice',
      'digimon_boss_open',
      'digimon_current_boss',
    ];
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    setTamers(INITIAL_TAMERS);
    setActiveTamerId(INITIAL_TAMERS[0].id);
    setHistory(INITIAL_HISTORY);
    setArenaBackgroundUrl('');
    setCustomLogoUrl('/logo.png');
    setSpotifyUrl('');
    setDarkMode(false);
    setAutoRollOnTurnChange(false);
    setTurnTimerDuration(120);
    setExplodingDice(false);
    setIsBossBattleOpen(false);
    setBoss(INITIAL_BOSS);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setCombatLogs([
      {
        id: `log-reset-${Date.now()}`,
        timestamp: timeStr,
        tamerName: 'Sistema',
        text: 'Dados locais redefinidos com sucesso para o padrão inicial.',
        type: 'info',
        dateCreated: Date.now(),
      },
    ]);
  };

  return (
    <div className={`min-h-screen bg-[#ded7c8] text-[#24201c] flex flex-col font-body transition-colors duration-200 ${darkMode ? 'dark dark-digital' : ''}`}>
      <OfflineIndicator />
      {/* Top Fixed Header */}
      <Header
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onOpenImageModal={() => setIsImageModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        autoRollOnTurnChange={autoRollOnTurnChange}
        customLogoUrl={customLogoUrl}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        isDigivolving={isDigivolving}
        onTriggerDigivolve={handleTriggerDigivolve}
        onStopDigivolve={handleStopDigivolve}
        onOpenBossBattle={() => setIsBossBattleOpen((prev) => !prev)}
        isBossBattleOpen={isBossBattleOpen}
        onOpenManual={() => setIsManualModalOpen(true)}
      />

      {/* Main Content Area - Expands to completely fill the available screen */}
      <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 py-4 pb-28 flex flex-col gap-4">
        {/* Top Dual Banners: Verde do Spotify & Banner Digievoluir Lado a Lado */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 items-stretch">
          {/* Verde do Spotify */}
          <SpotifyBanner
            customPlaylistUrl={spotifyUrl}
            onUpdatePlaylistUrl={(url) => setSpotifyUrl(url)}
          />

          {/* Banner Digievoluir ao lado */}
          <DigivolveButton
            isPlaying={isDigivolving}
            onDigivolve={handleTriggerDigivolve}
            onStop={handleStopDigivolve}
            soundEnabled={soundEnabled}
          />
        </div>

        {/* Tab 1: Rolar Dados (Responsive Full-Screen Workspace) */}
        {activeTab === 'rolar' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            {/* Left Column (Arena, Controls, Roll Action) */}
            <div className="w-full lg:col-span-7 xl:col-span-7 flex flex-col gap-4">
              {/* Jogadores da Mesa (Tamers Bar) */}
              <TamersBar
                tamers={tamers}
                activeTamerId={activeTamerId}
                onSelectActiveTamer={(id) => setActiveTamerId(id)}
                onNextTurn={handleNextTurn}
                onAddTamer={handleAddTamer}
                onEditTamer={(t) => setEditingTamer(t)}
                onUpdatePv={handleUpdatePv}
                onUpdateLevel={handleUpdateLevel}
                digievolvingTamerId={digievolvingTamer?.id}
                onOpenTamersView={() => setActiveTab('tamers')}
                soundEnabled={soundEnabled}
                autoRollOnTurnChange={autoRollOnTurnChange}
                onToggleAutoRoll={() => setAutoRollOnTurnChange(!autoRollOnTurnChange)}
                turnTimerDuration={turnTimerDuration}
                onOpenBossBattle={() => setIsBossBattleOpen((prev) => !prev)}
                isBossBattleOpen={isBossBattleOpen}
              />

              {/* Conjunto de Dados & Modificadores */}
              <DiceControls
                diceCount={diceCount}
                onChangeDiceCount={(count) => setDiceCount(count)}
                modifier={modifier}
                onChangeModifier={(mod) => setModifier(mod)}
                soundEnabled={soundEnabled}
                explodingDice={explodingDice}
                onToggleExplodingDice={() => setExplodingDice(!explodingDice)}
                isRolling={isRolling}
              />

              {/* Mesa de Batalha & Arena 3D Isometric Mat */}
              <BattleArena
                activeTamer={activeTamer}
                diceCount={diceCount}
                diceValues={diceValues}
                isRolling={isRolling}
                onRoll={handleRollDice}
                outcomeType={lastOutcome.type}
                outcomeLabel={lastOutcome.label}
                arenaBackgroundUrl={arenaBackgroundUrl}
                onChangeDiceCount={(count) => setDiceCount(count)}
                soundEnabled={soundEnabled}
                explodingDice={explodingDice}
              />

              {/* Chunky Solar Amber Big Roll Button */}
              <BigRollButton
                activeTamer={activeTamer}
                isRolling={isRolling}
                onRoll={handleRollDice}
              />
            </div>

            {/* Right Column (Combat Log & Transmission History) */}
            <div className="w-full lg:col-span-5 xl:col-span-5 flex flex-col gap-4">
              {/* Painel A nossa digiaventura */}
              <CombatLogPanel
                logs={combatLogs}
                onClearLogs={() => setCombatLogs([])}
                soundEnabled={soundEnabled}
              />

              {/* Transmission History Section */}
              <HistorySection
                history={history}
                onClearHistory={() => setHistory([])}
                soundEnabled={soundEnabled}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Tamers Dedicated View with Individual Cards & Exclusiva Distribuição de Dados */}
        {activeTab === 'tamers' && (
          <TamersView
            tamers={tamers}
            activeTamerId={activeTamerId}
            history={history}
            onSelectActiveTamer={(id) => setActiveTamerId(id)}
            onEditTamer={(t) => setEditingTamer(t)}
            onUpdatePv={handleUpdatePv}
            onUpdateLevel={handleUpdateLevel}
            digievolvingTamerId={digievolvingTamer?.id}
            onAddTamer={handleAddTamer}
            onGoToRoll={() => setActiveTab('rolar')}
            soundEnabled={soundEnabled}
            darkMode={darkMode}
          />
        )}

        {/* Tab 3: Histórico e A nossa digiaventura */}
        {activeTab === 'historico' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start">
            <CombatLogPanel
              logs={combatLogs}
              onClearLogs={() => setCombatLogs([])}
              soundEnabled={soundEnabled}
            />
            <HistorySection
              history={history}
              onClearHistory={() => setHistory([])}
              soundEnabled={soundEnabled}
            />
          </div>
        )}

        {/* Tab 3: Personalize a arena dedicated view */}
        {activeTab === 'imagens' && (
          <div className="bg-[#fcfaf6] border-2 border-[#cfc5b8] rounded-xl p-4 tactile-shadow space-y-4">
            <div className="border-b border-[#ede7db] pb-3">
              <h2 className="text-base font-display font-bold text-[#24201c]">
                PERSONALIZE A ARENA
              </h2>
              <p className="text-xs text-[#5c554b] mt-1">
                Você pode utilizar qualquer link direto da web para carregar artes de Digimon, fotos de Tamers, texturas e fundos de arena.
              </p>
            </div>

            <div className="bg-[#c6e7ff]/40 p-3 rounded-lg border border-[#83cfff] text-xs text-[#003952] space-y-2">
              <p className="font-bold">Como adicionar links diretos no HTML:</p>
              <p>
                No HTML padrão, basta usar a tag:
              </p>
              <code className="block bg-[#24201c] text-[#83cfff] p-2 rounded font-mono-tag text-[11px] overflow-x-auto">
                &lt;img src="https://exemplo.com/digimon.png" alt="Digimon" referrerPolicy="no-referrer" /&gt;
              </code>
              <p className="text-[11px] text-[#004c6b]">
                O atributo <code>referrerPolicy="no-referrer"</code> garante que imagens hospedadas externamente sejam carregadas sem bloqueio.
              </p>
            </div>

            <button
              onClick={() => setIsImageModalOpen(true)}
              className="w-full py-3 bg-[#00a8e8] hover:bg-[#0092ca] text-white font-display font-bold text-sm rounded-lg border-2 border-[#24201c] tactile-shadow transition-all"
            >
              Abrir Personalizador de Arena & Imagens
            </button>
          </div>
        )}
        {/* Subtle Policy Compliance & Legal Footer Strip */}
        <footer className="mt-2 pt-3 border-t border-[#c4baaa] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tag text-[#5c554b]">
          <span>Utilitário independente e não oficial para RPG de mesa • Dados salvos localmente</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setLegalInitialTab('privacidade');
                setIsLegalModalOpen(true);
              }}
              className="text-[#00658d] hover:underline font-bold cursor-pointer"
            >
              Privacidade
            </button>
            <a
              href="/excluir-conta"
              className="text-[#93000a] hover:underline font-bold"
            >
              Excluir Dados
            </a>
            <button
              type="button"
              onClick={() => {
                setLegalInitialTab('legal');
                setIsLegalModalOpen(true);
              }}
              className="text-[#00658d] hover:underline font-bold cursor-pointer"
            >
              Aviso Legal
            </button>
            <button
              type="button"
              onClick={() => {
                setLegalInitialTab('termos');
                setIsLegalModalOpen(true);
              }}
              className="text-[#00658d] hover:underline font-bold cursor-pointer"
            >
              Termos
            </button>
          </div>
        </footer>
      </main>

      {/* Settings Modal (Auto-Roll, Turn Timer, Sound, Dark Mode, Privacy & PWA) */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        autoRollOnTurnChange={autoRollOnTurnChange}
        onToggleAutoRoll={() => setAutoRollOnTurnChange(!autoRollOnTurnChange)}
        explodingDice={explodingDice}
        onToggleExplodingDice={() => setExplodingDice(!explodingDice)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        turnTimerDuration={turnTimerDuration}
        onChangeTimerDuration={(seconds) => setTurnTimerDuration(seconds)}
        onOpenImageModal={() => setIsImageModalOpen(true)}
        onOpenLegal={() => {
          setLegalInitialTab('privacidade');
          setIsLegalModalOpen(true);
        }}
      />

      {/* Privacy Policy, Legal Disclaimer & Data Deletion Modal */}
      <LegalModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        soundEnabled={soundEnabled}
        onClearAllLocalData={handleClearAllLocalData}
        initialTab={legalInitialTab}
      />

      {/* In-App Rules Manual Modal */}
      <ManualModal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        soundEnabled={soundEnabled}
      />

      {/* Direct Image Links Modal */}
      <ImageLinksModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        tamers={tamers}
        onApplyImageToTamer={handleApplyImageToTamer}
        onApplyImageToArena={handleApplyImageToArena}
        onApplyImageToLogo={handleApplyImageToLogo}
        soundEnabled={soundEnabled}
        currentArenaUrl={arenaBackgroundUrl}
        currentLogoUrl={customLogoUrl}
      />

      {/* Tamer / Digimon Edit Modal */}
      <TamerEditModal
        isOpen={!!editingTamer}
        onClose={() => setEditingTamer(null)}
        tamer={editingTamer}
        onSave={handleSaveTamer}
        onDelete={handleDeleteTamer}
        soundEnabled={soundEnabled}
      />

      {/* In-page Digivolution Player (100% Web Audio API synthesized theme, offline & compliant) */}
      <DigivolutionPlayer
        isPlaying={isDigivolving}
        onStop={handleStopDigivolve}
        onRestart={handleTriggerDigivolve}
      />

      {/* Floating Non-Blocking Boss Battle Window */}
      <BossBattleWindow
        isOpen={isBossBattleOpen}
        onClose={() => setIsBossBattleOpen(false)}
        boss={boss}
        onUpdateBoss={(updated) => setBoss(updated)}
        soundEnabled={soundEnabled}
        onLogCombat={handleLogCombatFromBoss}
      />

      {/* DIGIEVOLUI Typewriter Animation Screen */}
      {digievolvingTamer && (
        <DigievolveTypewriterAnimation
          tamerName={digievolvingTamer.tamerName}
          digimonName={digievolvingTamer.digimonName}
          avatarUrl={digievolvingTamer.avatarUrl}
          onComplete={handleCompleteDigievolveAnimation}
          soundEnabled={soundEnabled}
        />
      )}

      {/* Fixed Bottom Navigation matching screenshot */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'imagens') {
            setIsImageModalOpen(true);
          }
        }}
        soundEnabled={soundEnabled}
      />
    </div>
  );
}
