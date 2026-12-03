import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Zap, Square, X, RotateCcw, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { playTactileClick, startDigitalEvolutionTheme, SynthThemeController } from '../utils/audio';

interface DigivolutionPlayerProps {
  isPlaying: boolean;
  onStop: (reason?: 'finished' | 'manual') => void;
  onRestart: () => void;
}

export const DigivolutionPlayer: React.FC<DigivolutionPlayerProps> = ({
  isPlaying,
  onStop,
  onRestart,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playNonce, setPlayNonce] = useState(0);
  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;
  const controllerRef = useRef<SynthThemeController | null>(null);

  // Run 100% original synthesized Web Audio evolution theme (offline-ready, zero external/hidden iframes)
  useEffect(() => {
    if (!isPlaying) return;

    let isSubscribed = true;
    setProgress(0);

    const controller = startDigitalEvolutionTheme(() => {
      if (isSubscribed) {
        onStopRef.current('finished');
      }
    });
    controllerRef.current = controller;

    const progressTimer = setInterval(() => {
      if (!isSubscribed || !controllerRef.current) return;
      const pct = Math.min(
        100,
        Math.round((controllerRef.current.getElapsedMs() / controllerRef.current.durationMs) * 100)
      );
      setProgress(pct);
    }, 150);

    return () => {
      isSubscribed = false;
      clearInterval(progressTimer);
      controller.stop();
      controllerRef.current = null;
    };
  }, [isPlaying, playNonce]);

  if (!isPlaying) return null;

  const handleManualStop = () => {
    playTactileClick();
    controllerRef.current?.stop();
    onStop('manual');
  };

  const handleRestartMusic = () => {
    playTactileClick();
    setPlayNonce((n) => n + 1);
    onRestart();
  };

  return (
    <AnimatePresence>
      <motion.div
        id="digivolution-audio-card"
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-20 right-3 sm:right-6 z-40 max-w-sm sm:max-w-md w-[calc(100vw-24px)] bg-[#181412] text-white rounded-xl border-2 border-[#f33509] shadow-[0_8px_24px_rgba(243,53,9,0.35)] overflow-hidden font-body select-none"
      >
        {/* Top Header Bar */}
        <div className="bg-gradient-to-r from-[#ba1a1a] via-[#f33509] to-[#ff7300] px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-black/25 flex items-center justify-center animate-bounce">
              <Zap className="w-3.5 h-3.5 text-yellow-200 fill-yellow-200" />
            </div>
            <div>
              <span className="font-display font-black text-xs uppercase tracking-wider text-white drop-shadow">
                DIGIEVOLUÇÃO ATIVA!
              </span>
              <span className="inline-block ml-2 text-[10px] font-mono-tag bg-black/30 px-1.5 py-0.5 rounded text-yellow-200 font-bold">
                SYNTH 8-BIT
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setMinimized(!minimized)}
              className="p-1 rounded hover:bg-white/20 text-white transition-colors cursor-pointer"
              title={minimized ? 'Expandir painel de áudio' : 'Minimizar painel'}
              aria-label="Minimizar áudio"
            >
              <Music className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleManualStop}
              className="p-1 rounded hover:bg-black/30 text-white transition-colors ml-1 cursor-pointer"
              title="Fechar janela e parar tema de Digievolução"
              aria-label="Fechar janela"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Player Body */}
        {!minimized && (
          <div className="p-3.5 bg-[#1e1916] space-y-2.5">
            {/* Audio visualizer bar & Track Details */}
            <div className="flex items-center justify-between gap-2 bg-[#120f0d] p-2.5 rounded-lg border border-[#3b322b]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-end gap-0.5 h-5 px-1 bg-black/40 py-0.5 rounded-xs border border-white/5">
                  <span className="w-1 bg-[#f33509] rounded-xs animate-[pulse_0.4s_ease-in-out_infinite] h-4"></span>
                  <span className="w-1 bg-yellow-400 rounded-xs animate-[pulse_0.3s_ease-in-out_infinite] h-5"></span>
                  <span className="w-1 bg-[#00a8e8] rounded-xs animate-[pulse_0.6s_ease-in-out_infinite] h-3"></span>
                  <span className="w-1 bg-amber-400 rounded-xs animate-[pulse_0.45s_ease-in-out_infinite] h-4.5"></span>
                  <span className="w-1 bg-[#f33509] rounded-xs animate-[pulse_0.5s_ease-in-out_infinite] h-3.5"></span>
                </div>
                <div className="truncate">
                  <p className="text-xs font-display font-bold text-white leading-tight truncate flex items-center gap-1.5">
                    <span>Tema de Evolução Digital</span>
                    <Sparkles className="w-3 h-3 text-yellow-300 shrink-0" />
                  </p>
                  <p className="text-[10px] font-mono-tag text-[#ffb86b] uppercase truncate">
                    Sintetizador Integrado • Offline
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleRestartMusic}
                  className="flex items-center gap-1 px-2 py-1.5 bg-[#2e2621] hover:bg-[#3d332c] text-white text-[10px] font-mono-tag font-bold rounded border border-[#5c554b] transition-colors cursor-pointer"
                  title="Reiniciar tema desde o início"
                >
                  <RotateCcw className="w-3 h-3 text-amber-200" />
                  <span className="hidden sm:inline">Reiniciar</span>
                </button>
                <button
                  onClick={handleManualStop}
                  className="flex items-center gap-1 px-2.5 py-1.5 bg-[#ba1a1a] hover:bg-[#d92222] text-white text-[10px] font-mono-tag font-bold rounded transition-colors shadow-xs cursor-pointer"
                  title="Parar áudio e fechar janela"
                >
                  <Square className="w-3 h-3 fill-white" />
                  <span>Parar</span>
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-[#120f0d] rounded-full overflow-hidden border border-[#3b322b]">
              <div
                className="h-full bg-gradient-to-r from-[#f33509] via-[#ffaa00] to-[#00a8e8] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Audio status banner */}
            <div className="flex items-center justify-between text-[10px] font-mono-tag text-[#a89d91] pt-0.5 px-1">
              <span className="flex items-center gap-1 text-emerald-400">
                <Volume2 className="w-3 h-3 animate-pulse" />
                <span>Áudio sintetizado localmente (Web Audio)</span>
              </span>
              <span className="text-[9px] text-[#ffb86b]/90 bg-black/40 px-1.5 py-0.5 rounded border border-[#3b322b]">
                Fecha ao encerrar
              </span>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
